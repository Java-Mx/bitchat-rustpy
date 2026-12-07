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

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::PyDict;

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

/// Unified application backend exposing authoritative Rust managers to Python/Textual.
#[cfg(feature = "python")]
#[pyclass]
pub struct NativeApplicationBackend {
    pub connect: Py<NativeConnectManager>,
    pub settings: Py<NativeSettingsManager>,
    pub peers: Py<NativePeerRegistry>,
    pub commands: Py<NativeCommandEngine>,
    pub telemetry: Py<NativeTelemetryEngine>,
    pub lifecycle: Py<NativeShutdownCoordinator>,
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeApplicationBackend {
    #[new]
    #[pyo3(signature = (config_path=None, initial_transport="bluetooth", slash_only=true))]
    pub fn py_new(
        py: Python<'_>,
        config_path: Option<String>,
        initial_transport: &str,
        slash_only: bool,
    ) -> PyResult<Self> {
        let kind = TransportKind::parse(initial_transport)?;
        let connect = Py::new(py, NativeConnectManager::new_inner(kind, 10.0, 3))?;
        let settings = Py::new(
            py,
            NativeSettingsManager::new_inner(config_path.map(std::path::PathBuf::from)),
        )?;
        let peers = Py::new(py, NativePeerRegistry::new_inner())?;
        let commands = Py::new(py, NativeCommandEngine::new_inner(slash_only))?;
        let telemetry = Py::new(py, NativeTelemetryEngine::new_inner())?;
        let mut lc = NativeShutdownCoordinator::new_inner();
        lc.mark_running_inner();
        let lifecycle = Py::new(py, lc)?;

        Ok(Self {
            connect,
            settings,
            peers,
            commands,
            telemetry,
            lifecycle,
        })
    }

    #[getter]
    pub fn connect(&self, py: Python<'_>) -> Py<NativeConnectManager> {
        self.connect.clone_ref(py)
    }

    #[getter]
    pub fn settings(&self, py: Python<'_>) -> Py<NativeSettingsManager> {
        self.settings.clone_ref(py)
    }

    #[getter]
    pub fn peers(&self, py: Python<'_>) -> Py<NativePeerRegistry> {
        self.peers.clone_ref(py)
    }

    #[getter]
    pub fn commands(&self, py: Python<'_>) -> Py<NativeCommandEngine> {
        self.commands.clone_ref(py)
    }

    #[getter]
    pub fn telemetry(&self, py: Python<'_>) -> Py<NativeTelemetryEngine> {
        self.telemetry.clone_ref(py)
    }

    #[getter]
    pub fn lifecycle(&self, py: Python<'_>) -> Py<NativeShutdownCoordinator> {
        self.lifecycle.clone_ref(py)
    }

    pub fn summary(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let d = PyDict::new(py);
        d.set_item("version", env!("CARGO_PKG_VERSION"))?;
        d.set_item(
            "selected_transport",
            self.connect.borrow(py).selected_transport(),
        )?;
        d.set_item("settings_dirty", self.settings.borrow(py).is_dirty())?;
        d.set_item("lifecycle_state", self.lifecycle.borrow(py).state())?;
        d.set_item(
            "health_state",
            self.telemetry.borrow(py).compute_overall_health(),
        )?;
        Ok(d.into_any().unbind())
    }
}
