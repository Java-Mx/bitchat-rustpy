//! Pure-Rust Windows Defender Firewall Diagnostics & Scoped Helper Launcher (v0.6.0).
//!
//! Coordinates with the narrowly scoped Rust helper `bitchat-fw-helper.exe`:
//! - Never silently elevates on startup.
//! - Read-only status & conflict diagnostics run without UAC.
//! - Elevation (`ShellExecuteW("runas")`) is invoked strictly on explicit user
//!   action (`bitchat --repair-firewall`).

use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FirewallConflict {
    pub display_name: String,
    pub application_name: String,
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindowsFirewallStatus {
    pub available: bool,
    pub status_label: String,
    pub detail: String,
    pub helper_path: Option<String>,
    pub conflicts: Vec<FirewallConflict>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FirewallRepairOutcome {
    pub succeeded: bool,
    pub status: String,
    pub message: String,
    pub conflicts: Vec<FirewallConflict>,
    pub post_status: Option<WindowsFirewallStatus>,
}

/// Locate the sibling `bitchat-fw-helper.exe` next to the running `bitchat.exe`
/// or in standard Cargo target directories during local development.
pub fn locate_firewall_helper(exe_dir: Option<&Path>) -> Option<PathBuf> {
    let mut candidates = Vec::new();
    if let Some(dir) = exe_dir {
        candidates.push(dir.join("bitchat-fw-helper.exe"));
    }
    if let Ok(cur_exe) = std::env::current_exe() {
        if let Some(parent) = cur_exe.parent() {
            candidates.push(parent.join("bitchat-fw-helper.exe"));
        }
    }
    candidates.into_iter().find(|p| p.is_file())
}

/// Inspect Windows Defender Firewall status for BitChat LAN rules without elevation.
pub fn inspect_windows_firewall(
    udp_port: u16,
    tcp_port: u16,
    exe_dir: Option<&Path>,
) -> WindowsFirewallStatus {
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (udp_port, tcp_port, exe_dir);
        WindowsFirewallStatus {
            available: false,
            status_label: "Not applicable (non-Windows OS)".to_string(),
            detail: "Windows Defender Firewall diagnostics apply only on Windows.".to_string(),
            helper_path: None,
            conflicts: Vec::new(),
        }
    }

    #[cfg(target_os = "windows")]
    {
        let helper = locate_firewall_helper(exe_dir);
        let cur_exe = std::env::current_exe()
            .ok()
            .map(|p| p.display().to_string())
            .unwrap_or_else(|| "bitchat.exe".to_string());

        if let Some(ref helper_exe) = helper {
            if let Ok(output) = std::process::Command::new(helper_exe)
                .args([
                    "status",
                    "--app",
                    &cur_exe,
                    "--udp-port",
                    &udp_port.to_string(),
                    "--tcp-port",
                    &tcp_port.to_string(),
                    "--json",
                ])
                .output()
            {
                let stdout = String::from_utf8_lossy(&output.stdout);
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(&stdout) {
                    let status = val
                        .get("status")
                        .and_then(|v| v.as_str())
                        .unwrap_or("unknown");
                    let message = val
                        .get("message")
                        .and_then(|v| v.as_str())
                        .unwrap_or("Firewall inspection completed.")
                        .to_string();
                    let mut conflicts = Vec::new();
                    if let Some(arr) = val.get("conflicts").and_then(|v| v.as_array()) {
                        for item in arr {
                            conflicts.push(FirewallConflict {
                                display_name: item
                                    .get("display_name")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("Unknown Rule")
                                    .to_string(),
                                application_name: item
                                    .get("application_name")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("")
                                    .to_string(),
                                reason: item
                                    .get("reason")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("Conflicting inbound Block rule")
                                    .to_string(),
                            });
                        }
                    }
                    return WindowsFirewallStatus {
                        available: true,
                        status_label: format!("Firewall status: {status}"),
                        detail: message,
                        helper_path: Some(helper_exe.display().to_string()),
                        conflicts,
                    };
                }
            }
        }

        WindowsFirewallStatus {
            available: helper.is_some(),
            status_label: if helper.is_some() {
                "Firewall helper available (run `bitchat --repair-firewall` to configure)".to_string()
            } else {
                "Standard-user mode (no elevated firewall helper bundled — e.g. MSIX / portable)".to_string()
            },
            detail: format!(
                "Expected LAN rules: Inbound UDP {udp_port} + TCP {tcp_port} (LocalSubnet) for {cur_exe}"
            ),
            helper_path: helper.map(|p| p.display().to_string()),
            conflicts: Vec::new(),
        }
    }
}

/// Request elevated Windows Defender Firewall repair via `bitchat-fw-helper.exe`.
pub fn run_windows_firewall_repair(
    udp_port: u16,
    tcp_port: u16,
    allow_public: bool,
    remediate_conflicts: bool,
    exe_dir: Option<&Path>,
) -> FirewallRepairOutcome {
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (
            udp_port,
            tcp_port,
            allow_public,
            remediate_conflicts,
            exe_dir,
        );
        FirewallRepairOutcome {
            succeeded: false,
            status: "unsupported_os".to_string(),
            message: "--repair-firewall is only supported on Windows.".to_string(),
            conflicts: Vec::new(),
            post_status: None,
        }
    }

    #[cfg(target_os = "windows")]
    {
        let pre = inspect_windows_firewall(udp_port, tcp_port, exe_dir);
        if !pre.conflicts.is_empty() && !remediate_conflicts {
            return FirewallRepairOutcome {
                succeeded: false,
                status: "conflicts_detected".to_string(),
                message: "Conflicting inbound Block rules detected; re-run with --remediate-conflicts to remove them.".to_string(),
                conflicts: pre.conflicts,
                post_status: None,
            };
        }

        let Some(helper_exe) = locate_firewall_helper(exe_dir) else {
            return FirewallRepairOutcome {
                succeeded: false,
                status: "helper_missing".to_string(),
                message: "bitchat-fw-helper.exe was not found next to bitchat.exe (MSIX/Store builds intentionally omit elevated helpers).".to_string(),
                conflicts: Vec::new(),
                post_status: Some(pre),
            };
        };

        let cur_exe = std::env::current_exe()
            .ok()
            .map(|p| p.display().to_string())
            .unwrap_or_else(|| "bitchat.exe".to_string());

        let mut params = format!(
            "repair --app \"{}\" --udp-port {} --tcp-port {}",
            cur_exe.replace('"', ""),
            udp_port,
            tcp_port
        );
        if allow_public {
            params.push_str(" --allow-public");
        }
        if remediate_conflicts {
            params.push_str(" --remediate-conflicts");
        }

        let launched = launch_elevated_windows_helper(&helper_exe, &params);
        if !launched {
            return FirewallRepairOutcome {
                succeeded: false,
                status: "elevation_cancelled_or_failed".to_string(),
                message: "UAC elevation was cancelled or failed to launch bitchat-fw-helper.exe."
                    .to_string(),
                conflicts: Vec::new(),
                post_status: Some(pre),
            };
        }

        let post = inspect_windows_firewall(udp_port, tcp_port, exe_dir);
        FirewallRepairOutcome {
            succeeded: true,
            status: "repaired".to_string(),
            message: "Windows Defender Firewall repair helper executed.".to_string(),
            conflicts: post.conflicts.clone(),
            post_status: Some(post),
        }
    }
}

#[cfg(target_os = "windows")]
fn launch_elevated_windows_helper(helper_exe: &Path, params: &str) -> bool {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::Shell::ShellExecuteW;
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;

    let verb: Vec<u16> = OsStr::new("runas")
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let file: Vec<u16> = helper_exe
        .as_os_str()
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let args: Vec<u16> = OsStr::new(params)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();

    let rc = unsafe {
        ShellExecuteW(
            HWND::default(),
            PCWSTR(verb.as_ptr()),
            PCWSTR(file.as_ptr()),
            PCWSTR(args.as_ptr()),
            PCWSTR::null(),
            SW_SHOWNORMAL,
        )
    };
    (rc.0 as isize) > 32
}
