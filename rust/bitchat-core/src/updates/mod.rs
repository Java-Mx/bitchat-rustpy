//! Secure Application Update Center (v0.7.1).
//!
//! Provides native Rust release discovery, strict SemVer comparison, offline ETag
//! caching, HTTPS-only official-host enforcement, SHA-256 checksum verification,
//! optional detached Ed25519 signature verification, installation-method awareness,
//! and sanitized release notes for both the BitChat TUI Settings -> Updates page
//! and the `bitchat update` CLI commands.
//!
//! Security guarantees:
//! - Only official GitHub HTTPS origins are permitted (no HTTP downgrade).
//! - Release downloads are streamed to a temporary `.part` file with bounded size
//!   and deleted immediately upon interruption, truncation, or verification failure.
//! - Downloaded installers/archives are moved into place atomically only AFTER
//!   SHA-256 verification against `SHA256SUMS.txt` (and Ed25519 signature check
//!   when a pinned release signing key is configured).
//! - Never executes arbitrary scripts, never silently overwrites a running binary,
//!   and never bypasses OS package managers (WinGet, MSIX, Flatpak, apt/dpkg).

use std::cmp::Ordering;
use std::collections::HashMap;
use std::fmt;
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::Once;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use ed25519_dalek::{Signature, Verifier, VerifyingKey};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use crate::errors::CoreError;
use crate::platform::path_integration::{detect_install_mode_for_exe, InstallMode};
use crate::telemetry::sanitize_terminal_text;

pub const DEFAULT_GITHUB_OWNER: &str = "Java-Mx";
pub const DEFAULT_GITHUB_REPO: &str = "bitchat-rustpy";
pub const DEFAULT_RELEASES_API_URL: &str =
    "https://api.github.com/repos/Java-Mx/bitchat-rustpy/releases?per_page=10";
pub const DEFAULT_RELEASES_PAGE_URL: &str = "https://github.com/Java-Mx/bitchat-rustpy/releases";

/// Maximum GitHub API JSON response size (2 MiB).
pub const MAX_METADATA_BYTES: u64 = 2 * 1024 * 1024;
/// Maximum `SHA256SUMS.txt` / `.sig` response size (256 KiB).
pub const MAX_CHECKSUM_BYTES: u64 = 256 * 1024;
/// Maximum installer/archive download size (100 MiB).
pub const MAX_DOWNLOAD_BYTES: u64 = 100 * 1024 * 1024;
/// Default connect/global HTTP timeout for metadata checks.
pub const DEFAULT_CHECK_TIMEOUT_SECS: u64 = 10;
/// Default global HTTP timeout for binary asset downloads.
pub const DEFAULT_DOWNLOAD_TIMEOUT_SECS: u64 = 180;
/// Maximum sanitized release notes length kept in cache/UI.
pub const MAX_RELEASE_NOTES_CHARS: usize = 8_192;
/// Minimum interval between automatic background checks unless forced (15 min).
pub const AUTO_CHECK_COOLDOWN_SECS: u64 = 900;

/// Allowed official GitHub hosts for release metadata and asset downloads.
pub const ALLOWED_UPDATE_HOSTS: &[&str] = &[
    "api.github.com",
    "github.com",
    "objects.githubusercontent.com",
    "release-assets.githubusercontent.com",
    "github-releases.githubusercontent.com",
];

static RUSTLS_PROVIDER_INIT: Once = Once::new();

#[allow(deprecated)]
fn ensure_rustls_ring_provider() {
    RUSTLS_PROVIDER_INIT.call_once(|| {
        let _ = rustls::crypto::ring::default_provider().install_default();
    });
}

fn now_epoch_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// Strict SemVer 2.0.0 version representation with deterministic ordering.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SemVer {
    pub major: u64,
    pub minor: u64,
    pub patch: u64,
    pub prerelease: Vec<String>,
}

impl SemVer {
    /// Parse a strict SemVer 2.0.0 string (optional leading `v` or `V`).
    pub fn parse(raw: &str) -> Result<Self, CoreError> {
        let trimmed = raw.trim();
        let stripped = trimmed
            .strip_prefix('v')
            .or_else(|| trimmed.strip_prefix('V'))
            .unwrap_or(trimmed);
        if stripped.is_empty() {
            return Err(CoreError::validation("Empty version string"));
        }
        // Drop optional +build metadata (ignored for precedence per SemVer 2.0.0)
        let (core_and_pre, build_opt) = match stripped.split_once('+') {
            Some((left, right)) => (left, Some(right)),
            None => (stripped, None),
        };
        if let Some(build) = build_opt {
            if build.is_empty()
                || build.split('.').any(|seg| {
                    seg.is_empty() || !seg.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
                })
            {
                return Err(CoreError::validation(format!(
                    "Invalid SemVer build metadata in '{raw}'"
                )));
            }
        }

        let (core, pre_opt) = match core_and_pre.split_once('-') {
            Some((left, right)) => (left, Some(right)),
            None => (core_and_pre, None),
        };

        let parts: Vec<&str> = core.split('.').collect();
        if parts.len() != 3 {
            return Err(CoreError::validation(format!(
                "Invalid SemVer core '{raw}': expected MAJOR.MINOR.PATCH"
            )));
        }

        let parse_num = |s: &str| -> Result<u64, CoreError> {
            if s.is_empty() || !s.bytes().all(|b| b.is_ascii_digit()) {
                return Err(CoreError::validation(format!(
                    "Invalid numeric SemVer component '{s}' in '{raw}'"
                )));
            }
            if s.len() > 1 && s.starts_with('0') {
                return Err(CoreError::validation(format!(
                    "Leading zero not allowed in SemVer component '{s}' in '{raw}'"
                )));
            }
            s.parse::<u64>()
                .map_err(|_| CoreError::validation(format!("SemVer component overflow in '{raw}'")))
        };

        let major = parse_num(parts[0])?;
        let minor = parse_num(parts[1])?;
        let patch = parse_num(parts[2])?;

        let mut prerelease = Vec::new();
        if let Some(pre) = pre_opt {
            if pre.is_empty() {
                return Err(CoreError::validation(format!(
                    "Empty prerelease identifier in '{raw}'"
                )));
            }
            for id in pre.split('.') {
                if id.is_empty() || !id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-') {
                    return Err(CoreError::validation(format!(
                        "Invalid prerelease identifier '{id}' in '{raw}'"
                    )));
                }
                if id.bytes().all(|b| b.is_ascii_digit()) && id.len() > 1 && id.starts_with('0') {
                    return Err(CoreError::validation(format!(
                        "Numeric prerelease identifier '{id}' cannot have leading zero in '{raw}'"
                    )));
                }
                prerelease.push(id.to_string());
            }
        }

        Ok(Self {
            major,
            minor,
            patch,
            prerelease,
        })
    }

    pub fn is_prerelease(&self) -> bool {
        !self.prerelease.is_empty()
    }
}

impl fmt::Display for SemVer {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{}.{}", self.major, self.minor, self.patch)?;
        if !self.prerelease.is_empty() {
            write!(f, "-{}", self.prerelease.join("."))?;
        }
        Ok(())
    }
}

impl Ord for SemVer {
    fn cmp(&self, other: &Self) -> Ordering {
        self.major
            .cmp(&other.major)
            .then_with(|| self.minor.cmp(&other.minor))
            .then_with(|| self.patch.cmp(&other.patch))
            .then_with(
                || match (self.prerelease.is_empty(), other.prerelease.is_empty()) {
                    (true, true) => Ordering::Equal,
                    (true, false) => Ordering::Greater, // 1.0.0 > 1.0.0-rc.1
                    (false, true) => Ordering::Less,
                    (false, false) => {
                        for (a, b) in self.prerelease.iter().zip(other.prerelease.iter()) {
                            let a_num = a.parse::<u64>().ok();
                            let b_num = b.parse::<u64>().ok();
                            let ord = match (a_num, b_num) {
                                (Some(x), Some(y)) => x.cmp(&y),
                                (Some(_), None) => Ordering::Less,
                                (None, Some(_)) => Ordering::Greater,
                                (None, None) => a.cmp(b),
                            };
                            if ord != Ordering::Equal {
                                return ord;
                            }
                        }
                        self.prerelease.len().cmp(&other.prerelease.len())
                    }
                },
            )
    }
}

impl PartialOrd for SemVer {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

/// Update release channel preference.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum UpdateChannel {
    #[default]
    Stable,
    Prerelease,
}

impl UpdateChannel {
    pub fn parse(raw: &str) -> Self {
        match raw.trim().to_ascii_lowercase().as_str() {
            "prerelease" | "beta" | "alpha" | "rc" => Self::Prerelease,
            _ => Self::Stable,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Stable => "stable",
            Self::Prerelease => "prerelease",
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Self::Stable => "Stable",
            Self::Prerelease => "Prerelease",
        }
    }
}

/// Detected platform installation method, used to match assets and determine
/// whether direct installer download or package-manager upgrade guidance applies.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum InstallMethod {
    WindowsInnoExe,
    WindowsMsix,
    WindowsWinget,
    LinuxDeb,
    LinuxAppImage,
    LinuxFlatpak,
    MacosArchive,
    CargoOrDev,
    Unknown,
}

impl InstallMethod {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::WindowsInnoExe => "windows_inno_exe",
            Self::WindowsMsix => "windows_msix",
            Self::WindowsWinget => "windows_winget",
            Self::LinuxDeb => "linux_deb",
            Self::LinuxAppImage => "linux_appimage",
            Self::LinuxFlatpak => "linux_flatpak",
            Self::MacosArchive => "macos_archive",
            Self::CargoOrDev => "cargo_or_dev",
            Self::Unknown => "unknown",
        }
    }

    pub const fn display_name(self) -> &'static str {
        match self {
            Self::WindowsInnoExe => "Windows Installer (Inno Setup EXE)",
            Self::WindowsMsix => "Windows MSIX Package",
            Self::WindowsWinget => "Windows WinGet Package",
            Self::LinuxDeb => "Debian / Ubuntu Package (.deb)",
            Self::LinuxAppImage => "Linux Portable (AppImage)",
            Self::LinuxFlatpak => "Linux Flatpak",
            Self::MacosArchive => "macOS Native Archive",
            Self::CargoOrDev => "Source / Cargo Build",
            Self::Unknown => "Standalone Binary",
        }
    }

    /// Whether BitChat can verify and download a matching installer/package artifact locally
    /// for user-initiated installation.
    pub const fn supports_verified_download(self) -> bool {
        matches!(
            self,
            Self::WindowsInnoExe
                | Self::WindowsMsix
                | Self::LinuxDeb
                | Self::LinuxAppImage
                | Self::MacosArchive
                | Self::Unknown
        )
    }

    /// Whether updates are externally managed by an OS package manager rather than direct self-replace.
    pub const fn is_package_manager_managed(self) -> bool {
        matches!(self, Self::WindowsWinget | Self::LinuxFlatpak)
    }

    /// Exact guided upgrade instruction for this installation method.
    pub fn guided_instruction(self, downloaded_path: Option<&Path>) -> String {
        match self {
            Self::WindowsWinget => {
                "Managed by WinGet. Run: winget upgrade --id Java-Mx.BitChat --exact".to_string()
            }
            Self::WindowsMsix => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified MSIX saved to '{}'. Close BitChat and open the MSIX package to upgrade.",
                        p.display()
                    )
                } else {
                    "Download the verified MSIX package (or upgrade via Microsoft Store / App Installer) and close BitChat before installing.".to_string()
                }
            }
            Self::WindowsInnoExe => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified installer saved to '{}'. Close BitChat and run the installer to upgrade cleanly.",
                        p.display()
                    )
                } else {
                    "Download the verified Windows Setup EXE, close BitChat, and run the installer (or run: winget upgrade --id Java-Mx.BitChat --exact).".to_string()
                }
            }
            Self::LinuxFlatpak => {
                "Managed by Flatpak. Update via your Flatpak remote or run: flatpak update io.bitchat.BitChat".to_string()
            }
            Self::LinuxDeb => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified .deb saved to '{}'. Close BitChat and run: sudo apt install '{}'",
                        p.display(),
                        p.display()
                    )
                } else {
                    "Download the verified .deb package and install via: sudo apt install ./BitChat-*.deb".to_string()
                }
            }
            Self::LinuxAppImage => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified AppImage saved to '{}'. Mark executable (chmod +x) and replace your existing AppImage after closing BitChat.",
                        p.display()
                    )
                } else {
                    "Download the verified AppImage, mark it executable (chmod +x), and launch it after closing BitChat.".to_string()
                }
            }
            Self::MacosArchive => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified macOS archive saved to '{}'. Extract and replace the installed binary after closing BitChat (or upgrade via Homebrew).",
                        p.display()
                    )
                } else {
                    "Download the verified macOS archive from GitHub Releases or update via Homebrew.".to_string()
                }
            }
            Self::CargoOrDev => {
                "Running from a local Cargo/development build. Pull latest `main` and rebuild with `cargo build --release -p bitchat-cli`.".to_string()
            }
            Self::Unknown => {
                if let Some(p) = downloaded_path {
                    format!(
                        "Verified release artifact saved to '{}'. Close BitChat and follow the platform installation steps.",
                        p.display()
                    )
                } else {
                    format!(
                        "Download the verified release for your platform from {DEFAULT_RELEASES_PAGE_URL}."
                    )
                }
            }
        }
    }
}

/// Detect the active runtime installation method from executable path and OS environment.
pub fn detect_install_method() -> InstallMethod {
    let exe = std::env::current_exe().unwrap_or_else(|_| PathBuf::from("bitchat"));
    detect_install_method_for_path(
        &exe,
        std::env::consts::OS,
        std::env::var("FLATPAK_ID").ok().as_deref(),
        std::env::var("APPIMAGE").ok().as_deref(),
    )
}

/// Deterministic installation method detector for both runtime use and unit tests.
pub fn detect_install_method_for_path(
    exe_path: &Path,
    os: &str,
    flatpak_id: Option<&str>,
    appimage_env: Option<&str>,
) -> InstallMethod {
    let lowered = exe_path.to_string_lossy().to_ascii_lowercase();

    if lowered.contains("/target/debug/")
        || lowered.contains("\\target\\debug\\")
        || lowered.contains("/target/release/")
        || lowered.contains("\\target\\release\\")
        || lowered.contains("/.cargo/bin/")
        || lowered.contains("\\.cargo\\bin\\")
    {
        return InstallMethod::CargoOrDev;
    }

    match os {
        "windows" => {
            if detect_install_mode_for_exe(exe_path) == InstallMode::WindowsMsix
                || lowered.contains("\\windowsapps\\")
                || lowered.contains("/windowsapps/")
            {
                return InstallMethod::WindowsMsix;
            }
            if lowered.contains("\\microsoft\\winget\\packages\\")
                || lowered.contains("/microsoft/winget/packages/")
            {
                return InstallMethod::WindowsWinget;
            }
            if let Some(parent) = exe_path.parent() {
                if parent.join("unins000.exe").is_file() || parent.join("unins001.exe").is_file() {
                    return InstallMethod::WindowsInnoExe;
                }
            }
            if lowered.contains("\\program files\\bitchat")
                || lowered.contains("\\appdata\\local\\programs\\bitchat")
            {
                return InstallMethod::WindowsInnoExe;
            }
            InstallMethod::Unknown
        }
        "linux" => {
            if flatpak_id.is_some_and(|v| !v.trim().is_empty()) || lowered.starts_with("/app/") {
                return InstallMethod::LinuxFlatpak;
            }
            if appimage_env.is_some_and(|v| !v.trim().is_empty())
                || lowered.contains(".appimage")
                || lowered.contains("/tmp/.mount_")
            {
                return InstallMethod::LinuxAppImage;
            }
            if lowered.starts_with("/usr/bin/") || lowered.starts_with("/usr/local/bin/") {
                return InstallMethod::LinuxDeb;
            }
            InstallMethod::Unknown
        }
        "macos" => InstallMethod::MacosArchive,
        _ => InstallMethod::Unknown,
    }
}

/// Truthful lifecycle state of the Update Center.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum UpdateStatus {
    #[default]
    Idle,
    Checking,
    UpToDate,
    UpdateAvailable,
    Downloading,
    Verifying,
    VerificationFailed,
    DownloadFailed,
    InstallationPending,
    RestartRequired,
    UnsupportedInstallMethod,
    Offline,
    RateLimited,
}

impl UpdateStatus {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Idle => "idle",
            Self::Checking => "checking",
            Self::UpToDate => "up_to_date",
            Self::UpdateAvailable => "update_available",
            Self::Downloading => "downloading",
            Self::Verifying => "verifying",
            Self::VerificationFailed => "verification_failed",
            Self::DownloadFailed => "download_failed",
            Self::InstallationPending => "installation_pending",
            Self::RestartRequired => "restart_required",
            Self::UnsupportedInstallMethod => "unsupported_install_method",
            Self::Offline => "offline",
            Self::RateLimited => "rate_limited",
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Self::Idle => "Idle (Not Checked)",
            Self::Checking => "Checking for Updates...",
            Self::UpToDate => "Up to Date",
            Self::UpdateAvailable => "Update Available",
            Self::Downloading => "Downloading Update...",
            Self::Verifying => "Verifying Integrity...",
            Self::VerificationFailed => "Verification Failed",
            Self::DownloadFailed => "Download Failed",
            Self::InstallationPending => "Verified — Ready to Install",
            Self::RestartRequired => "Restart Required",
            Self::UnsupportedInstallMethod => "Managed Externally",
            Self::Offline => "Offline (Using Cached Info)",
            Self::RateLimited => "Rate Limited by GitHub API",
        }
    }
}

/// Honest cryptographic verification level achieved for a downloaded artifact.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum TrustVerificationLevel {
    #[default]
    Unverified,
    /// SHA-256 verified against `SHA256SUMS.txt` served over TLS from official GitHub Releases.
    /// Detached Ed25519 signature verification was not available/configured for this release.
    Sha256VerifiedOnly,
    /// Both detached Ed25519 signature over `SHA256SUMS.txt` AND SHA-256 digest verified.
    SignatureAndSha256Verified,
}

impl TrustVerificationLevel {
    pub const fn label(self) -> &'static str {
        match self {
            Self::Unverified => "Unverified",
            Self::Sha256VerifiedOnly => "SHA-256 Verified (HTTPS Release Checksum)",
            Self::SignatureAndSha256Verified => "Ed25519 Signature + SHA-256 Verified",
        }
    }
}

/// Metadata for a single GitHub Release downloadable asset.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UpdateAssetInfo {
    pub name: String,
    pub download_url: String,
    pub size: u64,
    #[serde(default)]
    pub content_type: String,
}

/// Parsed, sanitized metadata for a BitChat GitHub Release.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UpdateReleaseMetadata {
    pub tag_name: String,
    pub version: String,
    pub title: String,
    pub published_at: String,
    pub prerelease: bool,
    pub html_url: String,
    pub release_notes: String,
    pub assets: Vec<UpdateAssetInfo>,
}

/// Persisted offline cache structure stored at `<data_dir>/updates/cache.json`.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct UpdateCacheFile {
    pub etag: Option<String>,
    pub last_checked_epoch: Option<u64>,
    pub channel: UpdateChannel,
    pub latest_release: Option<UpdateReleaseMetadata>,
    pub downloaded_artifact_path: Option<String>,
    pub downloaded_artifact_version: Option<String>,
    pub downloaded_artifact_sha256: Option<String>,
    pub trust_level: TrustVerificationLevel,
}

/// Complete, UI/CLI-ready snapshot of Update Center state.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateSnapshot {
    pub current_version: String,
    pub latest_version: Option<String>,
    pub update_available: bool,
    pub status: UpdateStatus,
    pub channel: UpdateChannel,
    pub platform: String,
    pub arch: String,
    pub install_method: InstallMethod,
    pub published_at: Option<String>,
    pub last_checked_epoch: Option<u64>,
    pub release_title: Option<String>,
    pub release_url: Option<String>,
    pub release_notes: String,
    pub selected_asset: Option<UpdateAssetInfo>,
    pub downloaded_path: Option<String>,
    pub downloaded_sha256: Option<String>,
    pub trust_level: TrustVerificationLevel,
    pub guided_action: String,
    pub error_message: Option<String>,
    pub rate_limit_reset_epoch: Option<u64>,
    pub from_cache: bool,
}

impl UpdateSnapshot {
    pub fn initial(
        current_version: impl Into<String>,
        channel: UpdateChannel,
        install_method: InstallMethod,
    ) -> Self {
        Self {
            current_version: current_version.into(),
            latest_version: None,
            update_available: false,
            status: UpdateStatus::Idle,
            channel,
            platform: std::env::consts::OS.to_string(),
            arch: std::env::consts::ARCH.to_string(),
            install_method,
            published_at: None,
            last_checked_epoch: None,
            release_title: None,
            release_url: Some(DEFAULT_RELEASES_PAGE_URL.to_string()),
            release_notes: String::new(),
            selected_asset: None,
            downloaded_path: None,
            downloaded_sha256: None,
            trust_level: TrustVerificationLevel::Unverified,
            guided_action: install_method.guided_instruction(None),
            error_message: None,
            rate_limit_reset_epoch: None,
            from_cache: false,
        }
    }
}

/// Configuration for `UpdateService` (supports deterministic testing via overrides).
#[derive(Debug, Clone)]
pub struct UpdateServiceConfig {
    pub data_dir: PathBuf,
    pub current_version: String,
    pub channel: UpdateChannel,
    pub releases_api_url: String,
    pub install_method: InstallMethod,
    pub os: String,
    pub arch: String,
    pub check_timeout_secs: u64,
    pub download_timeout_secs: u64,
    pub max_retries: u32,
    /// Optional pinned Ed25519 verifying key (64 hex chars / 32 bytes).
    /// When configured, `SHA256SUMS.txt.sig` is required and strictly verified.
    pub pinned_ed25519_public_key_hex: Option<String>,
}

impl UpdateServiceConfig {
    pub fn for_runtime(data_dir: PathBuf, channel: UpdateChannel) -> Self {
        Self {
            data_dir,
            current_version: crate::core_version().to_string(),
            channel,
            releases_api_url: DEFAULT_RELEASES_API_URL.to_string(),
            install_method: detect_install_method(),
            os: std::env::consts::OS.to_string(),
            arch: std::env::consts::ARCH.to_string(),
            check_timeout_secs: DEFAULT_CHECK_TIMEOUT_SECS,
            download_timeout_secs: DEFAULT_DOWNLOAD_TIMEOUT_SECS,
            max_retries: 2,
            pinned_ed25519_public_key_hex: None,
        }
    }
}

// ============================================================================
// Security & Validation Primitives
// ============================================================================

/// Validate that a release or asset URL uses HTTPS and points exclusively to an
/// official GitHub release host with no userinfo, whitespace, or control bytes.
pub fn validate_https_release_url(url: &str) -> Result<String, CoreError> {
    let trimmed = url.trim();
    if trimmed.is_empty() {
        return Err(CoreError::validation("Release URL cannot be empty"));
    }
    if trimmed.bytes().any(|b| b <= 0x20 || b == 0x7f) {
        return Err(CoreError::validation(
            "Release URL contains whitespace or control characters",
        ));
    }
    let rest = trimmed.strip_prefix("https://").ok_or_else(|| {
        CoreError::validation(format!(
            "Insecure or unsupported URL scheme (HTTPS required): '{trimmed}'"
        ))
    })?;
    let (authority, path) = match rest.find('/') {
        Some(idx) => (&rest[..idx], &rest[idx..]),
        None => (rest, ""),
    };
    if authority.is_empty() || authority.contains('@') || authority.contains('?') {
        return Err(CoreError::validation(format!(
            "Malformed URL authority in '{trimmed}'"
        )));
    }
    let host = match authority.split_once(':') {
        Some((h, port)) => {
            if port != "443" {
                return Err(CoreError::validation(format!(
                    "Non-standard HTTPS port rejected in '{trimmed}'"
                )));
            }
            h
        }
        None => authority,
    };
    let host_lower = host.to_ascii_lowercase();
    if !ALLOWED_UPDATE_HOSTS.contains(&host_lower.as_str()) {
        return Err(CoreError::validation(format!(
            "Untrusted update host '{host_lower}' rejected (only official GitHub release hosts allowed)"
        )));
    }
    if path.is_empty() || path.contains("..") {
        return Err(CoreError::validation(format!(
            "Invalid URL path in '{trimmed}'"
        )));
    }
    Ok(trimmed.to_string())
}

/// Sanitize a downloaded asset filename to strictly disallow path traversal,
/// directory separators, control characters, and reserved filesystem names.
pub fn sanitize_asset_filename(name: &str) -> Result<String, CoreError> {
    let trimmed = name.trim();
    if trimmed.is_empty() || trimmed.len() > 200 {
        return Err(CoreError::validation(
            "Invalid release asset filename length",
        ));
    }
    if trimmed.starts_with('.')
        || trimmed.contains("..")
        || trimmed.contains('/')
        || trimmed.contains('\\')
        || trimmed.contains(':')
        || trimmed.bytes().any(|b| b < 0x20 || b == 0x7f)
    {
        return Err(CoreError::validation(format!(
            "Unsafe release asset filename rejected: '{trimmed}'"
        )));
    }
    let upper = trimmed.to_ascii_uppercase();
    let stem = upper.split('.').next().unwrap_or("");
    if matches!(
        stem,
        "CON"
            | "PRN"
            | "AUX"
            | "NUL"
            | "COM1"
            | "COM2"
            | "COM3"
            | "COM4"
            | "LPT1"
            | "LPT2"
            | "LPT3"
            | "LPT4"
    ) {
        return Err(CoreError::validation(format!(
            "Reserved OS filename rejected: '{trimmed}'"
        )));
    }
    Ok(trimmed.to_string())
}

/// Validate archive member paths against path traversal (zip-slip / tar-slip).
pub fn validate_archive_entries_safe(entries: &[&str]) -> Result<(), CoreError> {
    for raw in entries {
        let entry = raw.trim();
        if entry.is_empty() || entry.bytes().any(|b| b == 0 || b < 0x20) {
            return Err(CoreError::validation(format!(
                "Archive entry contains invalid or NUL byte: '{raw}'"
            )));
        }
        if entry.starts_with('/') || entry.starts_with('\\') {
            return Err(CoreError::validation(format!(
                "Archive entry uses absolute path (zip-slip blocked): '{entry}'"
            )));
        }
        // Windows drive prefix e.g. C:\foo
        if entry.len() >= 2 && entry.as_bytes()[1] == b':' {
            return Err(CoreError::validation(format!(
                "Archive entry uses drive prefix (zip-slip blocked): '{entry}'"
            )));
        }
        for seg in entry.split(['/', '\\']) {
            if seg == ".." {
                return Err(CoreError::validation(format!(
                    "Archive entry traverses parent directory (zip-slip blocked): '{entry}'"
                )));
            }
        }
    }
    Ok(())
}

/// Parse standard `SHA256SUMS.txt` format (`<64-hex>  <filename>` or `<64-hex> *<filename>`).
pub fn parse_sha256sums_txt(content: &str) -> Result<HashMap<String, String>, CoreError> {
    let mut map = HashMap::new();
    for raw_line in content.lines() {
        let line = raw_line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let mut parts = line.splitn(2, |c: char| c.is_ascii_whitespace());
        let hash_raw = parts.next().unwrap_or("").trim();
        let file_raw = parts
            .next()
            .unwrap_or("")
            .trim()
            .trim_start_matches('*')
            .trim_start_matches("./");
        if hash_raw.len() != 64 || !hash_raw.bytes().all(|b| b.is_ascii_hexdigit()) {
            return Err(CoreError::validation(format!(
                "Malformed SHA-256 entry in SHA256SUMS.txt: '{line}'"
            )));
        }
        let clean_name = sanitize_asset_filename(file_raw)?;
        map.insert(clean_name, hash_raw.to_ascii_lowercase());
    }
    if map.is_empty() {
        return Err(CoreError::validation(
            "SHA256SUMS.txt contained no valid checksum entries",
        ));
    }
    Ok(map)
}

fn reject_update_symlink(path: &Path) -> Result<(), CoreError> {
    if let Ok(meta) = fs::symlink_metadata(path) {
        if meta.file_type().is_symlink() {
            return Err(CoreError::configuration(format!(
                "Refusing to access symlinked update path: {}",
                path.display()
            )));
        }
    }
    Ok(())
}

/// Decode hex string into raw bytes (exact length check).
fn decode_hex(hex: &str) -> Result<Vec<u8>, CoreError> {
    let clean = hex.trim();
    if (clean.len() & 1) != 0 {
        return Err(CoreError::validation("Odd-length hex string"));
    }
    let mut out = Vec::with_capacity(clean.len() / 2);
    let bytes = clean.as_bytes();
    for idx in (0..bytes.len()).step_by(2) {
        let hi = (bytes[idx] as char)
            .to_digit(16)
            .ok_or_else(|| CoreError::validation("Invalid hex digit"))?;
        let lo = (bytes[idx + 1] as char)
            .to_digit(16)
            .ok_or_else(|| CoreError::validation("Invalid hex digit"))?;
        out.push(((hi << 4) | lo) as u8);
    }
    Ok(out)
}

/// Verify a detached Ed25519 signature (64 raw bytes or 128 hex chars) over `message`
/// using a pinned 32-byte Ed25519 public key (64 hex chars).
pub fn verify_ed25519_detached_signature(
    public_key_hex: &str,
    message: &[u8],
    signature_raw: &[u8],
) -> Result<(), CoreError> {
    let pk_bytes = decode_hex(public_key_hex)
        .map_err(|_| CoreError::crypto("Invalid pinned Ed25519 release public key hex"))?;
    let pk_arr: [u8; 32] = pk_bytes
        .try_into()
        .map_err(|_| CoreError::crypto("Pinned Ed25519 public key must be 32 bytes"))?;
    let verifying_key = VerifyingKey::from_bytes(&pk_arr)
        .map_err(|e| CoreError::crypto(format!("Invalid Ed25519 verifying key: {e}")))?;

    let sig_bytes: Vec<u8> = if signature_raw.len() == 64 {
        signature_raw.to_vec()
    } else if let Ok(as_text) = std::str::from_utf8(signature_raw) {
        let trimmed = as_text.trim();
        if trimmed.len() == 128 && trimmed.bytes().all(|b| b.is_ascii_hexdigit()) {
            decode_hex(trimmed)?
        } else {
            return Err(CoreError::crypto(
                "Detached Ed25519 signature must be 64 raw bytes or 128 hex characters",
            ));
        }
    } else {
        return Err(CoreError::crypto(
            "Detached Ed25519 signature has invalid length",
        ));
    };

    let sig_arr: [u8; 64] = sig_bytes
        .try_into()
        .map_err(|_| CoreError::crypto("Ed25519 signature length mismatch"))?;
    let signature = Signature::from_bytes(&sig_arr);
    verifying_key
        .verify(message, &signature)
        .map_err(|_| CoreError::crypto("Ed25519 release signature verification failed"))
}

/// Sanitize release notes Markdown for safe terminal rendering:
/// - Strips `<script>...</script>`, `<style>...</style>`, and raw HTML tags.
/// - Strips ANSI/OSC/CSI terminal escape sequences and control characters.
/// - Normalizes line endings and bounds total character length.
pub fn sanitize_release_notes_markdown(raw: &str) -> String {
    let mut cleaned = strip_html_blocks(raw, "script");
    cleaned = strip_html_blocks(&cleaned, "style");
    cleaned = strip_html_tags(&cleaned);

    let mut lines = Vec::new();
    let mut blank_streak = 0usize;
    let mut total_chars = 0usize;

    for raw_line in cleaned.replace("\r\n", "\n").replace('\r', "\n").lines() {
        let safe = sanitize_terminal_text(raw_line, false)
            .trim_end()
            .to_string();
        if safe.trim().is_empty() {
            blank_streak += 1;
            if blank_streak > 1 {
                continue;
            }
        } else {
            blank_streak = 0;
        }
        let line_len = safe.chars().count() + 1;
        if total_chars + line_len > MAX_RELEASE_NOTES_CHARS {
            lines.push("... (release notes truncated for display)".to_string());
            break;
        }
        total_chars += line_len;
        lines.push(safe);
    }

    lines.join("\n").trim().to_string()
}

fn strip_html_blocks(input: &str, tag: &str) -> String {
    let open_pat = format!("<{tag}");
    let close_pat = format!("</{tag}>");
    let lower = input.to_ascii_lowercase();
    let mut out = String::with_capacity(input.len());
    let mut cursor = 0usize;

    while let Some(rel_start) = lower[cursor..].find(&open_pat) {
        let start = cursor + rel_start;
        out.push_str(&input[cursor..start]);
        if let Some(rel_end) = lower[start..].find(&close_pat) {
            cursor = start + rel_end + close_pat.len();
        } else {
            cursor = input.len();
            break;
        }
    }
    if cursor < input.len() {
        out.push_str(&input[cursor..]);
    }
    out
}

fn strip_html_tags(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut in_tag = false;
    for ch in input.chars() {
        match ch {
            '<' => in_tag = true,
            '>' if in_tag => in_tag = false,
            _ if !in_tag => out.push(ch),
            _ => {}
        }
    }
    out
}

/// Select the best compatible asset for `(os, arch, install_method)` from verified release assets.
pub fn select_compatible_asset(
    assets: &[UpdateAssetInfo],
    os: &str,
    arch: &str,
    install_method: InstallMethod,
) -> Option<UpdateAssetInfo> {
    let os_norm = os.to_ascii_lowercase();
    let arch_tokens: &[&str] = match arch.to_ascii_lowercase().as_str() {
        "x86_64" | "amd64" | "x64" => &["x64", "x86_64", "amd64"],
        "aarch64" | "arm64" => &["arm64", "aarch64"],
        _ => &[],
    };

    let matches_arch = |name_lower: &str| -> bool {
        if arch_tokens.is_empty() {
            return false;
        }
        arch_tokens.iter().any(|tok| name_lower.contains(tok))
    };

    let candidates: Vec<&UpdateAssetInfo> = assets
        .iter()
        .filter(|a| {
            let l = a.name.to_ascii_lowercase();
            !l.ends_with(".txt") && !l.ends_with(".sig") && !l.ends_with(".asc")
        })
        .collect();

    let pick_by_predicate = |pred: &dyn Fn(&str) -> bool| -> Option<UpdateAssetInfo> {
        candidates
            .iter()
            .find(|a| pred(&a.name.to_ascii_lowercase()))
            .cloned()
            .cloned()
    };

    match os_norm.as_str() {
        "windows" => {
            if install_method == InstallMethod::WindowsMsix {
                if let Some(a) = pick_by_predicate(&|l| {
                    l.ends_with(".msix") && l.contains("windows") && matches_arch(l)
                }) {
                    return Some(a);
                }
            }
            // Prefer Inno Setup .exe installer
            if let Some(a) = pick_by_predicate(&|l| {
                l.ends_with(".exe")
                    && (l.contains("setup") || l.contains("windows"))
                    && matches_arch(l)
            }) {
                return Some(a);
            }
            pick_by_predicate(&|l| {
                (l.ends_with(".msix") || l.ends_with(".zip"))
                    && l.contains("windows")
                    && matches_arch(l)
            })
        }
        "linux" => {
            if install_method == InstallMethod::LinuxAppImage {
                if let Some(a) = pick_by_predicate(&|l| l.ends_with(".appimage") && matches_arch(l))
                {
                    return Some(a);
                }
            }
            if install_method == InstallMethod::LinuxDeb {
                if let Some(a) = pick_by_predicate(&|l| l.ends_with(".deb") && matches_arch(l)) {
                    return Some(a);
                }
            }
            pick_by_predicate(&|l| l.ends_with(".deb") && matches_arch(l))
                .or_else(|| pick_by_predicate(&|l| l.ends_with(".appimage") && matches_arch(l)))
                .or_else(|| {
                    pick_by_predicate(&|l| {
                        l.ends_with(".tar.gz") && l.contains("linux") && matches_arch(l)
                    })
                })
        }
        "macos" => pick_by_predicate(&|l| {
            (l.ends_with(".tar.gz") || l.ends_with(".dmg") || l.ends_with(".pkg"))
                && (l.contains("macos") || l.contains("darwin"))
                && matches_arch(l)
        }),
        _ => None,
    }
}

/// GitHub API JSON release item schema.
#[derive(Debug, Deserialize)]
struct GitHubReleaseDto {
    tag_name: String,
    #[serde(default)]
    name: Option<String>,
    #[serde(default)]
    body: Option<String>,
    #[serde(default)]
    draft: bool,
    #[serde(default)]
    prerelease: bool,
    #[serde(default)]
    published_at: Option<String>,
    #[serde(default)]
    html_url: Option<String>,
    #[serde(default)]
    assets: Vec<GitHubAssetDto>,
}

#[derive(Debug, Deserialize)]
struct GitHubAssetDto {
    name: String,
    browser_download_url: String,
    #[serde(default)]
    size: u64,
    #[serde(default)]
    content_type: Option<String>,
}

/// Parse a GitHub Releases API JSON array and select the highest SemVer release
/// matching `channel`, ignoring drafts, invalid tags, and untrusted URLs.
pub fn select_latest_release_from_json(
    json_str: &str,
    channel: UpdateChannel,
) -> Result<Option<UpdateReleaseMetadata>, CoreError> {
    let items: Vec<GitHubReleaseDto> = serde_json::from_str(json_str)
        .map_err(|e| CoreError::validation(format!("Invalid GitHub release JSON: {e}")))?;

    let mut best: Option<(SemVer, UpdateReleaseMetadata)> = None;

    for item in items {
        if item.draft {
            continue;
        }
        let Ok(ver) = SemVer::parse(&item.tag_name) else {
            continue;
        };
        let is_pre = item.prerelease || ver.is_prerelease();
        if channel == UpdateChannel::Stable && is_pre {
            continue;
        }

        let html_url = match item.html_url.as_deref() {
            Some(u) => validate_https_release_url(u)
                .unwrap_or_else(|_| DEFAULT_RELEASES_PAGE_URL.to_string()),
            None => DEFAULT_RELEASES_PAGE_URL.to_string(),
        };

        let mut safe_assets = Vec::new();
        for asset in item.assets {
            if let (Ok(name), Ok(url)) = (
                sanitize_asset_filename(&asset.name),
                validate_https_release_url(&asset.browser_download_url),
            ) {
                safe_assets.push(UpdateAssetInfo {
                    name,
                    download_url: url,
                    size: asset.size,
                    content_type: asset.content_type.unwrap_or_default(),
                });
            }
        }

        let title = sanitize_terminal_text(
            item.name
                .as_deref()
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(&item.tag_name),
            false,
        );
        let published_at =
            sanitize_terminal_text(item.published_at.as_deref().unwrap_or(""), false);
        let release_notes = sanitize_release_notes_markdown(item.body.as_deref().unwrap_or(""));

        let meta = UpdateReleaseMetadata {
            tag_name: sanitize_terminal_text(&item.tag_name, false),
            version: ver.to_string(),
            title,
            published_at,
            prerelease: is_pre,
            html_url,
            release_notes,
            assets: safe_assets,
        };

        let replace = match &best {
            None => true,
            Some((best_ver, _)) => ver > *best_ver,
        };
        if replace {
            best = Some((ver, meta));
        }
    }

    Ok(best.map(|(_, meta)| meta))
}

/// Evaluate an `UpdateSnapshot` from current version + optional release metadata + cache state.
pub fn evaluate_update_snapshot(
    cfg: &UpdateServiceConfig,
    latest: Option<&UpdateReleaseMetadata>,
    last_checked_epoch: Option<u64>,
    downloaded_path: Option<String>,
    downloaded_sha256: Option<String>,
    trust_level: TrustVerificationLevel,
    from_cache: bool,
) -> UpdateSnapshot {
    let mut snap = UpdateSnapshot::initial(&cfg.current_version, cfg.channel, cfg.install_method);
    snap.platform = cfg.os.clone();
    snap.arch = cfg.arch.clone();
    snap.last_checked_epoch = last_checked_epoch;
    snap.from_cache = from_cache;

    let Some(rel) = latest else {
        snap.status = if last_checked_epoch.is_some() {
            UpdateStatus::UpToDate
        } else {
            UpdateStatus::Idle
        };
        return snap;
    };

    let current_ver = SemVer::parse(&cfg.current_version).ok();
    let latest_ver = SemVer::parse(&rel.version).ok();
    let is_newer = match (&current_ver, &latest_ver) {
        (Some(cur), Some(lat)) => lat > cur,
        _ => false,
    };

    snap.latest_version = Some(rel.version.clone());
    snap.update_available = is_newer;
    snap.published_at = if rel.published_at.is_empty() {
        None
    } else {
        Some(rel.published_at.clone())
    };
    snap.release_title = Some(rel.title.clone());
    snap.release_url = Some(rel.html_url.clone());
    snap.release_notes = rel.release_notes.clone();
    snap.selected_asset =
        select_compatible_asset(&rel.assets, &cfg.os, &cfg.arch, cfg.install_method);

    // Preserve verified downloaded artifact if it matches this latest version and still exists on disk.
    let valid_downloaded = downloaded_path.filter(|p| Path::new(p).is_file());
    if is_newer {
        if let Some(path) = valid_downloaded {
            snap.downloaded_path = Some(path.clone());
            snap.downloaded_sha256 = downloaded_sha256;
            snap.trust_level = trust_level;
            snap.status = UpdateStatus::InstallationPending;
            snap.guided_action = cfg
                .install_method
                .guided_instruction(Some(Path::new(&path)));
        } else {
            snap.status = UpdateStatus::UpdateAvailable;
            snap.guided_action = cfg.install_method.guided_instruction(None);
        }
    } else {
        snap.status = UpdateStatus::UpToDate;
        snap.guided_action = format!("BitChat v{} is up to date.", cfg.current_version);
    }

    snap
}

// ============================================================================
// Update Service (Caching, GitHub API Client, Safe Verified Downloads)
// ============================================================================

/// High-level BitChat Update Center service shared by TUI and CLI.
pub struct UpdateService {
    cfg: UpdateServiceConfig,
}

impl UpdateService {
    pub fn new(cfg: UpdateServiceConfig) -> Self {
        Self { cfg }
    }

    pub fn config(&self) -> &UpdateServiceConfig {
        &self.cfg
    }

    pub fn updates_dir(&self) -> PathBuf {
        self.cfg.data_dir.join("updates")
    }

    pub fn cache_path(&self) -> PathBuf {
        self.updates_dir().join("cache.json")
    }

    pub fn tmp_dir(&self) -> PathBuf {
        self.updates_dir().join("tmp")
    }

    /// Load persisted offline cache if present and valid.
    pub fn load_cache(&self) -> UpdateCacheFile {
        let path = self.cache_path();
        if reject_update_symlink(&path).is_err() {
            return UpdateCacheFile {
                channel: self.cfg.channel,
                ..UpdateCacheFile::default()
            };
        }
        let Ok(raw) = fs::read_to_string(&path) else {
            return UpdateCacheFile {
                channel: self.cfg.channel,
                ..UpdateCacheFile::default()
            };
        };
        serde_json::from_str::<UpdateCacheFile>(&raw).unwrap_or_else(|_| UpdateCacheFile {
            channel: self.cfg.channel,
            ..UpdateCacheFile::default()
        })
    }

    /// Atomically persist update cache (`cache.json.tmp` -> `cache.json`).
    pub fn save_cache(&self, cache: &UpdateCacheFile) -> Result<(), CoreError> {
        let dir = self.updates_dir();
        fs::create_dir_all(&dir).map_err(|e| {
            CoreError::configuration(format!("Failed creating updates directory: {e}"))
        })?;
        let target = self.cache_path();
        reject_update_symlink(&target)?;
        let tmp = dir.join(format!("cache.json.tmp.{}", std::process::id()));
        reject_update_symlink(&tmp)?;
        let payload = serde_json::to_string_pretty(cache).map_err(|e| {
            CoreError::configuration(format!("Failed serializing update cache: {e}"))
        })?;
        fs::write(&tmp, payload).map_err(|e| {
            CoreError::configuration(format!("Failed writing temp update cache: {e}"))
        })?;
        #[cfg(target_os = "windows")]
        if target.exists() {
            let _ = fs::remove_file(&target);
        }
        fs::rename(&tmp, &target).map_err(|e| {
            let _ = fs::remove_file(&tmp);
            CoreError::configuration(format!("Failed committing update cache atomically: {e}"))
        })?;
        Ok(())
    }

    /// Return the current cached snapshot without making any network requests.
    pub fn cached_snapshot(&self) -> UpdateSnapshot {
        let cache = self.load_cache();
        let latest = if cache.channel == self.cfg.channel {
            cache.latest_release.as_ref()
        } else {
            None
        };
        let matching_download = match (&latest, &cache.downloaded_artifact_version) {
            (Some(rel), Some(ver)) if ver == &rel.version => cache.downloaded_artifact_path.clone(),
            _ => None,
        };
        evaluate_update_snapshot(
            &self.cfg,
            latest,
            cache.last_checked_epoch,
            matching_download,
            cache.downloaded_artifact_sha256.clone(),
            cache.trust_level,
            true,
        )
    }

    fn build_http_agent(&self, timeout_secs: u64) -> ureq::Agent {
        ensure_rustls_ring_provider();
        let tls = ureq::tls::TlsConfig::builder()
            .provider(ureq::tls::TlsProvider::Rustls)
            .root_certs(ureq::tls::RootCerts::WebPki)
            .build();
        ureq::Agent::config_builder()
            .tls_config(tls)
            .timeout_connect(Some(Duration::from_secs(
                self.cfg.check_timeout_secs.min(timeout_secs).max(3),
            )))
            .timeout_global(Some(Duration::from_secs(timeout_secs.max(5))))
            .http_status_as_error(false)
            .max_redirects(5)
            .user_agent(format!(
                "BitChat/{} ({}; {})",
                self.cfg.current_version, self.cfg.os, self.cfg.arch
            ))
            .build()
            .into()
    }

    /// Check GitHub Releases for updates with ETag caching, bounded retries,
    /// rate-limit handling, and graceful offline fallback.
    pub fn check_for_updates(&self, force: bool) -> UpdateSnapshot {
        let mut cache = self.load_cache();
        let now = now_epoch_secs();

        // Honor cooldown for non-forced auto checks when channel matches and cache exists.
        if !force
            && cache.channel == self.cfg.channel
            && cache.latest_release.is_some()
            && cache
                .last_checked_epoch
                .is_some_and(|t| now.saturating_sub(t) < AUTO_CHECK_COOLDOWN_SECS)
        {
            return self.cached_snapshot();
        }

        if let Err(err) = validate_https_release_url(&self.cfg.releases_api_url) {
            let mut snap = self.cached_snapshot();
            snap.status = UpdateStatus::VerificationFailed;
            snap.error_message = Some(err.message);
            return snap;
        }

        let agent = self.build_http_agent(self.cfg.check_timeout_secs);
        let etag_header = if cache.channel == self.cfg.channel {
            cache.etag.clone()
        } else {
            None
        };

        let mut last_err: Option<String> = None;
        let attempts = self.cfg.max_retries.min(3) + 1;

        for attempt in 0..attempts {
            if attempt > 0 {
                // Bounded exponential backoff (300ms, 900ms, 2100ms)
                let delay_ms = 300u64 * ((1u64 << attempt) - 1);
                std::thread::sleep(Duration::from_millis(delay_ms));
            }

            let mut req = agent
                .get(&self.cfg.releases_api_url)
                .header("Accept", "application/vnd.github+json")
                .header("X-GitHub-Api-Version", "2022-11-28");
            if let Some(ref etag) = etag_header {
                req = req.header("If-None-Match", etag);
            }

            match req.call() {
                Ok(mut resp) => {
                    let status = resp.status().as_u16();
                    let rate_remaining = resp
                        .headers()
                        .get("x-ratelimit-remaining")
                        .and_then(|v| v.to_str().ok())
                        .and_then(|s| s.parse::<u64>().ok());
                    let rate_reset = resp
                        .headers()
                        .get("x-ratelimit-reset")
                        .and_then(|v| v.to_str().ok())
                        .and_then(|s| s.parse::<u64>().ok());

                    if status == 304 {
                        cache.last_checked_epoch = Some(now);
                        cache.channel = self.cfg.channel;
                        let _ = self.save_cache(&cache);
                        let mut snap = self.cached_snapshot();
                        snap.from_cache = false;
                        return snap;
                    }

                    if status == 429 || (status == 403 && rate_remaining == Some(0)) {
                        let mut snap = self.cached_snapshot();
                        snap.status = UpdateStatus::RateLimited;
                        snap.rate_limit_reset_epoch = rate_reset;
                        snap.error_message = Some(
                            "GitHub API rate limit reached. Showing cached release data; try again later."
                                .to_string(),
                        );
                        return snap;
                    }

                    if status >= 500 && attempt + 1 < attempts {
                        last_err =
                            Some(format!("GitHub API temporary server error (HTTP {status})"));
                        continue;
                    }

                    if status != 200 {
                        let mut snap = self.cached_snapshot();
                        snap.status = UpdateStatus::Offline;
                        snap.error_message = Some(format!(
                            "GitHub Releases API returned HTTP {status}. Showing cached metadata."
                        ));
                        return snap;
                    }

                    let new_etag = resp
                        .headers()
                        .get("etag")
                        .and_then(|v| v.to_str().ok())
                        .map(|s| s.to_string());

                    let body_bytes =
                        match read_bounded_bytes(resp.body_mut().as_reader(), MAX_METADATA_BYTES) {
                            Ok(b) => b,
                            Err(e) => {
                                let mut snap = self.cached_snapshot();
                                snap.status = UpdateStatus::VerificationFailed;
                                snap.error_message = Some(e.message);
                                return snap;
                            }
                        };

                    let body_str = match String::from_utf8(body_bytes) {
                        Ok(s) => s,
                        Err(_) => {
                            let mut snap = self.cached_snapshot();
                            snap.status = UpdateStatus::VerificationFailed;
                            snap.error_message =
                                Some("GitHub Releases response was not valid UTF-8".to_string());
                            return snap;
                        }
                    };

                    match select_latest_release_from_json(&body_str, self.cfg.channel) {
                        Ok(latest_opt) => {
                            cache.etag = new_etag;
                            cache.last_checked_epoch = Some(now);
                            cache.channel = self.cfg.channel;
                            cache.latest_release = latest_opt.clone();
                            let _ = self.save_cache(&cache);

                            let matching_dl =
                                match (&latest_opt, &cache.downloaded_artifact_version) {
                                    (Some(rel), Some(v)) if v == &rel.version => {
                                        cache.downloaded_artifact_path.clone()
                                    }
                                    _ => None,
                                };
                            return evaluate_update_snapshot(
                                &self.cfg,
                                latest_opt.as_ref(),
                                Some(now),
                                matching_dl,
                                cache.downloaded_artifact_sha256.clone(),
                                cache.trust_level,
                                false,
                            );
                        }
                        Err(e) => {
                            let mut snap = self.cached_snapshot();
                            snap.status = UpdateStatus::VerificationFailed;
                            snap.error_message = Some(e.message);
                            return snap;
                        }
                    }
                }
                Err(err) => {
                    last_err = Some(sanitize_terminal_text(&err.to_string(), false));
                }
            }
        }

        let mut snap = self.cached_snapshot();
        snap.status = UpdateStatus::Offline;
        snap.error_message = Some(format!(
            "Unable to reach GitHub Releases ({}). Offline or network unavailable.",
            last_err.unwrap_or_else(|| "connection failed".to_string())
        ));
        snap
    }

    /// Download and cryptographically verify the compatible update artifact for the
    /// latest cached/fetched release.
    ///
    /// Security flow:
    /// 1. Refuses package-manager-managed or unsupported install methods with honest guidance.
    /// 2. Fetches `SHA256SUMS.txt` over HTTPS from official GitHub hosts.
    /// 3. If a pinned Ed25519 release signing key is configured, requires and verifies
    ///    `SHA256SUMS.txt.sig` BEFORE trusting any checksum.
    /// 4. Streams the release asset into `<data_dir>/updates/tmp/<name>.part` with bounded size.
    /// 5. Verifies exact SHA-256 digest; deletes `.part` immediately on any mismatch/error.
    /// 6. Atomically renames verified artifact into `<data_dir>/updates/<name>` and updates cache.
    pub fn download_and_verify_latest(&self) -> UpdateSnapshot {
        let mut snap = self.cached_snapshot();
        if snap.latest_version.is_none() {
            snap = self.check_for_updates(true);
        }

        if !snap.update_available {
            return snap;
        }

        if !self.cfg.install_method.supports_verified_download() {
            snap.status = UpdateStatus::UnsupportedInstallMethod;
            snap.guided_action = self.cfg.install_method.guided_instruction(None);
            return snap;
        }

        let cache = self.load_cache();
        let Some(release) = cache.latest_release.clone() else {
            snap.status = UpdateStatus::DownloadFailed;
            snap.error_message = Some(
                "No cached release metadata available. Run Check for Updates first.".to_string(),
            );
            return snap;
        };

        let Some(asset) = select_compatible_asset(
            &release.assets,
            &self.cfg.os,
            &self.cfg.arch,
            self.cfg.install_method,
        ) else {
            snap.status = UpdateStatus::UnsupportedInstallMethod;
            snap.error_message = Some(format!(
                "No verified release asset matched {}/{} ({}).",
                self.cfg.os,
                self.cfg.arch,
                self.cfg.install_method.display_name()
            ));
            snap.guided_action = format!("Download manually from {}.", release.html_url);
            return snap;
        };

        let Some(sums_asset) = release
            .assets
            .iter()
            .find(|a| a.name.eq_ignore_ascii_case("SHA256SUMS.txt"))
        else {
            snap.status = UpdateStatus::VerificationFailed;
            snap.error_message = Some(
                "Release is missing SHA256SUMS.txt; refusing unverified download.".to_string(),
            );
            return snap;
        };

        let agent = self.build_http_agent(self.cfg.download_timeout_secs);

        // 1. Download SHA256SUMS.txt
        let sums_bytes = match fetch_verified_https_bytes(
            &agent,
            &sums_asset.download_url,
            MAX_CHECKSUM_BYTES,
        ) {
            Ok(b) => b,
            Err(e) => {
                snap.status = UpdateStatus::DownloadFailed;
                snap.error_message = Some(format!("Failed fetching SHA256SUMS.txt: {}", e.message));
                return snap;
            }
        };

        // 2. Verify optional detached Ed25519 signature if pinned key is configured
        let trust_level = if let Some(ref pinned_pk) = self.cfg.pinned_ed25519_public_key_hex {
            let Some(sig_asset) = release
                .assets
                .iter()
                .find(|a| a.name.eq_ignore_ascii_case("SHA256SUMS.txt.sig"))
            else {
                snap.status = UpdateStatus::VerificationFailed;
                snap.error_message = Some(
                    "Release is missing required SHA256SUMS.txt.sig detached signature."
                        .to_string(),
                );
                return snap;
            };
            let sig_bytes = match fetch_verified_https_bytes(
                &agent,
                &sig_asset.download_url,
                MAX_CHECKSUM_BYTES,
            ) {
                Ok(b) => b,
                Err(e) => {
                    snap.status = UpdateStatus::VerificationFailed;
                    snap.error_message =
                        Some(format!("Failed fetching SHA256SUMS.txt.sig: {}", e.message));
                    return snap;
                }
            };
            if let Err(e) = verify_ed25519_detached_signature(pinned_pk, &sums_bytes, &sig_bytes) {
                snap.status = UpdateStatus::VerificationFailed;
                snap.error_message = Some(e.message);
                return snap;
            }
            TrustVerificationLevel::SignatureAndSha256Verified
        } else {
            TrustVerificationLevel::Sha256VerifiedOnly
        };

        // 3. Parse expected SHA-256 for selected asset
        let sums_text = match String::from_utf8(sums_bytes) {
            Ok(s) => s,
            Err(_) => {
                snap.status = UpdateStatus::VerificationFailed;
                snap.error_message = Some("SHA256SUMS.txt is not valid UTF-8".to_string());
                return snap;
            }
        };
        let sums_map = match parse_sha256sums_txt(&sums_text) {
            Ok(m) => m,
            Err(e) => {
                snap.status = UpdateStatus::VerificationFailed;
                snap.error_message = Some(e.message);
                return snap;
            }
        };
        let Some(expected_sha256) = sums_map.get(&asset.name) else {
            snap.status = UpdateStatus::VerificationFailed;
            snap.error_message = Some(format!(
                "SHA256SUMS.txt does not contain an entry for '{}'; refusing unverified binary.",
                asset.name
            ));
            return snap;
        };

        // 4. Stream download to temp `.part`, hash while streaming, verify, atomic rename
        let clean_name = match sanitize_asset_filename(&asset.name) {
            Ok(n) => n,
            Err(e) => {
                snap.status = UpdateStatus::VerificationFailed;
                snap.error_message = Some(e.message);
                return snap;
            }
        };

        if let Err(e) = fs::create_dir_all(self.tmp_dir()) {
            snap.status = UpdateStatus::DownloadFailed;
            snap.error_message = Some(format!("Failed creating temporary update directory: {e}"));
            return snap;
        }

        let part_path = self.tmp_dir().join(format!("{clean_name}.part"));
        let final_path = self.updates_dir().join(&clean_name);
        if let Err(e) =
            reject_update_symlink(&part_path).and_then(|()| reject_update_symlink(&final_path))
        {
            snap.status = UpdateStatus::VerificationFailed;
            snap.error_message = Some(e.message);
            return snap;
        }

        match download_file_and_verify_sha256(
            &agent,
            &asset.download_url,
            &part_path,
            expected_sha256,
            MAX_DOWNLOAD_BYTES,
        ) {
            Ok(verified_hash) => {
                #[cfg(target_os = "windows")]
                if final_path.exists() {
                    let _ = fs::remove_file(&final_path);
                }
                if let Err(e) = fs::rename(&part_path, &final_path) {
                    let _ = fs::remove_file(&part_path);
                    snap.status = UpdateStatus::DownloadFailed;
                    snap.error_message =
                        Some(format!("Failed finalizing verified update artifact: {e}"));
                    return snap;
                }

                let mut next_cache = cache;
                next_cache.downloaded_artifact_path = Some(final_path.display().to_string());
                next_cache.downloaded_artifact_version = Some(release.version.clone());
                next_cache.downloaded_artifact_sha256 = Some(verified_hash.clone());
                next_cache.trust_level = trust_level;
                let _ = self.save_cache(&next_cache);

                snap.status = UpdateStatus::InstallationPending;
                snap.selected_asset = Some(asset);
                snap.downloaded_path = Some(final_path.display().to_string());
                snap.downloaded_sha256 = Some(verified_hash);
                snap.trust_level = trust_level;
                snap.error_message = None;
                snap.guided_action = self
                    .cfg
                    .install_method
                    .guided_instruction(Some(&final_path));
                snap
            }
            Err(err) => {
                let _ = fs::remove_file(&part_path);
                snap.status = if err.message.contains("SHA-256 mismatch") {
                    UpdateStatus::VerificationFailed
                } else {
                    UpdateStatus::DownloadFailed
                };
                snap.error_message = Some(err.message);
                snap
            }
        }
    }
}

fn read_bounded_bytes<R: Read>(reader: R, max_bytes: u64) -> Result<Vec<u8>, CoreError> {
    let mut limited = reader.take(max_bytes + 1);
    let mut buf = Vec::new();
    limited
        .read_to_end(&mut buf)
        .map_err(|e| CoreError::configuration(format!("Failed reading HTTP response body: {e}")))?;
    if buf.len() as u64 > max_bytes {
        return Err(CoreError::validation(format!(
            "Response exceeded maximum allowed size ({max_bytes} bytes)"
        )));
    }
    Ok(buf)
}

fn fetch_verified_https_bytes(
    agent: &ureq::Agent,
    url: &str,
    max_bytes: u64,
) -> Result<Vec<u8>, CoreError> {
    let safe_url = validate_https_release_url(url)?;
    let mut resp = agent
        .get(&safe_url)
        .call()
        .map_err(|e| CoreError::configuration(sanitize_terminal_text(&e.to_string(), false)))?;
    let status = resp.status().as_u16();
    if status != 200 {
        return Err(CoreError::configuration(format!(
            "HTTP {status} fetching '{safe_url}'"
        )));
    }
    read_bounded_bytes(resp.body_mut().as_reader(), max_bytes)
}

/// Stream a remote HTTPS file to `part_path`, verify its SHA-256 digest while
/// enforcing `max_bytes`, and remove `part_path` automatically on any failure.
fn download_file_and_verify_sha256(
    agent: &ureq::Agent,
    url: &str,
    part_path: &Path,
    expected_sha256: &str,
    max_bytes: u64,
) -> Result<String, CoreError> {
    let safe_url = validate_https_release_url(url)?;
    let mut resp = agent
        .get(&safe_url)
        .call()
        .map_err(|e| CoreError::configuration(sanitize_terminal_text(&e.to_string(), false)))?;
    let status = resp.status().as_u16();
    if status != 200 {
        return Err(CoreError::configuration(format!(
            "HTTP {status} downloading update asset"
        )));
    }

    verify_stream_to_part_file(
        resp.body_mut().as_reader(),
        part_path,
        expected_sha256,
        max_bytes,
    )
}

/// Deterministic streaming SHA-256 verifier writing to `part_path` with automatic
/// cleanup on I/O failure, size overflow, or digest mismatch.
pub fn verify_stream_to_part_file<R: Read>(
    mut reader: R,
    part_path: &Path,
    expected_sha256: &str,
    max_bytes: u64,
) -> Result<String, CoreError> {
    let mut file = File::create(part_path).map_err(|e| {
        CoreError::configuration(format!(
            "Failed creating temporary download file '{}': {e}",
            part_path.display()
        ))
    })?;
    let mut hasher = Sha256::new();
    let mut total: u64 = 0;
    let mut chunk = [0u8; 32 * 1024];

    loop {
        match reader.read(&mut chunk) {
            Ok(0) => break,
            Ok(n) => {
                total = total.saturating_add(n as u64);
                if total > max_bytes {
                    drop(file);
                    let _ = fs::remove_file(part_path);
                    return Err(CoreError::validation(format!(
                        "Update download exceeded maximum allowed size ({max_bytes} bytes)"
                    )));
                }
                if let Err(e) = file.write_all(&chunk[..n]) {
                    drop(file);
                    let _ = fs::remove_file(part_path);
                    return Err(CoreError::configuration(format!(
                        "Failed writing update download chunk: {e}"
                    )));
                }
                hasher.update(&chunk[..n]);
            }
            Err(e) => {
                drop(file);
                let _ = fs::remove_file(part_path);
                return Err(CoreError::configuration(format!(
                    "Update download interrupted before completion: {e}"
                )));
            }
        }
    }

    if let Err(e) = file.sync_all() {
        drop(file);
        let _ = fs::remove_file(part_path);
        return Err(CoreError::configuration(format!(
            "Failed flushing update download: {e}"
        )));
    }
    drop(file);

    let actual_bytes = hasher.finalize();
    let mut actual_hex = String::with_capacity(64);
    for b in actual_bytes {
        use std::fmt::Write as _;
        let _ = write!(&mut actual_hex, "{b:02x}");
    }

    if !actual_hex.eq_ignore_ascii_case(expected_sha256.trim()) {
        let _ = fs::remove_file(part_path);
        return Err(CoreError::crypto(format!(
            "SHA-256 mismatch: expected {}, got {actual_hex}. Unverified file was deleted.",
            expected_sha256.trim().to_ascii_lowercase()
        )));
    }

    Ok(actual_hex)
}

#[cfg(test)]
mod tests {
    use super::*;
    use ed25519_dalek::{Signer, SigningKey};
    use std::io::{self, Cursor};

    fn sample_release_json() -> String {
        serde_json::json!([
            {
                "tag_name": "v0.7.2-rc.1",
                "name": "BitChat v0.7.2-rc.1 (Preview)",
                "body": "Preview build <script>alert(1)</script>\x1b[31mred\x1b[0m",
                "draft": false,
                "prerelease": true,
                "published_at": "2027-01-10T10:00:00Z",
                "html_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.2-rc.1",
                "assets": [
                    {
                        "name": "BitChat-0.7.2-rc.1-Setup-x64.exe",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.2-rc.1/BitChat-0.7.2-rc.1-Setup-x64.exe",
                        "size": 5200000
                    }
                ]
            },
            {
                "tag_name": "v0.7.1",
                "name": "BitChat v0.7.1 — Update Center & CLI",
                "body": "## What's New\n- **Update Center**\n<script>evil()</script><b>Safe</b>",
                "draft": false,
                "prerelease": false,
                "published_at": "2026-12-29T12:00:00Z",
                "html_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.1",
                "assets": [
                    {
                        "name": "BitChat-0.7.1-Setup-x64.exe",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-Setup-x64.exe",
                        "size": 5100000
                    },
                    {
                        "name": "BitChat-0.7.1-windows-x64.msix",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-windows-x64.msix",
                        "size": 5000000
                    },
                    {
                        "name": "bitchat_0.7.1_amd64.deb",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/bitchat_0.7.1_amd64.deb",
                        "size": 4100000
                    },
                    {
                        "name": "BitChat-0.7.1-x86_64.AppImage",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-x86_64.AppImage",
                        "size": 4200000
                    },
                    {
                        "name": "BitChat-0.7.1-macos-arm64.tar.gz",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-macos-arm64.tar.gz",
                        "size": 3900000
                    },
                    {
                        "name": "SHA256SUMS.txt",
                        "browser_download_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/SHA256SUMS.txt",
                        "size": 512
                    }
                ]
            },
            {
                "tag_name": "v0.7.0",
                "name": "BitChat v0.7.0",
                "body": "Baseline",
                "draft": false,
                "prerelease": false,
                "published_at": "2026-12-20T00:00:00Z",
                "html_url": "https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.0",
                "assets": []
            }
        ])
        .to_string()
    }

    #[test]
    fn test_semver_parsing_and_ordering() {
        let v070 = SemVer::parse("v0.7.0").unwrap();
        let v071_rc1 = SemVer::parse("0.7.1-rc.1").unwrap();
        let v071_rc2 = SemVer::parse("v0.7.1-rc.2").unwrap();
        let v071 = SemVer::parse("v0.7.1").unwrap();
        let v071_build = SemVer::parse("v0.7.1+build.42").unwrap();

        assert!(v070 < v071_rc1);
        assert!(v071_rc1 < v071_rc2);
        assert!(v071_rc2 < v071);
        assert_eq!(v071, v071_build);
        assert!(v071_rc1.is_prerelease());
        assert!(!v071.is_prerelease());

        assert!(SemVer::parse("").is_err());
        assert!(SemVer::parse("v0.7").is_err());
        assert!(SemVer::parse("v01.7.0").is_err());
        assert!(SemVer::parse("v0.7.0-").is_err());
    }

    #[test]
    fn test_channel_filtering_stable_vs_prerelease() {
        let json = sample_release_json();
        let stable = select_latest_release_from_json(&json, UpdateChannel::Stable)
            .unwrap()
            .expect("stable release");
        assert_eq!(stable.version, "0.7.1");
        assert!(!stable.prerelease);
        assert!(!stable.release_notes.contains("<script>"));
        assert!(!stable.release_notes.contains("evil()"));
        assert!(stable.release_notes.contains("Safe"));

        let pre = select_latest_release_from_json(&json, UpdateChannel::Prerelease)
            .unwrap()
            .expect("prerelease");
        assert_eq!(pre.version, "0.7.2-rc.1");
        assert!(pre.prerelease);
        assert!(!pre.release_notes.contains('\x1b'));
        assert!(!pre.release_notes.contains("<script>"));
    }

    #[test]
    fn test_up_to_date_and_update_available_evaluation() {
        let json = sample_release_json();
        let rel = select_latest_release_from_json(&json, UpdateChannel::Stable)
            .unwrap()
            .unwrap();

        let mut cfg = UpdateServiceConfig::for_runtime(PathBuf::from("."), UpdateChannel::Stable);
        cfg.os = "windows".to_string();
        cfg.arch = "x86_64".to_string();
        cfg.install_method = InstallMethod::WindowsInnoExe;

        // Current 0.7.0 -> update available
        cfg.current_version = "0.7.0".to_string();
        let avail = evaluate_update_snapshot(
            &cfg,
            Some(&rel),
            Some(1_700_000_000),
            None,
            None,
            TrustVerificationLevel::Unverified,
            false,
        );
        assert!(avail.update_available);
        assert_eq!(avail.status, UpdateStatus::UpdateAvailable);
        assert_eq!(
            avail.selected_asset.as_ref().map(|a| a.name.as_str()),
            Some("BitChat-0.7.1-Setup-x64.exe")
        );

        // Current 0.7.1 -> up to date
        cfg.current_version = "0.7.1".to_string();
        let current = evaluate_update_snapshot(
            &cfg,
            Some(&rel),
            Some(1_700_000_000),
            None,
            None,
            TrustVerificationLevel::Unverified,
            false,
        );
        assert!(!current.update_available);
        assert_eq!(current.status, UpdateStatus::UpToDate);
    }

    #[test]
    fn test_platform_and_install_method_asset_matching() {
        let json = sample_release_json();
        let rel = select_latest_release_from_json(&json, UpdateChannel::Stable)
            .unwrap()
            .unwrap();

        assert_eq!(
            select_compatible_asset(&rel.assets, "windows", "x86_64", InstallMethod::WindowsMsix)
                .map(|a| a.name),
            Some("BitChat-0.7.1-windows-x64.msix".to_string())
        );
        assert_eq!(
            select_compatible_asset(&rel.assets, "linux", "x86_64", InstallMethod::LinuxDeb)
                .map(|a| a.name),
            Some("bitchat_0.7.1_amd64.deb".to_string())
        );
        assert_eq!(
            select_compatible_asset(&rel.assets, "linux", "x86_64", InstallMethod::LinuxAppImage)
                .map(|a| a.name),
            Some("BitChat-0.7.1-x86_64.AppImage".to_string())
        );
        assert_eq!(
            select_compatible_asset(&rel.assets, "macos", "aarch64", InstallMethod::MacosArchive)
                .map(|a| a.name),
            Some("BitChat-0.7.1-macos-arm64.tar.gz".to_string())
        );
        // No windows arm64 asset in sample -> None (never returns x64 mismatch)
        assert!(select_compatible_asset(
            &rel.assets,
            "windows",
            "aarch64",
            InstallMethod::WindowsInnoExe
        )
        .is_none());
    }

    #[test]
    fn test_url_and_filename_and_archive_security_validation() {
        assert!(validate_https_release_url(
            "https://api.github.com/repos/Java-Mx/bitchat-rustpy/releases"
        )
        .is_ok());
        assert!(validate_https_release_url(
            "https://objects.githubusercontent.com/github-production-release-asset/123"
        )
        .is_ok());

        // HTTP downgrade rejected
        assert!(validate_https_release_url("http://github.com/Java-Mx/bitchat-rustpy").is_err());
        // Untrusted domain rejected
        assert!(validate_https_release_url("https://evil.example.com/bitchat.exe").is_err());
        // Userinfo smuggling rejected
        assert!(validate_https_release_url("https://github.com@evil.example.com/release").is_err());
        // Path traversal in URL rejected
        assert!(validate_https_release_url("https://github.com/Java-Mx/../other").is_err());

        // Filename traversal rejected
        assert!(sanitize_asset_filename("BitChat-0.7.1-Setup-x64.exe").is_ok());
        assert!(sanitize_asset_filename("../evil.exe").is_err());
        assert!(sanitize_asset_filename("sub/file.exe").is_err());
        assert!(sanitize_asset_filename("CON.exe").is_err());

        // Archive zip-slip rejected
        assert!(validate_archive_entries_safe(&["bitchat/bin/bitchat", "README.md"]).is_ok());
        assert!(validate_archive_entries_safe(&["../etc/passwd"]).is_err());
        assert!(validate_archive_entries_safe(&["/usr/bin/bitchat"]).is_err());
        assert!(validate_archive_entries_safe(&["C:\\Windows\\evil.dll"]).is_err());
    }

    #[test]
    fn test_sha256sums_parsing_and_ed25519_verification() {
        let valid_hash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
        let body = format!("{valid_hash}  BitChat-0.7.1-Setup-x64.exe\n");
        let parsed = parse_sha256sums_txt(&body).unwrap();
        assert_eq!(
            parsed
                .get("BitChat-0.7.1-Setup-x64.exe")
                .map(String::as_str),
            Some(valid_hash)
        );
        assert!(parse_sha256sums_txt("not-a-hash  foo.exe\n").is_err());

        // Ed25519 detached signature positive & negative tests
        let sk = SigningKey::from_bytes(&[7u8; 32]);
        let pk_hex: String = sk
            .verifying_key()
            .to_bytes()
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect();
        let sig = sk.sign(body.as_bytes());
        assert!(
            verify_ed25519_detached_signature(&pk_hex, body.as_bytes(), &sig.to_bytes()).is_ok()
        );

        // Tampered payload fails
        assert!(verify_ed25519_detached_signature(&pk_hex, b"tampered", &sig.to_bytes()).is_err());
        // Corrupted signature fails
        let mut bad_sig = sig.to_bytes();
        bad_sig[0] ^= 0xff;
        assert!(verify_ed25519_detached_signature(&pk_hex, body.as_bytes(), &bad_sig).is_err());
    }

    #[test]
    fn test_streaming_download_verification_and_cleanup_on_failure() {
        let temp_dir =
            std::env::temp_dir().join(format!("bitchat_update_stream_test_{}", std::process::id()));
        let _ = fs::create_dir_all(&temp_dir);
        let payload = b"bitchat-verified-installer-payload";
        let digest = Sha256::digest(payload);
        let expected_hex: String = digest.iter().map(|b| format!("{b:02x}")).collect();

        // 1. Valid stream succeeds
        let ok_part = temp_dir.join("ok.part");
        let got = verify_stream_to_part_file(Cursor::new(payload), &ok_part, &expected_hex, 1024)
            .expect("valid hash");
        assert_eq!(got, expected_hex);
        assert!(ok_part.is_file());
        let _ = fs::remove_file(&ok_part);

        // 2. Wrong checksum deletes part file
        let bad_part = temp_dir.join("bad.part");
        let wrong_hex = "0".repeat(64);
        let err = verify_stream_to_part_file(Cursor::new(payload), &bad_part, &wrong_hex, 1024)
            .unwrap_err();
        assert!(err.message.contains("SHA-256 mismatch"));
        assert!(
            !bad_part.exists(),
            "part file must be deleted on checksum mismatch"
        );

        // 3. Oversized stream deletes part file
        let big_part = temp_dir.join("big.part");
        let err = verify_stream_to_part_file(Cursor::new(payload), &big_part, &expected_hex, 8)
            .unwrap_err();
        assert!(err.message.contains("exceeded maximum"));
        assert!(
            !big_part.exists(),
            "part file must be deleted on size overflow"
        );

        // 4. Interrupted stream deletes part file
        struct FailingReader;
        impl Read for FailingReader {
            fn read(&mut self, _buf: &mut [u8]) -> io::Result<usize> {
                Err(io::Error::new(
                    io::ErrorKind::UnexpectedEof,
                    "connection reset",
                ))
            }
        }
        let eof_part = temp_dir.join("eof.part");
        let err =
            verify_stream_to_part_file(FailingReader, &eof_part, &expected_hex, 1024).unwrap_err();
        assert!(err.message.contains("interrupted"));
        assert!(
            !eof_part.exists(),
            "part file must be deleted on interrupted download"
        );

        let _ = fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn test_offline_cache_persistence_and_install_method_detection() {
        let temp_dir =
            std::env::temp_dir().join(format!("bitchat_update_cache_test_{}", std::process::id()));
        let _ = fs::remove_dir_all(&temp_dir);

        let mut cfg = UpdateServiceConfig::for_runtime(temp_dir.clone(), UpdateChannel::Stable);
        cfg.current_version = "0.7.0".to_string();
        cfg.os = "windows".to_string();
        cfg.arch = "x86_64".to_string();
        cfg.install_method = InstallMethod::WindowsInnoExe;
        let svc = UpdateService::new(cfg);

        let rel = select_latest_release_from_json(&sample_release_json(), UpdateChannel::Stable)
            .unwrap()
            .unwrap();
        let cache = UpdateCacheFile {
            etag: Some("\"etag-123\"".to_string()),
            last_checked_epoch: Some(1_700_000_123),
            channel: UpdateChannel::Stable,
            latest_release: Some(rel),
            downloaded_artifact_path: None,
            downloaded_artifact_version: None,
            downloaded_artifact_sha256: None,
            trust_level: TrustVerificationLevel::Unverified,
        };
        svc.save_cache(&cache).unwrap();

        let snap = svc.cached_snapshot();
        assert!(snap.from_cache);
        assert!(snap.update_available);
        assert_eq!(snap.latest_version.as_deref(), Some("0.7.1"));
        assert!(snap.release_notes.contains("Update Center"));

        // Install method detection matrix
        assert_eq!(
            detect_install_method_for_path(
                Path::new("C:\\Users\\Me\\AppData\\Local\\Microsoft\\WindowsApps\\bitchat.exe"),
                "windows",
                None,
                None
            ),
            InstallMethod::WindowsMsix
        );
        assert_eq!(
            detect_install_method_for_path(
                Path::new("C:\\Users\\Me\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Java-Mx.BitChat\\bitchat.exe"),
                "windows",
                None,
                None
            ),
            InstallMethod::WindowsWinget
        );
        assert_eq!(
            detect_install_method_for_path(
                Path::new("/app/bin/bitchat"),
                "linux",
                Some("io.bitchat.BitChat"),
                None
            ),
            InstallMethod::LinuxFlatpak
        );
        assert_eq!(
            detect_install_method_for_path(
                Path::new("/tmp/.mount_BitCha123/usr/bin/bitchat"),
                "linux",
                None,
                Some("/home/user/BitChat.AppImage")
            ),
            InstallMethod::LinuxAppImage
        );
        assert_eq!(
            detect_install_method_for_path(Path::new("/usr/bin/bitchat"), "linux", None, None),
            InstallMethod::LinuxDeb
        );
        assert_eq!(
            detect_install_method_for_path(
                Path::new("D:\\bitchat-python\\target\\release\\bitchat.exe"),
                "windows",
                None,
                None
            ),
            InstallMethod::CargoOrDev
        );

        let _ = fs::remove_dir_all(&temp_dir);
    }
}
