//! Typed requests dispatched from the TUI event loop to `TuiBackendClient`.

use _bitchat_core::connect::TransportKind;
use _bitchat_core::settings::SettingsSchema;

#[derive(Debug, Clone)]
pub enum BackendRequest {
    RefreshSnapshot,
    StartTransport {
        kind: TransportKind,
        navigate_to_chat: bool,
    },
    TriggerScan,
    ConnectPeer(String),
    DisconnectPeer(Option<String>),
    SendMessage(String),
    SetConversation(String),
    ClearConversation,
    ExecuteCommand(String),
    SaveSettings(Box<SettingsSchema>),
    ResetSettingsDefaults,
    VerifyPeer {
        peer_id: String,
        fingerprint: String,
    },
    BlockPeer(String),
    UnblockPeer(String),
    ProbeBleDiagnostics,
    RefreshNetworkDiagnostics,
    ExportDiagnostics,
    QueryStartupStatus,
    SetStartupEnabled(bool),
    QueryPathStatus,
    SetPathEnabled(bool),
    RepairFirewall {
        allow_public: bool,
        remediate_conflicts: bool,
    },
    LoadCachedUpdateState {
        channel: String,
    },
    CheckForUpdates {
        force: bool,
        channel: String,
    },
    DownloadUpdate {
        channel: String,
    },
}
