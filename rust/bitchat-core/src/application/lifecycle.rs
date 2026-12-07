//! Native Rust Application Lifecycle & Deterministic Shutdown Coordinator (v0.4.2).
//!
//! Coordinates ordered, idempotent, partial-init-safe shutdown across:
//! 1. Background task cancellation
//! 2. Active session disconnection
//! 3. BLE transport shutdown
//! 4. LAN transport shutdown
//! 5. Persistent state flushing
//! 6. Sensitive material zeroization
//! 7. Backend service closure

use std::collections::VecDeque;
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};
use zeroize::Zeroize;

pub const MAX_LIFECYCLE_EVENTS: usize = 128;

pub const ORDERED_SHUTDOWN_PHASES: &[&str] = &[
    "cancel_background_tasks",
    "disconnect_active_sessions",
    "stop_ble_transport",
    "stop_lan_transport",
    "flush_persistent_state",
    "zeroize_sensitive_material",
    "close_backend_services",
];

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AppLifecycleState {
    Initializing,
    Running,
    ShuttingDown,
    ShutdownComplete,
    ShutdownFailed,
}

impl AppLifecycleState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Initializing => "initializing",
            Self::Running => "running",
            Self::ShuttingDown => "shutting_down",
            Self::ShutdownComplete => "shutdown_complete",
            Self::ShutdownFailed => "shutdown_failed",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PhaseStatus {
    Pending,
    InProgress,
    Completed,
    Skipped,
    Failed,
}

impl PhaseStatus {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Pending => "pending",
            Self::InProgress => "in_progress",
            Self::Completed => "completed",
            Self::Skipped => "skipped",
            Self::Failed => "failed",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShutdownPhaseRecord {
    pub phase: String,
    pub status: PhaseStatus,
    pub detail: Option<String>,
    pub duration_ms: f64,
    pub started_at: Option<f64>,
    pub finished_at: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LifecycleEvent {
    pub event_type: String,
    pub state: String,
    pub phase: Option<String>,
    pub message: String,
    pub timestamp: f64,
}

/// Authoritative Rust Shutdown & Lifecycle Coordinator.
#[cfg_attr(feature = "python", pyclass)]
pub struct NativeShutdownCoordinator {
    state: AppLifecycleState,
    reason: Option<String>,
    shutdown_started_at: Option<f64>,
    shutdown_completed_at: Option<f64>,
    shutdown_requests: u32,
    phases: Vec<ShutdownPhaseRecord>,
    sensitive_buffers: Vec<Vec<u8>>,
    events: VecDeque<LifecycleEvent>,
}

impl NativeShutdownCoordinator {
    pub fn new_inner() -> Self {
        Self {
            state: AppLifecycleState::Initializing,
            reason: None,
            shutdown_started_at: None,
            shutdown_completed_at: None,
            shutdown_requests: 0,
            phases: Self::init_phases(),
            sensitive_buffers: Vec::new(),
            events: VecDeque::with_capacity(MAX_LIFECYCLE_EVENTS),
        }
    }

    fn init_phases() -> Vec<ShutdownPhaseRecord> {
        ORDERED_SHUTDOWN_PHASES
            .iter()
            .map(|p| ShutdownPhaseRecord {
                phase: (*p).to_string(),
                status: PhaseStatus::Pending,
                detail: None,
                duration_ms: 0.0,
                started_at: None,
                finished_at: None,
            })
            .collect()
    }

    fn push_event(&mut self, event_type: &str, phase: Option<&str>, message: impl Into<String>) {
        if self.events.len() >= MAX_LIFECYCLE_EVENTS {
            self.events.pop_front();
        }
        self.events.push_back(LifecycleEvent {
            event_type: event_type.to_string(),
            state: self.state.as_str().to_string(),
            phase: phase.map(String::from),
            message: message.into(),
            timestamp: now_epoch_secs(),
        });
    }

    pub fn mark_running_inner(&mut self) {
        if self.state == AppLifecycleState::Initializing {
            self.state = AppLifecycleState::Running;
            self.push_event("running", None, "Application lifecycle running.");
        }
    }

    pub fn register_sensitive_material_inner(&mut self, bytes: Vec<u8>) {
        self.sensitive_buffers.push(bytes);
    }

    /// Idempotently begin coordinated shutdown.
    /// Returns `true` if this call initiated shutdown, or `false` if already shutting down / complete.
    pub fn begin_shutdown_inner(&mut self, reason: &str) -> bool {
        self.shutdown_requests = self.shutdown_requests.saturating_add(1);
        if matches!(
            self.state,
            AppLifecycleState::ShuttingDown
                | AppLifecycleState::ShutdownComplete
                | AppLifecycleState::ShutdownFailed
        ) {
            self.push_event(
                "duplicate_shutdown_request",
                None,
                format!(
                    "Ignored duplicate shutdown request #{} (state={}).",
                    self.shutdown_requests,
                    self.state.as_str()
                ),
            );
            return false;
        }
        self.state = AppLifecycleState::ShuttingDown;
        self.reason = Some(reason.trim().to_string());
        self.shutdown_started_at = Some(now_epoch_secs());
        self.phases = Self::init_phases();
        self.push_event(
            "shutdown_started",
            None,
            format!("Coordinated shutdown initiated: {}", reason.trim()),
        );
        true
    }

    pub fn start_phase_inner(&mut self, phase: &str) -> bool {
        let now = now_epoch_secs();
        if let Some(rec) = self.phases.iter_mut().find(|p| p.phase == phase) {
            rec.status = PhaseStatus::InProgress;
            rec.started_at = Some(now);
            self.push_event("phase_started", Some(phase), format!("Starting {phase}"));
            return true;
        }
        false
    }

    pub fn complete_phase_inner(
        &mut self,
        phase: &str,
        status: PhaseStatus,
        detail: Option<String>,
    ) -> bool {
        let now = now_epoch_secs();
        if let Some(rec) = self.phases.iter_mut().find(|p| p.phase == phase) {
            rec.status = status;
            rec.detail = detail.clone();
            rec.finished_at = Some(now);
            if let Some(start) = rec.started_at {
                rec.duration_ms = ((now - start) * 1000.0).max(0.0);
            }
            self.push_event(
                "phase_finished",
                Some(phase),
                detail.unwrap_or_else(|| format!("{phase}: {}", status.as_str())),
            );
            return true;
        }
        false
    }

    pub fn zeroize_all_sensitive_inner(&mut self) -> usize {
        let count = self.sensitive_buffers.len();
        for buf in &mut self.sensitive_buffers {
            buf.zeroize();
        }
        self.sensitive_buffers.clear();
        count
    }

    pub fn finalize_shutdown_inner(&mut self) -> AppLifecycleState {
        // Ensure zeroization always runs even if caller skipped calling it directly
        let zeroized = self.zeroize_all_sensitive_inner();
        if let Some(z) = self
            .phases
            .iter_mut()
            .find(|p| p.phase == "zeroize_sensitive_material" && p.status == PhaseStatus::Pending)
        {
            z.status = PhaseStatus::Completed;
            z.detail = Some(format!("Zeroized {zeroized} sensitive buffer(s)."));
            z.finished_at = Some(now_epoch_secs());
        }
        // Any remaining pending phases on partial-init shutdown are marked skipped
        for rec in &mut self.phases {
            if rec.status == PhaseStatus::Pending {
                rec.status = PhaseStatus::Skipped;
                rec.detail = Some("Subsystem not initialized.".to_string());
                rec.finished_at = Some(now_epoch_secs());
            }
        }
        let any_failed = self.phases.iter().any(|p| p.status == PhaseStatus::Failed);
        self.state = if any_failed {
            AppLifecycleState::ShutdownFailed
        } else {
            AppLifecycleState::ShutdownComplete
        };
        self.shutdown_completed_at = Some(now_epoch_secs());
        self.push_event(
            "shutdown_finished",
            None,
            if any_failed {
                "Shutdown completed with one or more phase errors."
            } else {
                "Shutdown completed cleanly."
            },
        );
        self.state
    }

    pub fn state_enum(&self) -> AppLifecycleState {
        self.state
    }

    pub fn is_shutting_down_inner(&self) -> bool {
        matches!(
            self.state,
            AppLifecycleState::ShuttingDown
                | AppLifecycleState::ShutdownComplete
                | AppLifecycleState::ShutdownFailed
        )
    }

    pub fn phases(&self) -> &[ShutdownPhaseRecord] {
        &self.phases
    }

    pub fn shutdown_requests_count(&self) -> u32 {
        self.shutdown_requests
    }
}

impl Drop for NativeShutdownCoordinator {
    fn drop(&mut self) {
        self.zeroize_all_sensitive_inner();
    }
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeShutdownCoordinator {
    #[new]
    pub fn py_new() -> Self {
        Self::new_inner()
    }

    pub fn mark_running(&mut self) {
        self.mark_running_inner();
    }

    pub fn register_sensitive_material(&mut self, data: &[u8]) {
        self.register_sensitive_material_inner(data.to_vec());
    }

    #[pyo3(signature = (reason="user_requested"))]
    pub fn begin_shutdown(&mut self, reason: &str) -> bool {
        self.begin_shutdown_inner(reason)
    }

    pub fn ordered_phases(&self) -> Vec<String> {
        ORDERED_SHUTDOWN_PHASES
            .iter()
            .map(|s| (*s).to_string())
            .collect()
    }

    pub fn start_phase(&mut self, phase: &str) -> bool {
        self.start_phase_inner(phase)
    }

    #[pyo3(signature = (phase, status="completed", detail=None))]
    pub fn complete_phase(&mut self, phase: &str, status: &str, detail: Option<String>) -> bool {
        let st = match status.trim().to_ascii_lowercase().as_str() {
            "completed" | "ok" => PhaseStatus::Completed,
            "skipped" => PhaseStatus::Skipped,
            "failed" | "error" => PhaseStatus::Failed,
            "in_progress" => PhaseStatus::InProgress,
            _ => PhaseStatus::Completed,
        };
        self.complete_phase_inner(phase, st, detail)
    }

    pub fn zeroize_sensitive(&mut self) -> usize {
        self.start_phase_inner("zeroize_sensitive_material");
        let n = self.zeroize_all_sensitive_inner();
        self.complete_phase_inner(
            "zeroize_sensitive_material",
            PhaseStatus::Completed,
            Some(format!("Zeroized {n} sensitive buffer(s).")),
        );
        n
    }

    pub fn finalize_shutdown(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        self.finalize_shutdown_inner();
        self.get_report(py)
    }

    #[getter]
    pub fn state(&self) -> &'static str {
        self.state.as_str()
    }

    #[getter]
    pub fn is_shutting_down(&self) -> bool {
        matches!(
            self.state,
            AppLifecycleState::ShuttingDown
                | AppLifecycleState::ShutdownComplete
                | AppLifecycleState::ShutdownFailed
        )
    }

    #[getter]
    pub fn shutdown_requests(&self) -> u32 {
        self.shutdown_requests
    }

    pub fn get_report(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let out = PyDict::new(py);
        out.set_item("state", self.state.as_str())?;
        out.set_item("reason", self.reason.as_deref())?;
        out.set_item("shutdown_requests", self.shutdown_requests)?;
        out.set_item("started_at", self.shutdown_started_at)?;
        out.set_item("completed_at", self.shutdown_completed_at)?;
        let elapsed_ms = match (self.shutdown_started_at, self.shutdown_completed_at) {
            (Some(s), Some(e)) => ((e - s) * 1000.0).max(0.0),
            _ => 0.0,
        };
        out.set_item("total_duration_ms", elapsed_ms)?;
        let phases_list = PyList::empty(py);
        let mut failed_phases = Vec::new();
        for p in &self.phases {
            let pd = PyDict::new(py);
            pd.set_item("phase", &p.phase)?;
            pd.set_item("status", p.status.as_str())?;
            pd.set_item("detail", p.detail.as_deref())?;
            pd.set_item("duration_ms", p.duration_ms)?;
            phases_list.append(pd)?;
            if p.status == PhaseStatus::Failed {
                failed_phases.push(p.phase.clone());
            }
        }
        out.set_item("phases", phases_list)?;
        out.set_item("failed_phases", failed_phases)?;
        out.set_item("clean", self.state == AppLifecycleState::ShutdownComplete)?;
        Ok(out.into_any().unbind())
    }

    pub fn drain_events(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        while let Some(ev) = self.events.pop_front() {
            let d = PyDict::new(py);
            d.set_item("event_type", ev.event_type)?;
            d.set_item("state", ev.state)?;
            d.set_item("phase", ev.phase)?;
            d.set_item("message", ev.message)?;
            d.set_item("timestamp", ev.timestamp)?;
            list.append(d)?;
        }
        Ok(list.into_any().unbind())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_idempotent_ordered_shutdown_and_zeroize() {
        let mut coord = NativeShutdownCoordinator::new_inner();
        coord.mark_running_inner();
        coord.register_sensitive_material_inner(vec![0xAA; 32]);

        assert!(coord.begin_shutdown_inner("user_quit"));
        // Duplicate request must be safely ignored
        assert!(!coord.begin_shutdown_inner("duplicate_quit"));
        assert_eq!(coord.shutdown_requests, 2);

        for phase in ORDERED_SHUTDOWN_PHASES {
            coord.start_phase_inner(phase);
            if *phase == "zeroize_sensitive_material" {
                let n = coord.zeroize_all_sensitive_inner();
                assert_eq!(n, 1);
            }
            coord.complete_phase_inner(phase, PhaseStatus::Completed, None);
        }
        let final_state = coord.finalize_shutdown_inner();
        assert_eq!(final_state, AppLifecycleState::ShutdownComplete);
        assert!(coord.sensitive_buffers.is_empty());
    }

    #[test]
    fn test_partial_initialization_and_failure_reporting() {
        let mut coord = NativeShutdownCoordinator::new_inner();
        // Shutdown before mark_running (partial initialization)
        assert!(coord.begin_shutdown_inner("startup_abort"));
        coord.start_phase_inner("stop_ble_transport");
        coord.complete_phase_inner(
            "stop_ble_transport",
            PhaseStatus::Failed,
            Some("BLE driver timeout".into()),
        );
        let final_state = coord.finalize_shutdown_inner();
        assert_eq!(final_state, AppLifecycleState::ShutdownFailed);
        // Unexecuted phases must be marked Skipped, not left Pending
        assert!(coord
            .phases
            .iter()
            .all(|p| p.status != PhaseStatus::Pending));
    }
}
