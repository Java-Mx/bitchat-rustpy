//! Native Windows WinRT BLE backend (`#[cfg(target_os = "windows")]`).
//!
//! Uses Microsoft's official `windows` WinRT bindings directly from Rust:
//! - Adapter & radio telemetry (`BluetoothAdapter`, `Radio`)
//! - Central advertisement scanning (`BluetoothLEAdvertisementWatcher`)
//! - Central GATT client (`BluetoothLEDevice`, `GattDeviceService`, `GattCharacteristic`, `GattSession`)
//! - Peripheral GATT server (`GattServiceProvider`, `GattLocalCharacteristic`) with a
//!   **decoupled** optional companion manufacturer `BluetoothLEAdvertisementPublisher` so
//!   a companion advertisement failure (e.g. status 3 / Aborted) NEVER tears down an
//!   already-working GATT service provider.

#![cfg(target_os = "windows")]

use std::collections::{HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};

use tokio::sync::mpsc;
use windows::core::GUID;
use windows::Devices::Bluetooth::Advertisement::{
    BluetoothLEAdvertisement, BluetoothLEAdvertisementDataTypes, BluetoothLEAdvertisementPublisher,
    BluetoothLEAdvertisementPublisherStatus, BluetoothLEAdvertisementReceivedEventArgs,
    BluetoothLEAdvertisementWatcher, BluetoothLEAdvertisementWatcherStatus,
    BluetoothLEAdvertisementWatcherStoppedEventArgs, BluetoothLEManufacturerData,
    BluetoothLEScanningMode,
};
use windows::Devices::Bluetooth::GenericAttributeProfile::{
    GattCharacteristic, GattCharacteristicProperties,
    GattClientCharacteristicConfigurationDescriptorValue, GattCommunicationStatus,
    GattLocalCharacteristic, GattLocalCharacteristicParameters, GattProtectionLevel,
    GattProtocolError, GattReadRequestedEventArgs, GattServiceProvider,
    GattServiceProviderAdvertisementStatus, GattServiceProviderAdvertisementStatusChangedEventArgs,
    GattServiceProviderAdvertisingParameters, GattSession, GattValueChangedEventArgs,
    GattWriteOption, GattWriteRequestedEventArgs,
};
use windows::Devices::Bluetooth::{
    BluetoothAdapter, BluetoothConnectionStatus, BluetoothError, BluetoothLEDevice,
};
use windows::Devices::Radios::RadioState;
use windows::Foundation::{EventRegistrationToken, TypedEventHandler};
use windows::Storage::Streams::{DataReader, DataWriter, IBuffer};

use crate::ble::advertisement::{
    bitchat_service_uuid_bytes, encode_ble_manufacturer_payload_bytes, match_bitchat_advertisement,
    validate_gatt_characteristic,
};
use crate::ble::types::{
    now_unix_seconds, BleAdapterSnapshot, BleRuntimeEvent, BleWriteMode, PeripheralDiagnostics,
    BITCHAT_CHARACTERISTIC_UUID_STR, BITCHAT_CHARACTERISTIC_UUID_U128, BITCHAT_MANUFACTURER_ID,
    BITCHAT_SERVICE_UUID_STR, BITCHAT_SERVICE_UUID_U128, DEFAULT_BLE_MTU, MAX_GATT_WRITE_BYTES,
    MIN_BLE_MTU,
};

fn format_winrt_hresult(err: &windows::core::Error) -> String {
    format!("0x{:08X}", err.code().0 as u32)
}

fn guid_from_u128(v: u128) -> GUID {
    GUID::from_u128(v)
}

fn guid_to_uuid_string(g: &GUID) -> String {
    format!(
        "{:08x}-{:04x}-{:04x}-{:02x}{:02x}-{:02x}{:02x}{:02x}{:02x}{:02x}{:02x}",
        g.data1,
        g.data2,
        g.data3,
        g.data4[0],
        g.data4[1],
        g.data4[2],
        g.data4[3],
        g.data4[4],
        g.data4[5],
        g.data4[6],
        g.data4[7],
    )
}

pub fn format_bluetooth_address(addr: u64) -> String {
    let bytes = addr.to_be_bytes();
    format!(
        "{:02X}:{:02X}:{:02X}:{:02X}:{:02X}:{:02X}",
        bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]
    )
}

pub fn parse_bluetooth_address(addr: &str) -> Result<u64, String> {
    let hex_only: String = addr
        .trim()
        .chars()
        .filter(|c| c.is_ascii_hexdigit())
        .collect();
    if hex_only.len() != 12 {
        return Err(format!("Invalid Bluetooth MAC address: '{}'", addr));
    }
    u64::from_str_radix(&hex_only, 16)
        .map_err(|e| format!("Failed to parse Bluetooth MAC '{}': {}", addr, e))
}

fn ibuffer_to_vec(buf: &IBuffer) -> Result<Vec<u8>, String> {
    let len = buf
        .Length()
        .map_err(|e| format!("Failed reading IBuffer length: {}", e))? as usize;
    if len == 0 {
        return Ok(Vec::new());
    }
    let reader =
        DataReader::FromBuffer(buf).map_err(|e| format!("DataReader::FromBuffer failed: {}", e))?;
    let mut out = vec![0u8; len];
    reader
        .ReadBytes(&mut out)
        .map_err(|e| format!("DataReader::ReadBytes failed: {}", e))?;
    Ok(out)
}

fn slice_to_ibuffer(data: &[u8]) -> Result<IBuffer, String> {
    let writer = DataWriter::new().map_err(|e| format!("DataWriter::new failed: {}", e))?;
    writer
        .WriteBytes(data)
        .map_err(|e| format!("DataWriter::WriteBytes failed: {}", e))?;
    writer
        .DetachBuffer()
        .map_err(|e| format!("DataWriter::DetachBuffer failed: {}", e))
}

fn gatt_adv_status_label(status: GattServiceProviderAdvertisementStatus) -> String {
    match status {
        GattServiceProviderAdvertisementStatus::Created => "Created (0)".to_string(),
        GattServiceProviderAdvertisementStatus::Stopped => "Stopped (1)".to_string(),
        GattServiceProviderAdvertisementStatus::Started => "Started (2)".to_string(),
        GattServiceProviderAdvertisementStatus::Aborted => {
            "Aborted (3 — Windows Bluetooth radio/driver rejected GATT advertising)".to_string()
        }
        GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData => {
            "StartedWithoutAllAdvertisementData (4 — GATT active with partial adv data)".to_string()
        }
        other => format!("Unknown ({})", other.0),
    }
}

fn publisher_status_label(status: BluetoothLEAdvertisementPublisherStatus) -> String {
    match status {
        BluetoothLEAdvertisementPublisherStatus::Created => "Created (0)".to_string(),
        BluetoothLEAdvertisementPublisherStatus::Waiting => "Waiting (1)".to_string(),
        BluetoothLEAdvertisementPublisherStatus::Started => "Started (2)".to_string(),
        BluetoothLEAdvertisementPublisherStatus::Stopping => "Stopping (3)".to_string(),
        BluetoothLEAdvertisementPublisherStatus::Stopped => "Stopped (4)".to_string(),
        BluetoothLEAdvertisementPublisherStatus::Aborted => {
            "Aborted (5 — Windows rejected companion manufacturer advertisement)".to_string()
        }
        other => format!("Unknown ({})", other.0),
    }
}

fn radio_state_label(state: RadioState) -> String {
    match state {
        RadioState::On => "On".to_string(),
        RadioState::Off => "Off".to_string(),
        RadioState::Disabled => "Disabled".to_string(),
        _ => "Unknown".to_string(),
    }
}

fn gatt_props_to_strings(props: GattCharacteristicProperties) -> Vec<String> {
    let mut out = Vec::new();
    let bits = props.0;
    if (bits & GattCharacteristicProperties::Read.0) != 0 {
        out.push("read".to_string());
    }
    if (bits & GattCharacteristicProperties::Write.0) != 0 {
        out.push("write".to_string());
    }
    if (bits & GattCharacteristicProperties::WriteWithoutResponse.0) != 0 {
        out.push("write-without-response".to_string());
    }
    if (bits & GattCharacteristicProperties::Notify.0) != 0 {
        out.push("notify".to_string());
    }
    if (bits & GattCharacteristicProperties::Indicate.0) != 0 {
        out.push("indicate".to_string());
    }
    out
}

/// Probe the default Windows Bluetooth adapter and radio state via WinRT.
pub fn probe_windows_adapter() -> BleAdapterSnapshot {
    let backend = "Windows WinRT (Rust native)";
    let async_op = match BluetoothAdapter::GetDefaultAsync() {
        Ok(op) => op,
        Err(e) => {
            return BleAdapterSnapshot::unavailable(
                backend,
                format!("BluetoothAdapter::GetDefaultAsync failed: {}", e),
            );
        }
    };

    let adapter = match async_op.get() {
        Ok(a) => a,
        Err(e) => {
            return BleAdapterSnapshot::unavailable(
                backend,
                format!("No default Windows Bluetooth adapter available ({})", e),
            );
        }
    };

    let address_u64 = adapter.BluetoothAddress().unwrap_or(0);
    let adapter_address = if address_u64 != 0 {
        format_bluetooth_address(address_u64)
    } else {
        "Unavailable".to_string()
    };
    let device_id = adapter
        .DeviceId()
        .map(|s| s.to_string())
        .unwrap_or_else(|_| "Unavailable".to_string());
    let ble_supported = adapter.IsLowEnergySupported().unwrap_or(false);
    let central_supported = adapter.IsCentralRoleSupported().unwrap_or(false);
    let peripheral_supported = adapter.IsPeripheralRoleSupported().unwrap_or(false);
    let advertisement_offload_supported =
        adapter.IsAdvertisementOffloadSupported().unwrap_or(false);
    let secure_connections_supported = adapter
        .AreLowEnergySecureConnectionsSupported()
        .unwrap_or(false);
    let max_adv_len = adapter.MaxAdvertisementDataLength().unwrap_or(0) as usize;

    let (adapter_name, radio_state, radio_err) = match adapter.GetRadioAsync() {
        Ok(radio_op) => match radio_op.get() {
            Ok(radio) => {
                let name = radio
                    .Name()
                    .map(|n| n.to_string())
                    .unwrap_or_else(|_| "Windows Bluetooth Adapter".to_string());
                let state = radio
                    .State()
                    .map(radio_state_label)
                    .unwrap_or_else(|_| "Unknown".to_string());
                (name, state, None)
            }
            Err(e) => (
                "Windows Bluetooth Adapter".to_string(),
                "Unknown".to_string(),
                Some(format!("Radio query failed: {}", e)),
            ),
        },
        Err(e) => (
            "Windows Bluetooth Adapter".to_string(),
            "Unknown".to_string(),
            Some(format!("GetRadioAsync failed: {}", e)),
        ),
    };

    let detail = if radio_state != "On" {
        format!(
            "Adapter '{}' detected ({}), radio state is {}",
            adapter_name, adapter_address, radio_state
        )
    } else if !ble_supported {
        format!(
            "Adapter '{}' detected ({}), but Bluetooth Low Energy is not supported",
            adapter_name, adapter_address
        )
    } else {
        format!(
            "Adapter '{}' ready ({}) — Central: {}, Peripheral: {}, MaxAdvLen: {}B",
            adapter_name,
            adapter_address,
            if central_supported {
                "Supported"
            } else {
                "Unsupported"
            },
            if peripheral_supported {
                "Supported"
            } else {
                "Unsupported"
            },
            max_adv_len
        )
    };

    BleAdapterSnapshot {
        platform_backend: backend.to_string(),
        adapter_present: true,
        adapter_name,
        adapter_address,
        device_id,
        radio_state,
        ble_supported,
        central_supported,
        peripheral_supported,
        advertisement_offload_supported,
        secure_connections_supported,
        max_advertisement_data_length: max_adv_len,
        diagnostic_detail: detail,
        error_message: radio_err,
    }
}

fn bluetooth_error_label(err: BluetoothError) -> &'static str {
    match err {
        BluetoothError::Success => "Success",
        BluetoothError::RadioNotAvailable => "RadioNotAvailable",
        BluetoothError::ResourceInUse => "ResourceInUse",
        BluetoothError::DeviceNotConnected => "DeviceNotConnected",
        BluetoothError::OtherError => "OtherError",
        BluetoothError::DisabledByPolicy => "DisabledByPolicy",
        BluetoothError::NotSupported => "NotSupported",
        BluetoothError::DisabledByUser => "DisabledByUser",
        BluetoothError::ConsentRequired => "ConsentRequired",
        BluetoothError::TransportNotSupported => "TransportNotSupported",
        _ => "UnknownBluetoothError",
    }
}

struct ActiveCentralLink {
    device: BluetoothLEDevice,
    _session: Option<GattSession>,
    characteristic: GattCharacteristic,
    value_changed_token: EventRegistrationToken,
    conn_status_token: Option<EventRegistrationToken>,
    mtu: usize,
    write_mode: BleWriteMode,
}

struct PeripheralRuntime {
    provider: GattServiceProvider,
    characteristic: GattLocalCharacteristic,
    write_token: Option<EventRegistrationToken>,
    read_token: Option<EventRegistrationToken>,
    sub_token: Option<EventRegistrationToken>,
    adv_status_token: Option<EventRegistrationToken>,
    last_adv_error: Arc<Mutex<Option<BluetoothError>>>,
    gatt_active: bool,
    gatt_status_text: String,
}

/// Authoritative native Windows WinRT BLE backend owned by Rust.
pub struct WindowsBleBackend {
    event_tx: mpsc::Sender<BleRuntimeEvent>,
    discovery_tx: mpsc::Sender<BleRuntimeEvent>,
    watcher: Option<BluetoothLEAdvertisementWatcher>,
    watcher_active: Arc<AtomicBool>,
    watcher_received_token: Option<EventRegistrationToken>,
    watcher_stopped_token: Option<EventRegistrationToken>,
    central_links: HashMap<String, ActiveCentralLink>,
    peripheral: Option<PeripheralRuntime>,
    companion_publisher: Option<BluetoothLEAdvertisementPublisher>,
    peripheral_diag: PeripheralDiagnostics,
    local_peer_id_hex: String,
}

impl WindowsBleBackend {
    pub fn new(
        event_tx: mpsc::Sender<BleRuntimeEvent>,
        discovery_tx: mpsc::Sender<BleRuntimeEvent>,
    ) -> Self {
        Self {
            event_tx,
            discovery_tx,
            watcher: None,
            watcher_active: Arc::new(AtomicBool::new(false)),
            watcher_received_token: None,
            watcher_stopped_token: None,
            central_links: HashMap::new(),
            peripheral: None,
            companion_publisher: None,
            peripheral_diag: PeripheralDiagnostics::default(),
            local_peer_id_hex: String::new(),
        }
    }

    fn record_peripheral_failure(
        &mut self,
        stage: &str,
        source: &str,
        status_label: String,
        error_message: String,
        error_code: Option<i32>,
        hresult: Option<String>,
    ) -> String {
        self.peripheral_diag.init_state = "Failed".to_string();
        self.peripheral_diag.gatt_advertising_active = false;
        self.peripheral_diag.gatt_advertisement_status = status_label;
        self.peripheral_diag.last_gatt_error = Some(error_message.clone());
        self.peripheral_diag.last_gatt_error_code = error_code;
        self.peripheral_diag.last_gatt_hresult = hresult;
        self.peripheral_diag.last_gatt_stage = Some(stage.to_string());
        self.peripheral_diag.last_gatt_error_source = Some(source.to_string());
        self.peripheral_diag.last_diagnostic_timestamp = now_unix_seconds();
        error_message
    }

    pub fn set_identity(&mut self, peer_id_hex: &str) {
        self.local_peer_id_hex = peer_id_hex.trim().to_ascii_lowercase();
    }

    pub fn start_scan(&mut self) -> Result<(), String> {
        if self.is_scanning() {
            return Ok(());
        }
        // Clean up any stale stopped/aborted watcher before restarting.
        if self.watcher.is_some() {
            self.stop_scan();
        }
        let watcher = BluetoothLEAdvertisementWatcher::new().map_err(|e| {
            format!(
                "Failed creating WinRT BluetoothLEAdvertisementWatcher: {}",
                e
            )
        })?;
        watcher
            .SetScanningMode(BluetoothLEScanningMode::Active)
            .map_err(|e| format!("Failed setting Active BLE scanning mode: {}", e))?;

        // Route high-volume scan advertisements into the dedicated discovery
        // channel so untrusted BLE scan floods can NEVER starve Noise handshake
        // or disconnect events on `self.event_tx`.
        let tx_recv = self.discovery_tx.clone();
        let recv_handler = TypedEventHandler::<
            BluetoothLEAdvertisementWatcher,
            BluetoothLEAdvertisementReceivedEventArgs,
        >::new(move |_sender, args| {
            let Some(args) = args.as_ref() else {
                return Ok(());
            };
            let addr_u64 = args.BluetoothAddress().unwrap_or(0);
            if addr_u64 == 0 {
                return Ok(());
            }
            let rssi = args.RawSignalStrengthInDBm().unwrap_or(-127);
            let Ok(adv) = args.Advertisement() else {
                return Ok(());
            };
            let name = adv.LocalName().map(|n| n.to_string()).unwrap_or_default();

            let mut service_uuids = Vec::new();
            if let Ok(uuids) = adv.ServiceUuids() {
                let count = uuids.Size().unwrap_or(0);
                for idx in 0..count {
                    if let Ok(g) = uuids.GetAt(idx) {
                        service_uuids.push(guid_to_uuid_string(&g));
                    }
                }
            }

            let mut manufacturer_payload: Option<Vec<u8>> = None;
            if let Ok(mfg_list) = adv.ManufacturerData() {
                let count = mfg_list.Size().unwrap_or(0);
                for idx in 0..count {
                    if let Ok(item) = mfg_list.GetAt(idx) {
                        if item.CompanyId().unwrap_or(0) == BITCHAT_MANUFACTURER_ID {
                            if let Ok(buf) = item.Data() {
                                if let Ok(bytes) = ibuffer_to_vec(&buf) {
                                    manufacturer_payload = Some(bytes);
                                    break;
                                }
                            }
                        }
                    }
                }
            }

            let mut service_data_entries: Vec<(String, Vec<u8>)> = Vec::new();
            if let Ok(sections) = adv.DataSections() {
                let count = sections.Size().unwrap_or(0);
                let sd128_type =
                    BluetoothLEAdvertisementDataTypes::ServiceData128BitUuids().unwrap_or(0x21);
                for idx in 0..count {
                    if let Ok(sec) = sections.GetAt(idx) {
                        if sec.DataType().unwrap_or(0) == sd128_type {
                            if let Ok(buf) = sec.Data() {
                                if let Ok(bytes) = ibuffer_to_vec(&buf) {
                                    if bytes.len() >= 16 {
                                        // 128-bit UUID in AD Service Data is little-endian
                                        let mut le_uuid = [0u8; 16];
                                        le_uuid.copy_from_slice(&bytes[..16]);
                                        le_uuid.reverse();
                                        let uuid_u128 = u128::from_be_bytes(le_uuid);
                                        let suuid = guid_to_uuid_string(&guid_from_u128(uuid_u128));
                                        service_data_entries.push((suuid, bytes[16..].to_vec()));
                                    }
                                }
                            }
                        }
                    }
                }
            }

            let matched = match_bitchat_advertisement(
                &service_uuids,
                manufacturer_payload.as_deref(),
                &service_data_entries,
                BITCHAT_SERVICE_UUID_STR,
            );
            if !matched.is_bitchat {
                return Ok(());
            }

            let address = format_bluetooth_address(addr_u64);
            let display_name = if name.is_empty() {
                "BitChat Peer".to_string()
            } else {
                name
            };
            let _ = tx_recv.try_send(BleRuntimeEvent::PeerDiscovered {
                address,
                name: display_name,
                peer_id: matched.peer_id,
                rssi,
                service_uuids,
                matched_by: matched.matched_by.to_string(),
            });
            Ok(())
        });

        let recv_token = watcher
            .Received(&recv_handler)
            .map_err(|e| format!("Failed attaching WinRT watcher Received handler: {}", e))?;

        let tx_stop = self.event_tx.clone();
        let watcher_active_stop = Arc::clone(&self.watcher_active);
        let stop_handler = TypedEventHandler::<
            BluetoothLEAdvertisementWatcher,
            BluetoothLEAdvertisementWatcherStoppedEventArgs,
        >::new(move |_sender, args| {
            watcher_active_stop.store(false, Ordering::SeqCst);
            if let Some(args) = args.as_ref() {
                if let Ok(err) = args.Error() {
                    if err != BluetoothError::Success {
                        let _ = tx_stop.try_send(BleRuntimeEvent::Error {
                            stage: "central_scan".to_string(),
                            message: format!(
                                "Windows BLE scanner stopped unexpectedly (BluetoothError={})",
                                err.0
                            ),
                        });
                    }
                }
            }
            Ok(())
        });

        let stop_token = watcher
            .Stopped(&stop_handler)
            .map_err(|e| format!("Failed attaching WinRT watcher Stopped handler: {}", e))?;

        self.watcher_active.store(true, Ordering::SeqCst);
        if let Err(e) = watcher.Start() {
            self.watcher_active.store(false, Ordering::SeqCst);
            let _ = watcher.RemoveReceived(recv_token);
            let _ = watcher.RemoveStopped(stop_token);
            return Err(format!("Failed starting WinRT BLE scanner: {}", e));
        }

        // Briefly verify WinRT watcher did not immediately transition to Aborted/Stopped.
        let mut status = watcher
            .Status()
            .unwrap_or(BluetoothLEAdvertisementWatcherStatus::Stopped);
        for _ in 0..10 {
            if status != BluetoothLEAdvertisementWatcherStatus::Created {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(5));
            status = watcher
                .Status()
                .unwrap_or(BluetoothLEAdvertisementWatcherStatus::Stopped);
        }
        if matches!(
            status,
            BluetoothLEAdvertisementWatcherStatus::Aborted
                | BluetoothLEAdvertisementWatcherStatus::Stopped
                | BluetoothLEAdvertisementWatcherStatus::Stopping
        ) {
            self.watcher_active.store(false, Ordering::SeqCst);
            let _ = watcher.Stop();
            let _ = watcher.RemoveReceived(recv_token);
            let _ = watcher.RemoveStopped(stop_token);
            return Err(format!(
                "WinRT BLE scanner failed to stay active (status={})",
                status.0
            ));
        }

        self.watcher = Some(watcher);
        self.watcher_received_token = Some(recv_token);
        self.watcher_stopped_token = Some(stop_token);
        Ok(())
    }

    pub fn stop_scan(&mut self) {
        self.watcher_active.store(false, Ordering::SeqCst);
        if let Some(watcher) = self.watcher.take() {
            let _ = watcher.Stop();
            if let Some(tok) = self.watcher_received_token.take() {
                let _ = watcher.RemoveReceived(tok);
            }
            if let Some(tok) = self.watcher_stopped_token.take() {
                let _ = watcher.RemoveStopped(tok);
            }
        }
    }

    pub fn is_scanning(&self) -> bool {
        if !self.watcher_active.load(Ordering::SeqCst) {
            return false;
        }
        let Some(watcher) = &self.watcher else {
            return false;
        };
        matches!(
            watcher.Status(),
            Ok(BluetoothLEAdvertisementWatcherStatus::Started
                | BluetoothLEAdvertisementWatcherStatus::Created)
        )
    }

    pub fn connect_peer(&mut self, address: &str) -> Result<(usize, BleWriteMode), String> {
        let addr_norm = address.trim().to_ascii_uppercase();
        if let Some(existing) = self.central_links.get(&addr_norm) {
            return Ok((existing.mtu, existing.write_mode));
        }

        let addr_u64 = parse_bluetooth_address(&addr_norm)?;
        let device = BluetoothLEDevice::FromBluetoothAddressAsync(addr_u64)
            .map_err(|e| format!("FromBluetoothAddressAsync failed: {}", e))?
            .get()
            .map_err(|e| format!("Failed connecting to BLE device {}: {}", addr_norm, e))?;

        let service_guid = guid_from_u128(BITCHAT_SERVICE_UUID_U128);
        let svc_result = device
            .GetGattServicesForUuidAsync(service_guid)
            .map_err(|e| format!("GetGattServicesForUuidAsync failed: {}", e))?
            .get()
            .map_err(|e| format!("GATT service discovery failed for {}: {}", addr_norm, e))?;

        if svc_result.Status().ok() != Some(GattCommunicationStatus::Success) {
            return Err(format!(
                "GATT service discovery returned status {:?} for {}",
                svc_result.Status().ok(),
                addr_norm
            ));
        }
        let services = svc_result
            .Services()
            .map_err(|e| format!("Failed reading discovered GATT services: {}", e))?;
        if services.Size().unwrap_or(0) == 0 {
            return Err(format!(
                "BitChat GATT service {} not found on {}",
                BITCHAT_SERVICE_UUID_STR, addr_norm
            ));
        }
        let service = services
            .GetAt(0)
            .map_err(|e| format!("Failed accessing GATT service 0: {}", e))?;

        let char_guid = guid_from_u128(BITCHAT_CHARACTERISTIC_UUID_U128);
        let char_result = service
            .GetCharacteristicsForUuidAsync(char_guid)
            .map_err(|e| format!("GetCharacteristicsForUuidAsync failed: {}", e))?
            .get()
            .map_err(|e| {
                format!(
                    "GATT characteristic discovery failed for {}: {}",
                    addr_norm, e
                )
            })?;
        if char_result.Status().ok() != Some(GattCommunicationStatus::Success) {
            return Err(format!(
                "GATT characteristic discovery returned status {:?} for {}",
                char_result.Status().ok(),
                addr_norm
            ));
        }
        let chars = char_result
            .Characteristics()
            .map_err(|e| format!("Failed reading GATT characteristics: {}", e))?;
        if chars.Size().unwrap_or(0) == 0 {
            return Err(format!(
                "BitChat GATT characteristic {} not found on {}",
                BITCHAT_CHARACTERISTIC_UUID_STR, addr_norm
            ));
        }
        let characteristic = chars
            .GetAt(0)
            .map_err(|e| format!("Failed accessing GATT characteristic 0: {}", e))?;

        let props = characteristic
            .CharacteristicProperties()
            .map_err(|e| format!("Failed querying characteristic properties: {}", e))?;
        let prop_names = gatt_props_to_strings(props);
        let write_mode = validate_gatt_characteristic(
            BITCHAT_CHARACTERISTIC_UUID_STR,
            &prop_names,
            Some(BITCHAT_CHARACTERISTIC_UUID_STR),
        )?;

        // Query negotiated ATT MTU and retain GattSession with MaintainConnection(true)
        // so Windows does not drop an idle link mid-handshake or between messages.
        let mut mtu = DEFAULT_BLE_MTU;
        let mut gatt_session: Option<GattSession> = None;
        if let Ok(dev_id) = device.BluetoothDeviceId() {
            if let Ok(session_op) = GattSession::FromDeviceIdAsync(&dev_id) {
                if let Ok(session) = session_op.get() {
                    let _ = session.SetMaintainConnection(true);
                    if let Ok(pdu) = session.MaxPduSize() {
                        mtu = (pdu as usize).max(MIN_BLE_MTU);
                    }
                    gatt_session = Some(session);
                }
            }
        }

        // Subscribe to OS ConnectionStatusChanged so remote disconnect/power-off
        // immediately emits BleRuntimeEvent::PeerDisconnected for session cleanup.
        let tx_conn = self.event_tx.clone();
        let addr_for_conn = addr_norm.clone();
        let conn_handler = TypedEventHandler::<BluetoothLEDevice, windows::core::IInspectable>::new(
            move |sender, _args| {
                if let Some(dev) = sender.as_ref() {
                    if dev.ConnectionStatus().ok() == Some(BluetoothConnectionStatus::Disconnected)
                    {
                        let _ = tx_conn.try_send(BleRuntimeEvent::PeerDisconnected {
                            address: addr_for_conn.clone(),
                            reason: "os_connection_lost".to_string(),
                        });
                    }
                }
                Ok(())
            },
        );
        let conn_status_token = device.ConnectionStatusChanged(&conn_handler).ok();

        // Attach ValueChanged handler BEFORE writing CCCD so early notifications are never missed.
        let tx_notify = self.event_tx.clone();
        let addr_for_cb = addr_norm.clone();
        let value_handler = TypedEventHandler::<GattCharacteristic, GattValueChangedEventArgs>::new(
            move |_sender, args| {
                let Some(args) = args.as_ref() else {
                    return Ok(());
                };
                if let Ok(buf) = args.CharacteristicValue() {
                    if let Ok(bytes) = ibuffer_to_vec(&buf) {
                        if !bytes.is_empty()
                            && bytes.len() <= MAX_GATT_WRITE_BYTES
                            && tx_notify
                                .try_send(BleRuntimeEvent::NotificationReceived {
                                    address: addr_for_cb.clone(),
                                    payload: bytes,
                                })
                                .is_err()
                        {
                            let _ = tx_notify.try_send(BleRuntimeEvent::Error {
                                stage: "gatt_notify_rx".to_string(),
                                message: format!(
                                    "BLE data event queue full; dropped notification from {}",
                                    addr_for_cb
                                ),
                            });
                        }
                    }
                }
                Ok(())
            },
        );
        let value_changed_token = characteristic.ValueChanged(&value_handler).map_err(|e| {
            if let Some(tok) = conn_status_token {
                let _ = device.RemoveConnectionStatusChanged(tok);
            }
            format!("Failed attaching ValueChanged handler: {}", e)
        })?;

        let cccd_status = characteristic
            .WriteClientCharacteristicConfigurationDescriptorAsync(
                GattClientCharacteristicConfigurationDescriptorValue::Notify,
            )
            .map_err(|e| {
                let _ = characteristic.RemoveValueChanged(value_changed_token);
                if let Some(tok) = conn_status_token {
                    let _ = device.RemoveConnectionStatusChanged(tok);
                }
                format!("Failed starting CCCD Notify write: {}", e)
            })?
            .get()
            .map_err(|e| {
                let _ = characteristic.RemoveValueChanged(value_changed_token);
                if let Some(tok) = conn_status_token {
                    let _ = device.RemoveConnectionStatusChanged(tok);
                }
                format!("CCCD Notify subscription failed: {}", e)
            })?;
        if cccd_status != GattCommunicationStatus::Success {
            let _ = characteristic.RemoveValueChanged(value_changed_token);
            if let Some(tok) = conn_status_token {
                let _ = device.RemoveConnectionStatusChanged(tok);
            }
            return Err(format!(
                "CCCD Notify subscription rejected with status {:?} on {}",
                cccd_status, addr_norm
            ));
        }

        self.central_links.insert(
            addr_norm.clone(),
            ActiveCentralLink {
                device,
                _session: gatt_session,
                characteristic,
                value_changed_token,
                conn_status_token,
                mtu,
                write_mode,
            },
        );
        let _ = self.event_tx.try_send(BleRuntimeEvent::PeerConnected {
            address: addr_norm,
            mtu,
            write_mode: write_mode.as_str().to_string(),
        });
        Ok((mtu, write_mode))
    }

    pub fn disconnect_peer(&mut self, address: &str) {
        let addr_norm = address.trim().to_ascii_uppercase();
        if let Some(link) = self.central_links.remove(&addr_norm) {
            if let Some(tok) = link.conn_status_token {
                let _ = link.device.RemoveConnectionStatusChanged(tok);
            }
            let _ = link
                .characteristic
                .RemoveValueChanged(link.value_changed_token);
            let _ = link
                .characteristic
                .WriteClientCharacteristicConfigurationDescriptorAsync(
                    GattClientCharacteristicConfigurationDescriptorValue::None,
                );
            drop(link._session);
            drop(link.device);
            let _ = self.event_tx.try_send(BleRuntimeEvent::PeerDisconnected {
                address: addr_norm,
                reason: "disconnected".to_string(),
            });
        }
    }

    pub fn write_peer(&self, address: &str, data: &[u8]) -> Result<(), String> {
        let addr_norm = address.trim().to_ascii_uppercase();
        let link = self
            .central_links
            .get(&addr_norm)
            .ok_or_else(|| format!("Peer {} is not connected via native WinRT GATT", addr_norm))?;
        let buffer = slice_to_ibuffer(data)?;
        let option = match link.write_mode {
            BleWriteMode::WriteWithoutResponse => GattWriteOption::WriteWithoutResponse,
            BleWriteMode::WriteWithResponse => GattWriteOption::WriteWithResponse,
        };
        let result = link
            .characteristic
            .WriteValueWithResultAndOptionAsync(&buffer, option)
            .map_err(|e| format!("WriteValueWithResultAndOptionAsync failed: {}", e))?
            .get()
            .map_err(|e| format!("GATT write failed for {}: {}", addr_norm, e))?;
        if result.Status().ok() != Some(GattCommunicationStatus::Success) {
            return Err(format!(
                "GATT write returned status {:?} for {}",
                result.Status().ok(),
                addr_norm
            ));
        }
        Ok(())
    }

    /// Start native Windows WinRT GATT Peripheral server AND decoupled optional
    /// companion manufacturer advertisement.
    ///
    /// Preserves exact WinRT GATT failure state (including status 3 / Aborted)
    /// across subsequent telemetry queries instead of collapsing failures to
    /// `"Stopped"`.
    ///
    /// Returns `(gatt_active, companion_active, gatt_status_text, companion_status_text)`.
    pub fn start_peripheral(&mut self) -> Result<(bool, bool, String, String), String> {
        if self.peripheral.is_some() {
            let diag = self.peripheral_diagnostics();
            return Ok((
                diag.gatt_advertising_active,
                diag.companion_advertising_active,
                diag.gatt_advertisement_status,
                diag.companion_advertisement_status,
            ));
        }

        // Stop any stale companion publisher before starting a fresh attempt.
        if let Some(pub_) = self.companion_publisher.take() {
            let _ = pub_.Stop();
        }
        self.peripheral_diag = PeripheralDiagnostics {
            init_state: "Starting".to_string(),
            gatt_advertisement_status: "Starting".to_string(),
            companion_advertisement_status: "Inactive".to_string(),
            last_diagnostic_timestamp: now_unix_seconds(),
            ..PeripheralDiagnostics::default()
        };

        let service_guid = guid_from_u128(BITCHAT_SERVICE_UUID_U128);
        let create_op = match GattServiceProvider::CreateAsync(service_guid) {
            Ok(op) => op,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("GattServiceProvider::CreateAsync failed: {}", e);
                return Err(self.record_peripheral_failure(
                    "gatt_service_create",
                    "winrt.GattServiceProvider.CreateAsync",
                    format!("Failed — CreateAsync ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };
        let create_result = match create_op.get() {
            Ok(res) => res,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("GattServiceProvider creation error: {}", e);
                return Err(self.record_peripheral_failure(
                    "gatt_service_create",
                    "winrt.GattServiceProvider.CreateAsync",
                    format!("Failed — Creation error ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };

        let err_code = match create_result.Error() {
            Ok(code) => code,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("Failed checking GattServiceProvider error: {}", e);
                return Err(self.record_peripheral_failure(
                    "gatt_service_create",
                    "winrt.GattServiceProvider.CreateAsync",
                    format!("Failed — Error check ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };
        if err_code != BluetoothError::Success {
            let msg = format!(
                "GattServiceProvider creation rejected (BluetoothError={})",
                err_code.0
            );
            return Err(self.record_peripheral_failure(
                "gatt_service_create",
                "winrt.GattServiceProvider.create_async",
                format!("Failed — BluetoothError {}", err_code.0),
                msg,
                Some(err_code.0),
                None,
            ));
        }
        let provider = match create_result.ServiceProvider() {
            Ok(p) => p,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("Failed retrieving GattServiceProvider: {}", e);
                return Err(self.record_peripheral_failure(
                    "gatt_service_create",
                    "winrt.GattServiceProvider",
                    format!("Failed — ServiceProvider ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };
        let service = match provider.Service() {
            Ok(s) => s,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("Failed retrieving GattLocalService: {}", e);
                return Err(self.record_peripheral_failure(
                    "gatt_service_create",
                    "winrt.GattLocalService",
                    format!("Failed — LocalService ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };
        self.peripheral_diag.gatt_service_created = true;

        let params = match GattLocalCharacteristicParameters::new() {
            Ok(p) => p,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                let msg = format!("Failed creating GattLocalCharacteristicParameters: {}", e);
                return Err(self.record_peripheral_failure(
                    "characteristic_create",
                    "winrt.GattLocalCharacteristicParameters",
                    format!("Failed — Characteristic params ({})", hr),
                    msg,
                    None,
                    Some(hr),
                ));
            }
        };
        let props = GattCharacteristicProperties::Read
            | GattCharacteristicProperties::Write
            | GattCharacteristicProperties::WriteWithoutResponse
            | GattCharacteristicProperties::Notify;
        if let Err(e) = params.SetCharacteristicProperties(props) {
            let hr = format_winrt_hresult(&e);
            return Err(self.record_peripheral_failure(
                "characteristic_create",
                "winrt.GattLocalCharacteristicParameters",
                format!("Failed — Properties ({})", hr),
                format!("Failed setting characteristic properties: {}", e),
                None,
                Some(hr),
            ));
        }
        if let Err(e) = params.SetReadProtectionLevel(GattProtectionLevel::Plain) {
            let hr = format_winrt_hresult(&e);
            return Err(self.record_peripheral_failure(
                "characteristic_create",
                "winrt.GattLocalCharacteristicParameters",
                format!("Failed — ReadProtection ({})", hr),
                format!("Failed setting read protection level: {}", e),
                None,
                Some(hr),
            ));
        }
        if let Err(e) = params.SetWriteProtectionLevel(GattProtectionLevel::Plain) {
            let hr = format_winrt_hresult(&e);
            return Err(self.record_peripheral_failure(
                "characteristic_create",
                "winrt.GattLocalCharacteristicParameters",
                format!("Failed — WriteProtection ({})", hr),
                format!("Failed setting write protection level: {}", e),
                None,
                Some(hr),
            ));
        }

        let char_guid = guid_from_u128(BITCHAT_CHARACTERISTIC_UUID_U128);
        let char_op = match service.CreateCharacteristicAsync(char_guid, &params) {
            Ok(op) => op,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                return Err(self.record_peripheral_failure(
                    "characteristic_create",
                    "winrt.GattLocalService.CreateCharacteristicAsync",
                    format!("Failed — CreateCharacteristic ({})", hr),
                    format!("CreateCharacteristicAsync failed: {}", e),
                    None,
                    Some(hr),
                ));
            }
        };
        let char_result = match char_op.get() {
            Ok(res) => res,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                return Err(self.record_peripheral_failure(
                    "characteristic_create",
                    "winrt.GattLocalService.CreateCharacteristicAsync",
                    format!("Failed — Characteristic creation ({})", hr),
                    format!("Failed creating GattLocalCharacteristic: {}", e),
                    None,
                    Some(hr),
                ));
            }
        };
        if char_result.Error().ok() != Some(BluetoothError::Success) {
            let code = char_result.Error().ok().map(|c| c.0);
            return Err(self.record_peripheral_failure(
                "characteristic_create",
                "winrt.GattLocalService.CreateCharacteristicAsync",
                format!("Failed — BluetoothError {:?}", code),
                format!(
                    "CreateCharacteristicAsync rejected (BluetoothError={:?})",
                    char_result.Error().ok()
                ),
                code,
                None,
            ));
        }
        let characteristic = match char_result.Characteristic() {
            Ok(ch) => ch,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                return Err(self.record_peripheral_failure(
                    "characteristic_create",
                    "winrt.GattLocalCharacteristic",
                    format!("Failed — Characteristic access ({})", hr),
                    format!("Failed accessing GattLocalCharacteristic: {}", e),
                    None,
                    Some(hr),
                ));
            }
        };
        self.peripheral_diag.characteristic_created = true;

        // Attach WriteRequested handler with strict payload size bounds and
        // explicit ATT protocol error responses on oversize or backpressure.
        let tx_write = self.event_tx.clone();
        let write_handler =
            TypedEventHandler::<GattLocalCharacteristic, GattWriteRequestedEventArgs>::new(
                move |_sender, args| {
                    let Some(args) = args.as_ref() else {
                        return Ok(());
                    };
                    let deferral = args.GetDeferral().ok();
                    let client_id = args
                        .Session()
                        .ok()
                        .and_then(|s| s.DeviceId().ok())
                        .and_then(|d| d.Id().ok())
                        .map(|h| h.to_string())
                        .unwrap_or_else(|| "winrt_client".to_string());
                    if let Ok(req_op) = args.GetRequestAsync() {
                        if let Ok(req) = req_op.get() {
                            let needs_resp =
                                req.Option().ok() == Some(GattWriteOption::WriteWithResponse);
                            let mut protocol_err: Option<u8> = None;
                            if let Ok(buf) = req.Value() {
                                let raw_len = buf.Length().unwrap_or(0) as usize;
                                if raw_len > MAX_GATT_WRITE_BYTES {
                                    protocol_err =
                                        GattProtocolError::InvalidAttributeValueLength().ok();
                                } else if raw_len > 0 {
                                    if let Ok(bytes) = ibuffer_to_vec(&buf) {
                                        if tx_write
                                            .try_send(BleRuntimeEvent::ServerWriteReceived {
                                                client_id: client_id.clone(),
                                                payload: bytes,
                                            })
                                            .is_err()
                                        {
                                            protocol_err =
                                                GattProtocolError::InsufficientResources().ok();
                                        }
                                    }
                                }
                            }
                            if needs_resp {
                                if let Some(code) = protocol_err {
                                    let _ = req.RespondWithProtocolError(code);
                                } else {
                                    let _ = req.Respond();
                                }
                            }
                        }
                    }
                    if let Some(d) = deferral {
                        let _ = d.Complete();
                    }
                    Ok(())
                },
            );
        let write_token = match characteristic.WriteRequested(&write_handler) {
            Ok(tok) => Some(tok),
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                return Err(self.record_peripheral_failure(
                    "characteristic_create",
                    "winrt.GattLocalCharacteristic.WriteRequested",
                    format!("Failed — WriteRequested handler ({})", hr),
                    format!("Failed attaching WriteRequested handler: {}", e),
                    None,
                    Some(hr),
                ));
            }
        };

        // Attach ReadRequested handler (Security: never echo another peer's last
        // written or notified handshake/ciphertext bytes to unauthenticated readers).
        let read_handler =
            TypedEventHandler::<GattLocalCharacteristic, GattReadRequestedEventArgs>::new(
                move |_sender, args| {
                    let Some(args) = args.as_ref() else {
                        return Ok(());
                    };
                    let deferral = args.GetDeferral().ok();
                    if let Ok(req_op) = args.GetRequestAsync() {
                        if let Ok(req) = req_op.get() {
                            if let Ok(buf) = slice_to_ibuffer(&[]) {
                                let _ = req.RespondWithValue(&buf);
                            }
                        }
                    }
                    if let Some(d) = deferral {
                        let _ = d.Complete();
                    }
                    Ok(())
                },
            );
        let read_token = characteristic.ReadRequested(&read_handler).ok();

        // Attach SubscribedClientsChanged handler (diffing against previous set and
        // capturing each subscribed client's negotiated MaxPduSize for MTU-safe notifies).
        let tx_sub = self.event_tx.clone();
        let prev_subscribers = Arc::new(Mutex::new(HashSet::<String>::new()));
        let sub_handler =
            TypedEventHandler::<GattLocalCharacteristic, windows::core::IInspectable>::new(
                move |sender, _args| {
                    let mut current_clients = HashMap::<String, Option<usize>>::new();
                    if let Some(ch) = sender.as_ref() {
                        if let Ok(clients) = ch.SubscribedClients() {
                            let count = clients.Size().unwrap_or(0);
                            for idx in 0..count {
                                if let Ok(client) = clients.GetAt(idx) {
                                    let session = client.Session().ok();
                                    let cid = session
                                        .as_ref()
                                        .and_then(|s| s.DeviceId().ok())
                                        .and_then(|d| d.Id().ok())
                                        .map(|h| h.to_string())
                                        .unwrap_or_else(|| format!("winrt_client_{}", idx));
                                    let mtu = session
                                        .as_ref()
                                        .and_then(|s| s.MaxPduSize().ok())
                                        .map(|p| (p as usize).max(MIN_BLE_MTU));
                                    current_clients.insert(cid, mtu);
                                }
                            }
                        }
                    }
                    let current_keys: HashSet<String> = current_clients.keys().cloned().collect();
                    if let Ok(mut prev) = prev_subscribers.lock() {
                        for cid in current_keys.difference(&prev) {
                            let _ = tx_sub.try_send(BleRuntimeEvent::ServerClientSubscribed {
                                client_id: cid.clone(),
                                mtu: current_clients.get(cid).copied().flatten(),
                            });
                        }
                        for cid in prev.difference(&current_keys) {
                            let _ = tx_sub.try_send(BleRuntimeEvent::ServerClientUnsubscribed {
                                client_id: cid.clone(),
                            });
                        }
                        *prev = current_keys;
                    }
                    Ok(())
                },
            );
        let sub_token = characteristic.SubscribedClientsChanged(&sub_handler).ok();

        // Attach AdvertisementStatusChanged handler capturing BOTH Status and BluetoothError.
        let tx_adv = self.event_tx.clone();
        let last_adv_error: Arc<Mutex<Option<BluetoothError>>> = Arc::new(Mutex::new(None));
        let last_adv_error_cb = Arc::clone(&last_adv_error);
        let adv_status_handler = TypedEventHandler::<
            GattServiceProvider,
            GattServiceProviderAdvertisementStatusChangedEventArgs,
        >::new(move |_sender, args| {
            if let Some(args) = args.as_ref() {
                let err_opt = args.Error().ok();
                if let Ok(mut guard) = last_adv_error_cb.lock() {
                    *guard = err_opt;
                }
                if let Ok(status) = args.Status() {
                    let active = matches!(
                        status,
                        GattServiceProviderAdvertisementStatus::Started
                            | GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData
                    );
                    let status_text = match err_opt {
                        Some(err) if err != BluetoothError::Success => format!(
                            "{} (BluetoothError={} / {})",
                            gatt_adv_status_label(status),
                            err.0,
                            bluetooth_error_label(err)
                        ),
                        _ => gatt_adv_status_label(status),
                    };
                    let _ = tx_adv.try_send(BleRuntimeEvent::AdvertisingStateChanged {
                        gatt_active: active,
                        companion_active: false,
                        status_text,
                    });
                }
            }
            Ok(())
        });
        let adv_status_token = provider
            .AdvertisementStatusChanged(&adv_status_handler)
            .ok();

        let adv_params = match GattServiceProviderAdvertisingParameters::new() {
            Ok(p) => p,
            Err(e) => {
                let hr = format_winrt_hresult(&e);
                return Err(self.record_peripheral_failure(
                    "gatt_advertising_start",
                    "winrt.GattServiceProviderAdvertisingParameters",
                    format!("Failed — Advertising params ({})", hr),
                    format!("Failed creating GATT advertising params: {}", e),
                    None,
                    Some(hr),
                ));
            }
        };
        if let Err(e) = adv_params.SetIsDiscoverable(true) {
            let hr = format_winrt_hresult(&e);
            return Err(self.record_peripheral_failure(
                "gatt_advertising_start",
                "winrt.GattServiceProviderAdvertisingParameters",
                format!("Failed — SetIsDiscoverable ({})", hr),
                format!("Failed setting IsDiscoverable: {}", e),
                None,
                Some(hr),
            ));
        }
        if let Err(e) = adv_params.SetIsConnectable(true) {
            let hr = format_winrt_hresult(&e);
            return Err(self.record_peripheral_failure(
                "gatt_advertising_start",
                "winrt.GattServiceProviderAdvertisingParameters",
                format!("Failed — SetIsConnectable ({})", hr),
                format!("Failed setting IsConnectable: {}", e),
                None,
                Some(hr),
            ));
        }

        if let Err(e) = provider.StartAdvertisingWithParameters(&adv_params) {
            let hr = format_winrt_hresult(&e);
            let _ = provider.StopAdvertising();
            if let Some(tok) = adv_status_token {
                let _ = provider.RemoveAdvertisementStatusChanged(tok);
            }
            if let Some(tok) = sub_token {
                let _ = characteristic.RemoveSubscribedClientsChanged(tok);
            }
            if let Some(tok) = read_token {
                let _ = characteristic.RemoveReadRequested(tok);
            }
            if let Some(tok) = write_token {
                let _ = characteristic.RemoveWriteRequested(tok);
            }
            return Err(self.record_peripheral_failure(
                "gatt_advertising_start",
                "winrt.GattServiceProvider.StartAdvertisingWithParameters",
                format!("Failed — StartAdvertising ({})", hr),
                format!("GattServiceProvider::StartAdvertising failed: {}", e),
                None,
                Some(hr),
            ));
        }

        // Wait up to 1500ms for WinRT asynchronous advertisement startup.
        // Empirically verified on Windows 11 (Build 26300, Intel Wireless Bluetooth):
        // WinRT frequently emits a transient `Aborted (3)` with `BluetoothError::Success (0)`
        // at +9..20ms during HCI controller arbitration before transitioning to
        // `Started (2)` at +23..120ms. Never tear down the provider on transient
        // `Aborted (Error=0)`; break early ONLY once `Started`/`StartedWithoutAllAdvertisementData`
        // is reached, or once a non-zero `BluetoothError` is confirmed.
        let mut gatt_status = provider
            .AdvertisementStatus()
            .unwrap_or(GattServiceProviderAdvertisementStatus::Stopped);
        for tick in 0..150 {
            if matches!(
                gatt_status,
                GattServiceProviderAdvertisementStatus::Started
                    | GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData
            ) {
                break;
            }
            if gatt_status == GattServiceProviderAdvertisementStatus::Aborted && tick >= 20 {
                let observed_err = last_adv_error.lock().ok().and_then(|g| *g);
                if matches!(observed_err, Some(err) if err != BluetoothError::Success) {
                    break;
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(10));
            gatt_status = provider
                .AdvertisementStatus()
                .unwrap_or(GattServiceProviderAdvertisementStatus::Stopped);
        }
        let gatt_status_text = gatt_adv_status_label(gatt_status);
        let gatt_active = matches!(
            gatt_status,
            GattServiceProviderAdvertisementStatus::Started
                | GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData
        );

        // Decoupled OPTIONAL companion manufacturer advertisement publisher.
        let (companion_publisher, companion_active, companion_status_text) =
            self.try_start_companion_publisher(gatt_active);
        self.companion_publisher = companion_publisher;
        self.peripheral_diag.companion_advertising_active = companion_active;
        self.peripheral_diag.companion_advertisement_status = companion_status_text.clone();

        if !gatt_active {
            let observed_err = last_adv_error.lock().ok().and_then(|g| *g);
            let _ = provider.StopAdvertising();
            if let Some(tok) = adv_status_token {
                let _ = provider.RemoveAdvertisementStatusChanged(tok);
            }
            if let Some(tok) = sub_token {
                let _ = characteristic.RemoveSubscribedClientsChanged(tok);
            }
            if let Some(tok) = read_token {
                let _ = characteristic.RemoveReadRequested(tok);
            }
            if let Some(tok) = write_token {
                let _ = characteristic.RemoveWriteRequested(tok);
            }
            let err_suffix = match observed_err {
                Some(err) => format!(
                    " [BluetoothError={} ({})]",
                    err.0,
                    bluetooth_error_label(err)
                ),
                None => String::new(),
            };
            let short_status = if gatt_status == GattServiceProviderAdvertisementStatus::Aborted {
                format!("Failed — Windows status 3 (Aborted){}", err_suffix)
            } else {
                format!(
                    "Failed — Windows status {} ({}){}",
                    gatt_status.0, gatt_status_text, err_suffix
                )
            };
            let err_msg = format!(
                "Windows GATT Service Provider failed to advertise: {}{}",
                gatt_status_text, err_suffix
            );
            return Err(self.record_peripheral_failure(
                "gatt_advertising_start",
                "winrt.GattServiceProviderAdvertisementStatus",
                short_status,
                err_msg,
                Some(gatt_status.0),
                None,
            ));
        }

        self.peripheral_diag.init_state = "Active".to_string();
        self.peripheral_diag.gatt_advertising_active = true;
        self.peripheral_diag.gatt_advertisement_status = gatt_status_text.clone();
        self.peripheral_diag.last_gatt_error = None;
        self.peripheral_diag.last_gatt_error_code = None;
        self.peripheral_diag.last_gatt_hresult = None;
        self.peripheral_diag.last_gatt_stage = None;
        self.peripheral_diag.last_gatt_error_source = None;
        self.peripheral_diag.last_diagnostic_timestamp = now_unix_seconds();

        self.peripheral = Some(PeripheralRuntime {
            provider,
            characteristic,
            write_token,
            read_token,
            sub_token,
            adv_status_token,
            last_adv_error,
            gatt_active,
            gatt_status_text: gatt_status_text.clone(),
        });

        Ok((
            gatt_active,
            companion_active,
            gatt_status_text,
            companion_status_text,
        ))
    }

    fn try_start_companion_publisher(
        &self,
        gatt_active: bool,
    ) -> (Option<BluetoothLEAdvertisementPublisher>, bool, String) {
        let gatt_suffix = if gatt_active {
            " — GATT service remains active"
        } else {
            ""
        };
        let peer_bytes: Option<Vec<u8>> = if self.local_peer_id_hex.len() == 16 {
            (0..8)
                .map(|i| u8::from_str_radix(&self.local_peer_id_hex[i * 2..i * 2 + 2], 16).ok())
                .collect()
        } else {
            None
        };
        let payload = match encode_ble_manufacturer_payload_bytes(
            &bitchat_service_uuid_bytes(),
            peer_bytes.as_deref(),
        ) {
            Ok(p) => p,
            Err(e) => {
                return (
                    None,
                    false,
                    format!("Unavailable (payload encode error: {})", e),
                );
            }
        };

        let adv = match BluetoothLEAdvertisement::new() {
            Ok(a) => a,
            Err(e) => {
                return (
                    None,
                    false,
                    format!("Inactive (BluetoothLEAdvertisement::new failed: {})", e),
                );
            }
        };

        let mfg = match BluetoothLEManufacturerData::new() {
            Ok(m) => m,
            Err(e) => {
                return (
                    None,
                    false,
                    format!("Inactive (ManufacturerData init failed: {})", e),
                );
            }
        };
        if let Err(e) = mfg.SetCompanyId(BITCHAT_MANUFACTURER_ID) {
            return (
                None,
                false,
                format!("Inactive (SetCompanyId failed: {})", e),
            );
        }
        let buf = match slice_to_ibuffer(&payload) {
            Ok(b) => b,
            Err(e) => {
                return (None, false, format!("Inactive ({})", e));
            }
        };
        if let Err(e) = mfg.SetData(&buf) {
            return (None, false, format!("Inactive (SetData failed: {})", e));
        }
        if let Ok(mfg_list) = adv.ManufacturerData() {
            let _ = mfg_list.Append(&mfg);
        }

        // Do NOT append LocalName when ManufacturerData is already 26B (30B AD total);
        // exceeding the 31-byte legacy BLE advertisement limit causes WinRT E_INVALIDARG (0x80070057).
        let publisher = match BluetoothLEAdvertisementPublisher::Create(&adv) {
            Ok(p) => p,
            Err(e) => {
                return (
                    None,
                    false,
                    format!("Failed (Publisher::Create error: {}{})", e, gatt_suffix),
                );
            }
        };

        if let Err(e) = publisher.Start() {
            let _ = publisher.Stop();
            return (
                None,
                false,
                format!("Failed (Publisher::Start error: {}{})", e, gatt_suffix),
            );
        }

        let mut pub_status = publisher
            .Status()
            .unwrap_or(BluetoothLEAdvertisementPublisherStatus::Stopped);
        for _ in 0..40 {
            if !matches!(
                pub_status,
                BluetoothLEAdvertisementPublisherStatus::Created
                    | BluetoothLEAdvertisementPublisherStatus::Waiting
            ) {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(10));
            pub_status = publisher
                .Status()
                .unwrap_or(BluetoothLEAdvertisementPublisherStatus::Stopped);
        }
        let label = publisher_status_label(pub_status);
        let active = pub_status == BluetoothLEAdvertisementPublisherStatus::Started;
        if !active {
            let _ = publisher.Stop();
            return (None, false, format!("{}{}", label, gatt_suffix));
        }

        (Some(publisher), true, format!("Active ({})", label))
    }

    /// Send a GATT notification strictly to ONE subscribed peripheral client,
    /// verifying `GattCommunicationStatus::Success` rather than broadcasting
    /// unicast handshake or encrypted DM traffic to unrelated subscribers.
    pub fn notify_client(&self, client_id: &str, data: &[u8]) -> Result<bool, String> {
        let p = self
            .peripheral
            .as_ref()
            .ok_or_else(|| "Windows GATT Peripheral server is not running".to_string())?;
        let clients = p
            .characteristic
            .SubscribedClients()
            .map_err(|e| format!("Failed querying SubscribedClients: {}", e))?;
        let count = clients.Size().unwrap_or(0);
        let mut matched_client = None;
        for idx in 0..count {
            if let Ok(client) = clients.GetAt(idx) {
                let cid = client
                    .Session()
                    .ok()
                    .and_then(|s| s.DeviceId().ok())
                    .and_then(|d| d.Id().ok())
                    .map(|h| h.to_string())
                    .unwrap_or_else(|| format!("winrt_client_{}", idx));
                if cid.eq_ignore_ascii_case(client_id) {
                    matched_client = Some(client);
                    break;
                }
            }
        }
        let Some(target) = matched_client else {
            return Err(format!(
                "Subscribed GATT client '{}' is not connected",
                client_id
            ));
        };
        let buf = slice_to_ibuffer(data)?;
        let res = p
            .characteristic
            .NotifyValueForSubscribedClientAsync(&buf, &target)
            .map_err(|e| format!("NotifyValueForSubscribedClientAsync failed: {}", e))?
            .get()
            .map_err(|e| format!("Targeted GATT notification delivery error: {}", e))?;
        let status = res.Status().ok();
        if status != Some(GattCommunicationStatus::Success) {
            return Err(format!(
                "Targeted GATT notification to '{}' failed with status {:?}",
                client_id, status
            ));
        }
        Ok(true)
    }

    pub fn notify_clients(&self, data: &[u8]) -> Result<usize, String> {
        let p = self
            .peripheral
            .as_ref()
            .ok_or_else(|| "Windows GATT Peripheral server is not running".to_string())?;
        let buf = slice_to_ibuffer(data)?;
        let results = p
            .characteristic
            .NotifyValueAsync(&buf)
            .map_err(|e| format!("NotifyValueAsync failed: {}", e))?
            .get()
            .map_err(|e| format!("GATT notification delivery error: {}", e))?;
        let total = results.Size().unwrap_or(0) as usize;
        let mut succeeded = 0usize;
        for idx in 0..total {
            if let Ok(item) = results.GetAt(idx as u32) {
                if item.Status().ok() == Some(GattCommunicationStatus::Success) {
                    succeeded += 1;
                }
            }
        }
        if total > 0 && succeeded == 0 {
            return Err(format!(
                "GATT NotifyValueAsync failed for all {} subscribed client(s)",
                total
            ));
        }
        Ok(succeeded)
    }

    pub fn stop_peripheral(&mut self) {
        if let Some(pub_) = self.companion_publisher.take() {
            let _ = pub_.Stop();
        }
        if let Some(p) = self.peripheral.take() {
            if let Some(tok) = p.adv_status_token {
                let _ = p.provider.RemoveAdvertisementStatusChanged(tok);
            }
            if let Some(tok) = p.sub_token {
                let _ = p.characteristic.RemoveSubscribedClientsChanged(tok);
            }
            if let Some(tok) = p.read_token {
                let _ = p.characteristic.RemoveReadRequested(tok);
            }
            if let Some(tok) = p.write_token {
                let _ = p.characteristic.RemoveWriteRequested(tok);
            }
            let _ = p.provider.StopAdvertising();
        }
        self.peripheral_diag.gatt_advertising_active = false;
        self.peripheral_diag.companion_advertising_active = false;
        self.peripheral_diag.companion_advertisement_status = "Inactive".to_string();
        if self.peripheral_diag.init_state != "Failed" {
            self.peripheral_diag.init_state = "Stopped".to_string();
            self.peripheral_diag.gatt_advertisement_status = "Stopped".to_string();
        }
    }

    pub fn peripheral_diagnostics(&self) -> PeripheralDiagnostics {
        let mut diag = self.peripheral_diag.clone();
        if let Some(p) = &self.peripheral {
            if let Ok(status) = p.provider.AdvertisementStatus() {
                let live_active = matches!(
                    status,
                    GattServiceProviderAdvertisementStatus::Started
                        | GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData
                );
                diag.gatt_advertising_active = live_active;
                if live_active {
                    diag.init_state = "Active".to_string();
                    diag.gatt_advertisement_status = gatt_adv_status_label(status);
                } else if status == GattServiceProviderAdvertisementStatus::Aborted {
                    let observed_err = p.last_adv_error.lock().ok().and_then(|g| *g);
                    let err_suffix = match observed_err {
                        Some(err) => format!(
                            " [BluetoothError={} ({})]",
                            err.0,
                            bluetooth_error_label(err)
                        ),
                        None => String::new(),
                    };
                    diag.init_state = "Failed".to_string();
                    diag.gatt_advertisement_status =
                        format!("Failed — Windows status 3 (Aborted){}", err_suffix);
                    diag.last_gatt_error_code = Some(status.0);
                    diag.last_gatt_stage = Some("gatt_advertising_start".to_string());
                    diag.last_gatt_error_source =
                        Some("winrt.GattServiceProviderAdvertisementStatus".to_string());
                    if diag.last_gatt_error.is_none() {
                        diag.last_gatt_error = Some(format!(
                            "Windows GATT Service Provider failed to advertise: {}{}",
                            gatt_adv_status_label(status),
                            err_suffix
                        ));
                    }
                } else {
                    diag.gatt_advertisement_status = gatt_adv_status_label(status);
                }
            } else {
                diag.gatt_advertising_active = p.gatt_active;
                diag.gatt_advertisement_status = p.gatt_status_text.clone();
            }
        }
        if let Some(pub_) = &self.companion_publisher {
            if let Ok(st) = pub_.Status() {
                let active = st == BluetoothLEAdvertisementPublisherStatus::Started;
                diag.companion_advertising_active = active;
                diag.companion_advertisement_status = if active {
                    format!("Active ({})", publisher_status_label(st))
                } else {
                    publisher_status_label(st)
                };
            }
        }
        diag
    }

    pub fn peripheral_status(&self) -> (bool, bool, String, String) {
        let diag = self.peripheral_diagnostics();
        (
            diag.gatt_advertising_active,
            diag.companion_advertising_active,
            diag.gatt_advertisement_status,
            diag.companion_advertisement_status,
        )
    }

    pub fn shutdown(&mut self) {
        self.stop_scan();
        let addrs: Vec<String> = self.central_links.keys().cloned().collect();
        for addr in addrs {
            self.disconnect_peer(&addr);
        }
        self.stop_peripheral();
    }
}
