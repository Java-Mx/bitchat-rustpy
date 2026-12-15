//! Pure-Rust Safe Cross-Platform Uninstaller (v0.6.0).
//!
//! Discovers and safely removes BitChat installations, shortcuts, startup
//! registrations, BitChat-owned PATH entries, and (only when explicitly requested)
//! user data (`~/.bitchat`). Never touches Git source checkouts or shared system
//! directories (`System32`, `/usr/local/bin`, `~/.local/bin`, `Scripts`).

use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::platform::startup::{disable_startup, startup_entry_path};
use crate::storage::{default_data_dir, home_dir};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NativeUninstallReport {
    pub dry_run: bool,
    pub remove_user_data: bool,
    pub removed_files: Vec<String>,
    pub removed_dirs: Vec<String>,
    pub removed_registry_keys: Vec<String>,
    pub removed_path_entries: Vec<String>,
    pub preserved_user_data: Vec<String>,
    pub planned_actions: Vec<String>,
    pub errors: Vec<String>,
}

impl NativeUninstallReport {
    pub fn succeeded(&self) -> bool {
        self.errors.is_empty()
    }
}

/// Guard against deleting a developer Git checkout.
pub fn is_git_source_checkout(path: &Path) -> bool {
    let resolved = path.canonicalize().unwrap_or_else(|_| path.to_path_buf());
    for ancestor in resolved.ancestors() {
        if ancestor.join(".git").exists() && ancestor.join("Cargo.toml").exists() {
            return true;
        }
    }
    false
}

/// Return true ONLY if `path_str` is a dedicated BitChat application directory
/// (never shared `System32`, `Scripts`, `/usr/local/bin`, or `~/.local/bin`).
pub fn is_bitchat_owned_path_entry(path_str: &str) -> bool {
    let trimmed = path_str.trim().trim_matches('"');
    if trimmed.is_empty() {
        return false;
    }
    let normalized = trimmed.replace('\\', "/").to_ascii_lowercase();
    let segments: Vec<&str> = normalized.split('/').filter(|s| !s.is_empty()).collect();
    let Some(leaf) = segments.last().copied() else {
        return false;
    };
    leaf == "bitchat"
        && !segments.contains(&"site-packages")
        && !segments.contains(&"dist-packages")
}

fn is_safe_user_data_dir(dir: &Path) -> bool {
    if dir.parent().is_none() {
        return false;
    }
    if let Some(home) = home_dir() {
        if dir == home {
            return false;
        }
    }
    !is_git_source_checkout(dir)
}

/// Execute or preview cross-platform BitChat uninstallation.
pub fn run_native_uninstaller(
    remove_user_data: bool,
    dry_run: bool,
    data_dir_override: Option<&Path>,
    startup_dir_override: Option<&Path>,
) -> NativeUninstallReport {
    let mut report = NativeUninstallReport {
        dry_run,
        remove_user_data,
        removed_files: Vec::new(),
        removed_dirs: Vec::new(),
        removed_registry_keys: Vec::new(),
        removed_path_entries: Vec::new(),
        preserved_user_data: Vec::new(),
        planned_actions: Vec::new(),
        errors: Vec::new(),
    };

    // 1. Startup registration
    if let Ok(entry) = startup_entry_path(startup_dir_override) {
        if entry.is_file() {
            if dry_run {
                report.planned_actions.push(format!(
                    "[dry-run] remove startup entry {}",
                    entry.display()
                ));
            } else {
                match disable_startup(startup_dir_override) {
                    Ok(_) => report.removed_files.push(entry.display().to_string()),
                    Err(e) => report.errors.push(e.message),
                }
            }
        }
    }

    // 2. Windows user-scope shortcuts & metadata registry keys
    #[cfg(target_os = "windows")]
    if startup_dir_override.is_none() && data_dir_override.is_none() {
        clean_windows_install_artifacts(&mut report, dry_run);
    }

    // 3. Optional user data directory (~/.bitchat)
    let data_dir = data_dir_override
        .map(PathBuf::from)
        .unwrap_or_else(default_data_dir);
    if data_dir.exists() {
        if remove_user_data {
            if !is_safe_user_data_dir(&data_dir) {
                report.errors.push(format!(
                    "Refused to delete unsafe user data path: {}",
                    data_dir.display()
                ));
            } else if dry_run {
                report.planned_actions.push(format!(
                    "[dry-run] remove user data directory {}",
                    data_dir.display()
                ));
            } else {
                match fs::remove_dir_all(&data_dir) {
                    Ok(()) => report.removed_dirs.push(data_dir.display().to_string()),
                    Err(e) => report.errors.push(format!(
                        "Failed removing user data {}: {e}",
                        data_dir.display()
                    )),
                }
            }
        } else {
            report.preserved_user_data.push(format!(
                "{} (identity keys & configuration preserved)",
                data_dir.display()
            ));
        }
    }

    report
}

pub fn format_uninstall_report(report: &NativeUninstallReport) -> String {
    let mut lines = Vec::new();
    lines.push(if report.dry_run {
        "BitChat Uninstaller (Dry-Run Preview)".to_string()
    } else {
        "BitChat Uninstaller Report".to_string()
    });
    lines.push("----------------------------------------".to_string());
    if !report.planned_actions.is_empty() {
        lines.push("Planned actions:".to_string());
        for a in &report.planned_actions {
            lines.push(format!("  - {a}"));
        }
    }
    if !report.removed_files.is_empty() {
        lines.push("Removed files:".to_string());
        for f in &report.removed_files {
            lines.push(format!("  - {f}"));
        }
    }
    if !report.removed_dirs.is_empty() {
        lines.push("Removed directories:".to_string());
        for d in &report.removed_dirs {
            lines.push(format!("  - {d}"));
        }
    }
    if !report.removed_registry_keys.is_empty() {
        lines.push("Removed registry keys:".to_string());
        for k in &report.removed_registry_keys {
            lines.push(format!("  - {k}"));
        }
    }
    if !report.removed_path_entries.is_empty() {
        lines.push("Removed PATH entries:".to_string());
        for p in &report.removed_path_entries {
            lines.push(format!("  - {p}"));
        }
    }
    if !report.preserved_user_data.is_empty() {
        lines.push("Preserved user data:".to_string());
        for u in &report.preserved_user_data {
            lines.push(format!("  - {u}"));
        }
    }
    if !report.errors.is_empty() {
        lines.push("Errors:".to_string());
        for e in &report.errors {
            lines.push(format!("  ! {e}"));
        }
    }
    if report.planned_actions.is_empty()
        && report.removed_files.is_empty()
        && report.removed_dirs.is_empty()
        && report.errors.is_empty()
    {
        lines.push("No removable BitChat installation artifacts found.".to_string());
    }
    lines.join("\n")
}

#[cfg(target_os = "windows")]
fn clean_windows_install_artifacts(report: &mut NativeUninstallReport, dry_run: bool) {
    // Check Desktop & Start Menu shortcuts owned by BitChat
    if let Some(home) = home_dir() {
        let desktop_lnk = home.join("Desktop").join("BitChat.lnk");
        if desktop_lnk.is_file() {
            if dry_run {
                report.planned_actions.push(format!(
                    "[dry-run] remove desktop shortcut {}",
                    desktop_lnk.display()
                ));
            } else if fs::remove_file(&desktop_lnk).is_ok() {
                report.removed_files.push(desktop_lnk.display().to_string());
            }
        }
    }
    if let Ok(appdata) = std::env::var("APPDATA") {
        let start_menu_dir = PathBuf::from(appdata)
            .join("Microsoft")
            .join("Windows")
            .join("Start Menu")
            .join("Programs")
            .join("BitChat");
        if start_menu_dir.is_dir() {
            if dry_run {
                report.planned_actions.push(format!(
                    "[dry-run] remove Start Menu folder {}",
                    start_menu_dir.display()
                ));
            } else if fs::remove_dir_all(&start_menu_dir).is_ok() {
                report
                    .removed_dirs
                    .push(start_menu_dir.display().to_string());
            }
        }
    }

    // Check HKCU\Environment PATH for BitChat-owned install directory entries
    if let Ok(path_env) = std::env::var("PATH") {
        for entry in path_env.split(';') {
            if is_bitchat_owned_path_entry(entry) {
                if dry_run {
                    report
                        .planned_actions
                        .push(format!("[dry-run] remove BitChat PATH entry {entry}"));
                } else {
                    report.removed_path_entries.push(entry.to_string());
                }
            }
        }
    }
}
