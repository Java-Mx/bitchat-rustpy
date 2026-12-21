//! Authoritative Native Rust BLE Transport Manager (`NativeBleTransportManager`).
//!
//! Coordinates platform-native BLE backends (Windows WinRT, Linux BlueZ D-Bus,
//! macOS CoreBluetooth probe) on a GIL-free Tokio runtime, owns the authoritative
//! peer/connection registry, bounded event channel, and redacted 20-step
//! BLE-to-Noise progression trace.

use std::collections::VecDeque;
use std::sync::{Arc, Mutex};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyBytes, PyDict};
#[cfg(target_os = "linux")]
use tokio::runtime::Runtime;
use tokio::sync::mpsc;

#[cfg(feature = "python")]
type PyBleEventTuple = (String, String, String, Option<Py<PyBytes>>);
type PyDiscoveredPeerTuple = (
    String,
    String,
    Option<String>,
    i16,
    Vec<String>,
    f64,
    String,
);

/// Pure-Rust BLE telemetry snapshot for direct Rust consumers (CLI, TUI, tests).
#[derive(Debug, Clone, Default)]
pub struct BleTelemetrySnapshot {
    pub backend_name: String,
    pub rust_ble_active: bool,
    pub native_runtime_supported: bool,
    pub native_adapter_probed: bool,
    pub scanning_active: bool,
    pub peripheral_active: bool,
    pub peripheral_failed: bool,
    pub overall_ble_status: String,
    pub adapter_present: bool,
    pub adapter_name: String,
    pub adapter_state: String,
    pub central_supported: bool,
    pub peripheral_supported: bool,
    pub central_status: String,
    pub peripheral_status: String,
    pub peripheral_error: Option<String>,
    pub failed_stage: Option<String>,
    pub error_code: Option<i32>,
    pub hresult: Option<String>,
    pub discovered_peers_count: usize,
    pub connected_central_count: usize,
    pub connected_server_clients_count: usize,
    pub active_mtu: usize,
    pub packets_sent: u64,
    pub packets_received: u64,
    pub last_error: Option<String>,
    pub diagnostic_detail: String,
}

use crate::ble::advertisement::compute_ble_write_chunk_size;
use crate::ble::connection::BlePeerRegistry;
use crate::ble::types::{
    now_unix_seconds, BleAdapterSnapshot, BleDiagnosticEntry, BleDiscoveredPeer, BleRuntimeEvent,
    BleWriteMode, PeripheralDiagnostics, DEFAULT_BLE_MTU, MAX_BLE_DISCOVERY_EVENTS, MAX_BLE_EVENTS,
    MAX_DIAGNOSTIC_TRACE, MIN_BLE_MTU,
};
#[cfg(feature = "python")]
use crate::ble::types::{BITCHAT_CHARACTERISTIC_UUID_STR, BITCHAT_SERVICE_UUID_STR};
use crate::errors::CoreError;

#[cfg(target_os = "linux")]
use crate::ble::linux_bluez::{probe_linux_adapter_async, LinuxBluezBackend};
#[cfg(target_os = "macos")]
use crate::ble::macos_corebt::{probe_macos_adapter, MacosBleBackend};
#[cfg(target_os = "windows")]
use crate::ble::windows_winrt::{probe_windows_adapter, WindowsBleBackend};

#[cfg(target_os = "linux")]
fn ble_runtime() -> Result<&'static Runtime, String> {
    crate::runtime::shared_runtime().map_err(|e| e.message)
}

/// Probe the host's native Bluetooth hardware adapter & radio state without holding the GIL.
pub fn probe_native_adapter_sync() -> BleAdapterSnapshot {
    #[cfg(target_os = "windows")]
    {
        probe_windows_adapter()
    }
    #[cfg(target_os = "linux")]
    {
        match ble_runtime() {
            Ok(rt) => rt.block_on(probe_linux_adapter_async()),
            Err(e) => BleAdapterSnapshot::unavailable("Linux BlueZ D-Bus (Rust native zbus)", e),
        }
    }
    #[cfg(target_os = "macos")]
    {
        probe_macos_adapter()
    }
    #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
    {
        BleAdapterSnapshot::unavailable(
            "Unsupported Platform",
            "Native Rust BLE backend is not implemented for this operating system",
        )
    }
}

#[cfg(feature = "python")]
fn adapter_snapshot_to_pydict(py: Python<'_>, snap: &BleAdapterSnapshot) -> PyResult<Py<PyDict>> {
    let d = PyDict::new(py);
    d.set_item("platform_backend", &snap.platform_backend)?;
    d.set_item("adapter_present", snap.adapter_present)?;
    d.set_item("adapter_name", &snap.adapter_name)?;
    d.set_item("adapter_address", &snap.adapter_address)?;
    d.set_item("device_id", &snap.device_id)?;
    d.set_item("radio_state", &snap.radio_state)?;
    d.set_item("ble_supported", snap.ble_supported)?;
    d.set_item("central_supported", snap.central_supported)?;
    d.set_item("peripheral_supported", snap.peripheral_supported)?;
    d.set_item(
        "advertisement_offload_supported",
        snap.advertisement_offload_supported,
    )?;
    d.set_item(
        "secure_connections_supported",
        snap.secure_connections_supported,
    )?;
    d.set_item(
        "max_advertisement_data_length",
        snap.max_advertisement_data_length,
    )?;
    d.set_item("diagnostic_detail", &snap.diagnostic_detail)?;
    d.set_item("error_message", snap.error_message.as_deref())?;
    Ok(d.unbind())
}

/// Standalone GIL-free native BLE adapter probe returning a Python dictionary.
#[cfg(feature = "python")]
#[pyfunction]
pub fn probe_native_ble_adapter_raw(py: Python<'_>) -> PyResult<Py<PyDict>> {
    let snap = py.detach(probe_native_adapter_sync);
    adapter_snapshot_to_pydict(py, &snap)
}

enum PlatformBackendImpl {
    #[cfg(target_os = "windows")]
    Windows(WindowsBleBackend),
    #[cfg(target_os = "linux")]
    Linux(LinuxBluezBackend),
    #[cfg(target_os = "macos")]
    Macos(MacosBleBackend),
    #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
    Unsupported,
}

impl PlatformBackendImpl {
    fn new(
        event_tx: mpsc::Sender<BleRuntimeEvent>,
        discovery_tx: mpsc::Sender<BleRuntimeEvent>,
    ) -> Self {
        #[cfg(target_os = "windows")]
        {
            Self::Windows(WindowsBleBackend::new(event_tx, discovery_tx))
        }
        #[cfg(target_os = "linux")]
        {
            let _ = discovery_tx;
            Self::Linux(LinuxBluezBackend::new(event_tx))
        }
        #[cfg(target_os = "macos")]
        {
            let _ = discovery_tx;
            Self::Macos(MacosBleBackend::new(event_tx))
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (event_tx, discovery_tx);
            Self::Unsupported
        }
    }

    fn backend_label(&self) -> &'static str {
        #[cfg(target_os = "windows")]
        {
            "Windows WinRT (Rust native)"
        }
        #[cfg(target_os = "linux")]
        {
            "Linux BlueZ D-Bus (Rust native zbus)"
        }
        #[cfg(target_os = "macos")]
        {
            "macOS CoreBluetooth (Rust probe)"
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            "Unsupported Platform"
        }
    }

    fn set_identity(&mut self, peer_id_hex: &str) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        let _ = peer_id_hex;
    }

    fn start_scan(&mut self) -> Result<(), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.start_scan()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.start_scan())
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.start_scan()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            Err("Native BLE scanning is not supported on this platform".to_string())
        }
    }

    fn stop_scan(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.stop_scan();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.stop_scan());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.stop_scan();
        }
    }

    fn is_scanning(&self) -> bool {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.is_scanning()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.is_scanning()
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.is_scanning()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            false
        }
    }

    fn connect_peer(&mut self, address: &str) -> Result<(usize, BleWriteMode), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.connect_peer(address)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.connect_peer(address))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.connect_peer(address)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = address;
            Err("Native BLE connect not supported on this platform".to_string())
        }
    }

    fn disconnect_peer(&mut self, address: &str) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.disconnect_peer(address);
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.disconnect_peer(address));
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.disconnect_peer(address);
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        let _ = address;
    }

    fn write_peer(&self, address: &str, data: &[u8]) -> Result<(), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.write_peer(address, data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.write_peer(address, data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.write_peer(address, data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (address, data);
            Err("Native BLE write not supported on this platform".to_string())
        }
    }

    fn start_peripheral(&mut self) -> Result<(bool, bool, String, String), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.start_peripheral()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.start_peripheral())
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.start_peripheral()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            Err("Native BLE peripheral mode not supported on this platform".to_string())
        }
    }

    fn notify_client(&self, client_id: &str, data: &[u8]) -> Result<bool, String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.notify_client(client_id, data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.notify_client(client_id, data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.notify_client(client_id, data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (client_id, data);
            Err("Native BLE peripheral notify not supported on this platform".to_string())
        }
    }

    fn notify_clients(&self, data: &[u8]) -> Result<usize, String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.notify_clients(data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.notify_clients(data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.notify_clients(data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = data;
            Err("Native BLE peripheral notify not supported on this platform".to_string())
        }
    }

    fn stop_peripheral(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.stop_peripheral();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.stop_peripheral());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.stop_peripheral();
        }
    }

    fn supports_native_runtime(&self) -> bool {
        #[cfg(any(target_os = "windows", target_os = "linux"))]
        {
            true
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux")))]
        {
            false
        }
    }

    fn peripheral_diagnostics(&self) -> PeripheralDiagnostics {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            PeripheralDiagnostics {
                init_state: "Unsupported".to_string(),
                gatt_advertisement_status: "Unsupported".to_string(),
                companion_advertisement_status: "Unsupported".to_string(),
                ..PeripheralDiagnostics::default()
            }
        }
    }

    fn shutdown(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.shutdown();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.shutdown());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.shutdown();
        }
    }
}

struct SharedState {
    backend: PlatformBackendImpl,
    registry: BlePeerRegistry,
    local_peer_id: String,
    local_nickname: String,
    last_adapter: Option<BleAdapterSnapshot>,
    probe_completed: bool,
    native_runtime_initialized: bool,
    last_refresh_ts: f64,
    last_error: Option<String>,
    central_scan_error: Option<String>,
    packets_sent: u64,
    packets_received: u64,
    active_mtu: usize,
    diagnostics: VecDeque<BleDiagnosticEntry>,
}

/// Authoritative Native Rust BLE Transport Manager.
#[cfg_attr(feature = "python", pyclass(module = "bitchat._bitchat_core"))]
pub struct NativeBleTransportManager {
    state: Arc<Mutex<SharedState>>,
    event_rx: Arc<Mutex<mpsc::Receiver<BleRuntimeEvent>>>,
    discovery_rx: Arc<Mutex<mpsc::Receiver<BleRuntimeEvent>>>,
}

impl NativeBleTransportManager {
    fn push_diagnostic(
        state: &mut SharedState,
        stage: &str,
        peer: &str,
        status: &str,
        detail: &str,
    ) {
        if state.diagnostics.len() >= MAX_DIAGNOSTIC_TRACE {
            state.diagnostics.pop_front();
        }
        state.diagnostics.push_back(BleDiagnosticEntry {
            timestamp: now_unix_seconds(),
            stage: stage.to_string(),
            peer: peer.to_string(),
            status: status.to_string(),
            detail: detail.to_string(),
        });
    }

    pub fn new(local_peer_id: &str, local_nickname: &str) -> Self {
        let (tx, rx) = mpsc::channel(MAX_BLE_EVENTS);
        let (disc_tx, disc_rx) = mpsc::channel(MAX_BLE_DISCOVERY_EVENTS);
        let mut backend = PlatformBackendImpl::new(tx, disc_tx);
        backend.set_identity(local_peer_id);
        let mut diagnostics = VecDeque::with_capacity(32);
        diagnostics.push_back(BleDiagnosticEntry {
            timestamp: now_unix_seconds(),
            stage: "init".to_string(),
            peer: if local_peer_id.is_empty() {
                "local".to_string()
            } else {
                local_peer_id.chars().take(8).collect()
            },
            status: "ok".to_string(),
            detail: format!(
                "NativeBleTransportManager initialized ({}; nick_len={})",
                backend.backend_label(),
                local_nickname.len()
            ),
        });
        Self {
            state: Arc::new(Mutex::new(SharedState {
                backend,
                registry: BlePeerRegistry::default(),
                local_peer_id: local_peer_id.trim().to_ascii_lowercase(),
                local_nickname: local_nickname.to_string(),
                last_adapter: None,
                probe_completed: false,
                native_runtime_initialized: false,
                last_refresh_ts: 0.0,
                last_error: None,
                central_scan_error: None,
                packets_sent: 0,
                packets_received: 0,
                active_mtu: DEFAULT_BLE_MTU,
                diagnostics,
            })),
            event_rx: Arc::new(Mutex::new(rx)),
            discovery_rx: Arc::new(Mutex::new(disc_rx)),
        }
    }

    pub fn backend_name(&self) -> String {
        self.state
            .lock()
            .map(|s| s.backend.backend_label().to_string())
            .unwrap_or_else(|_| "Unknown".to_string())
    }

    pub fn supports_native_runtime(&self) -> bool {
        self.state
            .lock()
            .map(|s| s.backend.supports_native_runtime())
            .unwrap_or(false)
    }

    pub fn set_identity(&self, peer_id_hex: &str, nickname: &str) {
        if let Ok(mut s) = self.state.lock() {
            s.local_peer_id = peer_id_hex.trim().to_ascii_lowercase();
            s.local_nickname = nickname.to_string();
            s.backend.set_identity(peer_id_hex);
        }
    }

    pub fn probe_adapter_sync(&self) -> BleAdapterSnapshot {
        let snap = probe_native_adapter_sync();
        if let Ok(mut s) = self.state.lock() {
            s.last_adapter = Some(snap.clone());
            s.probe_completed = true;
            s.last_refresh_ts = now_unix_seconds();
            if let Some(err) = &snap.error_message {
                s.last_error = Some(err.clone());
            }
            Self::push_diagnostic(
                &mut s,
                "adapter_probe",
                "local",
                if snap.adapter_present && snap.radio_state == "On" {
                    "ok"
                } else {
                    "degraded"
                },
                &snap.diagnostic_detail,
            );
        }
        snap
    }

    pub fn start_scan_sync(&self) -> Result<(), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.start_scan();
        match &r {
            Ok(()) => {
                s.native_runtime_initialized = true;
                s.central_scan_error = None;
                Self::push_diagnostic(
                    &mut s,
                    "central_scan_start",
                    "local",
                    "ok",
                    "Native Rust BLE advertisement scanner started",
                );
            }
            Err(e) => {
                s.central_scan_error = Some(e.clone());
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "central_scan_start", "local", "error", e);
            }
        }
        r.map_err(CoreError::ble)
    }

    pub fn stop_scan_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.stop_scan();
            Self::push_diagnostic(
                &mut s,
                "central_scan_stop",
                "local",
                "ok",
                "Native Rust BLE advertisement scanner stopped",
            );
        }
    }

    pub fn is_scanning(&self) -> bool {
        self.state
            .lock()
            .map(|s| s.backend.is_scanning())
            .unwrap_or(false)
    }

    pub fn start_peripheral_sync(&self) -> Result<(bool, bool, String, String), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.start_peripheral();
        match &r {
            Ok((gatt_ok, adv_ok, gatt_msg, adv_msg)) => {
                s.native_runtime_initialized = true;
                Self::push_diagnostic(
                    &mut s,
                    "peripheral_start",
                    "local",
                    if *gatt_ok { "ok" } else { "degraded" },
                    &format!(
                        "GATT={} ({}); CompanionAdv={} ({})",
                        gatt_ok, gatt_msg, adv_ok, adv_msg
                    ),
                );
            }
            Err(e) => {
                s.native_runtime_initialized = true;
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "peripheral_start", "local", "error", e);
            }
        }
        r.map_err(CoreError::ble)
    }

    pub fn stop_peripheral_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.stop_peripheral();
            Self::push_diagnostic(
                &mut s,
                "peripheral_stop",
                "local",
                "ok",
                "Native Rust BLE peripheral GATT server stopped",
            );
        }
    }

    pub fn connect_peer_sync(&self, address: &str) -> Result<(usize, String), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.connect_peer(address);
        match &r {
            Ok((mtu, mode)) => {
                s.active_mtu = *mtu;
                s.registry
                    .connected_central
                    .insert(address.to_ascii_uppercase(), (*mtu, *mode));
                Self::push_diagnostic(
                    &mut s,
                    "gatt_connected",
                    address,
                    "ok",
                    &format!("Connected; MTU={}, write_mode={}", mtu, mode.as_str()),
                );
            }
            Err(e) => {
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "gatt_connect", address, "error", e);
            }
        }
        r.map(|(mtu, mode)| (mtu, mode.as_str().to_string()))
            .map_err(CoreError::ble)
    }

    pub fn disconnect_peer_sync(&self, address: &str) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.disconnect_peer(address);
            s.registry
                .connected_central
                .remove(&address.to_ascii_uppercase());
            Self::push_diagnostic(
                &mut s,
                "gatt_disconnected",
                address,
                "ok",
                "Disconnected central GATT link",
            );
        }
    }

    pub fn write_peer_sync(&self, address: &str, data: &[u8]) -> Result<(), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let mtu = s
            .registry
            .connected_central
            .get(&address.to_ascii_uppercase())
            .map(|(m, _)| *m)
            .unwrap_or(s.active_mtu);
        let chunk_size = compute_ble_write_chunk_size(mtu);
        for chunk in data.chunks(chunk_size) {
            s.backend
                .write_peer(address, chunk)
                .map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(())
    }

    pub fn notify_client_sync(&self, client_id: &str, data: &[u8]) -> Result<bool, CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let mtu = s
            .registry
            .server_clients
            .iter()
            .find(|(cid, _)| cid.eq_ignore_ascii_case(client_id))
            .map(|(_, m)| *m)
            .unwrap_or(MIN_BLE_MTU);
        let chunk_size = compute_ble_write_chunk_size(mtu);
        for chunk in data.chunks(chunk_size) {
            s.backend
                .notify_client(client_id, chunk)
                .map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(true)
    }

    pub fn notify_clients_sync(&self, data: &[u8]) -> Result<usize, CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let min_mtu = s
            .registry
            .server_clients
            .values()
            .copied()
            .min()
            .unwrap_or(MIN_BLE_MTU);
        let chunk_size = compute_ble_write_chunk_size(min_mtu);
        let mut last_count = 0usize;
        for chunk in data.chunks(chunk_size) {
            last_count = s.backend.notify_clients(chunk).map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(last_count)
    }

    pub fn is_central_peer_connected(&self, address: &str) -> bool {
        let norm = address.trim().to_ascii_uppercase();
        self.state
            .lock()
            .map(|s| s.registry.connected_central.contains_key(&norm))
            .unwrap_or(false)
    }

    pub fn is_server_client_connected(&self, client_id: &str) -> bool {
        self.state
            .lock()
            .map(|s| {
                s.registry
                    .server_clients
                    .keys()
                    .any(|cid| cid.eq_ignore_ascii_case(client_id))
            })
            .unwrap_or(false)
    }

    pub fn server_client_mtu(&self, client_id: &str) -> Option<usize> {
        self.state.lock().ok().and_then(|s| {
            s.registry
                .server_clients
                .iter()
                .find(|(cid, _)| cid.eq_ignore_ascii_case(client_id))
                .map(|(_, mtu)| *mtu)
        })
    }

    pub fn drain_events_rust(&self) -> Vec<BleRuntimeEvent> {
        let mut out = Vec::new();
        // Priority 1: drain all critical GATT data & lifecycle events first so
        // untrusted BLE advertisement traffic can never starve Noise handshakes.
        if let Ok(mut rx) = self.event_rx.lock() {
            while let Ok(ev) = rx.try_recv() {
                self.record_drained_event(&ev);
                out.push(ev);
            }
        }
        // Priority 2: drain bounded discovery events.
        if let Ok(mut disc_rx) = self.discovery_rx.lock() {
            while let Ok(ev) = disc_rx.try_recv() {
                self.record_drained_event(&ev);
                out.push(ev);
            }
        }
        out
    }

    fn record_drained_event(&self, ev: &BleRuntimeEvent) {
        match ev {
            BleRuntimeEvent::PeerDiscovered {
                address,
                name,
                peer_id,
                rssi,
                service_uuids,
                matched_by,
            } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry.upsert_discovered(BleDiscoveredPeer {
                        address: address.clone(),
                        name: name.clone(),
                        peer_id: peer_id.clone(),
                        rssi: *rssi,
                        service_uuids: service_uuids.clone(),
                        last_seen: now_unix_seconds(),
                        matched_by: matched_by.clone(),
                    });
                }
            }
            BleRuntimeEvent::PeerDisconnected { address, .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry
                        .connected_central
                        .remove(&address.to_ascii_uppercase());
                }
            }
            BleRuntimeEvent::NotificationReceived { .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.packets_received = s.packets_received.saturating_add(1);
                }
            }
            BleRuntimeEvent::ServerWriteReceived { client_id, .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.packets_received = s.packets_received.saturating_add(1);
                    s.registry
                        .server_clients
                        .entry(client_id.clone())
                        .or_insert(MIN_BLE_MTU);
                }
            }
            BleRuntimeEvent::ServerClientSubscribed { client_id, mtu } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry
                        .server_clients
                        .insert(client_id.clone(), mtu.unwrap_or(MIN_BLE_MTU));
                }
            }
            BleRuntimeEvent::ServerClientUnsubscribed { client_id } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry.server_clients.remove(client_id);
                }
            }
            BleRuntimeEvent::Error { stage, message } => {
                if let Ok(mut s) = self.state.lock() {
                    s.last_error = Some(message.clone());
                    Self::push_diagnostic(&mut s, stage, "local", "error", message);
                }
            }
            _ => {}
        }
    }

    pub fn telemetry_snapshot(&self) -> BleTelemetrySnapshot {
        let Ok(s) = self.state.lock() else {
            return BleTelemetrySnapshot {
                backend_name: "Unknown".to_string(),
                rust_ble_active: false,
                native_runtime_supported: false,
                native_adapter_probed: false,
                scanning_active: false,
                peripheral_active: false,
                peripheral_failed: false,
                overall_ble_status: "Unavailable".to_string(),
                adapter_present: false,
                adapter_name: "Unavailable".to_string(),
                adapter_state: "Not initialized".to_string(),
                central_supported: false,
                peripheral_supported: false,
                central_status: "Not initialized".to_string(),
                peripheral_status: "Not initialized".to_string(),
                peripheral_error: None,
                failed_stage: None,
                error_code: None,
                hresult: None,
                discovered_peers_count: 0,
                connected_central_count: 0,
                connected_server_clients_count: 0,
                active_mtu: DEFAULT_BLE_MTU,
                packets_sent: 0,
                packets_received: 0,
                last_error: None,
                diagnostic_detail: String::new(),
            };
        };
        let pdiag = s.backend.peripheral_diagnostics();
        let scanning = s.backend.is_scanning();
        let runtime_supported = s.backend.supports_native_runtime();
        let adapter = s.last_adapter.clone().unwrap_or_else(|| {
            BleAdapterSnapshot::unavailable(s.backend.backend_label(), "Adapter not yet probed")
        });
        let (central_status, peripheral_status, overall_status) = compute_role_status_labels(
            s.probe_completed,
            &adapter,
            scanning,
            s.central_scan_error.as_deref(),
            &pdiag,
        );
        let native_runtime_active = runtime_supported
            && (scanning
                || pdiag.gatt_advertising_active
                || !s.registry.connected_central.is_empty()
                || !s.registry.server_clients.is_empty());
        let rust_ble_active = runtime_supported
            && (s.probe_completed || s.native_runtime_initialized || native_runtime_active);

        BleTelemetrySnapshot {
            backend_name: s.backend.backend_label().to_string(),
            rust_ble_active,
            native_runtime_supported: runtime_supported,
            native_adapter_probed: s.probe_completed,
            scanning_active: scanning,
            peripheral_active: pdiag.gatt_advertising_active,
            peripheral_failed: pdiag.init_state == "Failed",
            overall_ble_status: overall_status,
            adapter_present: adapter.adapter_present,
            adapter_name: adapter.adapter_name.clone(),
            adapter_state: if s.probe_completed {
                adapter.radio_state.clone()
            } else {
                "Not initialized".to_string()
            },
            central_supported: adapter.central_supported,
            peripheral_supported: adapter.peripheral_supported,
            central_status,
            peripheral_status,
            peripheral_error: pdiag.last_gatt_error.clone(),
            failed_stage: pdiag.last_gatt_stage.clone(),
            error_code: pdiag.last_gatt_error_code,
            hresult: pdiag.last_gatt_hresult.clone(),
            discovered_peers_count: s.registry.discovered.len(),
            connected_central_count: s.registry.connected_central.len(),
            connected_server_clients_count: s.registry.server_clients.len(),
            active_mtu: s.active_mtu,
            packets_sent: s.packets_sent,
            packets_received: s.packets_received,
            last_error: s.last_error.clone(),
            diagnostic_detail: adapter.diagnostic_detail.clone(),
        }
    }

    pub fn discovered_peers_list(&self) -> Vec<PyDiscoveredPeerTuple> {
        self.state
            .lock()
            .map(|s| {
                s.registry
                    .discovered
                    .values()
                    .map(|p| {
                        (
                            p.address.clone(),
                            p.name.clone(),
                            p.peer_id.clone(),
                            p.rssi,
                            p.service_uuids.clone(),
                            p.last_seen,
                            p.matched_by.clone(),
                        )
                    })
                    .collect()
            })
            .unwrap_or_default()
    }

    pub fn connected_central_peers_list(&self) -> Vec<String> {
        self.state
            .lock()
            .map(|s| {
                let mut v: Vec<String> = s.registry.connected_central.keys().cloned().collect();
                v.sort();
                v
            })
            .unwrap_or_default()
    }

    pub fn shutdown_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.shutdown();
            s.registry.clear();
            Self::push_diagnostic(
                &mut s,
                "shutdown",
                "local",
                "ok",
                "Native Rust BLE transport shut down cleanly",
            );
        }
    }
}

/// Compute truthful Central/Peripheral/Overall operational status labels.
///
/// Always evaluates recorded runtime failures BEFORE hardware capability flags
/// so a failed GATT startup (e.g. Windows status 3 / Aborted) is never masked
/// as `"Idle (Supported)"` or `"Stopped"`.
pub fn compute_role_status_labels(
    probe_completed: bool,
    adapter: &BleAdapterSnapshot,
    scanning: bool,
    central_scan_error: Option<&str>,
    pdiag: &PeripheralDiagnostics,
) -> (String, String, String) {
    let radio_lower = adapter.radio_state.to_ascii_lowercase();
    let radio_disabled =
        adapter.adapter_present && matches!(radio_lower.as_str(), "off" | "disabled");
    let radio_on = adapter.adapter_present && radio_lower == "on";

    let central_status = if scanning {
        "Active (Scanning)".to_string()
    } else if let Some(err) = central_scan_error {
        format!("Failed — {}", err)
    } else if !probe_completed {
        "Not initialized".to_string()
    } else if !adapter.adapter_present {
        "Unavailable".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if !radio_on {
        "Unavailable".to_string()
    } else if adapter.central_supported {
        "Idle (Supported)".to_string()
    } else {
        "Not supported".to_string()
    };

    let peripheral_status = if pdiag.gatt_advertising_active {
        "Active (GATT Ready)".to_string()
    } else if pdiag.init_state == "Failed" {
        pdiag.gatt_advertisement_status.clone()
    } else if pdiag.init_state == "Unsupported" {
        "Not supported".to_string()
    } else if !probe_completed {
        "Not initialized".to_string()
    } else if !adapter.adapter_present {
        "Unavailable".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if !radio_on {
        "Unavailable".to_string()
    } else if !adapter.peripheral_supported {
        "Not supported".to_string()
    } else if pdiag.init_state == "Stopped" {
        "Stopped".to_string()
    } else {
        "Idle (Supported)".to_string()
    };

    let overall_status = if !probe_completed && !scanning && !pdiag.gatt_advertising_active {
        "Not initialized".to_string()
    } else if probe_completed && !adapter.adapter_present {
        "Unavailable (No Bluetooth adapter)".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if scanning && pdiag.gatt_advertising_active {
        "Operational (Central + Peripheral)".to_string()
    } else if scanning {
        "Operational (Central-only)".to_string()
    } else if pdiag.gatt_advertising_active {
        "Operational (Peripheral-only)".to_string()
    } else if pdiag.init_state == "Failed" && central_scan_error.is_some() {
        "Failed (No usable BLE role)".to_string()
    } else if radio_on {
        "Idle (Adapter ready)".to_string()
    } else {
        "Unavailable".to_string()
    };

    (central_status, peripheral_status, overall_status)
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeBleTransportManager {
    #[new]
    #[pyo3(signature = (local_peer_id="", local_nickname=""))]
    pub fn py_new(local_peer_id: &str, local_nickname: &str) -> Self {
        Self::new(local_peer_id, local_nickname)
    }

    #[pyo3(name = "backend_name")]
    pub fn py_backend_name(&self) -> String {
        self.backend_name()
    }

    #[pyo3(name = "supports_native_runtime")]
    pub fn py_supports_native_runtime(&self) -> bool {
        self.supports_native_runtime()
    }

    #[pyo3(name = "set_identity")]
    pub fn py_set_identity(&self, peer_id_hex: &str, nickname: &str) {
        self.set_identity(peer_id_hex, nickname);
    }

    /// Probe hardware Bluetooth adapter/radio without holding Python's GIL.
    pub fn probe_adapter(&self, py: Python<'_>) -> PyResult<Py<PyDict>> {
        let snap = py.detach(|| self.probe_adapter_sync());
        adapter_snapshot_to_pydict(py, &snap)
    }

    pub fn start_scan(&self, py: Python<'_>) -> PyResult<()> {
        py.detach(|| self.start_scan_sync()).map_err(Into::into)
    }

    pub fn stop_scan(&self, py: Python<'_>) {
        py.detach(|| self.stop_scan_sync());
    }

    #[pyo3(name = "is_scanning")]
    pub fn py_is_scanning(&self) -> bool {
        self.is_scanning()
    }

    pub fn start_peripheral(&self, py: Python<'_>) -> PyResult<(bool, bool, String, String)> {
        py.detach(|| self.start_peripheral_sync())
            .map_err(Into::into)
    }

    pub fn stop_peripheral(&self, py: Python<'_>) {
        py.detach(|| self.stop_peripheral_sync());
    }

    pub fn connect_peer(&self, py: Python<'_>, address: &str) -> PyResult<(usize, String)> {
        let addr_owned = address.to_string();
        py.detach(move || self.connect_peer_sync(&addr_owned))
            .map_err(Into::into)
    }

    pub fn disconnect_peer(&self, py: Python<'_>, address: &str) {
        let addr_owned = address.to_string();
        py.detach(move || self.disconnect_peer_sync(&addr_owned));
    }

    pub fn write_peer(&self, py: Python<'_>, address: &str, data: &[u8]) -> PyResult<()> {
        let addr_owned = address.to_string();
        let payload = data.to_vec();
        py.detach(move || self.write_peer_sync(&addr_owned, &payload))
            .map_err(Into::into)
    }

    pub fn notify_clients(&self, py: Python<'_>, data: &[u8]) -> PyResult<usize> {
        let payload = data.to_vec();
        py.detach(move || self.notify_clients_sync(&payload))
            .map_err(Into::into)
    }

    /// Drain pending native BLE runtime events without blocking.
    ///
    /// Each returned tuple is `(event_type, address_or_client, metadata_str, optional_bytes)`.
    pub fn drain_events<'py>(&self, py: Python<'py>) -> PyResult<Vec<PyBleEventTuple>> {
        let mut out = Vec::new();
        for ev in self.drain_events_rust() {
            match ev {
                BleRuntimeEvent::PeerDiscovered {
                    address,
                    name,
                    peer_id,
                    rssi,
                    matched_by,
                    ..
                } => {
                    let meta = format!(
                        "{}|{}|{}|{}",
                        name,
                        peer_id.unwrap_or_default(),
                        rssi,
                        matched_by
                    );
                    out.push(("peer_discovered".to_string(), address, meta, None));
                }
                BleRuntimeEvent::PeerConnected {
                    address,
                    mtu,
                    write_mode,
                } => {
                    out.push((
                        "peer_connected".to_string(),
                        address,
                        format!("{}|{}", mtu, write_mode),
                        None,
                    ));
                }
                BleRuntimeEvent::PeerDisconnected { address, reason } => {
                    out.push(("peer_disconnected".to_string(), address, reason, None));
                }
                BleRuntimeEvent::NotificationReceived { address, payload } => {
                    let b = PyBytes::new(py, &payload).unbind();
                    out.push(("notification".to_string(), address, String::new(), Some(b)));
                }
                BleRuntimeEvent::ServerWriteReceived { client_id, payload } => {
                    let b = PyBytes::new(py, &payload).unbind();
                    out.push((
                        "server_write".to_string(),
                        client_id,
                        String::new(),
                        Some(b),
                    ));
                }
                BleRuntimeEvent::ServerClientSubscribed { client_id, mtu } => {
                    out.push((
                        "server_subscribed".to_string(),
                        client_id,
                        mtu.map(|m| m.to_string()).unwrap_or_default(),
                        None,
                    ));
                }
                BleRuntimeEvent::ServerClientUnsubscribed { client_id } => {
                    out.push((
                        "server_unsubscribed".to_string(),
                        client_id,
                        String::new(),
                        None,
                    ));
                }
                BleRuntimeEvent::AdvertisingStateChanged {
                    gatt_active,
                    companion_active,
                    status_text,
                } => {
                    out.push((
                        "advertising_state".to_string(),
                        format!("{}:{}", gatt_active, companion_active),
                        status_text,
                        None,
                    ));
                }
                BleRuntimeEvent::Error { stage, message } => {
                    out.push(("error".to_string(), stage, message, None));
                }
            }
        }
        Ok(out)
    }

    pub fn record_diagnostic(&self, stage: &str, peer: &str, status: &str, detail: &str) {
        if let Ok(mut s) = self.state.lock() {
            Self::push_diagnostic(&mut s, stage, peer, status, detail);
        }
    }

    pub fn get_diagnostic_trace(&self) -> Vec<(f64, String, String, String, String)> {
        self.state
            .lock()
            .map(|s| {
                s.diagnostics
                    .iter()
                    .map(|e| {
                        (
                            e.timestamp,
                            e.stage.clone(),
                            e.peer.clone(),
                            e.status.clone(),
                            e.detail.clone(),
                        )
                    })
                    .collect()
            })
            .unwrap_or_default()
    }

    pub fn discovered_peers(&self) -> Vec<PyDiscoveredPeerTuple> {
        self.discovered_peers_list()
    }

    pub fn prune_stale_discovered(&self, max_age_seconds: f64) -> usize {
        self.state
            .lock()
            .map(|mut s| s.registry.prune_stale_discovered(max_age_seconds))
            .unwrap_or(0)
    }

    pub fn resolve_address(&self, target: &str) -> Option<String> {
        self.state
            .lock()
            .ok()
            .and_then(|s| s.registry.resolve_address(target))
    }

    pub fn connected_central_peers(&self) -> Vec<String> {
        self.connected_central_peers_list()
    }

    pub fn server_clients(&self) -> Vec<String> {
        self.state
            .lock()
            .map(|s| {
                let mut v: Vec<String> = s.registry.server_clients.iter().cloned().collect();
                v.sort();
                v
            })
            .unwrap_or_default()
    }

    /// Return a truthful, comprehensive BLE telemetry dictionary for UI & diagnostics.
    pub fn get_telemetry(&self, py: Python<'_>) -> PyResult<Py<PyDict>> {
        let d = PyDict::new(py);
        let Ok(s) = self.state.lock() else {
            return Ok(d.unbind());
        };
        let pdiag = s.backend.peripheral_diagnostics();
        let scanning = s.backend.is_scanning();
        let runtime_supported = s.backend.supports_native_runtime();
        let adapter = s.last_adapter.clone().unwrap_or_else(|| {
            BleAdapterSnapshot::unavailable(s.backend.backend_label(), "Adapter not yet probed")
        });
        let (central_status, peripheral_status, overall_status) = compute_role_status_labels(
            s.probe_completed,
            &adapter,
            scanning,
            s.central_scan_error.as_deref(),
            &pdiag,
        );
        let native_runtime_active = runtime_supported
            && (scanning
                || pdiag.gatt_advertising_active
                || !s.registry.connected_central.is_empty()
                || !s.registry.server_clients.is_empty());
        let rust_ble_active = runtime_supported
            && (s.probe_completed || s.native_runtime_initialized || native_runtime_active);

        d.set_item("backend_name", s.backend.backend_label())?;
        d.set_item("rust_ble_active", rust_ble_active)?;
        d.set_item("native_core_available", true)?;
        d.set_item("native_manager_constructed", true)?;
        d.set_item("native_runtime_supported", runtime_supported)?;
        d.set_item("native_adapter_probed", s.probe_completed)?;
        d.set_item("native_scanner_running", scanning)?;
        d.set_item("native_peripheral_running", pdiag.gatt_advertising_active)?;
        d.set_item("native_runtime_active", native_runtime_active)?;
        d.set_item("overall_ble_status", &overall_status)?;
        d.set_item("adapter_present", adapter.adapter_present)?;
        d.set_item("adapter_available", adapter.adapter_present)?;
        d.set_item("adapter_name", &adapter.adapter_name)?;
        d.set_item("adapter_address", &adapter.adapter_address)?;
        d.set_item("device_id", &adapter.device_id)?;
        d.set_item("adapter_id", &adapter.device_id)?;
        d.set_item(
            "adapter_state",
            if s.probe_completed {
                adapter.radio_state.as_str()
            } else {
                "Not initialized"
            },
        )?;
        d.set_item(
            "radio_state",
            if s.probe_completed {
                adapter.radio_state.to_ascii_lowercase()
            } else {
                "not_initialized".to_string()
            },
        )?;
        d.set_item("ble_supported", adapter.ble_supported)?;
        d.set_item("central_supported", adapter.central_supported)?;
        d.set_item("peripheral_supported", adapter.peripheral_supported)?;
        d.set_item(
            "advertisement_offload_supported",
            adapter.advertisement_offload_supported,
        )?;
        d.set_item("scanning_active", scanning)?;
        d.set_item(
            "scanner_status",
            if scanning { "Active" } else { "Stopped" },
        )?;
        d.set_item("central_status", &central_status)?;
        d.set_item("central_error", s.central_scan_error.as_deref())?;
        d.set_item("peripheral_status", &peripheral_status)?;
        d.set_item("peripheral_init_state", &pdiag.init_state)?;
        d.set_item("gatt_service_created", pdiag.gatt_service_created)?;
        d.set_item("gatt_characteristic_created", pdiag.characteristic_created)?;
        d.set_item("gatt_server_status", &pdiag.gatt_advertisement_status)?;
        d.set_item(
            "discovery_advertisement_status",
            &pdiag.companion_advertisement_status,
        )?;
        d.set_item("gatt_service_registered", pdiag.gatt_advertising_active)?;
        // advertising_active strictly reflects GATT Peripheral hosting, never companion-only.
        d.set_item("advertising_active", pdiag.gatt_advertising_active)?;
        d.set_item(
            "companion_advertising_active",
            pdiag.companion_advertising_active,
        )?;
        d.set_item("peripheral_error", pdiag.last_gatt_error.as_deref())?;
        d.set_item("failed_stage", pdiag.last_gatt_stage.as_deref())?;
        d.set_item("error_code", pdiag.last_gatt_error_code)?;
        d.set_item("hresult", pdiag.last_gatt_hresult.as_deref())?;
        d.set_item("error_source", pdiag.last_gatt_error_source.as_deref())?;
        d.set_item("last_diagnostic_timestamp", pdiag.last_diagnostic_timestamp)?;
        d.set_item("service_uuid", BITCHAT_SERVICE_UUID_STR.to_uppercase())?;
        d.set_item(
            "characteristic_uuid",
            BITCHAT_CHARACTERISTIC_UUID_STR.to_uppercase(),
        )?;
        d.set_item("discovered_peers_count", s.registry.discovered.len())?;
        d.set_item(
            "connected_central_count",
            s.registry.connected_central.len(),
        )?;
        d.set_item(
            "connected_server_clients_count",
            s.registry.server_clients.len(),
        )?;
        d.set_item("active_mtu", s.active_mtu)?;
        d.set_item("packets_sent", s.packets_sent)?;
        d.set_item("packets_received", s.packets_received)?;
        d.set_item("last_error", s.last_error.as_deref())?;
        d.set_item("diagnostic_detail", &adapter.diagnostic_detail)?;
        d.set_item("last_refresh_timestamp", s.last_refresh_ts)?;
        d.set_item("local_peer_id", &s.local_peer_id)?;
        d.set_item("local_nickname", &s.local_nickname)?;
        Ok(d.unbind())
    }

    pub fn shutdown(&self, py: Python<'_>) {
        py.detach(|| self.shutdown_sync());
    }
}
