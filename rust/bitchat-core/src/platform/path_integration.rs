//! Platform-aware command-line PATH & MSIX App Execution Alias integration.
//!
//! Truthfully detects the active installation mode and manages CLI availability
//! without requiring administrator privileges:
//! - Windows traditional EXE / Inno Setup / WinGet / portable: safely reads and
//!   updates per-user `HKCU\Environment\Path` (deduplicated, preserving existing
//!   entries, broadcasting `WM_SETTINGCHANGE` for `"Environment"`).
//! - Windows MSIX / Microsoft Store: NEVER modifies global user `PATH`; instead
//!   reports the OS-managed App Execution Alias (`bitchat.exe` via `WindowsApps`).
//! - Linux / macOS: manages a per-user `~/.local/bin/bitchat` symlink when
//!   permitted, never overwriting unrelated binaries.

use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::errors::CoreError;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum InstallMode {
    WindowsTraditional,
    WindowsMsix,
    UnixStandard,
}

impl InstallMode {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::WindowsTraditional => "windows_exe",
            Self::WindowsMsix => "windows_msix",
            Self::UnixStandard => "unix",
        }
    }
}

/// Truthful point-in-time CLI PATH / App Execution Alias status.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct PathIntegrationStatus {
    pub supported: bool,
    pub managed_by_os: bool,
    pub enabled: bool,
    pub install_mode: String,
    pub target_path: String,
    pub alias_name: String,
    pub requires_terminal_restart: bool,
    pub detail: String,
}

impl Default for PathIntegrationStatus {
    fn default() -> Self {
        Self {
            supported: false,
            managed_by_os: false,
            enabled: false,
            install_mode: "unknown".to_string(),
            target_path: String::new(),
            alias_name: "bitchat".to_string(),
            requires_terminal_restart: false,
            detail: "PATH integration status not yet queried.".to_string(),
        }
    }
}

/// Normalize a PATH directory entry for deduplication comparisons.
fn normalize_path_entry(raw: &str, case_insensitive: bool) -> String {
    let trimmed = raw.trim().trim_matches('"');
    let without_sep = trimmed.trim_end_matches(['\\', '/']);
    let kept = if without_sep.is_empty() {
        trimmed
    } else {
        without_sep
    };
    if case_insensitive {
        kept.to_ascii_lowercase()
    } else {
        kept.to_string()
    }
}

/// Check whether `dir` is present in a `;`-delimited (Windows) or `:`-delimited (Unix) PATH value.
pub fn path_value_contains_dir(
    path_val: &str,
    dir: &str,
    separator: char,
    case_insensitive: bool,
) -> bool {
    let needle = normalize_path_entry(dir, case_insensitive);
    if needle.is_empty() {
        return false;
    }
    path_val
        .split(separator)
        .map(|part| normalize_path_entry(part, case_insensitive))
        .any(|part| !part.is_empty() && part == needle)
}

/// Safely add `dir` to a PATH string, preserving all existing entries and avoiding duplicates.
/// Returns `(new_path, changed)`.
pub fn add_dir_to_path_value(
    path_val: &str,
    dir: &str,
    separator: char,
    case_insensitive: bool,
) -> (String, bool) {
    let clean_dir = dir.trim().trim_matches('"').trim_end_matches(['\\', '/']);
    let needle = normalize_path_entry(clean_dir, case_insensitive);
    if needle.is_empty() {
        return (path_val.to_string(), false);
    }

    let mut entries: Vec<String> = Vec::new();
    let mut seen: Vec<String> = Vec::new();
    for raw_part in path_val.split(separator) {
        let part = raw_part.trim();
        if part.is_empty() {
            continue;
        }
        let norm = normalize_path_entry(part, case_insensitive);
        if !norm.is_empty() && !seen.contains(&norm) {
            seen.push(norm);
            entries.push(part.to_string());
        }
    }

    let already_present = seen.contains(&needle);
    if !already_present {
        entries.push(clean_dir.to_string());
    }
    let sep_str = separator.to_string();
    (entries.join(&sep_str), !already_present)
}

/// Safely remove `dir` from a PATH string while preserving every other entry intact.
/// Returns `(new_path, changed)`.
pub fn remove_dir_from_path_value(
    path_val: &str,
    dir: &str,
    separator: char,
    case_insensitive: bool,
) -> (String, bool) {
    let needle = normalize_path_entry(dir, case_insensitive);
    if needle.is_empty() {
        return (path_val.to_string(), false);
    }

    let mut kept: Vec<String> = Vec::new();
    let mut removed = false;
    for raw_part in path_val.split(separator) {
        let part = raw_part.trim();
        if part.is_empty() {
            continue;
        }
        let norm = normalize_path_entry(part, case_insensitive);
        if norm == needle {
            removed = true;
            continue;
        }
        kept.push(part.to_string());
    }
    let sep_str = separator.to_string();
    (kept.join(&sep_str), removed)
}

/// Detect the active installation mode from the running executable path.
pub fn detect_install_mode_for_exe(exe_path: &Path) -> InstallMode {
    #[cfg(target_os = "windows")]
    {
        let lowered = exe_path.to_string_lossy().to_ascii_lowercase();
        if lowered.contains("\\windowsapps\\") || lowered.contains("/windowsapps/") {
            return InstallMode::WindowsMsix;
        }
        // Also detect packaged MSIX identity via env/package context if present.
        if std::env::var("BITCHAT_SIMULATE_MSIX")
            .ok()
            .is_some_and(|v| v == "1")
        {
            return InstallMode::WindowsMsix;
        }
        InstallMode::WindowsTraditional
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = exe_path;
        InstallMode::UnixStandard
    }
}

pub fn detect_install_mode() -> InstallMode {
    let exe = std::env::current_exe().unwrap_or_else(|_| PathBuf::from("bitchat"));
    detect_install_mode_for_exe(&exe)
}

#[cfg(target_os = "windows")]
mod win_reg {
    use super::*;
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::{LPARAM, WPARAM};
    use windows::Win32::System::Registry::{
        RegCloseKey, RegOpenKeyExW, RegQueryValueExW, RegSetValueExW, HKEY, HKEY_CURRENT_USER,
        KEY_READ, KEY_WRITE, REG_EXPAND_SZ, REG_SZ, REG_VALUE_TYPE,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        SendMessageTimeoutW, HWND_BROADCAST, SMTO_ABORTIFHUNG, WM_SETTINGCHANGE,
    };

    fn to_wide(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    pub fn read_hkcu_user_path() -> Result<(String, REG_VALUE_TYPE), CoreError> {
        let subkey = to_wide("Environment");
        let val_name = to_wide("Path");
        let mut hkey = HKEY::default();
        let open_err = unsafe {
            RegOpenKeyExW(
                HKEY_CURRENT_USER,
                PCWSTR(subkey.as_ptr()),
                0,
                KEY_READ,
                &mut hkey,
            )
        };
        if open_err.is_err() {
            return Ok((String::new(), REG_EXPAND_SZ));
        }

        let mut val_type = REG_EXPAND_SZ;
        let mut byte_len: u32 = 0;
        let query_sz = unsafe {
            RegQueryValueExW(
                hkey,
                PCWSTR(val_name.as_ptr()),
                None,
                Some(&mut val_type),
                None,
                Some(&mut byte_len),
            )
        };
        if query_sz.is_err() || byte_len == 0 {
            let _ = unsafe { RegCloseKey(hkey) };
            return Ok((String::new(), REG_EXPAND_SZ));
        }

        let mut buf = vec![0u8; byte_len as usize];
        let query_data = unsafe {
            RegQueryValueExW(
                hkey,
                PCWSTR(val_name.as_ptr()),
                None,
                Some(&mut val_type),
                Some(buf.as_mut_ptr()),
                Some(&mut byte_len),
            )
        };
        let _ = unsafe { RegCloseKey(hkey) };
        if query_data.is_err() {
            return Err(CoreError::configuration(
                "Failed reading current-user PATH from Windows Registry (HKCU\\Environment)",
            ));
        }

        let u16_slice: Vec<u16> = buf[..byte_len as usize]
            .as_chunks::<2>()
            .0
            .iter()
            .map(|&[lo, hi]| u16::from_le_bytes([lo, hi]))
            .collect();
        let end = u16_slice
            .iter()
            .position(|&c| c == 0)
            .unwrap_or(u16_slice.len());
        let decoded = String::from_utf16_lossy(&u16_slice[..end]);
        let preserved_type = if val_type == REG_SZ {
            REG_SZ
        } else {
            REG_EXPAND_SZ
        };
        Ok((decoded, preserved_type))
    }

    pub fn write_hkcu_user_path(new_val: &str, val_type: REG_VALUE_TYPE) -> Result<(), CoreError> {
        let subkey = to_wide("Environment");
        let val_name = to_wide("Path");
        let mut hkey = HKEY::default();
        let open_err = unsafe {
            RegOpenKeyExW(
                HKEY_CURRENT_USER,
                PCWSTR(subkey.as_ptr()),
                0,
                KEY_WRITE,
                &mut hkey,
            )
        };
        if open_err.is_err() {
            return Err(CoreError::configuration(
                "Failed opening HKCU\\Environment for writing user PATH",
            ));
        }

        let wide_val = to_wide(new_val);
        let bytes: Vec<u8> = wide_val.iter().flat_map(|w| w.to_le_bytes()).collect();
        let set_err =
            unsafe { RegSetValueExW(hkey, PCWSTR(val_name.as_ptr()), 0, val_type, Some(&bytes)) };
        let _ = unsafe { RegCloseKey(hkey) };
        if set_err.is_err() {
            return Err(CoreError::configuration(
                "Failed updating HKCU\\Environment\\Path in Windows Registry",
            ));
        }

        // Notify Explorer and newly launched terminals that Environment changed.
        let env_wide = to_wide("Environment");
        let mut result: usize = 0;
        let _ = unsafe {
            SendMessageTimeoutW(
                HWND_BROADCAST,
                WM_SETTINGCHANGE,
                WPARAM(0),
                LPARAM(env_wide.as_ptr() as isize),
                SMTO_ABORTIFHUNG,
                1500,
                Some(&mut result),
            )
        };
        Ok(())
    }

    pub fn msix_alias_path() -> Option<PathBuf> {
        std::env::var("LOCALAPPDATA")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .map(|base| {
                PathBuf::from(base)
                    .join("Microsoft")
                    .join("WindowsApps")
                    .join("bitchat.exe")
            })
    }
}

/// Inspect the live platform-aware CLI PATH / App Execution Alias status.
pub fn path_integration_status(
    executable: Option<&Path>,
) -> Result<PathIntegrationStatus, CoreError> {
    let exe_path = match executable {
        Some(p) => p.to_path_buf(),
        None => std::env::current_exe().map_err(|e| {
            CoreError::configuration(format!("Could not locate current executable: {e}"))
        })?,
    };
    let mode = detect_install_mode_for_exe(&exe_path);

    match mode {
        InstallMode::WindowsMsix => {
            #[cfg(target_os = "windows")]
            let alias_path = win_reg::msix_alias_path();
            #[cfg(not(target_os = "windows"))]
            let alias_path: Option<PathBuf> = None;

            let exists = alias_path.as_ref().is_some_and(|p| p.exists());
            let target = alias_path
                .map(|p| p.display().to_string())
                .unwrap_or_else(|| {
                    "%LOCALAPPDATA%\\Microsoft\\WindowsApps\\bitchat.exe".to_string()
                });
            Ok(PathIntegrationStatus {
                supported: false,
                managed_by_os: true,
                enabled: exists,
                install_mode: mode.as_str().to_string(),
                target_path: target,
                alias_name: "bitchat.exe".to_string(),
                requires_terminal_restart: false,
                detail: if exists {
                    "Managed by Windows MSIX App Execution Alias (bitchat.exe is active in WindowsApps). Configure in Windows Settings -> Apps -> Advanced app settings -> App execution aliases.".to_string()
                } else {
                    "MSIX package uses Windows App Execution Aliases (bitchat.exe) instead of User PATH. Enable 'bitchat.exe' under Windows Settings -> App execution aliases.".to_string()
                },
            })
        }
        InstallMode::WindowsTraditional => {
            let exe_dir = exe_path
                .parent()
                .ok_or_else(|| {
                    CoreError::configuration("Could not determine executable parent directory")
                })?
                .to_path_buf();
            let dir_str = exe_dir.display().to_string();

            #[cfg(target_os = "windows")]
            let enabled = {
                let (current_path, _) = win_reg::read_hkcu_user_path()?;
                path_value_contains_dir(&current_path, &dir_str, ';', true)
            };
            #[cfg(not(target_os = "windows"))]
            let enabled = false;

            Ok(PathIntegrationStatus {
                supported: true,
                managed_by_os: false,
                enabled,
                install_mode: mode.as_str().to_string(),
                target_path: dir_str.clone(),
                alias_name: "bitchat.exe".to_string(),
                requires_terminal_restart: true,
                detail: if enabled {
                    format!(
                        "Present in current-user PATH ({dir_str}). Run 'bitchat' from any new terminal window."
                    )
                } else {
                    format!(
                        "Not in current-user PATH ({dir_str}). Enable to run 'bitchat' from any new terminal (no admin required)."
                    )
                },
            })
        }
        InstallMode::UnixStandard => {
            let home = crate::storage::home_dir()
                .ok_or_else(|| CoreError::configuration("Could not resolve user HOME directory"))?;
            let local_bin = home.join(".local").join("bin");
            let symlink_path = local_bin.join("bitchat");
            let env_path = std::env::var("PATH").unwrap_or_default();
            let exe_dir = exe_path
                .parent()
                .map(|p| p.display().to_string())
                .unwrap_or_default();
            let in_env = path_value_contains_dir(&env_path, &exe_dir, ':', false)
                || (symlink_path.exists()
                    && path_value_contains_dir(
                        &env_path,
                        &local_bin.display().to_string(),
                        ':',
                        false,
                    ));
            Ok(PathIntegrationStatus {
                supported: true,
                managed_by_os: false,
                enabled: symlink_path.exists() || in_env,
                install_mode: mode.as_str().to_string(),
                target_path: symlink_path.display().to_string(),
                alias_name: "bitchat".to_string(),
                requires_terminal_restart: !in_env,
                detail: if symlink_path.exists() {
                    format!("CLI symlink installed at {}.", symlink_path.display())
                } else if in_env {
                    format!("Executable directory ({exe_dir}) is already on PATH.")
                } else {
                    format!(
                        "Enable to create user symlink at {} (ensure ~/.local/bin is in PATH).",
                        symlink_path.display()
                    )
                },
            })
        }
    }
}

/// Enable or disable platform-appropriate CLI PATH integration safely (no admin required).
pub fn set_path_integration(
    enabled: bool,
    executable: Option<&Path>,
) -> Result<PathIntegrationStatus, CoreError> {
    let exe_path = match executable {
        Some(p) => p.to_path_buf(),
        None => std::env::current_exe().map_err(|e| {
            CoreError::configuration(format!("Could not locate current executable: {e}"))
        })?,
    };
    let mode = detect_install_mode_for_exe(&exe_path);

    match mode {
        InstallMode::WindowsMsix => {
            // Never mutate HKCU\Environment\Path for MSIX packages.
            path_integration_status(Some(&exe_path))
        }
        InstallMode::WindowsTraditional => {
            #[cfg(target_os = "windows")]
            {
                let exe_dir = exe_path.parent().ok_or_else(|| {
                    CoreError::configuration("Could not determine executable directory")
                })?;
                let dir_str = exe_dir.display().to_string();
                let (current, val_type) = win_reg::read_hkcu_user_path()?;
                let (updated, changed) = if enabled {
                    add_dir_to_path_value(&current, &dir_str, ';', true)
                } else {
                    remove_dir_from_path_value(&current, &dir_str, ';', true)
                };
                if changed {
                    win_reg::write_hkcu_user_path(&updated, val_type)?;
                }
                let mut status = path_integration_status(Some(&exe_path))?;
                if changed {
                    status.detail = if enabled {
                        format!(
                            "Added '{dir_str}' to current-user PATH. Reopen terminal windows to run 'bitchat'."
                        )
                    } else {
                        format!(
                            "Removed '{dir_str}' from current-user PATH. Reopen terminal windows for changes to apply."
                        )
                    };
                }
                Ok(status)
            }
            #[cfg(not(target_os = "windows"))]
            {
                let _ = enabled;
                path_integration_status(Some(&exe_path))
            }
        }
        InstallMode::UnixStandard => {
            #[cfg(unix)]
            {
                use std::os::unix::fs::symlink;
                let home = crate::storage::home_dir().ok_or_else(|| {
                    CoreError::configuration("Could not resolve user HOME directory")
                })?;
                let local_bin = home.join(".local").join("bin");
                let link_path = local_bin.join("bitchat");
                if enabled {
                    std::fs::create_dir_all(&local_bin).map_err(|e| {
                        CoreError::configuration(format!(
                            "Failed creating '{}': {e}",
                            local_bin.display()
                        ))
                    })?;
                    if link_path.symlink_metadata().is_ok() {
                        let meta = std::fs::symlink_metadata(&link_path).map_err(|e| {
                            CoreError::configuration(format!("Failed inspecting link: {e}"))
                        })?;
                        if meta.file_type().is_symlink() {
                            let _ = std::fs::remove_file(&link_path);
                        } else {
                            return Err(CoreError::configuration(format!(
                                "Refusing to overwrite non-symlink file at '{}'",
                                link_path.display()
                            )));
                        }
                    }
                    symlink(&exe_path, &link_path).map_err(|e| {
                        CoreError::configuration(format!(
                            "Failed creating symlink '{}': {e}",
                            link_path.display()
                        ))
                    })?;
                } else if let Ok(meta) = std::fs::symlink_metadata(&link_path) {
                    if meta.file_type().is_symlink() {
                        std::fs::remove_file(&link_path).map_err(|e| {
                            CoreError::configuration(format!(
                                "Failed removing symlink '{}': {e}",
                                link_path.display()
                            ))
                        })?;
                    }
                }
                path_integration_status(Some(&exe_path))
            }
            #[cfg(not(unix))]
            {
                let _ = enabled;
                path_integration_status(Some(&exe_path))
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_windows_path_add_dedup_preserve_and_remove() {
        let initial = r"C:\Windows\System32;C:\Users\Alice\bin;";
        let target = r"C:\Users\Alice\AppData\Local\Programs\BitChat";

        assert!(!path_value_contains_dir(initial, target, ';', true));

        let (added, changed1) = add_dir_to_path_value(initial, target, ';', true);
        assert!(changed1);
        assert!(path_value_contains_dir(&added, target, ';', true));
        assert!(path_value_contains_dir(
            &added,
            r"C:\Windows\System32",
            ';',
            true
        ));
        assert!(path_value_contains_dir(
            &added,
            r"C:\Users\Alice\bin",
            ';',
            true
        ));

        // Duplicate add with different casing & trailing slash must NOT duplicate!
        let (dup, changed2) = add_dir_to_path_value(
            &added,
            r"c:\users\alice\appdata\local\programs\bitchat\",
            ';',
            true,
        );
        assert!(!changed2);
        assert_eq!(dup, added);

        // Removal removes ONLY BitChat entry and preserves everything else
        let (removed, changed3) = remove_dir_from_path_value(&added, target, ';', true);
        assert!(changed3);
        assert!(!path_value_contains_dir(&removed, target, ';', true));
        assert!(path_value_contains_dir(
            &removed,
            r"C:\Windows\System32",
            ';',
            true
        ));
        assert!(path_value_contains_dir(
            &removed,
            r"C:\Users\Alice\bin",
            ';',
            true
        ));

        // Second removal is a no-op
        let (removed2, changed4) = remove_dir_from_path_value(&removed, target, ';', true);
        assert!(!changed4);
        assert_eq!(removed2, removed);
    }

    #[test]
    fn test_msix_detection_never_mutates_user_path() {
        let msix_exe = PathBuf::from(
            r"C:\Program Files\WindowsApps\Java-Mx.BitChat_0.7.0.0_x64__abc\app\bitchat.exe",
        );
        #[cfg(target_os = "windows")]
        {
            assert_eq!(
                detect_install_mode_for_exe(&msix_exe),
                InstallMode::WindowsMsix
            );
            let st = path_integration_status(Some(&msix_exe)).expect("msix status");
            assert!(st.managed_by_os);
            assert!(!st.supported);
            assert_eq!(st.install_mode, "windows_msix");
            assert_eq!(st.alias_name, "bitchat.exe");
            // Calling set_path_integration on MSIX is a safe no-op returning OS-managed status
            let st2 = set_path_integration(true, Some(&msix_exe)).expect("msix no-op");
            assert!(st2.managed_by_os);
        }
        #[cfg(not(target_os = "windows"))]
        {
            assert_eq!(
                detect_install_mode_for_exe(&msix_exe),
                InstallMode::UnixStandard
            );
        }
    }
}
