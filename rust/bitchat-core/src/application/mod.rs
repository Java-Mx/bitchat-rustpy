//! Native Rust Application Backend Coordinator & Lifecycle Module (v0.4.2).
//!
//! Coordinates the six authoritative Rust backend domains:
//! - Connect (`NativeConnectManager`)
//! - Settings (`NativeSettingsManager`)
//! - Peers (`NativePeerRegistry`)
//! - Commands (`NativeCommandEngine`)
//! - Telemetry (`NativeTelemetryEngine`)
//! - Lifecycle & Shutdown (`NativeShutdownCoordinator`)

pub mod lifecycle;
pub mod session;

use std::path::PathBuf;

use crate::commands::NativeCommandEngine;
use crate::connect::{NativeConnectManager, TransportKind};
use crate::errors::CoreError;
use crate::peers::NativePeerRegistry;
use crate::settings::NativeSettingsManager;
use crate::telemetry::NativeTelemetryEngine;
use lifecycle::NativeShutdownCoordinator;

/// Pure-Rust unified application backend owning all six authoritative Rust managers
/// with zero Python/PyO3 dependency.
pub struct PureApplicationBackend {
    pub connect: NativeConnectManager,
    pub settings: NativeSettingsManager,
    pub peers: NativePeerRegistry,
    pub commands: NativeCommandEngine,
    pub telemetry: NativeTelemetryEngine,
    pub lifecycle: NativeShutdownCoordinator,
}

impl PureApplicationBackend {
    pub fn new(
        config_path: Option<PathBuf>,
        initial_transport: TransportKind,
        slash_only: bool,
    ) -> Result<Self, CoreError> {
        let mut settings = NativeSettingsManager::new_inner(config_path);
        let _ = settings.load_from_disk_inner();
        let mut lifecycle = NativeShutdownCoordinator::new_inner();
        lifecycle.mark_running_inner();
        Ok(Self {
            connect: NativeConnectManager::new_inner(initial_transport, 10.0, 3),
            settings,
            peers: NativePeerRegistry::new_inner(),
            commands: NativeCommandEngine::new_inner(slash_only),
            telemetry: NativeTelemetryEngine::new_inner(),
            lifecycle,
        })
    }
}
