//! Non-blocking async client bridging `bitchat-tui` to `AsyncSessionRuntime`.
//!
//! Spawns individual backend requests onto the shared Tokio runtime and streams
//! typed `BackendEvent` results back into an `mpsc` channel consumed by the TUI
//! render/input loop, ensuring zero UI-thread blocking even during slow BLE
//! probes, TCP connects, or firewall checks.

use std::path::PathBuf;
use std::sync::Arc;

use _bitchat_core::application::session::{
    AsyncSessionRuntime, SessionRuntimeOptions, ShutdownSummary,
};
use _bitchat_core::errors::CoreError;
use _bitchat_core::storage::default_data_dir;
use _bitchat_core::updates::{UpdateChannel, UpdateService, UpdateServiceConfig};
use tokio::sync::mpsc;

use super::commands::BackendRequest;
use super::events::BackendEvent;

pub struct TuiBackendClient {
    runtime: Arc<AsyncSessionRuntime>,
    data_dir: PathBuf,
    event_tx: mpsc::UnboundedSender<BackendEvent>,
    event_rx: mpsc::UnboundedReceiver<BackendEvent>,
}

impl TuiBackendClient {
    /// Spawn a live `AsyncSessionRuntime` backed by `bitchat-core`.
    pub fn spawn(options: SessionRuntimeOptions) -> Result<Self, CoreError> {
        let data_dir = options.data_dir.clone().unwrap_or_else(default_data_dir);
        let runtime = Arc::new(AsyncSessionRuntime::spawn(options)?);
        let (event_tx, event_rx) = mpsc::unbounded_channel();
        Ok(Self {
            runtime,
            data_dir,
            event_tx,
            event_rx,
        })
    }

    pub fn peer_id(&self) -> &str {
        self.runtime.peer_id()
    }

    pub fn fingerprint(&self) -> &str {
        self.runtime.fingerprint()
    }

    /// Take an initial synchronous-style snapshot during TUI bootstrap.
    pub async fn initial_snapshot(
        &self,
    ) -> Result<_bitchat_core::application::session::SessionUiSnapshot, CoreError> {
        self.runtime.ui_snapshot().await
    }

    /// Receive the next completed `BackendEvent` (used inside `tokio::select!`).
    pub async fn recv_event(&mut self) -> Option<BackendEvent> {
        self.event_rx.recv().await
    }

    /// Drain all currently buffered `BackendEvent`s without blocking.
    pub fn try_drain_events(&mut self) -> Vec<BackendEvent> {
        let mut out = Vec::new();
        while let Ok(ev) = self.event_rx.try_recv() {
            out.push(ev);
        }
        out
    }

    /// Poll notices + latest state snapshot asynchronously without blocking the UI thread.
    pub fn poll_tick(&self) {
        let rt = Arc::clone(&self.runtime);
        let tx = self.event_tx.clone();
        tokio::spawn(async move {
            let notices = rt.drain_notices().await;
            if !notices.is_empty() {
                let _ = tx.send(BackendEvent::Notices(notices));
            }
            if let Ok(snap) = rt.ui_snapshot().await {
                let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
            }
        });
    }

    /// Dispatch a typed `BackendRequest` onto Tokio and emit its `BackendEvent` when done.
    pub fn dispatch(&self, request: BackendRequest) {
        let rt = Arc::clone(&self.runtime);
        let data_dir = self.data_dir.clone();
        let tx = self.event_tx.clone();
        tokio::spawn(async move {
            match request {
                BackendRequest::RefreshSnapshot => {
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::StartTransport {
                    kind,
                    navigate_to_chat,
                } => {
                    let result = rt.start_transport(kind).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::TransportResult {
                        requested: kind,
                        result,
                        navigate_to_chat,
                    });
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::TriggerScan => {
                    let result = rt.trigger_scan().await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::ScanResult(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::ConnectPeer(target) => {
                    let result = rt.connect_peer(target.clone()).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::ConnectPeerResult { target, result });
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::DisconnectPeer(target) => {
                    let result = rt.disconnect_peer(target).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::DisconnectPeerResult(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::SendMessage(text) => {
                    let result = rt.send_active_message(text).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::MessageSent(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::SetConversation(target) => {
                    if let Ok(messages) = rt.set_active_conversation(target.clone()).await {
                        let _ = tx.send(BackendEvent::ConversationLoaded {
                            conversation: target,
                            messages,
                        });
                    }
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::ClearConversation => {
                    let _ = rt.clear_active_conversation().await;
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::ExecuteCommand(input) => {
                    let result = rt.execute_command(input).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::CommandExecuted(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::SaveSettings(next) => {
                    let result = rt.save_settings(*next).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::SettingsSaved(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::ResetSettingsDefaults => {
                    if let Ok(defaults) = rt.reset_settings_defaults().await {
                        let _ = tx.send(BackendEvent::SettingsReset(defaults));
                    }
                }
                BackendRequest::VerifyPeer {
                    peer_id,
                    fingerprint,
                } => {
                    let result = rt
                        .verify_peer(peer_id, fingerprint)
                        .await
                        .map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::PeerVerified(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::BlockPeer(ident) => {
                    let result = rt.block_peer(ident).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::PeerBlockUpdated(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::UnblockPeer(ident) => {
                    let result = rt.unblock_peer(ident).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::PeerBlockUpdated(result));
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::ProbeBleDiagnostics => {
                    if let Ok(diag) = rt.probe_ble_diagnostics().await {
                        let _ = tx.send(BackendEvent::BleDiagnostics(Box::new(diag)));
                    }
                    if let Ok(snap) = rt.ui_snapshot().await {
                        let _ = tx.send(BackendEvent::Snapshot(Box::new(snap)));
                    }
                }
                BackendRequest::RefreshNetworkDiagnostics => {
                    if let Ok(diag) = rt.refresh_network_diagnostics().await {
                        let _ = tx.send(BackendEvent::NetworkDiagnostics(Box::new(diag)));
                    }
                }
                BackendRequest::ExportDiagnostics => {
                    let result = rt
                        .export_diagnostics()
                        .await
                        .map(|(path, _)| path)
                        .map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::DiagnosticsExported(result));
                }
                BackendRequest::QueryStartupStatus => {
                    let result = rt.startup_status().await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::StartupStatus(result));
                }
                BackendRequest::SetStartupEnabled(enabled) => {
                    let result = rt.set_startup_enabled(enabled).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::StartupStatus(result));
                }
                BackendRequest::QueryPathStatus => {
                    let result = rt.path_status().await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::PathStatus(result));
                }
                BackendRequest::SetPathEnabled(enabled) => {
                    let result = rt.set_path_enabled(enabled).await.map_err(|e| e.message);
                    let _ = tx.send(BackendEvent::PathStatus(result));
                }
                BackendRequest::RepairFirewall {
                    allow_public,
                    remediate_conflicts,
                } => {
                    if let Ok(outcome) = rt.repair_firewall(allow_public, remediate_conflicts).await
                    {
                        let _ = tx.send(BackendEvent::FirewallRepair(outcome));
                        if let Ok(diag) = rt.refresh_network_diagnostics().await {
                            let _ = tx.send(BackendEvent::NetworkDiagnostics(Box::new(diag)));
                        }
                    }
                }
                BackendRequest::LoadCachedUpdateState { channel } => {
                    let ch = UpdateChannel::parse(&channel);
                    if let Ok(snap) = tokio::task::spawn_blocking(move || {
                        let svc =
                            UpdateService::new(UpdateServiceConfig::for_runtime(data_dir, ch));
                        svc.cached_snapshot()
                    })
                    .await
                    {
                        let _ = tx.send(BackendEvent::UpdateSnapshotLoaded {
                            snapshot: Box::new(snap),
                            notify_user: false,
                        });
                    }
                }
                BackendRequest::CheckForUpdates { force, channel } => {
                    let ch = UpdateChannel::parse(&channel);
                    if let Ok(snap) = tokio::task::spawn_blocking(move || {
                        let svc =
                            UpdateService::new(UpdateServiceConfig::for_runtime(data_dir, ch));
                        svc.check_for_updates(force)
                    })
                    .await
                    {
                        let _ = tx.send(BackendEvent::UpdateSnapshotLoaded {
                            snapshot: Box::new(snap),
                            notify_user: force,
                        });
                    }
                }
                BackendRequest::DownloadUpdate { channel } => {
                    let ch = UpdateChannel::parse(&channel);
                    if let Ok(snap) = tokio::task::spawn_blocking(move || {
                        let svc =
                            UpdateService::new(UpdateServiceConfig::for_runtime(data_dir, ch));
                        svc.download_and_verify_latest()
                    })
                    .await
                    {
                        let _ = tx.send(BackendEvent::UpdateSnapshotLoaded {
                            snapshot: Box::new(snap),
                            notify_user: true,
                        });
                    }
                }
            }
        });
    }

    /// Execute deterministic 7-phase shutdown on exit.
    pub async fn shutdown(&self, reason: &str) -> Result<ShutdownSummary, CoreError> {
        self.runtime.shutdown(reason).await
    }
}
