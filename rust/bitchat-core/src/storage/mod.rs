//! Native Rust Storage, Redacted Logging, Startup & Uninstaller Module (Stage 6).
//!
//! Preserves 100% JSON-only persistence (`~/.bitchat/identity.json`,
//! `~/.bitchat/config.json`) with zero SQLite dependencies and full backward
//! compatibility with BitChat v0.4.x Python storage files.

pub mod identity;
pub mod logging;
pub mod uninstall;

use std::path::PathBuf;

pub use identity::{IdentityLoadOutcome, LocalIdentity};
pub use logging::RedactedFileLogger;
pub use uninstall::{
    disable_startup, enable_startup, execute_uninstall, plan_uninstall, startup_status,
    StartupStatus, UninstallPlan, UninstallResult,
};

/// Resolve the default BitChat user data directory (`~/.bitchat`).
///
/// Honors `BITCHAT_DATA_DIR` when explicitly set (useful for isolated tests
/// and portable runs) and otherwise resolves `HOME` / `USERPROFILE`.
pub fn default_data_dir() -> PathBuf {
    if let Ok(override_dir) = std::env::var("BITCHAT_DATA_DIR") {
        let trimmed = override_dir.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }
    home_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join(".bitchat")
}

/// Resolve the current user's home directory across Windows, Linux, and macOS.
pub fn home_dir() -> Option<PathBuf> {
    #[cfg(target_os = "windows")]
    {
        if let Ok(profile) = std::env::var("USERPROFILE") {
            if !profile.trim().is_empty() {
                return Some(PathBuf::from(profile));
            }
        }
        if let (Ok(drive), Ok(path)) = (std::env::var("HOMEDRIVE"), std::env::var("HOMEPATH")) {
            let combined = format!("{drive}{path}");
            if !combined.trim().is_empty() {
                return Some(PathBuf::from(combined));
            }
        }
        std::env::var("HOME")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .map(PathBuf::from)
    }
    #[cfg(not(target_os = "windows"))]
    {
        std::env::var("HOME")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .map(PathBuf::from)
    }
}

pub fn default_config_path() -> PathBuf {
    default_data_dir().join("config.json")
}

pub fn default_identity_path() -> PathBuf {
    default_data_dir().join("identity.json")
}

pub fn default_log_path() -> PathBuf {
    default_data_dir().join("bitchat.log")
}
