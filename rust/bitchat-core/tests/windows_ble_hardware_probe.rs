//! Opt-in local Windows WinRT BLE hardware & GATT Peripheral diagnostic probe.
//!
//! Marked `#[ignore]` so headless CI runners never fail; run locally on a Windows
//! host with Bluetooth hardware via:
//!   cargo test -p bitchat-core --no-default-features --test windows_ble_hardware_probe -- --ignored --nocapture

#![cfg(target_os = "windows")]

use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use _bitchat_core::ble::types::{
    BITCHAT_CHARACTERISTIC_UUID_STR, BITCHAT_MANUFACTURER_ID, BITCHAT_SERVICE_UUID_STR,
};
use windows::core::GUID;
use windows::Devices::Bluetooth::Advertisement::{
    BluetoothLEAdvertisementPublisher, BluetoothLEAdvertisementPublisherStatusChangedEventArgs,
    BluetoothLEAdvertisementWatcher, BluetoothLEManufacturerData, BluetoothLEScanningMode,
};
use windows::Devices::Bluetooth::BluetoothAdapter;
use windows::Devices::Bluetooth::GenericAttributeProfile::{
    GattCharacteristicProperties, GattLocalCharacteristicParameters, GattProtectionLevel,
    GattServiceProvider, GattServiceProviderAdvertisementStatus,
    GattServiceProviderAdvertisementStatusChangedEventArgs,
    GattServiceProviderAdvertisingParameters,
};
use windows::Foundation::TypedEventHandler;
use windows::Storage::Streams::DataWriter;

fn parse_guid(s: &str) -> GUID {
    let hex: String = s.chars().filter(|c| c.is_ascii_hexdigit()).collect();
    assert_eq!(hex.len(), 32);
    let d1 = u32::from_str_radix(&hex[0..8], 16).unwrap();
    let d2 = u16::from_str_radix(&hex[8..12], 16).unwrap();
    let d3 = u16::from_str_radix(&hex[12..16], 16).unwrap();
    let mut d4 = [0u8; 8];
    for (i, slot) in d4.iter_mut().enumerate() {
        let off = 16 + i * 2;
        *slot = u8::from_str_radix(&hex[off..off + 2], 16).unwrap();
    }
    GUID::from_values(d1, d2, d3, d4)
}

fn status_name(st: GattServiceProviderAdvertisementStatus) -> &'static str {
    match st {
        GattServiceProviderAdvertisementStatus::Created => "Created",
        GattServiceProviderAdvertisementStatus::Stopped => "Stopped",
        GattServiceProviderAdvertisementStatus::Started => "Started",
        GattServiceProviderAdvertisementStatus::Aborted => "Aborted",
        GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData => {
            "StartedWithoutAllAdvertisementData"
        }
        _ => "Unknown",
    }
}

fn trace_gatt_startup(label: &str, with_watcher: bool, with_companion_after: bool) {
    println!("\n=== Trace: {label} ===");
    let watcher = if with_watcher {
        let w = BluetoothLEAdvertisementWatcher::new().unwrap();
        let _ = w.SetScanningMode(BluetoothLEScanningMode::Active);
        println!("  Watcher.Start() = {:?}", w.Start());
        std::thread::sleep(Duration::from_millis(150));
        Some(w)
    } else {
        None
    };

    let svc_guid = parse_guid(BITCHAT_SERVICE_UUID_STR);
    let char_guid = parse_guid(BITCHAT_CHARACTERISTIC_UUID_STR);
    let create_res = GattServiceProvider::CreateAsync(svc_guid)
        .unwrap()
        .get()
        .unwrap();
    let provider = create_res.ServiceProvider().unwrap();
    let service = provider.Service().unwrap();

    let params = GattLocalCharacteristicParameters::new().unwrap();
    params
        .SetCharacteristicProperties(
            GattCharacteristicProperties::Read
                | GattCharacteristicProperties::Write
                | GattCharacteristicProperties::WriteWithoutResponse
                | GattCharacteristicProperties::Notify,
        )
        .unwrap();
    params
        .SetReadProtectionLevel(GattProtectionLevel::Plain)
        .unwrap();
    params
        .SetWriteProtectionLevel(GattProtectionLevel::Plain)
        .unwrap();
    let _ch_res = service
        .CreateCharacteristicAsync(char_guid, &params)
        .unwrap()
        .get()
        .unwrap();

    let t0 = Instant::now();
    let events: Arc<Mutex<Vec<String>>> = Arc::new(Mutex::new(Vec::new()));
    let ev_clone = Arc::clone(&events);
    let handler = TypedEventHandler::<
        GattServiceProvider,
        GattServiceProviderAdvertisementStatusChangedEventArgs,
    >::new(move |_sender, args| {
        if let Some(args) = args.as_ref() {
            let ms = t0.elapsed().as_millis();
            let st = args.Status().ok();
            let err = args.Error().ok();
            let line = format!(
                "+{ms}ms: Status={:?} ({}), Error={:?}",
                st.map(|s| s.0),
                st.map(status_name).unwrap_or("Err"),
                err.map(|e| e.0)
            );
            if let Ok(mut g) = ev_clone.lock() {
                g.push(line);
            }
        }
        Ok(())
    });
    let tok = provider.AdvertisementStatusChanged(&handler).ok();

    let adv_params = GattServiceProviderAdvertisingParameters::new().unwrap();
    adv_params.SetIsDiscoverable(true).unwrap();
    adv_params.SetIsConnectable(true).unwrap();
    println!(
        "  StartAdvertisingWithParameters(D=true,C=true) = {:?}",
        provider.StartAdvertisingWithParameters(&adv_params)
    );

    let mut last_polled = None;
    for _ in 0..100 {
        let st = provider.AdvertisementStatus().ok();
        if st != last_polled {
            println!(
                "  polled +{}ms: {:?} ({})",
                t0.elapsed().as_millis(),
                st.map(|s| s.0),
                st.map(status_name).unwrap_or("Err")
            );
            last_polled = st;
        }
        std::thread::sleep(Duration::from_millis(15));
    }

    let companion = if with_companion_after {
        let pub_ = BluetoothLEAdvertisementPublisher::new().unwrap();
        let pub_ev: Arc<Mutex<Vec<String>>> = Arc::new(Mutex::new(Vec::new()));
        let pe = Arc::clone(&pub_ev);
        let h = TypedEventHandler::<
            BluetoothLEAdvertisementPublisher,
            BluetoothLEAdvertisementPublisherStatusChangedEventArgs,
        >::new(move |_s, args| {
            if let Some(args) = args.as_ref() {
                if let Ok(mut g) = pe.lock() {
                    g.push(format!(
                        "Pub Status={:?}, Error={:?}",
                        args.Status(),
                        args.Error()
                    ));
                }
            }
            Ok(())
        });
        let ptok = pub_.StatusChanged(&h).ok();
        let mfg = BluetoothLEManufacturerData::new().unwrap();
        mfg.SetCompanyId(BITCHAT_MANUFACTURER_ID).unwrap();
        let w = DataWriter::new().unwrap();
        w.WriteBytes(&[0x01, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88])
            .unwrap();
        mfg.SetData(&w.DetachBuffer().unwrap()).unwrap();
        pub_.Advertisement()
            .unwrap()
            .ManufacturerData()
            .unwrap()
            .Append(&mfg)
            .unwrap();
        println!("  Companion Publisher.Start() = {:?}", pub_.Start());
        std::thread::sleep(Duration::from_millis(500));
        println!(
            "  After companion start: GATT status = {:?} ({}), Pub status = {:?}, Pub events = {:?}",
            provider.AdvertisementStatus().ok().map(|s| s.0),
            provider.AdvertisementStatus().ok().map(status_name).unwrap_or("Err"),
            pub_.Status(),
            pub_ev.lock().unwrap()
        );
        Some((pub_, ptok))
    } else {
        None
    };

    if let Ok(g) = events.lock() {
        println!("  ALL AdvertisementStatusChanged events = {g:#?}");
    }

    if let Some((pub_, ptok)) = companion {
        let _ = pub_.Stop();
        if let Some(t) = ptok {
            let _ = pub_.RemoveStatusChanged(t);
        }
    }
    let _ = provider.StopAdvertising();
    if let Some(t) = tok {
        let _ = provider.RemoveAdvertisementStatusChanged(t);
    }
    if let Some(w) = watcher {
        let _ = w.Stop();
    }
    std::thread::sleep(Duration::from_millis(250));
}

#[test]
#[ignore = "Requires live Windows host Bluetooth hardware"]
fn probe_windows_ble_adapter_and_gatt_peripheral_status() {
    println!("=== Enum numeric values in windows 0.58 ===");
    println!(
        "  Created = {}",
        GattServiceProviderAdvertisementStatus::Created.0
    );
    println!(
        "  Stopped = {}",
        GattServiceProviderAdvertisementStatus::Stopped.0
    );
    println!(
        "  Started = {}",
        GattServiceProviderAdvertisementStatus::Started.0
    );
    println!(
        "  Aborted = {}",
        GattServiceProviderAdvertisementStatus::Aborted.0
    );
    println!(
        "  StartedWithoutAllAdvertisementData = {}",
        GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData.0
    );

    let adapter = BluetoothAdapter::GetDefaultAsync().unwrap().get().unwrap();
    println!(
        "Adapter: addr={:012X}, LE={:?}, Central={:?}, Peripheral={:?}, ExtAdv={:?}, MaxAdvLen={:?}",
        adapter.BluetoothAddress().unwrap_or(0),
        adapter.IsLowEnergySupported(),
        adapter.IsCentralRoleSupported(),
        adapter.IsPeripheralRoleSupported(),
        adapter.IsExtendedAdvertisingSupported(),
        adapter.MaxAdvertisementDataLength()
    );

    trace_gatt_startup("1) Standalone GATT (D=true, C=true)", false, false);
    trace_gatt_startup("2) GATT while Watcher active + Companion after", true, true);
    trace_gatt_startup(
        "3) Re-start GATT immediately after clean stop",
        false,
        false,
    );
}

#[test]
#[ignore = "Requires live Windows host Bluetooth hardware"]
fn probe_production_native_ble_manager_central_and_peripheral() {
    use _bitchat_core::ble::NativeBleTransportManager;

    println!("=== BitChat Production NativeBleTransportManager Live Windows Hardware Test ===");
    let mgr = NativeBleTransportManager::new("1122334455667788", "WinProbe");

    let snap = mgr.probe_adapter_sync();
    println!("Adapter snapshot: {snap:#?}");
    assert!(snap.adapter_present, "Bluetooth adapter must be present");

    let scan_res = mgr.start_scan_sync();
    println!("start_scan_sync() = {scan_res:?}");
    assert!(scan_res.is_ok(), "Central scan must start cleanly");

    let periph_res = mgr.start_peripheral_sync();
    println!("start_peripheral_sync() = {periph_res:?}");

    let telemetry = mgr.telemetry_snapshot();
    println!("Telemetry after Central + Peripheral start: {telemetry:#?}");

    // Hold briefly to confirm GattServiceProvider stays Started while Watcher + Companion are active
    std::thread::sleep(Duration::from_millis(500));
    let telemetry_after = mgr.telemetry_snapshot();
    println!(
        "After 500ms stability hold: overall='{}', central='{}', peripheral='{}', peripheral_active={}, peripheral_failed={}",
        telemetry_after.overall_ble_status,
        telemetry_after.central_status,
        telemetry_after.peripheral_status,
        telemetry_after.peripheral_active,
        telemetry_after.peripheral_failed
    );

    mgr.shutdown_sync();
    let telemetry_stopped = mgr.telemetry_snapshot();
    println!(
        "After clean shutdown: scanning={}, peripheral_active={}",
        telemetry_stopped.scanning_active, telemetry_stopped.peripheral_active
    );

    assert!(
        periph_res.is_ok(),
        "Production Windows GATT Peripheral MUST start cleanly without aborting on transient Status 3 (Error=0): {periph_res:?}"
    );
    assert!(
        telemetry_after.peripheral_active && !telemetry_after.peripheral_failed,
        "Windows GATT Peripheral must remain Active (GATT Ready) alongside Central scanning"
    );
}
