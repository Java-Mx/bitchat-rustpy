//! Per-user cross-platform startup registration (Windows `.lnk` + HKCU registry,
//! Linux XDG autostart `.desktop`, macOS LaunchAgent `.plist`).

use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::errors::CoreError;
use crate::storage::home_dir;

/// Escape XML special characters for safe macOS LaunchAgent `.plist` generation.
pub fn escape_xml_text(raw: &str) -> Result<String, CoreError> {
    if raw.bytes().any(|b| b == 0 || b == b'\r' || b == b'\n') {
        return Err(CoreError::validation(
            "Startup executable path contains forbidden control or newline characters",
        ));
    }
    let mut out = String::with_capacity(raw.len());
    for ch in raw.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&apos;"),
            _ => out.push(ch),
        }
    }
    Ok(out)
}

/// Escape an executable path for safe quoting inside a Linux XDG `.desktop` `Exec=` field.
pub fn escape_desktop_exec_path(raw: &str) -> Result<String, CoreError> {
    if raw.bytes().any(|b| b == 0 || b == b'\r' || b == b'\n') {
        return Err(CoreError::validation(
            "Startup executable path contains forbidden control or newline characters",
        ));
    }
    let mut out = String::with_capacity(raw.len());
    for ch in raw.chars() {
        match ch {
            '\\' | '"' | '`' | '$' => {
                out.push('\\');
                out.push(ch);
            }
            _ => out.push(ch),
        }
    }
    Ok(out)
}

#[cfg(target_os = "windows")]
pub const APP_REG_KEY: &str = "Software\\Java-Mx\\BitChat";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NativeStartupStatus {
    pub enabled: bool,
    pub entry_path: String,
    pub platform: String,
    pub detail: String,
}

/// Resolve the per-user startup directory, honoring `BITCHAT_STARTUP_DIR` for isolated tests.
pub fn resolve_startup_dir(override_dir: Option<&Path>) -> Result<PathBuf, CoreError> {
    if let Some(dir) = override_dir {
        return Ok(dir.to_path_buf());
    }
    if let Ok(env_dir) = std::env::var("BITCHAT_STARTUP_DIR") {
        let trimmed = env_dir.trim();
        if !trimmed.is_empty() {
            return Ok(PathBuf::from(trimmed));
        }
    }

    #[cfg(target_os = "windows")]
    {
        let base = std::env::var("APPDATA")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .map(PathBuf::from)
            .or_else(|| home_dir().map(|h| h.join("AppData").join("Roaming")))
            .ok_or_else(|| {
                CoreError::configuration("Could not resolve APPDATA / home directory on Windows")
            })?;
        Ok(base
            .join("Microsoft")
            .join("Windows")
            .join("Start Menu")
            .join("Programs")
            .join("Startup"))
    }
    #[cfg(target_os = "macos")]
    {
        let home = home_dir().ok_or_else(|| {
            CoreError::configuration("Home directory could not be resolved on macOS")
        })?;
        Ok(home.join("Library").join("LaunchAgents"))
    }
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    {
        let config_home = std::env::var("XDG_CONFIG_HOME")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .map(PathBuf::from)
            .or_else(|| home_dir().map(|h| h.join(".config")))
            .ok_or_else(|| {
                CoreError::configuration("XDG_CONFIG_HOME / HOME could not be resolved")
            })?;
        Ok(config_home.join("autostart"))
    }
}

pub fn startup_entry_path(override_dir: Option<&Path>) -> Result<PathBuf, CoreError> {
    let dir = resolve_startup_dir(override_dir)?;
    #[cfg(target_os = "windows")]
    return Ok(dir.join("BitChat.lnk"));
    #[cfg(target_os = "macos")]
    return Ok(dir.join("io.bitchat.agent.plist"));
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    return Ok(dir.join("bitchat.desktop"));
}

pub fn startup_status(override_dir: Option<&Path>) -> Result<NativeStartupStatus, CoreError> {
    let entry = startup_entry_path(override_dir)?;
    let enabled = entry.is_file();
    Ok(NativeStartupStatus {
        enabled,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: if enabled {
            format!("BitChat sign-in startup is ENABLED ({})", entry.display())
        } else {
            format!("BitChat sign-in startup is DISABLED ({})", entry.display())
        },
    })
}

pub fn enable_startup(
    executable: Option<&Path>,
    override_dir: Option<&Path>,
) -> Result<NativeStartupStatus, CoreError> {
    let entry = startup_entry_path(override_dir)?;
    if let Some(parent) = entry.parent() {
        fs::create_dir_all(parent).map_err(|e| {
            CoreError::configuration(format!("Failed creating startup directory: {e}"))
        })?;
    }
    let exe_path = match executable {
        Some(p) => p.to_path_buf(),
        None => std::env::current_exe().unwrap_or_else(|_| PathBuf::from("bitchat")),
    };
    let exe_str = exe_path.display().to_string();

    #[cfg(target_os = "windows")]
    {
        let work_dir = exe_path
            .parent()
            .map(|p| p.display().to_string())
            .unwrap_or_else(|| ".".to_string());
        let bundled_ico = exe_path
            .parent()
            .map(|p| p.join("assets").join("bitchat.ico"))
            .filter(|p| p.is_file());
        let icon_loc = bundled_ico
            .map(|p| p.display().to_string())
            .unwrap_or_else(|| format!("{exe_str},0"));

        let ps_script = "$ws = New-Object -ComObject WScript.Shell; \
            $sc = $ws.CreateShortcut($env:BITCHAT_LNK_PATH); \
            $sc.TargetPath = $env:BITCHAT_TARGET_EXE; \
            $sc.Arguments = '--startup-launch'; \
            $sc.WorkingDirectory = $env:BITCHAT_WORKDIR; \
            $sc.IconLocation = $env:BITCHAT_ICON_LOC; \
            $sc.Description = 'Start BitChat after Windows user sign-in'; \
            $sc.Save()";

        let created_via_com = std::process::Command::new("powershell")
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                ps_script,
            ])
            .env("BITCHAT_LNK_PATH", &entry)
            .env("BITCHAT_TARGET_EXE", &exe_str)
            .env("BITCHAT_WORKDIR", &work_dir)
            .env("BITCHAT_ICON_LOC", &icon_loc)
            .output()
            .map(|o| o.status.success() && entry.is_file())
            .unwrap_or(false);

        if !created_via_com {
            let fallback = format!(
                "[InternetShortcut]\r\nTargetPath={exe_str}\r\nArguments=--startup-launch\r\nWorkingDirectory={work_dir}\r\n"
            );
            fs::write(&entry, fallback).map_err(|e| {
                CoreError::configuration(format!(
                    "Failed writing startup shortcut {}: {e}",
                    entry.display()
                ))
            })?;
        }
        if override_dir.is_none() && std::env::var_os("BITCHAT_STARTUP_DIR").is_none() {
            sync_windows_registry_startup_flag(true);
        }
    }

    #[cfg(target_os = "macos")]
    {
        let safe_exe = escape_xml_text(&exe_str)?;
        let content = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
             <!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n\
             <plist version=\"1.0\">\n\
             <dict>\n\
               <key>Label</key><string>io.bitchat.agent</string>\n\
               <key>ProgramArguments</key>\n\
               <array><string>{safe_exe}</string><string>--startup-launch</string></array>\n\
               <key>RunAtLoad</key><true/>\n\
             </dict>\n\
             </plist>\n"
        );
        fs::write(&entry, content).map_err(|e| {
            CoreError::configuration(format!(
                "Failed writing macOS LaunchAgent {}: {e}",
                entry.display()
            ))
        })?;
    }

    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    {
        let safe_exe = escape_desktop_exec_path(&exe_str)?;
        let content = format!(
            "[Desktop Entry]\n\
             Type=Application\n\
             Name=BitChat\n\
             Comment=Decentralized Encrypted Peer-to-Peer Mesh Chat\n\
             Exec=\"{safe_exe}\" --startup-launch\n\
             Terminal=true\n\
             X-GNOME-Autostart-enabled=true\n"
        );
        fs::write(&entry, content).map_err(|e| {
            CoreError::configuration(format!(
                "Failed writing XDG autostart entry {}: {e}",
                entry.display()
            ))
        })?;
    }

    Ok(NativeStartupStatus {
        enabled: true,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: format!("Enabled BitChat sign-in startup at {}", entry.display()),
    })
}

pub fn disable_startup(override_dir: Option<&Path>) -> Result<NativeStartupStatus, CoreError> {
    let entry = startup_entry_path(override_dir)?;
    let mut removed = false;
    if entry.is_file() {
        fs::remove_file(&entry).map_err(|e| {
            CoreError::configuration(format!(
                "Failed removing startup entry {}: {e}",
                entry.display()
            ))
        })?;
        removed = true;
    }
    #[cfg(target_os = "windows")]
    {
        // Also remove any legacy `.cmd` startup entry created by Stage 6 prototype
        if let Some(parent) = entry.parent() {
            let legacy_cmd = parent.join("BitChat.cmd");
            if legacy_cmd.is_file() {
                let _ = fs::remove_file(&legacy_cmd);
                removed = true;
            }
        }
        if override_dir.is_none() && std::env::var_os("BITCHAT_STARTUP_DIR").is_none() {
            sync_windows_registry_startup_flag(false);
        }
    }

    Ok(NativeStartupStatus {
        enabled: false,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: if removed {
            "Disabled BitChat sign-in startup (entry removed).".to_string()
        } else {
            "BitChat sign-in startup was already disabled.".to_string()
        },
    })
}

#[cfg(target_os = "windows")]
fn sync_windows_registry_startup_flag(enabled: bool) {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::System::Registry::{
        RegCloseKey, RegCreateKeyExW, RegSetValueExW, HKEY, HKEY_CURRENT_USER, KEY_SET_VALUE,
        REG_DWORD, REG_OPTION_NON_VOLATILE,
    };

    let subkey: Vec<u16> = OsStr::new(APP_REG_KEY)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let val_name: Vec<u16> = OsStr::new("StartupEnabled")
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let dword: u32 = u32::from(enabled);
    let bytes = dword.to_le_bytes();

    unsafe {
        let mut hkey = HKEY::default();
        if RegCreateKeyExW(
            HKEY_CURRENT_USER,
            PCWSTR(subkey.as_ptr()),
            0,
            PCWSTR::null(),
            REG_OPTION_NON_VOLATILE,
            KEY_SET_VALUE,
            None,
            &mut hkey,
            None,
        )
        .is_ok()
        {
            let _ = RegSetValueExW(hkey, PCWSTR(val_name.as_ptr()), 0, REG_DWORD, Some(&bytes));
            let _ = RegCloseKey(hkey);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_startup_path_escaping_prevents_xml_and_desktop_injection() {
        let xml = escape_xml_text("/Applications/Bit&Chat <v0.7>/bitchat").unwrap();
        assert_eq!(xml, "/Applications/Bit&amp;Chat &lt;v0.7&gt;/bitchat");
        assert!(escape_xml_text("/bad\npath").is_err());

        let desk = escape_desktop_exec_path("/opt/bit\"$chat`/bitchat").unwrap();
        assert_eq!(desk, "/opt/bit\\\"\\$chat\\`/bitchat");
        assert!(escape_desktop_exec_path("/bad\r\nExec=evil").is_err());
    }
}
