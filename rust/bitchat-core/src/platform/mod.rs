//! Pure-Rust Cross-Platform Host Services (v0.6.0).
//!
//! Replaces the remaining Python host integration modules (`src/bitchat/platform/*`)
//! for the standalone Rust-native `bitchat` production executable:
//! - `single_instance`: Per-user single-instance execution guard (Win32 named mutex / POSIX flock)
//! - `startup`: Per-user sign-in startup registration (Windows `.lnk` + HKCU registry, Linux XDG, macOS LaunchAgent)
//! - `uninstaller`: Safe cross-platform discovery, dry-run preview, and clean uninstallation
//! - `windows_firewall`: Scoped Windows Defender Firewall diagnostics and elevated helper launcher
//! - `capabilities`: System hardware, BLE, LAN, and firewall diagnostic report (`--configure`)

pub mod capabilities;
pub mod path_integration;
pub mod single_instance;
pub mod startup;
pub mod uninstaller;
pub mod windows_firewall;
