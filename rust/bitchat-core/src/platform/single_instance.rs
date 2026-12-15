//! Per-user single-instance execution guard (Windows named mutex / Unix flock).

use std::path::PathBuf;

use crate::errors::CoreError;

#[cfg(target_os = "windows")]
const APP_MUTEX_NAME: &str = "Local\\BitChatAppRunningMutex";

/// Per-user single-instance guard matching BitChat's existing Windows mutex name
/// (`Local\BitChatAppRunningMutex`) and POSIX advisory lock semantics.
pub struct SingleInstanceGuard {
    already_running: bool,
    #[cfg(target_os = "windows")]
    handle: Option<windows::Win32::Foundation::HANDLE>,
    #[cfg(unix)]
    _lock_file: Option<std::fs::File>,
    #[cfg(not(any(unix, target_os = "windows")))]
    _marker: Option<PathBuf>,
}

impl SingleInstanceGuard {
    /// Attempt to acquire the per-user single-instance guard.
    pub fn acquire(lock_dir: Option<PathBuf>) -> Result<Self, CoreError> {
        #[cfg(target_os = "windows")]
        {
            let _ = lock_dir;
            use std::ffi::OsStr;
            use std::os::windows::ffi::OsStrExt;
            use windows::core::PCWSTR;
            use windows::Win32::Foundation::{GetLastError, ERROR_ALREADY_EXISTS};
            use windows::Win32::System::Threading::CreateMutexW;

            let wide: Vec<u16> = OsStr::new(APP_MUTEX_NAME)
                .encode_wide()
                .chain(std::iter::once(0))
                .collect();
            let handle = unsafe { CreateMutexW(None, false, PCWSTR(wide.as_ptr())) }
                .map_err(|e| CoreError::lifecycle(format!("CreateMutexW failed: {e}")))?;
            let last_err = unsafe { GetLastError() };
            let already_running = last_err == ERROR_ALREADY_EXISTS;
            Ok(Self {
                already_running,
                handle: Some(handle),
            })
        }

        #[cfg(unix)]
        {
            use std::fs::OpenOptions;
            use std::os::unix::fs::OpenOptionsExt;
            use std::os::unix::io::AsRawFd;

            let dir = lock_dir.unwrap_or_else(crate::storage::default_data_dir);
            std::fs::create_dir_all(&dir).map_err(|e| {
                CoreError::lifecycle(format!("Failed creating instance lock dir: {e}"))
            })?;
            let lock_path = dir.join("bitchat.instance.lock");
            let file = OpenOptions::new()
                .read(true)
                .write(true)
                .create(true)
                .truncate(false)
                .mode(0o600)
                .open(&lock_path)
                .map_err(|e| {
                    CoreError::lifecycle(format!(
                        "Failed opening instance lock {}: {e}",
                        lock_path.display()
                    ))
                })?;

            let rc = unsafe { libc::flock(file.as_raw_fd(), libc::LOCK_EX | libc::LOCK_NB) };
            let already_running = rc != 0;
            Ok(Self {
                already_running,
                _lock_file: if already_running { None } else { Some(file) },
            })
        }

        #[cfg(not(any(unix, target_os = "windows")))]
        {
            Ok(Self {
                already_running: false,
                _marker: lock_dir,
            })
        }
    }

    /// Returns `true` if another BitChat instance already owns the per-user guard.
    pub fn already_running(&self) -> bool {
        self.already_running
    }
}

impl Drop for SingleInstanceGuard {
    fn drop(&mut self) {
        #[cfg(target_os = "windows")]
        {
            if let Some(handle) = self.handle.take() {
                unsafe {
                    let _ = windows::Win32::Foundation::CloseHandle(handle);
                }
            }
        }
        #[cfg(unix)]
        {
            if let Some(file) = self._lock_file.take() {
                use std::os::unix::io::AsRawFd;
                unsafe {
                    let _ = libc::flock(file.as_raw_fd(), libc::LOCK_UN);
                }
            }
        }
    }
}
