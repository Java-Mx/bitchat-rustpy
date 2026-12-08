//! Native Rust BLE Transport Architecture (Phase 3 / v0.3.4).
//!
//! Provides genuine Rust ownership of BLE discovery, GATT client/server,
//! advertisement filtering, peer-ID extraction, MTU chunking, bounded queues,
//! early-notification buffering, and platform-native OS backends:
//! - Windows: native WinRT (`windows_winrt.rs`)
//! - Linux: native BlueZ D-Bus (`linux_bluez.rs` via `zbus`)
//! - macOS: CoreBluetooth capability probe (`macos_corebt.rs`)

pub mod advertisement;
pub mod connection;
pub mod linux_bluez;
pub mod macos_corebt;
pub mod manager;
pub mod types;
pub mod windows_winrt;

pub use advertisement::{
    bitchat_ble_uuids_raw, compute_ble_write_chunk_size, decode_ble_manufacturer_payload,
    encode_ble_manufacturer_payload_bytes, extract_ble_service_data_peer_id,
};
#[cfg(feature = "python")]
pub use advertisement::{encode_ble_manufacturer_payload, validate_ble_gatt_characteristic_raw};
pub use connection::NativeBleConnectionEngine;
#[cfg(feature = "python")]
pub use manager::probe_native_ble_adapter_raw;
pub use manager::{probe_native_adapter_sync, BleTelemetrySnapshot, NativeBleTransportManager};

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ble::advertisement::{
        bitchat_service_uuid_bytes, match_bitchat_advertisement, normalize_uuid,
        validate_gatt_characteristic,
    };
    use crate::ble::types::{
        BleWriteMode, BITCHAT_CHARACTERISTIC_UUID_STR, BITCHAT_SERVICE_UUID_STR,
    };

    #[test]
    fn test_ble_manufacturer_payload_encode_decode() {
        let uuid = [0xAAu8; 16];
        let peer_id = [0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08];

        // Legacy 18-byte payload
        let legacy = encode_ble_manufacturer_payload_bytes(&uuid, None).unwrap();
        assert_eq!(legacy.len(), 18);
        assert_eq!(
            decode_ble_manufacturer_payload(&legacy, &uuid),
            (true, None)
        );

        // Extended 26-byte payload with peer_id
        let ext = encode_ble_manufacturer_payload_bytes(&uuid, Some(&peer_id)).unwrap();
        assert_eq!(ext.len(), 26);
        assert_eq!(
            decode_ble_manufacturer_payload(&ext, &uuid),
            (true, Some("0102030405060708".to_string()))
        );

        // All-zero peer ID ignored
        let zero_ext = encode_ble_manufacturer_payload_bytes(&uuid, Some(&[0u8; 8])).unwrap();
        assert_eq!(
            decode_ble_manufacturer_payload(&zero_ext, &uuid),
            (true, None)
        );

        // Broadcast peer ID ignored
        let bcast_ext = encode_ble_manufacturer_payload_bytes(&uuid, Some(&[0xFFu8; 8])).unwrap();
        assert_eq!(
            decode_ble_manufacturer_payload(&bcast_ext, &uuid),
            (true, None)
        );

        // Wrong UUID rejected
        let wrong_uuid = [0xBBu8; 16];
        assert_eq!(
            decode_ble_manufacturer_payload(&ext, &wrong_uuid),
            (false, None)
        );
    }

    #[test]
    fn test_service_data_peer_id_requires_full_8_bytes_and_nonzero() {
        assert_eq!(extract_ble_service_data_peer_id(&[1, 2, 3, 4, 5, 6]), None);
        assert_eq!(
            extract_ble_service_data_peer_id(&[1, 2, 3, 4, 5, 6, 7]),
            None
        );
        assert_eq!(extract_ble_service_data_peer_id(&[0u8; 8]), None);
        assert_eq!(extract_ble_service_data_peer_id(&[0xFFu8; 8]), None);
        assert_eq!(
            extract_ble_service_data_peer_id(&[0xde, 0xad, 0xbe, 0xef, 0x01, 0x02, 0x03, 0x04]),
            Some("deadbeef01020304".to_string())
        );
    }

    #[test]
    fn test_advertisement_filtering_and_gatt_characteristic_validation() {
        let uuid_bytes = bitchat_service_uuid_bytes();
        let mfg = encode_ble_manufacturer_payload_bytes(
            &uuid_bytes,
            Some(&[0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88]),
        )
        .unwrap();

        let matched = match_bitchat_advertisement(
            &[BITCHAT_SERVICE_UUID_STR.to_uppercase()],
            Some(&mfg),
            &[],
            BITCHAT_SERVICE_UUID_STR,
        );
        assert!(matched.is_bitchat);
        assert_eq!(matched.peer_id.as_deref(), Some("1122334455667788"));

        let rejected = match_bitchat_advertisement(
            &["00001800-0000-1000-8000-00805f9b34fb".to_string()],
            Some(b"NOTBITCHAT"),
            &[],
            BITCHAT_SERVICE_UUID_STR,
        );
        assert!(!rejected.is_bitchat);

        assert_eq!(
            normalize_uuid("F47B5E2D4A9E4C5A9B3F8E1D2C3A4B5C"),
            BITCHAT_SERVICE_UUID_STR
        );

        assert_eq!(
            validate_gatt_characteristic(
                BITCHAT_CHARACTERISTIC_UUID_STR,
                &[
                    "read".into(),
                    "write-without-response".into(),
                    "notify".into()
                ],
                None
            ),
            Ok(BleWriteMode::WriteWithoutResponse)
        );
        assert_eq!(
            validate_gatt_characteristic(
                &BITCHAT_CHARACTERISTIC_UUID_STR.to_uppercase(),
                &["write".into(), "notify".into()],
                None
            ),
            Ok(BleWriteMode::WriteWithResponse)
        );
        assert!(validate_gatt_characteristic(
            BITCHAT_CHARACTERISTIC_UUID_STR,
            &["read".into(), "write".into()],
            None
        )
        .is_err());
        assert!(validate_gatt_characteristic(
            BITCHAT_CHARACTERISTIC_UUID_STR,
            &["read".into(), "notify".into()],
            None
        )
        .is_err());
    }

    #[test]
    fn test_ble_engine_subscribing_buffer_and_drain() {
        let mut engine = NativeBleConnectionEngine::new("AA:BB:CC:DD:EE:FF", 185, 32);
        engine.set_state("subscribing");
        assert!(engine.on_notification(b"early_frame_1").is_none());
        assert!(engine.on_notification(b"early_frame_2").is_none());
        assert_eq!(engine.buffered_notification_count(), 2);

        let drained = engine.mark_ready_and_drain();
        assert_eq!(drained.len(), 2);
        assert_eq!(drained[0], b"early_frame_1");
        assert_eq!(drained[1], b"early_frame_2");
        assert_eq!(engine.state(), "ready");
        assert_eq!(
            engine.on_notification(b"live_frame").as_deref(),
            Some(b"live_frame".as_slice())
        );

        // MTU chunking test
        engine.set_mtu(23);
        assert_eq!(engine.max_write_chunk_size(), 20);
        let chunks = engine.chunk_payload(&[0x42u8; 45]);
        assert_eq!(chunks.len(), 3);
        assert_eq!(chunks[0].len(), 20);
        assert_eq!(chunks[1].len(), 20);
        assert_eq!(chunks[2].len(), 5);
    }

    #[test]
    fn test_role_status_preserves_gatt_status_3_failure_over_capability_flag() {
        use crate::ble::manager::compute_role_status_labels;
        use crate::ble::types::{BleAdapterSnapshot, PeripheralDiagnostics};

        let adapter = BleAdapterSnapshot {
            platform_backend: "Windows WinRT (Rust native)".to_string(),
            adapter_present: true,
            adapter_name: "Intel AX211".to_string(),
            adapter_address: "74:13:EA:F6:32:7B".to_string(),
            device_id: "USB\\VID_8087&PID_0033".to_string(),
            radio_state: "On".to_string(),
            ble_supported: true,
            central_supported: true,
            peripheral_supported: true,
            advertisement_offload_supported: true,
            secure_connections_supported: true,
            max_advertisement_data_length: 160,
            diagnostic_detail: "Ready".to_string(),
            error_message: None,
        };

        let failed_pdiag = PeripheralDiagnostics {
            init_state: "Failed".to_string(),
            gatt_service_created: true,
            characteristic_created: true,
            gatt_advertising_active: false,
            companion_advertising_active: true,
            gatt_advertisement_status: "Failed — Windows status 3 (Aborted)".to_string(),
            companion_advertisement_status: "Active (Started (2))".to_string(),
            last_gatt_error: Some(
                "Windows GATT Service Provider failed to advertise: Aborted (3)".to_string(),
            ),
            last_gatt_error_code: Some(3),
            last_gatt_hresult: None,
            last_gatt_stage: Some("gatt_advertising_start".to_string()),
            last_gatt_error_source: Some(
                "winrt.GattServiceProviderAdvertisementStatus".to_string(),
            ),
            last_diagnostic_timestamp: 1234.5,
        };

        // Case 1: Central scanning + Peripheral status 3 failure -> Operational (Central-only)
        let (central, peripheral, overall) =
            compute_role_status_labels(true, &adapter, true, None, &failed_pdiag);
        assert_eq!(central, "Active (Scanning)");
        assert_eq!(peripheral, "Failed — Windows status 3 (Aborted)");
        assert_eq!(overall, "Operational (Central-only)");

        // Case 2: Central failed + Peripheral active -> Operational (Peripheral-only)
        let active_pdiag = PeripheralDiagnostics {
            init_state: "Active".to_string(),
            gatt_advertising_active: true,
            gatt_advertisement_status: "Started (2)".to_string(),
            ..PeripheralDiagnostics::default()
        };
        let (central2, peripheral2, overall2) = compute_role_status_labels(
            true,
            &adapter,
            false,
            Some("scanner failed"),
            &active_pdiag,
        );
        assert!(central2.starts_with("Failed"));
        assert_eq!(peripheral2, "Active (GATT Ready)");
        assert_eq!(overall2, "Operational (Peripheral-only)");

        // Case 3: Both failed -> Failed (No usable BLE role)
        let (_, _, overall3) = compute_role_status_labels(
            true,
            &adapter,
            false,
            Some("scanner failed"),
            &failed_pdiag,
        );
        assert_eq!(overall3, "Failed (No usable BLE role)");

        // Case 4: Radio disabled
        let mut disabled_adapter = adapter.clone();
        disabled_adapter.radio_state = "Off".to_string();
        let (c4, p4, o4) = compute_role_status_labels(
            true,
            &disabled_adapter,
            false,
            None,
            &PeripheralDiagnostics::default(),
        );
        assert_eq!(c4, "Bluetooth disabled");
        assert_eq!(p4, "Bluetooth disabled");
        assert_eq!(o4, "Bluetooth disabled");
    }

    #[test]
    fn test_macos_bluetooth_profiler_parsing_distinguishes_absent_off_and_on() {
        use crate::ble::macos_corebt::{parse_macos_bluetooth_json, parse_macos_bluetooth_text};

        // 1. Headless Mac / VM with no Bluetooth controller -> adapter_present MUST be false
        let no_hw_json = r#"{"SPBluetoothDataType": [{}]}"#;
        let snap_none = parse_macos_bluetooth_json(no_hw_json).unwrap();
        assert!(!snap_none.adapter_present);
        assert!(!snap_none.ble_supported);
        assert!(!snap_none.peripheral_supported);

        let snap_none_txt = parse_macos_bluetooth_text("Bluetooth:\n\n");
        assert!(!snap_none_txt.adapter_present);

        // 2. Powered-on Apple Silicon controller -> central=true, peripheral=false (honest)
        let on_json = r#"{"SPBluetoothDataType": [{"controller_properties": {
            "controller_state": "attrib_on",
            "controller_address": "AA:BB:CC:DD:EE:FF",
            "controller_chipset": "BCM_4387"
        }}]}"#;
        let snap_on = parse_macos_bluetooth_json(on_json).unwrap();
        assert!(snap_on.adapter_present);
        assert_eq!(snap_on.radio_state, "On");
        assert!(snap_on.central_supported);
        assert!(!snap_on.peripheral_supported);
        assert!(snap_on.adapter_name.contains("BCM_4387"));

        // 3. Powered-off controller
        let off_json = r#"{"SPBluetoothDataType": [{"controller_properties": {
            "controller_state": "attrib_off"
        }}]}"#;
        let snap_off = parse_macos_bluetooth_json(off_json).unwrap();
        assert!(snap_off.adapter_present);
        assert_eq!(snap_off.radio_state, "Off");
        assert!(snap_off.error_message.is_some());
    }
}
