//! Pure-Rust Startup Registration & Safe Uninstaller (Stage 6).
//!
//! Mirrors BitChat's cross-platform startup & uninstaller safety semantics:
//! - Respects `BITCHAT_STARTUP_DIR` env override for isolated testing.
//! - Never removes user data (`~/.bitchat`) unless explicitly requested.
//! - Never deletes shared system/Scripts directories or git source checkouts.
//! - Supports `--dry-run` preview before executing any removal.

use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::errors::CoreError;
use crate::storage::{default_data_dir, home_dir};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StartupStatus {
    pub enabled: bool,
    pub entry_path: String,
    pub platform: String,
    pub detail: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UninstallPlan {
    pub dry_run: bool,
    pub remove_user_data: bool,
    pub startup_entry: Option<String>,
    pub user_data_dir: Option<String>,
    pub preserved_items: Vec<String>,
    pub removable_items: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UninstallResult {
    pub dry_run: bool,
    pub removed_items: Vec<String>,
    pub skipped_items: Vec<String>,
    pub errors: Vec<String>,
}

fn startup_entry_path() -> Result<PathBuf, CoreError> {
    if let Ok(override_dir) = std::env::var("BITCHAT_STARTUP_DIR") {
        let trimmed = override_dir.trim();
        if !trimmed.is_empty() {
            let base = PathBuf::from(trimmed);
            #[cfg(target_os = "windows")]
            return Ok(base.join("BitChat.cmd"));
            #[cfg(target_os = "macos")]
            return Ok(base.join("io.bitchat.agent.plist"));
            #[cfg(not(any(target_os = "windows", target_os = "macos")))]
            return Ok(base.join("bitchat.desktop"));
        }
    }

    #[cfg(target_os = "windows")]
    {
        let appdata = std::env::var("APPDATA").map_err(|_| {
            CoreError::configuration("APPDATA environment variable is unavailable on Windows")
        })?;
        Ok(PathBuf::from(appdata)
            .join("Microsoft")
            .join("Windows")
            .join("Start Menu")
            .join("Programs")
            .join("Startup")
            .join("BitChat.cmd"))
    }
    #[cfg(target_os = "macos")]
    {
        let home = home_dir().ok_or_else(|| {
            CoreError::configuration("Home directory could not be resolved on macOS")
        })?;
        Ok(home
            .join("Library")
            .join("LaunchAgents")
            .join("io.bitchat.agent.plist"))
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
        Ok(config_home.join("autostart").join("bitchat.desktop"))
    }
}

pub fn startup_status() -> Result<StartupStatus, CoreError> {
    let entry = startup_entry_path()?;
    let enabled = entry.exists();
    Ok(StartupStatus {
        enabled,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: if enabled {
            "BitChat launch-on-startup is enabled.".to_string()
        } else {
            "BitChat launch-on-startup is disabled.".to_string()
        },
    })
}

/// Validate an executable path before embedding it into OS startup scripts
/// (`.cmd`, `.desktop`, `.plist`) to prevent shell/batch/XML metacharacter injection.
pub fn validate_startup_executable_path(exe_path: &Path) -> Result<String, CoreError> {
    let exe_str = exe_path
        .to_str()
        .ok_or_else(|| CoreError::configuration("Executable path contains non-UTF-8 characters"))?;
    let trimmed = exe_str.trim();
    if trimmed.is_empty() {
        return Err(CoreError::configuration(
            "Executable path must not be empty",
        ));
    }
    if trimmed.chars().any(|c| {
        c.is_control()
            || matches!(
                c,
                '"' | '\'' | '&' | '|' | '<' | '>' | '%' | ';' | '`' | '$' | '^'
            )
    }) {
        return Err(CoreError::configuration(
            "Executable path contains unsafe shell or XML metacharacters",
        ));
    }
    Ok(trimmed.to_string())
}

pub fn enable_startup(executable: Option<&Path>) -> Result<StartupStatus, CoreError> {
    let entry = startup_entry_path()?;
    if let Some(parent) = entry.parent() {
        fs::create_dir_all(parent).map_err(|e| {
            CoreError::configuration(format!("Failed creating startup directory: {e}"))
        })?;
    }
    let exe_path = match executable {
        Some(p) => p.to_path_buf(),
        None => std::env::current_exe().unwrap_or_else(|_| PathBuf::from("bitchat")),
    };
    let exe_str = validate_startup_executable_path(&exe_path)?;

    #[cfg(target_os = "windows")]
    let content = format!("@echo off\r\nstart \"\" \"{exe_str}\" --startup-launch\r\n");

    #[cfg(target_os = "macos")]
    let content = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
         <!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n\
         <plist version=\"1.0\">\n\
         <dict>\n\
           <key>Label</key><string>io.bitchat.agent</string>\n\
           <key>ProgramArguments</key>\n\
           <array><string>{exe_str}</string><string>--startup-launch</string></array>\n\
           <key>RunAtLoad</key><true/>\n\
         </dict>\n\
         </plist>\n"
    );

    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let content = format!(
        "[Desktop Entry]\n\
         Type=Application\n\
         Name=BitChat\n\
         Comment=Encrypted Peer-to-Peer Mesh Chat\n\
         Exec=\"{exe_str}\" --startup-launch\n\
         Terminal=true\n\
         X-GNOME-Autostart-enabled=true\n"
    );

    fs::write(&entry, content).map_err(|e| {
        CoreError::configuration(format!(
            "Failed writing startup entry {}: {e}",
            entry.display()
        ))
    })?;

    Ok(StartupStatus {
        enabled: true,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: format!("Enabled BitChat launch-on-startup at {}", entry.display()),
    })
}

pub fn disable_startup() -> Result<StartupStatus, CoreError> {
    let entry = startup_entry_path()?;
    if entry.exists() {
        fs::remove_file(&entry).map_err(|e| {
            CoreError::configuration(format!(
                "Failed removing startup entry {}: {e}",
                entry.display()
            ))
        })?;
    }
    Ok(StartupStatus {
        enabled: false,
        entry_path: entry.display().to_string(),
        platform: std::env::consts::OS.to_string(),
        detail: "Disabled BitChat launch-on-startup.".to_string(),
    })
}

fn is_safe_user_data_dir(dir: &Path) -> bool {
    // Never allow deleting filesystem root, home root, or a git checkout
    if dir.parent().is_none() {
        return false;
    }
    if let Some(home) = home_dir() {
        if dir == home {
            return false;
        }
    }
    !dir.join(".git").exists()
}

/// Build a safe, inspectable uninstall plan without mutating disk.
pub fn plan_uninstall(
    data_dir: Option<&Path>,
    remove_user_data: bool,
    dry_run: bool,
) -> UninstallPlan {
    let mut removable_items = Vec::new();
    let mut preserved_items = Vec::new();

    let startup_entry = startup_entry_path().ok().filter(|p| p.exists());
    if let Some(ref s) = startup_entry {
        removable_items.push(s.display().to_string());
    }

    let resolved_data = data_dir.map(PathBuf::from).unwrap_or_else(default_data_dir);
    let user_data_dir = if resolved_data.exists() {
        let s = resolved_data.display().to_string();
        if remove_user_data && is_safe_user_data_dir(&resolved_data) {
            removable_items.push(s.clone());
        } else {
            preserved_items.push(format!("{s} (user identity & config preserved)"));
        }
        Some(s)
    } else {
        None
    };

    UninstallPlan {
        dry_run,
        remove_user_data,
        startup_entry: startup_entry.map(|p| p.display().to_string()),
        user_data_dir,
        preserved_items,
        removable_items,
    }
}

/// Execute an uninstall plan (honoring `dry_run`).
pub fn execute_uninstall(plan: &UninstallPlan) -> UninstallResult {
    let mut removed_items = Vec::new();
    let mut skipped_items = plan.preserved_items.clone();
    let mut errors = Vec::new();

    if plan.dry_run {
        for item in &plan.removable_items {
            skipped_items.push(format!("[dry-run] would remove {item}"));
        }
        return UninstallResult {
            dry_run: true,
            removed_items,
            skipped_items,
            errors,
        };
    }

    if let Some(ref entry_str) = plan.startup_entry {
        let p = Path::new(entry_str);
        if p.exists() {
            match fs::remove_file(p) {
                Ok(()) => removed_items.push(entry_str.clone()),
                Err(e) => errors.push(format!("Failed removing {entry_str}: {e}")),
            }
        }
    }

    if plan.remove_user_data {
        if let Some(ref dir_str) = plan.user_data_dir {
            let p = Path::new(dir_str);
            if p.exists() {
                if is_safe_user_data_dir(p) {
                    match fs::remove_dir_all(p) {
                        Ok(()) => removed_items.push(dir_str.clone()),
                        Err(e) => errors.push(format!("Failed removing {dir_str}: {e}")),
                    }
                } else {
                    errors.push(format!(
                        "Refused to remove unsafe data directory path: {dir_str}"
                    ));
                }
            }
        }
    }

    UninstallResult {
        dry_run: false,
        removed_items,
        skipped_items,
        errors,
    }
}
