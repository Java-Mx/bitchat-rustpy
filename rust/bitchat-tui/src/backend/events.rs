//! Typed asynchronous events pushed from the Rust backend to the TUI event loop.

use std::path::PathBuf;

use _bitchat_core::application::session::{
    BleProbeDiagnostics, ChatMessage, CommandExecutionOutcome, NetworkDiagnosticsSnapshot,
    SessionNotice, SessionUiSnapshot,
};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::platform::path_integration::PathIntegrationStatus;
use _bitchat_core::platform::startup::NativeStartupStatus;
use _bitchat_core::platform::windows_firewall::FirewallRepairOutcome;
use _bitchat_core::settings::SettingsSchema;
use _bitchat_core::updates::UpdateSnapshot;

#[derive(Debug, Clone)]
pub enum BackendEvent {
    /// Periodic or requested full state snapshot from `NativeSessionRuntime`.
    Snapshot(Box<SessionUiSnapshot>),
    /// Asynchronous notices drained from the session actor (messages, handshakes, TOFU, BLE/LAN warnings).
    Notices(Vec<SessionNotice>),
    /// Result of starting or switching the active transport.
    TransportResult {
        requested: TransportKind,
        result: Result<String, String>,
        navigate_to_chat: bool,
    },
    /// Result of a BLE scan or LAN beacon refresh.
    ScanResult(Result<String, String>),
    /// Result of connecting to a specific peer address.
    ConnectPeerResult {
        target: String,
        result: Result<String, String>,
    },
    /// Result of disconnecting one or all peers.
    DisconnectPeerResult(Result<String, String>),
    /// Result of sending a message in the active conversation.
    MessageSent(Result<ChatMessage, String>),
    /// Result of switching active conversation (`#public` or DM peer).
    ConversationLoaded {
        conversation: String,
        messages: Vec<ChatMessage>,
    },
    /// Result of executing a slash command or `@peer` shorthand.
    CommandExecuted(Result<CommandExecutionOutcome, String>),
    /// Result of validating and saving settings to `~/.bitchat/config.json`.
    SettingsSaved(Result<SettingsSchema, String>),
    /// Result of resetting settings draft to factory defaults (preserving contacts).
    SettingsReset(SettingsSchema),
    /// Result of verifying/pinning a peer fingerprint.
    PeerVerified(Result<String, String>),
    /// Result of blocking or unblocking a peer.
    PeerBlockUpdated(Result<String, String>),
    /// Fresh BLE adapter hardware probe result.
    BleDiagnostics(Box<BleProbeDiagnostics>),
    /// Fresh OS network & Windows firewall diagnostics snapshot.
    NetworkDiagnostics(Box<NetworkDiagnosticsSnapshot>),
    /// Result of exporting sanitized diagnostics JSON to disk.
    DiagnosticsExported(Result<PathBuf, String>),
    /// Current per-user OS startup registration status.
    StartupStatus(Result<NativeStartupStatus, String>),
    /// Current platform-aware CLI PATH / MSIX App Execution Alias status.
    PathStatus(Result<PathIntegrationStatus, String>),
    /// Result of Windows Defender Firewall repair invocation.
    FirewallRepair(FirewallRepairOutcome),
    /// Updated snapshot from the native Rust Update Center.
    UpdateSnapshotLoaded {
        snapshot: Box<UpdateSnapshot>,
        notify_user: bool,
    },
}
