//! Shared Multi-Threaded Tokio Runtime for BitChat Core (v0.6.0).
//!
//! Unifies LAN (`NativeLanTransportManager`), BLE (`NativeBleTransportManager`),
//! and async session orchestration (`AsyncSessionRuntime`) onto a single
//! process-wide Tokio runtime instead of spawning duplicate transport runtimes.

use std::sync::OnceLock;

use tokio::runtime::{Handle, Runtime};

use crate::errors::CoreError;

static SHARED_TOKIO_RT: OnceLock<Runtime> = OnceLock::new();

/// Return a reference to the process-wide shared Tokio multi-thread runtime.
pub fn shared_runtime() -> Result<&'static Runtime, CoreError> {
    if let Some(rt) = SHARED_TOKIO_RT.get() {
        return Ok(rt);
    }
    let rt = tokio::runtime::Builder::new_multi_thread()
        .worker_threads(4)
        .thread_name("bitchat-core-rt")
        .enable_all()
        .build()
        .map_err(|e| CoreError::value_err(format!("Failed creating shared Tokio runtime: {e}")))?;
    let _ = SHARED_TOKIO_RT.set(rt);
    SHARED_TOKIO_RT
        .get()
        .ok_or_else(|| CoreError::value_err("Shared Tokio runtime initialization race"))
}

/// Return a cloneable Tokio runtime handle for spawning async tasks.
pub fn shared_handle() -> Result<Handle, CoreError> {
    Ok(shared_runtime()?.handle().clone())
}

/// macOS lacks atomic `SOCK_CLOEXEC`, so there is a microsecond window between
/// `socket()` and `fcntl(fd, F_SETFD, FD_CLOEXEC)` where a concurrent
/// `std::process::Command::spawn()` on another thread can inherit an open
/// TCP/UDP socket fd and cause `EADDRINUSE` (`os error 48`) after `close()`.
///
/// Socket creation acquires a shared read lock across `socket()` + `FD_CLOEXEC`;
/// subprocess spawning acquires the exclusive write lock only across `spawn()`
/// (released immediately before `wait_with_output()`).
#[cfg(target_os = "macos")]
static MACOS_FD_SPAWN_LOCK: std::sync::RwLock<()> = std::sync::RwLock::new(());

#[cfg(target_os = "macos")]
pub(crate) fn macos_fd_creation_guard() -> std::sync::RwLockReadGuard<'static, ()> {
    MACOS_FD_SPAWN_LOCK
        .read()
        .unwrap_or_else(|poisoned| poisoned.into_inner())
}

/// Run a child command safely without racing non-atomic socket `FD_CLOEXEC`
/// creation on macOS.
#[cfg(all(unix, not(target_os = "linux")))]
pub(crate) fn run_command_output_cloexec_safe(
    cmd: &mut std::process::Command,
) -> std::io::Result<std::process::Output> {
    #[cfg(target_os = "macos")]
    {
        use std::process::Stdio;
        let child = {
            let _spawn_guard = MACOS_FD_SPAWN_LOCK
                .write()
                .unwrap_or_else(|poisoned| poisoned.into_inner());
            cmd.stdin(Stdio::null())
                .stdout(Stdio::piped())
                .stderr(Stdio::piped())
                .spawn()?
        };
        child.wait_with_output()
    }
    #[cfg(not(target_os = "macos"))]
    {
        cmd.output()
    }
}
