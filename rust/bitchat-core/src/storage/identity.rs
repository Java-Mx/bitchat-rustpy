//! Pure-Rust Local Identity Persistence & Zeroization (Stage 6).
//!
//! 100% backward-compatible with BitChat's `~/.bitchat/identity.json` format:
//! ```json
//! {
//!   "x25519_private": "<64 lowercase hex chars>",
//!   "ed25519_private": "<64 lowercase hex chars>",
//!   "fingerprint": "<64 lowercase hex SHA-256(x25519_public)>",
//!   "peer_id": "<16 lowercase hex first 8 bytes>"
//! }
//! ```
//!
//! Security properties:
//! - Private key bytes are zeroized on drop (`Zeroize`).
//! - `Debug` never prints private key material.
//! - Atomic write (same-directory temp file + `sync_all` + rename).
//! - Restrictive permissions applied **BEFORE** writing private key bytes:
//!   - POSIX: `0o600` at file creation (`OpenOptionsExt::mode(0o600)` + `set_permissions`).
//!   - Windows: native Win32 protected DACL (`OpenProcessToken`,
//!     `GetTokenInformation(TokenUser)`, and `SetNamedSecurityInfoW` with
//!     `PROTECTED_DACL_SECURITY_INFORMATION`) granting access strictly to the
//!     current user SID (zero external `icacls` subprocesses, zero `%USERNAME%` trust).
//! - Cross-process advisory lock file (`identity.json.lock`) with stale-lock recovery.
//! - Only verified JSON/key/fingerprint corruption triggers backup recovery (`identity.json.corrupt.<unix_ts>`);
//!   transient OS I/O or permission errors fail closed without overwriting the user's identity.
//! - Security mode `"maximum"` uses strictly ephemeral in-memory identities without touching disk.

use std::fmt;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use rand_core::{OsRng, RngCore};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use zeroize::Zeroize;

use crate::crypto::{ed25519_public_from_private_slice, x25519_public_from_private_slice};
use crate::errors::CoreError;

const LOCK_WAIT_TIMEOUT_MS: u64 = 10_000;
const LOCK_POLL_MS: u64 = 20;
const MAX_IDENTITY_FILE_BYTES: u64 = 65_536;

fn reject_symlink(path: &Path) -> Result<(), CoreError> {
    if let Ok(meta) = fs::symlink_metadata(path) {
        if meta.file_type().is_symlink() {
            return Err(CoreError::configuration(format!(
                "Refusing to read or write symlinked identity path: {}",
                path.display()
            )));
        }
    }
    Ok(())
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum IdentityLoadOutcome {
    LoadedExisting,
    CreatedNew,
    EphemeralMaximumPrivacy,
    RecoveredFromCorruption { backup_path: PathBuf },
}

enum IdentityReadFailure {
    /// OS-level I/O error (e.g. PermissionDenied / transient lock) — MUST NOT trigger destructive backup/reset.
    Io(std::io::Error),
    /// Verified file content corruption (malformed JSON, invalid key length, or fingerprint tampering).
    Corrupt(CoreError),
}

#[derive(Serialize, Deserialize)]
struct IdentityFileJson {
    x25519_private: String,
    ed25519_private: String,
    #[serde(default)]
    fingerprint: Option<String>,
    #[serde(default)]
    peer_id: Option<String>,
}

/// Authoritative local cryptographic identity (X25519 + Ed25519).
#[derive(Clone)]
pub struct LocalIdentity {
    x25519_private: [u8; 32],
    x25519_public: [u8; 32],
    ed25519_private: [u8; 32],
    ed25519_public: [u8; 32],
    fingerprint: String,
    peer_id: String,
    ephemeral: bool,
}

impl Drop for LocalIdentity {
    fn drop(&mut self) {
        self.x25519_private.zeroize();
        self.ed25519_private.zeroize();
    }
}

impl fmt::Debug for LocalIdentity {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("LocalIdentity")
            .field("peer_id", &self.peer_id)
            .field("fingerprint", &self.fingerprint)
            .field("ephemeral", &self.ephemeral)
            .field("x25519_private", &"[REDACTED]")
            .field("ed25519_private", &"[REDACTED]")
            .finish()
    }
}

fn hex_encode_lower(bytes: &[u8]) -> String {
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        use std::fmt::Write as _;
        let _ = write!(&mut s, "{b:02x}");
    }
    s
}

fn decode_hex_32(raw: &str, label: &str) -> Result<[u8; 32], CoreError> {
    let clean = raw.trim();
    if clean.len() != 64 || !clean.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err(CoreError::invalid_key(format!(
            "Invalid {label}: expected 64 hex characters"
        )));
    }
    let mut out = [0u8; 32];
    let bytes = clean.as_bytes();
    for (i, slot) in out.iter_mut().enumerate() {
        let hi = hex_nibble(bytes[i * 2])?;
        let lo = hex_nibble(bytes[i * 2 + 1])?;
        *slot = (hi << 4) | lo;
    }
    Ok(out)
}

fn hex_nibble(b: u8) -> Result<u8, CoreError> {
    match b {
        b'0'..=b'9' => Ok(b - b'0'),
        b'a'..=b'f' => Ok(b - b'a' + 10),
        b'A'..=b'F' => Ok(b - b'A' + 10),
        _ => Err(CoreError::invalid_key("Invalid hex digit in identity key")),
    }
}

fn now_unix_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// Cross-process OS kernel advisory file lock on `<identity_path>.lock`.
///
/// Uses `LockFileEx` (Windows) and `libc::flock` (Unix) without relying on
/// exclusive file creation (`create_new`), guaranteeing 100% interoperability
/// with legacy Python `FileConfigStorage` (`msvcrt.locking` / `fcntl.flock`)
/// lockfiles left on disk during upgrades or concurrent launches.
struct AdvisoryFileLock {
    file: fs::File,
}

impl AdvisoryFileLock {
    fn acquire(target_path: &Path) -> Result<Self, CoreError> {
        if let Some(parent) = target_path.parent() {
            fs::create_dir_all(parent).map_err(|e| {
                CoreError::configuration(format!("Failed creating identity directory: {e}"))
            })?;
        }
        let file_name = target_path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("identity.json");
        let lock_path = target_path.with_file_name(format!("{file_name}.lock"));

        let mut opts = OpenOptions::new();
        opts.read(true).write(true).create(true).truncate(false);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            opts.mode(0o600);
        }
        let mut file = opts.open(&lock_path).map_err(|e| {
            CoreError::configuration(format!(
                "Failed opening identity lock {}: {e}",
                lock_path.display()
            ))
        })?;

        // Ensure at least 1 byte exists for byte-range locking on Windows (matching Python msvcrt).
        if file.metadata().map(|m| m.len()).unwrap_or(0) == 0 {
            let _ = file.write_all(b"\0");
            let _ = file.flush();
        }

        let deadline = std::time::Instant::now() + Duration::from_millis(LOCK_WAIT_TIMEOUT_MS);
        loop {
            match Self::try_lock_nonblocking(&file) {
                Ok(true) => return Ok(Self { file }),
                Ok(false) => {
                    if std::time::Instant::now() >= deadline {
                        return Err(CoreError::configuration(format!(
                            "Timed out acquiring interprocess identity lock: {}",
                            lock_path.display()
                        )));
                    }
                    thread::sleep(Duration::from_millis(LOCK_POLL_MS));
                }
                Err(e) => {
                    return Err(CoreError::configuration(format!(
                        "Failed acquiring interprocess identity lock {}: {e}",
                        lock_path.display()
                    )));
                }
            }
        }
    }

    #[cfg(target_os = "windows")]
    fn try_lock_nonblocking(file: &fs::File) -> std::io::Result<bool> {
        use std::os::windows::io::AsRawHandle;
        use windows::Win32::Foundation::{ERROR_LOCK_VIOLATION, HANDLE};
        use windows::Win32::Storage::FileSystem::{
            LockFileEx, LOCKFILE_EXCLUSIVE_LOCK, LOCKFILE_FAIL_IMMEDIATELY,
        };
        use windows::Win32::System::IO::OVERLAPPED;

        let handle = HANDLE(file.as_raw_handle());
        let mut overlapped = OVERLAPPED::default();
        let res = unsafe {
            LockFileEx(
                handle,
                LOCKFILE_EXCLUSIVE_LOCK | LOCKFILE_FAIL_IMMEDIATELY,
                0,
                1,
                0,
                &mut overlapped,
            )
        };
        match res {
            Ok(()) => Ok(true),
            Err(e) if e.code() == ERROR_LOCK_VIOLATION.to_hresult() => Ok(false),
            Err(e) => Err(std::io::Error::other(e.to_string())),
        }
    }

    #[cfg(unix)]
    fn try_lock_nonblocking(file: &fs::File) -> std::io::Result<bool> {
        use std::os::unix::io::AsRawFd;
        let rc = unsafe { libc::flock(file.as_raw_fd(), libc::LOCK_EX | libc::LOCK_NB) };
        if rc == 0 {
            return Ok(true);
        }
        let err = std::io::Error::last_os_error();
        if err.kind() == std::io::ErrorKind::WouldBlock
            || err.raw_os_error() == Some(libc::EWOULDBLOCK)
            || err.raw_os_error() == Some(libc::EAGAIN)
        {
            return Ok(false);
        }
        Err(err)
    }

    #[cfg(not(any(unix, target_os = "windows")))]
    fn try_lock_nonblocking(_file: &fs::File) -> std::io::Result<bool> {
        Ok(true)
    }
}

impl Drop for AdvisoryFileLock {
    fn drop(&mut self) {
        #[cfg(target_os = "windows")]
        {
            use std::os::windows::io::AsRawHandle;
            use windows::Win32::Foundation::HANDLE;
            use windows::Win32::Storage::FileSystem::UnlockFileEx;
            use windows::Win32::System::IO::OVERLAPPED;

            let handle = HANDLE(self.file.as_raw_handle());
            let mut overlapped = OVERLAPPED::default();
            let _ = unsafe { UnlockFileEx(handle, 0, 1, 0, &mut overlapped) };
        }
        #[cfg(unix)]
        {
            use std::os::unix::io::AsRawFd;
            let _ = unsafe { libc::flock(self.file.as_raw_fd(), libc::LOCK_UN) };
        }
    }
}

/// Apply restrictive owner-only permissions fail-closed.
///
/// - On Unix: sets mode `0o600`.
/// - On Windows: sets a native protected Win32 DACL granting `FILE_ALL_ACCESS`
///   strictly to the current process token user SID via `SetNamedSecurityInfoW`.
fn apply_restrictive_permissions(path: &Path) -> Result<(), CoreError> {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(path, fs::Permissions::from_mode(0o600)).map_err(|e| {
            CoreError::configuration(format!(
                "Failed setting 0600 permissions on {}: {e}",
                path.display()
            ))
        })?;
        Ok(())
    }
    #[cfg(target_os = "windows")]
    {
        restrict_windows_file_acl(path)
    }
    #[cfg(not(any(unix, target_os = "windows")))]
    {
        let _ = path;
        Ok(())
    }
}

#[cfg(target_os = "windows")]
fn restrict_windows_file_acl(path: &Path) -> Result<(), CoreError> {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::{CloseHandle, ERROR_SUCCESS, HANDLE};
    use windows::Win32::Security::Authorization::{SetNamedSecurityInfoW, SE_FILE_OBJECT};
    use windows::Win32::Security::{
        AddAccessAllowedAceEx, GetLengthSid, GetTokenInformation, InitializeAcl, TokenUser,
        ACE_FLAGS, ACE_REVISION, ACL, DACL_SECURITY_INFORMATION,
        PROTECTED_DACL_SECURITY_INFORMATION, PSID, TOKEN_QUERY, TOKEN_USER,
    };
    use windows::Win32::System::Threading::{GetCurrentProcess, OpenProcessToken};

    const ACL_REVISION_VAL: ACE_REVISION = ACE_REVISION(2);
    const FILE_ALL_ACCESS: u32 = 0x001F_01FF;

    unsafe {
        let mut token = HANDLE::default();
        OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &mut token).map_err(|e| {
            CoreError::configuration(format!("OpenProcessToken failed while securing key: {e}"))
        })?;

        let res = (|| -> Result<(), CoreError> {
            let mut needed = 0u32;
            let _ = GetTokenInformation(token, TokenUser, None, 0, &mut needed);
            if needed == 0 {
                return Err(CoreError::configuration(
                    "GetTokenInformation returned zero size for TokenUser",
                ));
            }
            let mut token_buf = vec![0u8; needed as usize];
            GetTokenInformation(
                token,
                TokenUser,
                Some(token_buf.as_mut_ptr().cast()),
                needed,
                &mut needed,
            )
            .map_err(|e| {
                CoreError::configuration(format!(
                    "GetTokenInformation(TokenUser) failed while securing key: {e}"
                ))
            })?;

            let user_ptr = token_buf.as_ptr().cast::<TOKEN_USER>();
            let user_sid: PSID = (*user_ptr).User.Sid;
            let sid_len = GetLengthSid(user_sid) as usize;
            if sid_len == 0 {
                return Err(CoreError::configuration("Current user SID length is zero"));
            }

            // Allocate a 4-byte aligned buffer large enough for ACL header + ACCESS_ALLOWED_ACE + SID.
            let acl_size = ((std::mem::size_of::<ACL>() + 12 + sid_len + 3) & !3).max(64);
            let mut acl_words = vec![0u32; acl_size.div_ceil(4)];
            let acl_ptr = acl_words.as_mut_ptr().cast::<ACL>();

            InitializeAcl(acl_ptr, (acl_words.len() * 4) as u32, ACL_REVISION_VAL).map_err(
                |e| {
                    CoreError::configuration(format!(
                        "InitializeAcl failed while securing key: {e}"
                    ))
                },
            )?;
            AddAccessAllowedAceEx(
                acl_ptr,
                ACL_REVISION_VAL,
                ACE_FLAGS(0),
                FILE_ALL_ACCESS,
                user_sid,
            )
            .map_err(|e| {
                CoreError::configuration(format!(
                    "AddAccessAllowedAceEx failed while securing key: {e}"
                ))
            })?;

            let wide_path: Vec<u16> = OsStr::new(path)
                .encode_wide()
                .chain(std::iter::once(0))
                .collect();

            // Use DACL_SECURITY_INFORMATION | PROTECTED_DACL_SECURITY_INFORMATION without
            // OWNER_SECURITY_INFORMATION: requesting WRITE_OWNER fails with ERROR_ACCESS_DENIED
            // on legacy identity.json files whose DACL grants only (R,W), whereas the file owner
            // always holds implicit WRITE_DAC to apply a protected owner-only DACL.
            let sec_info = DACL_SECURITY_INFORMATION | PROTECTED_DACL_SECURITY_INFORMATION;
            let status = SetNamedSecurityInfoW(
                PCWSTR(wide_path.as_ptr()),
                SE_FILE_OBJECT,
                sec_info,
                PSID::default(),
                PSID::default(),
                Some(acl_ptr),
                None,
            );
            if status != ERROR_SUCCESS {
                return Err(CoreError::configuration(format!(
                    "SetNamedSecurityInfoW failed securing {} (Win32 error {})",
                    path.display(),
                    status.0
                )));
            }
            Ok(())
        })();

        let _ = CloseHandle(token);
        res
    }
}

impl LocalIdentity {
    /// Generate a fresh cryptographic identity using OS CSPRNG.
    pub fn generate(ephemeral: bool) -> Result<Self, CoreError> {
        let mut x25519_priv = [0u8; 32];
        let mut ed25519_priv = [0u8; 32];
        OsRng.fill_bytes(&mut x25519_priv);
        OsRng.fill_bytes(&mut ed25519_priv);
        let res = Self::from_private_keys(x25519_priv, ed25519_priv, ephemeral);
        x25519_priv.zeroize();
        ed25519_priv.zeroize();
        res
    }

    /// Reconstruct a verified `LocalIdentity` from raw 32-byte X25519 and Ed25519 private keys.
    pub fn from_private_keys(
        x25519_private: [u8; 32],
        ed25519_private: [u8; 32],
        ephemeral: bool,
    ) -> Result<Self, CoreError> {
        let x25519_public = x25519_public_from_private_slice(&x25519_private)?;
        let ed25519_public = ed25519_public_from_private_slice(&ed25519_private)?;
        let digest = Sha256::digest(x25519_public);
        let fingerprint = hex_encode_lower(&digest);
        let peer_id = fingerprint[..16].to_string();
        Ok(Self {
            x25519_private,
            x25519_public,
            ed25519_private,
            ed25519_public,
            fingerprint,
            peer_id,
            ephemeral,
        })
    }

    fn load_from_file_classified(path: &Path) -> Result<Self, IdentityReadFailure> {
        if let Ok(meta) = fs::symlink_metadata(path) {
            if meta.file_type().is_symlink() {
                return Err(IdentityReadFailure::Io(std::io::Error::new(
                    std::io::ErrorKind::PermissionDenied,
                    "Refusing to load identity from symbolic link",
                )));
            }
            if meta.len() > MAX_IDENTITY_FILE_BYTES {
                return Err(IdentityReadFailure::Corrupt(CoreError::configuration(
                    format!(
                        "Identity file exceeds maximum safe size ({} > {} bytes)",
                        meta.len(),
                        MAX_IDENTITY_FILE_BYTES
                    ),
                )));
            }
        }
        let mut content = fs::read_to_string(path).map_err(IdentityReadFailure::Io)?;
        let parsed_res: Result<IdentityFileJson, _> = serde_json::from_str(&content);
        content.zeroize();
        let mut parsed = parsed_res.map_err(|e| {
            IdentityReadFailure::Corrupt(CoreError::configuration(format!(
                "Corrupted identity JSON: {e}"
            )))
        })?;
        let x25519_res = decode_hex_32(&parsed.x25519_private, "x25519_private");
        let ed25519_res = decode_hex_32(&parsed.ed25519_private, "ed25519_private");
        parsed.x25519_private.zeroize();
        parsed.ed25519_private.zeroize();
        let mut x25519_priv = x25519_res.map_err(IdentityReadFailure::Corrupt)?;
        let mut ed25519_priv = ed25519_res.map_err(IdentityReadFailure::Corrupt)?;
        let identity = Self::from_private_keys(x25519_priv, ed25519_priv, false);
        x25519_priv.zeroize();
        ed25519_priv.zeroize();
        let identity = identity.map_err(IdentityReadFailure::Corrupt)?;

        if let Some(recorded_fp) = parsed.fingerprint.as_deref() {
            let clean = recorded_fp.trim().to_ascii_lowercase();
            if !clean.is_empty() && clean != identity.fingerprint {
                return Err(IdentityReadFailure::Corrupt(CoreError::authentication(
                    "Identity file fingerprint does not match derived X25519 public key",
                )));
            }
        }
        if let Some(recorded_pid) = parsed.peer_id.as_deref() {
            let clean = recorded_pid.trim().to_ascii_lowercase();
            if !clean.is_empty() && clean != identity.peer_id {
                return Err(IdentityReadFailure::Corrupt(CoreError::authentication(
                    "Identity file peer_id does not match derived X25519 public key",
                )));
            }
        }
        Ok(identity)
    }

    /// Load and cryptographically verify an existing `identity.json`.
    pub fn load_from_file(path: &Path) -> Result<Self, CoreError> {
        Self::load_from_file_classified(path).map_err(|err| match err {
            IdentityReadFailure::Io(e) => CoreError::configuration(format!(
                "Failed reading identity file {}: {e}",
                path.display()
            )),
            IdentityReadFailure::Corrupt(e) => e,
        })
    }

    /// Persist this identity atomically to `path` with restrictive owner-only
    /// permissions applied BEFORE any private key bytes are written to disk.
    pub fn save_to_file(&self, path: &Path) -> Result<(), CoreError> {
        if self.ephemeral {
            return Err(CoreError::configuration(
                "Refusing to persist an ephemeral maximum-privacy identity to disk",
            ));
        }
        reject_symlink(path)?;
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).map_err(|e| {
                CoreError::configuration(format!("Failed creating identity directory: {e}"))
            })?;
        }
        let mut payload = IdentityFileJson {
            x25519_private: hex_encode_lower(&self.x25519_private),
            ed25519_private: hex_encode_lower(&self.ed25519_private),
            fingerprint: Some(self.fingerprint.clone()),
            peer_id: Some(self.peer_id.clone()),
        };
        let mut serialized = serde_json::to_string_pretty(&payload).map_err(|e| {
            CoreError::configuration(format!("Failed serializing identity JSON: {e}"))
        })?;
        payload.x25519_private.zeroize();
        payload.ed25519_private.zeroize();

        static TMP_SEQ: AtomicU64 = AtomicU64::new(0);
        let pid = std::process::id();
        let seq = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let file_name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("identity.json");
        let tmp_path = path.with_file_name(format!(".{file_name}.{pid}.{stamp}.{seq}.tmp"));

        // 1. Create empty temp file first with 0o600 on Unix
        let mut opts = OpenOptions::new();
        opts.write(true).create_new(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            opts.mode(0o600);
        }
        let create_res = opts.open(&tmp_path);
        let mut file = match create_res {
            Ok(f) => f,
            Err(e) => {
                serialized.zeroize();
                return Err(CoreError::configuration(format!(
                    "Failed creating temporary identity file: {e}"
                )));
            }
        };

        // 2. Apply restrictive permissions / Windows protected DACL BEFORE writing any secret key bytes
        if let Err(err) = apply_restrictive_permissions(&tmp_path) {
            drop(file);
            serialized.zeroize();
            let _ = fs::remove_file(&tmp_path);
            return Err(err);
        }

        // 3. Write serialized key material, flush, and fsync
        let write_res = (|| -> std::io::Result<()> {
            file.write_all(serialized.as_bytes())?;
            file.write_all(b"\n")?;
            file.flush()?;
            file.sync_all()?;
            Ok(())
        })();
        drop(file);
        serialized.zeroize();

        if let Err(e) = write_res {
            let _ = fs::remove_file(&tmp_path);
            return Err(CoreError::configuration(format!(
                "Failed writing temporary identity file: {e}"
            )));
        }

        // 4. Atomically replace target identity.json
        if let Err(first_err) = fs::rename(&tmp_path, path) {
            #[cfg(target_os = "windows")]
            {
                if path.exists() {
                    if let Err(copy_err) = fs::copy(&tmp_path, path) {
                        let _ = fs::remove_file(&tmp_path);
                        return Err(CoreError::configuration(format!(
                            "Failed replacing identity file: {first_err}; fallback copy failed: {copy_err}"
                        )));
                    }
                    let _ = fs::remove_file(&tmp_path);
                    apply_restrictive_permissions(path)?;
                    return Ok(());
                }
            }
            let _ = fs::remove_file(&tmp_path);
            return Err(CoreError::configuration(format!(
                "Failed replacing identity file atomically: {first_err}"
            )));
        }

        Ok(())
    }

    /// Load an existing identity or create a new one with cross-process locking
    /// and automatic backup recovery on verified file corruption.
    ///
    /// Transient OS I/O errors (e.g. PermissionDenied) fail closed and NEVER
    /// overwrite or rotate the existing identity file.
    ///
    /// When `ephemeral_mode` is `true` (`security_mode == "maximum"`), generates
    /// a fresh in-memory identity per launch and never reads or writes disk.
    pub fn load_or_create(
        path: &Path,
        ephemeral_mode: bool,
    ) -> Result<(Self, IdentityLoadOutcome), CoreError> {
        if ephemeral_mode {
            let id = Self::generate(true)?;
            return Ok((id, IdentityLoadOutcome::EphemeralMaximumPrivacy));
        }

        let _lock = AdvisoryFileLock::acquire(path)?;
        if path.exists() {
            match Self::load_from_file_classified(path) {
                Ok(id) => return Ok((id, IdentityLoadOutcome::LoadedExisting)),
                Err(IdentityReadFailure::Io(e)) => {
                    return Err(CoreError::configuration(format!(
                        "Failed reading existing identity file {} (refusing to overwrite on I/O error): {e}",
                        path.display()
                    )));
                }
                Err(IdentityReadFailure::Corrupt(_)) => {
                    let ts = now_unix_secs();
                    let file_name = path
                        .file_name()
                        .and_then(|n| n.to_str())
                        .unwrap_or("identity.json");
                    let mut backup_path = path.with_file_name(format!("{file_name}.corrupt.{ts}"));
                    if backup_path.exists() {
                        let nanos = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .map(|d| d.as_nanos())
                            .unwrap_or(0);
                        backup_path = path.with_file_name(format!("{file_name}.corrupt.{nanos}"));
                    }
                    if let Err(rename_err) = fs::rename(path, &backup_path) {
                        return Err(CoreError::configuration(format!(
                            "Failed backing up corrupted identity file {} to {}: {rename_err}",
                            path.display(),
                            backup_path.display()
                        )));
                    }
                    let _ = apply_restrictive_permissions(&backup_path);
                    let fresh = Self::generate(false)?;
                    fresh.save_to_file(path)?;
                    return Ok((
                        fresh,
                        IdentityLoadOutcome::RecoveredFromCorruption { backup_path },
                    ));
                }
            }
        }

        let fresh = Self::generate(false)?;
        fresh.save_to_file(path)?;
        Ok((fresh, IdentityLoadOutcome::CreatedNew))
    }

    pub fn x25519_private_bytes(&self) -> &[u8; 32] {
        &self.x25519_private
    }

    pub fn x25519_public_bytes(&self) -> &[u8; 32] {
        &self.x25519_public
    }

    pub fn ed25519_private_bytes(&self) -> &[u8; 32] {
        &self.ed25519_private
    }

    pub fn ed25519_public_bytes(&self) -> &[u8; 32] {
        &self.ed25519_public
    }

    pub fn fingerprint(&self) -> &str {
        &self.fingerprint
    }

    pub fn peer_id(&self) -> &str {
        &self.peer_id
    }

    pub fn is_ephemeral(&self) -> bool {
        self.ephemeral
    }

    /// Explicitly zeroize private key material in memory (used during coordinated shutdown).
    pub fn zeroize_secrets(&mut self) {
        self.x25519_private.zeroize();
        self.ed25519_private.zeroize();
    }
}
