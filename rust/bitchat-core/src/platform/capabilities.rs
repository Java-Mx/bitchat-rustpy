//! Pure-Rust System Capability Diagnostics & `--configure` Report (v0.6.0).

use std::net::{TcpListener, UdpSocket};

use crate::ble::probe_native_adapter_sync;
use crate::ble::types::BleAdapterSnapshot;
use crate::core_version;
use crate::lan::interfaces::{enumerate_lan_interfaces_native, NativeLanInterface};
use crate::platform::windows_firewall::{inspect_windows_firewall, WindowsFirewallStatus};
use crate::settings::SettingsSchema;

#[derive(Debug, Clone, serde::Serialize)]
pub struct SystemConfigureReport {
    pub version: String,
    pub os: String,
    pub arch: String,
    pub runtime_engine: String,
    pub ble: BleAdapterSnapshot,
    pub lan_interfaces: Vec<NativeLanInterface>,
    pub udp_bind_ok: bool,
    pub tcp_bind_ok: bool,
    pub udp_port: u16,
    pub tcp_port: u16,
    pub firewall: WindowsFirewallStatus,
}

/// Probe host Bluetooth, LAN interfaces, local UDP/TCP bindability, and firewall status.
pub fn detect_system_capabilities(config: &SettingsSchema) -> SystemConfigureReport {
    let ble = probe_native_adapter_sync();
    let lan_interfaces = enumerate_lan_interfaces_native();

    let udp_bind_ok = UdpSocket::bind(("0.0.0.0", 0)).is_ok();
    let tcp_bind_ok = TcpListener::bind(("0.0.0.0", 0)).is_ok();
    let firewall = inspect_windows_firewall(config.lan_discovery_port, config.lan_tcp_port, None);

    SystemConfigureReport {
        version: core_version().to_string(),
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        runtime_engine: "Native Rust (Zero Python Runtime)".to_string(),
        ble,
        lan_interfaces,
        udp_bind_ok,
        tcp_bind_ok,
        udp_port: config.lan_discovery_port,
        tcp_port: config.lan_tcp_port,
        firewall,
    }
}

/// Format a human-readable `--configure` diagnostics report.
pub fn format_configure_report(report: &SystemConfigureReport) -> String {
    let mut lines = Vec::new();
    lines.push(format!(
        "BitChat v{} — System Configuration & Hardware Diagnostics",
        report.version
    ));
    lines.push("================================================================".to_string());
    lines.push(format!("Platform:       {} ({})", report.os, report.arch));
    lines.push(format!("Runtime Engine: {}", report.runtime_engine));
    lines.push(String::new());

    lines.push("[Bluetooth Low Energy (BLE)]".to_string());
    lines.push(format!("  Backend:      {}", report.ble.platform_backend));
    lines.push(format!(
        "  Adapter:      {} ({})",
        if report.ble.adapter_present {
            report.ble.adapter_name.as_str()
        } else {
            "Not detected"
        },
        report.ble.radio_state
    ));
    lines.push(format!(
        "  BLE Central:  {}",
        if report.ble.central_supported {
            "Available"
        } else {
            "Unavailable"
        }
    ));
    lines.push(format!(
        "  BLE Periph:   {}",
        if report.ble.peripheral_supported {
            "Available"
        } else {
            "Unavailable / Not Implemented"
        }
    ));
    if !report.ble.diagnostic_detail.is_empty() {
        lines.push(format!("  Detail:       {}", report.ble.diagnostic_detail));
    }
    if let Some(ref err) = report.ble.error_message {
        lines.push(format!("  Warning:      {err}"));
    }
    lines.push(String::new());

    lines.push("[Local Area Network (LAN / Tokio)]".to_string());
    lines.push(format!(
        "  UDP Socket:   {} (discovery port {})",
        if report.udp_bind_ok { "OK" } else { "FAILED" },
        report.udp_port
    ));
    lines.push(format!(
        "  TCP Socket:   {} (messaging port {})",
        if report.tcp_bind_ok { "OK" } else { "FAILED" },
        report.tcp_port
    ));
    if report.lan_interfaces.is_empty() {
        lines.push("  Interfaces:   None detected".to_string());
    } else {
        lines.push(format!(
            "  Interfaces:   {} active IPv4 interface(s)",
            report.lan_interfaces.len()
        ));
        for iface in &report.lan_interfaces {
            let prefix = iface
                .prefix_len
                .map(|p| format!("/{p}"))
                .unwrap_or_default();
            lines.push(format!(
                "    - {} ({}{}) [{}]",
                iface.name,
                iface.ipv4,
                prefix,
                if iface.is_virtual {
                    "virtual/VPN"
                } else {
                    "physical"
                }
            ));
        }
    }
    lines.push(String::new());

    lines.push("[Firewall & Host Integration]".to_string());
    lines.push(format!("  Status:       {}", report.firewall.status_label));
    lines.push(format!("  Detail:       {}", report.firewall.detail));
    if !report.firewall.conflicts.is_empty() {
        lines.push(format!(
            "  Conflicts:    {} inbound Block rule(s) detected (run `bitchat --repair-firewall`)",
            report.firewall.conflicts.len()
        ));
    }

    lines.join("\n")
}
