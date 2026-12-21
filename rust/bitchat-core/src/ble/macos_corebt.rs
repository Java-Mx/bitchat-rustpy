//! Native macOS CoreBluetooth capability probe & transport boundary.
//!
//! Reports truthful macOS Bluetooth hardware/radio status via `system_profiler`
//! (`SPBluetoothDataType -json` with plain-text fallback) without external
//! Objective-C/Xcode build fragility, accurately distinguishing absent hardware
//! (e.g. headless Macs / CI VMs) from powered-off or powered-on controllers,
//! while honestly declaring CoreBluetooth Peripheral GATT hosting unimplemented
//! in Rust core (macOS retains Bleak Central bridge + native Tokio LAN).

use crate::ble::types::BleAdapterSnapshot;

const MACOS_BACKEND_LABEL: &str = "macOS CoreBluetooth (Rust probe + Bleak central bridge)";

/// Parse `system_profiler SPBluetoothDataType -json` output into a truthful `BleAdapterSnapshot`.
/// Kept cross-platform public so unit tests verify macOS parsing on every OS in CI.
pub fn parse_macos_bluetooth_json(stdout: &str) -> Option<BleAdapterSnapshot> {
    let root: serde_json::Value = serde_json::from_str(stdout).ok()?;
    let entries = root.get("SPBluetoothDataType")?.as_array()?;
    let controller = entries.iter().find_map(|entry| {
        entry
            .get("controller_properties")
            .and_then(|v| v.as_object())
    });

    let Some(props) = controller else {
        return Some(BleAdapterSnapshot::unavailable(
            MACOS_BACKEND_LABEL,
            "No macOS Bluetooth controller detected in SPBluetoothDataType",
        ));
    };

    let state_raw = props
        .get("controller_state")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let powered_on = state_raw.eq_ignore_ascii_case("attrib_on")
        || state_raw.eq_ignore_ascii_case("on")
        || state_raw.eq_ignore_ascii_case("enabled");

    let address = props
        .get("controller_address")
        .and_then(|v| v.as_str())
        .filter(|s| !s.trim().is_empty())
        .unwrap_or("Protected by macOS CoreBluetooth")
        .to_string();

    let name = props
        .get("controller_chipset")
        .or_else(|| props.get("controller_vendor"))
        .and_then(|v| v.as_str())
        .filter(|s| !s.trim().is_empty())
        .map(|s| format!("Apple Bluetooth ({s})"))
        .unwrap_or_else(|| "Apple Bluetooth Controller".to_string());

    Some(BleAdapterSnapshot {
        platform_backend: MACOS_BACKEND_LABEL.to_string(),
        adapter_present: true,
        adapter_name: name,
        adapter_address: address,
        device_id: "CoreBluetooth".to_string(),
        radio_state: if powered_on {
            "On".to_string()
        } else {
            "Off".to_string()
        },
        ble_supported: true,
        central_supported: true,
        peripheral_supported: false,
        advertisement_offload_supported: false,
        secure_connections_supported: true,
        max_advertisement_data_length: 31,
        diagnostic_detail: if powered_on {
            "macOS Bluetooth powered on — Central supported via CoreBluetooth bridge; Peripheral GATT server not implemented on macOS".to_string()
        } else {
            "macOS Bluetooth radio appears powered off".to_string()
        },
        error_message: if powered_on {
            None
        } else {
            Some("macOS Bluetooth radio is powered off".to_string())
        },
    })
}

/// Fallback parser for plain-text `system_profiler SPBluetoothDataType` output.
pub fn parse_macos_bluetooth_text(stdout: &str) -> BleAdapterSnapshot {
    let has_controller = stdout.contains("Bluetooth Controller:")
        || stdout.contains("State:")
        || stdout.contains("Bluetooth Power:")
        || stdout.contains("Chipset:")
        || stdout.contains("Address:");

    if !has_controller {
        return BleAdapterSnapshot::unavailable(
            MACOS_BACKEND_LABEL,
            "No macOS Bluetooth controller detected in system_profiler output",
        );
    }

    let powered_on = stdout.contains("State: On") || stdout.contains("Bluetooth Power: On");
    let address = stdout
        .lines()
        .find(|l| l.trim().starts_with("Address:"))
        .and_then(|l| l.split_once(':'))
        .map(|(_, v)| v.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "Protected by macOS CoreBluetooth".to_string());

    BleAdapterSnapshot {
        platform_backend: MACOS_BACKEND_LABEL.to_string(),
        adapter_present: true,
        adapter_name: "Apple Bluetooth Controller".to_string(),
        adapter_address: address,
        device_id: "CoreBluetooth".to_string(),
        radio_state: if powered_on {
            "On".to_string()
        } else {
            "Off".to_string()
        },
        ble_supported: true,
        central_supported: true,
        peripheral_supported: false,
        advertisement_offload_supported: false,
        secure_connections_supported: true,
        max_advertisement_data_length: 31,
        diagnostic_detail: if powered_on {
            "macOS Bluetooth powered on — Central supported via CoreBluetooth bridge; Peripheral GATT server not implemented on macOS".to_string()
        } else {
            "macOS Bluetooth radio appears powered off".to_string()
        },
        error_message: if powered_on {
            None
        } else {
            Some("macOS Bluetooth radio is powered off".to_string())
        },
    }
}

#[cfg(target_os = "macos")]
mod platform {
    use std::process::Command;

    use tokio::sync::mpsc;

    use super::{parse_macos_bluetooth_json, parse_macos_bluetooth_text, MACOS_BACKEND_LABEL};
    use crate::ble::types::{
        BleAdapterSnapshot, BleRuntimeEvent, BleWriteMode, PeripheralDiagnostics,
    };

    pub fn probe_macos_adapter() -> BleAdapterSnapshot {
        // Prefer structured JSON output on modern macOS (Ventura/Sonoma/Sequoia)
        let mut json_cmd = Command::new("system_profiler");
        json_cmd.args(["SPBluetoothDataType", "-json"]);
        if let Ok(out) = crate::runtime::run_command_output_cloexec_safe(&mut json_cmd) {
            if out.status.success() {
                let stdout = String::from_utf8_lossy(&out.stdout);
                if let Some(snap) = parse_macos_bluetooth_json(&stdout) {
                    return snap;
                }
            }
        }

        let mut text_cmd = Command::new("system_profiler");
        text_cmd.arg("SPBluetoothDataType");
        let Ok(out) = crate::runtime::run_command_output_cloexec_safe(&mut text_cmd) else {
            return BleAdapterSnapshot::unavailable(
                MACOS_BACKEND_LABEL,
                "Unable to query macOS Bluetooth controller via system_profiler",
            );
        };
        if !out.status.success() {
            return BleAdapterSnapshot::unavailable(
                MACOS_BACKEND_LABEL,
                "system_profiler SPBluetoothDataType exited with error",
            );
        }
        let stdout = String::from_utf8_lossy(&out.stdout);
        parse_macos_bluetooth_text(&stdout)
    }

    pub struct MacosBleBackend {
        _event_tx: mpsc::Sender<BleRuntimeEvent>,
    }

    impl MacosBleBackend {
        pub fn new(event_tx: mpsc::Sender<BleRuntimeEvent>) -> Self {
            Self {
                _event_tx: event_tx,
            }
        }

        pub fn set_identity(&mut self, _peer_id_hex: &str) {}

        pub fn start_scan(&mut self) -> Result<(), String> {
            Err("Use CoreBluetooth Central bridge on macOS".to_string())
        }

        pub fn stop_scan(&mut self) {}

        pub fn is_scanning(&self) -> bool {
            false
        }

        pub fn connect_peer(&mut self, _address: &str) -> Result<(usize, BleWriteMode), String> {
            Err("Use CoreBluetooth Central bridge on macOS".to_string())
        }

        pub fn disconnect_peer(&mut self, _address: &str) {}

        pub fn write_peer(&self, _address: &str, _data: &[u8]) -> Result<(), String> {
            Err("Use CoreBluetooth Central bridge on macOS".to_string())
        }

        pub fn start_peripheral(&mut self) -> Result<(bool, bool, String, String), String> {
            Err("CoreBluetooth Peripheral GATT server is not implemented on macOS".to_string())
        }

        pub fn notify_client(&self, _client_id: &str, _data: &[u8]) -> Result<bool, String> {
            Err("CoreBluetooth Peripheral GATT server is not implemented on macOS".to_string())
        }

        pub fn notify_clients(&self, _data: &[u8]) -> Result<usize, String> {
            Err("CoreBluetooth Peripheral GATT server is not implemented on macOS".to_string())
        }

        pub fn stop_peripheral(&mut self) {}

        pub fn peripheral_diagnostics(&self) -> PeripheralDiagnostics {
            PeripheralDiagnostics {
                init_state: "Unsupported".to_string(),
                gatt_service_created: false,
                characteristic_created: false,
                gatt_advertising_active: false,
                companion_advertising_active: false,
                gatt_advertisement_status:
                    "Unsupported (macOS CoreBluetooth peripheral not implemented)".to_string(),
                companion_advertisement_status: "Unsupported".to_string(),
                last_gatt_error: None,
                last_gatt_error_code: None,
                last_gatt_hresult: None,
                last_gatt_stage: None,
                last_gatt_error_source: None,
                last_diagnostic_timestamp: 0.0,
            }
        }

        pub fn peripheral_status(&self) -> (bool, bool, String, String) {
            (
                false,
                false,
                "Unsupported (macOS CoreBluetooth peripheral not implemented)".to_string(),
                "Unsupported".to_string(),
            )
        }

        pub fn shutdown(&mut self) {}
    }
}

#[cfg(target_os = "macos")]
pub use platform::{probe_macos_adapter, MacosBleBackend};
