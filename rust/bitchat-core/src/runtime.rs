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
