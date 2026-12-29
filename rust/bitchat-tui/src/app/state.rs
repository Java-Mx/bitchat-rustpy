//! Authoritative application UI state for `bitchat-tui`.
//!
//! Keeps all screen, modal, focus traversal, input, selection, live-preview,
//! deduplicated toast, hover tooltip, scrolling autocomplete, and complete
//! mouse hit-test state in one deterministic structure testable with `TestBackend`.

use std::collections::HashMap;
use std::path::PathBuf;
use std::time::{Duration, Instant};

use _bitchat_core::application::session::{
    BleProbeDiagnostics, ChatMessage, NetworkDiagnosticsSnapshot, SessionNotice, SessionUiSnapshot,
    PUBLIC_CHANNEL,
};
use _bitchat_core::ble::BleTelemetrySnapshot;
use _bitchat_core::commands::get_suggestions_inner;
use _bitchat_core::connect::TransportKind;
use _bitchat_core::lan::LanTelemetrySnapshot;
use _bitchat_core::peers::{PeerLifecycleState, PeerRecord};
use _bitchat_core::platform::path_integration::PathIntegrationStatus;
use _bitchat_core::settings::{SaveState, SettingsSchema};
use _bitchat_core::telemetry::{BleTelemetrySummary, DiagnosticEntry};
use _bitchat_core::updates::{detect_install_method, UpdateChannel, UpdateSnapshot};
use ratatui::layout::Rect;

use crate::ui::theme::ThemePalette;

/// Active full-screen view (Settings is a modal overlay, matching Python Textual).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Screen {
    Home,
    Chat,
    Peers,
    Commands,
    Telemetry,
}

/// Interactive modal dialog rendered over the dimmed active screen.
#[derive(Debug, Clone)]
pub enum Modal {
    Connection(ConnectionModalState),
    Settings,
    Help {
        scroll: usize,
        selected: usize,
        close_focused: bool,
    },
    PeerInfo(PeerInfoModalState),
    EditTheme(EditThemeModalState),
    TransportError(TransportErrorModalState),
    UnsavedChanges {
        target: UnsavedChangesTarget,
        selected_action: usize, // 0 = Discard Changes, 1 = Keep Editing
    },
    ConfirmReset {
        selected_action: usize, // 0 = Reset Defaults, 1 = Cancel
    },
    CommandPalette(CommandPaletteState),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum UnsavedChangesTarget {
    SettingsModal,
    EditThemeModal,
}

#[derive(Debug, Clone, Default)]
pub struct ConnectionModalState {
    pub selected_index: usize,
    pub is_connecting: bool,
    pub status_message: Option<String>,
    pub is_error: bool,
}

#[derive(Debug, Clone)]
pub struct PeerInfoModalState {
    pub peer: PeerRecord,
    pub selected_action: usize, // 0=DM, 1=Verify/Trust, 2=Block/Unblock, 3=Close
}

#[derive(Debug, Clone)]
pub struct EditThemeModalState {
    pub initial_density: String,
    pub initial_show_timestamps: bool,
    pub initial_base_theme: String,
    pub initial_accent: String,
    pub density: String,
    pub show_timestamps: bool,
    pub base_theme: String,
    pub accent: String,
    pub selected_row: usize, // 0=Density, 1=Timestamps, 2=BaseTheme, 3=Accent, 4=Footer
    pub footer_index: usize, // 0=Apply, 1=Cancel, 2=Reset
    pub save_state: SaveState,
    pub hint: Option<String>,
}

impl EditThemeModalState {
    pub fn from_settings(cfg: &SettingsSchema) -> Self {
        Self {
            initial_density: cfg.density.clone(),
            initial_show_timestamps: cfg.show_timestamps,
            initial_base_theme: cfg.base_theme.clone(),
            initial_accent: cfg.accent.clone(),
            density: cfg.density.clone(),
            show_timestamps: cfg.show_timestamps,
            base_theme: cfg.base_theme.clone(),
            accent: cfg.accent.clone(),
            selected_row: 0,
            footer_index: 0,
            save_state: SaveState::AllChangesSaved,
            hint: None,
        }
    }

    pub fn is_dirty(&self) -> bool {
        self.density != self.initial_density
            || self.show_timestamps != self.initial_show_timestamps
            || self.base_theme != self.initial_base_theme
            || self.accent != self.initial_accent
    }
}

#[derive(Debug, Clone)]
pub struct TransportErrorModalState {
    pub transport: TransportKind,
    pub title: String,
    pub error_message: String,
    pub details: Option<String>,
    pub bluetooth_available: bool,
    pub central_active: bool,
    pub peripheral_failure: bool,
    pub selected_action: usize, // 0=Retry, 1=Switch Alternate, 2=Continue Offline
}

#[derive(Debug, Clone)]
pub struct CommandPaletteState {
    pub query: String,
    pub selected_index: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ChatFocus {
    Composer,
    Sidebar,
    Footer(usize), // 0..6 for Edit, Settings, Peers, Commands, Help, Quit
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PeersFocus {
    List,
    ManualInput,
    Footer(usize), // 0..7 for Connect, Disconnect, Refresh, Open Chat, Peer Info, Block, Back
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CommandsFocus {
    CommandsTable,
    ShortcutsTable,
    Footer(usize), // 0 = Open Chat, 1 = Back to Dashboard (Esc)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TelemetryFocus {
    Content,
    Footer(usize), // 0..5 for Refresh, Retry BLE, Retry LAN, Export JSON, Back
}

#[derive(Debug, Clone)]
pub struct AutocompleteItem {
    pub insert_text: String,
    pub label: String,
    pub description: String,
    pub category: String,
    pub is_peer: bool,
    /// When true, clicking or pressing Enter immediately executes the command.
    pub execute_on_accept: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SettingsFocus {
    Categories,
    Fields,
    Footer,
}

pub const SETTINGS_CATEGORIES: [(&str, &str); 9] = [
    ("general", "General"),
    ("identity", "Security & Privacy"),
    ("bluetooth", "Bluetooth"),
    ("network", "Network & Connectivity"),
    ("notifications", "Messaging"),
    ("appearance", "Appearance"),
    ("startup", "About & Diagnostics"),
    ("advanced", "Performance"),
    ("updates", "Updates"),
];

pub const KEYBINDING_ACTIONS: [(&str, &str); 11] = [
    ("help", "Help"),
    ("edit_theme", "Edit Theme"),
    ("settings", "Settings"),
    ("peers", "Peers"),
    ("telemetry", "System Telemetry"),
    ("commands", "Commands"),
    ("connect", "Connect Transport"),
    ("clear_chat", "Clear Chat"),
    ("quit", "Quit"),
    ("scroll_up", "Scroll Up"),
    ("scroll_down", "Scroll Down"),
];

#[derive(Debug, Clone)]
pub struct SettingsScreenState {
    pub active_category: usize,
    pub focus: SettingsFocus,
    pub field_index: usize,
    pub footer_index: usize, // 0=Save, 1=Cancel, 2=Reset
    pub initial_committed: SettingsSchema,
    pub draft: SettingsSchema,
    pub editing_field: bool,
    pub edit_buffer: String,
    /// When `Some(kb_idx)`, the next keypress is captured as the new shortcut for `KEYBINDING_ACTIONS[kb_idx]`.
    pub capturing_keybinding: Option<usize>,
    pub save_state: SaveState,
    /// Strictly used for validation errors / save errors / transient warnings — NEVER for redundant save-success subtitles.
    pub status_message: Option<String>,
    pub startup_enabled: bool,
    pub startup_initial: bool,
    pub path_enabled: bool,
    pub path_initial: bool,
    pub path_supported: bool,
    pub path_managed_by_os: bool,
    pub scroll_offset: usize,
    pub follow_focus: bool,
    pub last_viewport_height: usize,
}

impl SettingsScreenState {
    pub fn from_settings(
        cfg: &SettingsSchema,
        startup_enabled: bool,
        path_status: &PathIntegrationStatus,
    ) -> Self {
        Self {
            active_category: 0,
            focus: SettingsFocus::Categories,
            field_index: 0,
            footer_index: 0,
            initial_committed: cfg.clone(),
            draft: cfg.clone(),
            editing_field: false,
            edit_buffer: String::new(),
            capturing_keybinding: None,
            save_state: SaveState::AllChangesSaved,
            status_message: None,
            startup_enabled,
            startup_initial: startup_enabled,
            path_enabled: path_status.enabled,
            path_initial: path_status.enabled,
            path_supported: path_status.supported,
            path_managed_by_os: path_status.managed_by_os,
            scroll_offset: 0,
            follow_focus: true,
            last_viewport_height: 16,
        }
    }

    pub fn is_dirty(&self) -> bool {
        let path_dirty = self.path_supported
            && !self.path_managed_by_os
            && self.path_enabled != self.path_initial;
        self.draft != self.initial_committed
            || self.startup_enabled != self.startup_initial
            || path_dirty
    }

    pub fn field_count_for_category(&self) -> usize {
        match self.active_category {
            0 => 4, // Nickname, Default Transport, Max Hops, Inter-Fragment Delay
            1 => 1, // Security Mode (Normal / Maximum)
            2 => 1, // Refresh Bluetooth Information action
            3 => 5, // UDP Port, TCP Port, Refresh Network, Retry LAN, Repair Firewall
            4 => 1, // Show Timestamps
            5 => 3, // Base Theme, Accent Palette, Display Density
            6 => 2, // Start automatically on sign-in, Add BitChat to PATH
            7 => 1 + crate::input::configurable_descriptors().len() + 1, // Debug logging + all configurable actions + Restore All Defaults
            8 => 5, // Check for Updates, Download Update / Guided Action, Auto-check, Notify, Channel
            _ => 0,
        }
    }
}

#[derive(Debug, Clone)]
pub struct ToastNotification {
    pub dedup_key: String,
    pub severity: String, // "info" | "warning" | "error" | "success"
    pub title: String,
    pub message: String,
    pub count: u32,
    pub expires_at: Instant,
}

/// Complete click & hover hitboxes recorded during the most recent frame render.
/// Every visible interactive control registers its exact `Rect` here so mouse
/// interaction matches visual layout 1:1 across all screens and modals.
#[derive(Debug, Default, Clone)]
pub struct HitMap {
    pub home_items: Vec<(Rect, usize)>,
    pub conn_items: Vec<(Rect, usize)>,
    pub status_buttons: Vec<(Rect, &'static str)>,
    pub sidebar_area: Option<Rect>,
    pub sidebar_rows: Vec<(Rect, usize)>,
    pub composer_area: Option<Rect>,
    pub chat_area: Option<Rect>,
    pub autocomplete_area: Option<Rect>,
    pub autocomplete_rows: Vec<(Rect, usize)>,
    pub settings_panel_area: Option<Rect>,
    pub settings_categories: Vec<(Rect, usize)>,
    /// `(rect, field_index, optional_radio_option_index)`
    pub settings_fields: Vec<(Rect, usize, Option<usize>)>,
    /// Inline individual `[Reset]` button hitboxes for each keybinding row `(rect, kb_idx)`.
    pub settings_kb_reset_btns: Vec<(Rect, usize)>,
    pub settings_footer: Vec<(Rect, usize)>,
    pub peers_rows: Vec<(Rect, usize)>,
    pub peers_input_area: Option<Rect>,
    pub peers_footer: Vec<(Rect, &'static str)>,
    pub commands_cmd_rows: Vec<(Rect, usize)>,
    pub commands_kb_rows: Vec<(Rect, usize)>,
    pub commands_footer: Vec<(Rect, &'static str)>,
    pub telemetry_toggles: Vec<Rect>,
    pub telemetry_footer: Vec<(Rect, &'static str)>,
    pub help_rows: Vec<(Rect, usize)>,
    pub help_close_btn: Option<Rect>,
    pub edit_theme_rows: Vec<(Rect, usize)>,
    pub edit_theme_footer: Vec<(Rect, usize)>,
    pub unsaved_buttons: Vec<(Rect, usize)>,
    pub confirm_reset_buttons: Vec<(Rect, usize)>,
    pub peer_info_buttons: Vec<(Rect, usize)>,
    pub ble_error_buttons: Vec<(Rect, usize)>,
    pub palette_rows: Vec<(Rect, usize)>,
}

/// Local inline chat event message (system, security, or error notice shown inside `ChatView`).
#[derive(Debug, Clone)]
pub struct InlineChatEntry {
    pub conversation: String,
    pub kind: InlineKind,
    pub text: String,
    pub timestamp: f64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum InlineKind {
    System,
    Security,
    Error,
}

/// Complete single-source-of-truth TUI application state.
pub struct AppState {
    pub version: String,
    pub should_quit: bool,
    pub quit_reason: String,

    // Navigation & modals
    pub screen: Screen,
    pub previous_screen: Screen,
    pub modal: Option<Modal>,
    pub paused_edit_theme: Option<EditThemeModalState>,

    // Authoritative backend snapshot
    pub data_dir: PathBuf,
    pub peer_id: String,
    pub fingerprint: String,
    pub nickname: String,
    pub active_transport: TransportKind,
    pub active_conversation: String,
    pub messages: Vec<ChatMessage>,
    pub inline_entries: Vec<InlineChatEntry>,
    pub peers: Vec<PeerRecord>,
    pub settings: SettingsSchema,
    pub ble_telemetry: BleTelemetrySnapshot,
    pub ble_summary: Option<BleTelemetrySummary>,
    pub lan_telemetry: LanTelemetrySnapshot,
    pub diagnostics: Vec<DiagnosticEntry>,
    pub overall_health: String,
    pub counters: HashMap<String, u64>,
    pub uptime_seconds: f64,
    pub lan_started: bool,
    pub ble_started: bool,
    pub network_diag: Option<NetworkDiagnosticsSnapshot>,
    pub ble_probe: Option<BleProbeDiagnostics>,
    pub startup_enabled: bool,
    pub startup_detail: String,
    pub path_status: PathIntegrationStatus,
    pub update_snapshot: UpdateSnapshot,
    pub update_busy: bool,

    // Live theme preview override (reverted cleanly if modal/settings cancelled)
    pub preview_base_theme: Option<String>,
    pub preview_accent: Option<String>,
    pub preview_density: Option<String>,
    pub preview_show_timestamps: Option<bool>,

    // Home screen state
    pub home_selected: usize,

    // Chat screen state
    pub chat_focus: ChatFocus,
    pub sidebar_selected: usize,
    pub chat_scroll_from_bottom: usize,
    pub composer_text: String,
    pub composer_cursor: usize,
    pub message_history: Vec<String>,
    pub history_index: Option<usize>,
    pub history_draft_backup: String,
    pub autocomplete_items: Vec<AutocompleteItem>,
    pub autocomplete_selected: usize,
    pub autocomplete_scroll: usize,
    pub autocomplete_hovered: Option<usize>,

    // Peers screen state
    pub peers_focus: PeersFocus,
    pub peers_selected: usize,
    pub peers_scroll: usize,
    pub peers_follow_focus: bool,
    pub peers_manual_input: String,
    pub peers_input_focused: bool,
    pub peers_status_banner: Option<String>,

    // Settings modal state
    pub settings_state: SettingsScreenState,

    // Commands screen state
    pub commands_focus: CommandsFocus,
    pub commands_scroll: usize,
    pub commands_selected: usize,
    pub commands_follow_focus: bool,
    pub commands_active_table: usize, // 0 = Slash commands, 1 = Keyboard shortcuts
    pub shortcuts_selected: usize,
    pub shortcuts_scroll: usize,
    pub shortcuts_follow_focus: bool,

    // Telemetry screen state
    pub telemetry_focus: TelemetryFocus,
    pub telemetry_scroll: usize,
    pub telemetry_show_details: bool,
    pub telemetry_status_banner: Option<String>,
    pub last_export_path: Option<PathBuf>,

    // Notifications, hover/press state, modal focus restoration & click hitboxes
    pub toasts: Vec<ToastNotification>,
    pub hovered_status_action: Option<&'static str>,
    pub hover_pos: Option<(u16, u16)>,
    pub last_activated_button: Option<(String, Instant)>,
    pub saved_chat_focus: Option<ChatFocus>,
    pub hit_map: HitMap,
}

impl AppState {
    pub fn from_snapshot(snap: SessionUiSnapshot, version: impl Into<String>) -> Self {
        let version = version.into();
        let path_status = PathIntegrationStatus::default();
        let update_snapshot = UpdateSnapshot::initial(
            &version,
            UpdateChannel::parse(&snap.settings.update_channel),
            detect_install_method(),
        );
        let settings_state =
            SettingsScreenState::from_settings(&snap.settings, false, &path_status);
        Self {
            version,
            should_quit: false,
            quit_reason: "user_quit".to_string(),
            screen: Screen::Home,
            previous_screen: Screen::Home,
            modal: None,
            paused_edit_theme: None,
            data_dir: snap.data_dir,
            peer_id: snap.peer_id,
            fingerprint: snap.fingerprint,
            nickname: snap.nickname,
            active_transport: snap.active_transport,
            active_conversation: snap.active_conversation,
            messages: snap.messages,
            inline_entries: vec![InlineChatEntry {
                conversation: PUBLIC_CHANNEL.to_string(),
                kind: InlineKind::System,
                text: "Welcome to BitChat. Type / for commands, @<peer> for direct messages, /help for help."
                    .to_string(),
                timestamp: std::time::SystemTime::now()
                    .duration_since(std::time::UNIX_EPOCH)
                    .map(|d| d.as_secs_f64())
                    .unwrap_or(0.0),
            }],
            peers: snap.peers,
            settings: snap.settings,
            ble_telemetry: snap.ble_telemetry,
            ble_summary: snap.ble_summary,
            lan_telemetry: snap.lan_telemetry,
            diagnostics: snap.diagnostics,
            overall_health: snap.overall_health,
            counters: snap.counters,
            uptime_seconds: snap.uptime_seconds,
            lan_started: snap.lan_started,
            ble_started: snap.ble_started,
            network_diag: None,
            ble_probe: None,
            startup_enabled: false,
            startup_detail: "Not queried yet".to_string(),
            path_status: PathIntegrationStatus::default(),
            update_snapshot,
            update_busy: false,
            preview_base_theme: None,
            preview_accent: None,
            preview_density: None,
            preview_show_timestamps: None,
            home_selected: 0,
            chat_focus: ChatFocus::Composer,
            sidebar_selected: 0,
            chat_scroll_from_bottom: 0,
            composer_text: String::new(),
            composer_cursor: 0,
            message_history: Vec::new(),
            history_index: None,
            history_draft_backup: String::new(),
            autocomplete_items: Vec::new(),
            autocomplete_selected: 0,
            autocomplete_scroll: 0,
            autocomplete_hovered: None,
            peers_focus: PeersFocus::List,
            peers_selected: 0,
            peers_scroll: 0,
            peers_follow_focus: true,
            peers_manual_input: String::new(),
            peers_input_focused: false,
            peers_status_banner: None,
            settings_state,
            commands_focus: CommandsFocus::CommandsTable,
            commands_scroll: 0,
            commands_selected: 0,
            commands_follow_focus: true,
            commands_active_table: 0,
            shortcuts_selected: 0,
            shortcuts_scroll: 0,
            shortcuts_follow_focus: true,
            telemetry_focus: TelemetryFocus::Content,
            telemetry_scroll: 0,
            telemetry_show_details: false,
            telemetry_status_banner: None,
            last_export_path: None,
            toasts: Vec::new(),
            hovered_status_action: None,
            hover_pos: None,
            last_activated_button: None,
            saved_chat_focus: None,
            hit_map: HitMap::default(),
        }
    }

    /// Build a standalone default `AppState` for deterministic UI rendering/unit tests.
    pub fn for_testing() -> Self {
        let cfg = SettingsSchema::default();
        let snap = SessionUiSnapshot {
            data_dir: PathBuf::from(".bitchat-test"),
            peer_id: "0123456789abcdef".to_string(),
            fingerprint: "a".repeat(64),
            nickname: cfg.nickname.clone(),
            active_transport: TransportKind::Offline,
            active_conversation: PUBLIC_CHANNEL.to_string(),
            messages: Vec::new(),
            peers: Vec::new(),
            settings: cfg,
            ble_telemetry: BleTelemetrySnapshot::default(),
            ble_summary: None,
            lan_telemetry: LanTelemetrySnapshot::default(),
            diagnostics: Vec::new(),
            overall_health: "healthy".to_string(),
            counters: HashMap::new(),
            uptime_seconds: 1.0,
            lan_started: false,
            ble_started: false,
        };
        Self::from_snapshot(snap, _bitchat_core::core_version())
    }

    /// Resolve active theme palette honoring any live preview overrides.
    pub fn palette(&self) -> ThemePalette {
        let base = self
            .preview_base_theme
            .as_deref()
            .unwrap_or(&self.settings.base_theme);
        let accent = self
            .preview_accent
            .as_deref()
            .unwrap_or(&self.settings.accent);
        ThemePalette::resolve(base, accent)
    }

    pub fn effective_density(&self) -> &str {
        self.preview_density
            .as_deref()
            .unwrap_or(&self.settings.density)
    }

    pub fn effective_show_timestamps(&self) -> bool {
        self.preview_show_timestamps
            .unwrap_or(self.settings.show_timestamps)
    }

    pub fn clear_theme_preview(&mut self) {
        self.preview_base_theme = None;
        self.preview_accent = None;
        self.preview_density = None;
        self.preview_show_timestamps = None;
    }

    /// Merge a fresh `SessionUiSnapshot` from `AsyncSessionRuntime` without clobbering user input.
    pub fn apply_snapshot(&mut self, snap: SessionUiSnapshot) {
        self.data_dir = snap.data_dir;
        self.peer_id = snap.peer_id;
        self.fingerprint = snap.fingerprint;
        self.nickname = snap.nickname;
        self.active_transport = snap.active_transport;
        self.active_conversation = snap.active_conversation;
        self.messages = snap.messages;
        self.peers = snap.peers;
        self.settings = snap.settings;
        self.ble_telemetry = snap.ble_telemetry;
        self.ble_summary = snap.ble_summary;
        self.lan_telemetry = snap.lan_telemetry;
        self.diagnostics = snap.diagnostics;
        self.overall_health = snap.overall_health;
        self.counters = snap.counters;
        self.uptime_seconds = snap.uptime_seconds;
        self.lan_started = snap.lan_started;
        self.ble_started = snap.ble_started;

        let total_sidebar = 1 + self.peers.len();
        if self.sidebar_selected >= total_sidebar {
            self.sidebar_selected = total_sidebar.saturating_sub(1);
        }
        if !self.peers.is_empty() && self.peers_selected >= self.peers.len() {
            self.peers_selected = self.peers.len() - 1;
        } else if self.peers.is_empty() {
            self.peers_selected = 0;
        }
    }

    pub fn connected_peers(&self) -> Vec<&PeerRecord> {
        self.peers
            .iter()
            .filter(|p| {
                matches!(
                    p.state,
                    PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
                )
            })
            .collect()
    }

    pub fn discovered_peers(&self) -> Vec<&PeerRecord> {
        self.peers
            .iter()
            .filter(|p| {
                !matches!(
                    p.state,
                    PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
                )
            })
            .collect()
    }

    pub fn sidebar_ordered_peers(&self) -> Vec<&PeerRecord> {
        let mut out = self.connected_peers();
        out.extend(self.discovered_peers());
        out
    }

    pub fn connected_peer_count(&self) -> usize {
        self.connected_peers().len()
    }

    pub fn active_conversation_label(&self) -> String {
        if self.active_conversation == PUBLIC_CHANNEL {
            PUBLIC_CHANNEL.to_string()
        } else {
            let name = self
                .peers
                .iter()
                .find(|p| p.peer_id.as_deref() == Some(self.active_conversation.as_str()))
                .map(|p| p.nickname.clone())
                .unwrap_or_else(|| self.active_conversation.chars().take(8).collect::<String>());
            format!("@{name}")
        }
    }

    /// Push a notification with strict `(severity, title, message)` deduplication
    /// and severity-appropriate duration so repeated backend warnings never flood the UI.
    pub fn push_toast(&mut self, severity: &str, title: impl Into<String>, msg: impl Into<String>) {
        let title_str = title.into();
        let msg_str = msg.into();
        let sev = severity.trim().to_ascii_lowercase();
        let ttl = match sev.as_str() {
            "error" => Duration::from_secs(9),
            "warning" => Duration::from_secs(7),
            _ => Duration::from_secs(5),
        };
        let dedup_key = format!(
            "{}::{}::{}",
            sev,
            title_str.trim().to_ascii_lowercase(),
            msg_str.trim().to_ascii_lowercase()
        );
        let now = Instant::now();
        if let Some(existing) = self.toasts.iter_mut().find(|t| t.dedup_key == dedup_key) {
            existing.count = existing.count.saturating_add(1);
            existing.expires_at = now + ttl;
            return;
        }
        self.toasts.push(ToastNotification {
            dedup_key,
            severity: sev,
            title: title_str,
            message: msg_str,
            count: 1,
            expires_at: now + ttl,
        });
        if self.toasts.len() > 3 {
            self.toasts.remove(0);
        }
    }

    /// Append an inline chat notice, deduplicating consecutive identical notices.
    pub fn push_inline(&mut self, kind: InlineKind, text: impl Into<String>) {
        let content = text.into();
        if let Some(last) = self
            .inline_entries
            .iter()
            .rev()
            .find(|e| e.conversation == self.active_conversation)
        {
            if last.kind == kind && last.text == content {
                return;
            }
        }
        let ts = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_secs_f64())
            .unwrap_or(0.0);
        self.inline_entries.push(InlineChatEntry {
            conversation: self.active_conversation.clone(),
            kind,
            text: content,
            timestamp: ts,
        });
        if self.inline_entries.len() > 200 {
            self.inline_entries.remove(0);
        }
    }

    pub fn prune_expired_toasts(&mut self) {
        let now = Instant::now();
        self.toasts.retain(|t| t.expires_at > now);
        if let Some((_, at)) = self.last_activated_button.as_ref() {
            if now.duration_since(*at) > Duration::from_millis(200) {
                self.last_activated_button = None;
            }
        }
    }

    pub fn mark_button_activated(&mut self, id: impl Into<String>) {
        self.last_activated_button = Some((id.into(), Instant::now()));
    }

    pub fn is_button_recently_activated(&self, id: &str) -> bool {
        self.last_activated_button
            .as_ref()
            .is_some_and(|(btn_id, at)| btn_id == id && at.elapsed() <= Duration::from_millis(200))
    }

    pub fn apply_notices(&mut self, notices: Vec<SessionNotice>) {
        for n in notices {
            if n.severity == "error" {
                self.push_inline(InlineKind::Security, format!("{}: {}", n.title, n.message));
            } else if n.title.contains("Encrypted Session") {
                self.push_inline(InlineKind::Security, n.message.clone());
            } else if n.severity == "warning" {
                self.push_inline(InlineKind::System, n.message.clone());
            }
            self.push_toast(&n.severity, n.title, n.message);
        }
    }

    /// Recompute autocomplete suggestions from composer text using `bitchat-core`
    /// command specs, structured sub-options (`/transport`, `/configure`), and live peers.
    pub fn refresh_autocomplete(&mut self) {
        self.autocomplete_items.clear();
        self.autocomplete_selected = 0;
        self.autocomplete_scroll = 0;
        self.autocomplete_hovered = None;

        let text = self.composer_text.trim_start();
        if text.is_empty() {
            return;
        }

        // 1. Sub-command argument completions: `/transport <medium>`, `/configure <cat>`, `/dm <peer>`
        if let Some(arg_part) = text
            .strip_prefix("/transport ")
            .or_else(|| text.strip_prefix("/TRANSPORT "))
        {
            let needle = arg_part.trim().to_ascii_lowercase();
            let options = [
                (
                    "bluetooth",
                    "/transport bluetooth",
                    "Bluetooth",
                    "Direct peer-to-peer BLE mesh (WinRT / BlueZ)",
                ),
                (
                    "lan",
                    "/transport lan",
                    "LAN",
                    "Local Wi-Fi / Ethernet UDP discovery and TCP transport",
                ),
                (
                    "offline",
                    "/transport offline",
                    "Offline",
                    "Local-only mode without radio transmissions",
                ),
            ];
            for (key, full_cmd, display_name, desc) in options {
                if needle.is_empty()
                    || key.starts_with(&needle)
                    || display_name.to_ascii_lowercase().starts_with(&needle)
                {
                    self.autocomplete_items.push(AutocompleteItem {
                        insert_text: full_cmd.to_string(),
                        label: format!("{display_name}  ({full_cmd})"),
                        description: desc.to_string(),
                        category: "Transport".to_string(),
                        is_peer: false,
                        execute_on_accept: true,
                    });
                }
            }
            return;
        }

        if let Some(arg_part) = text
            .strip_prefix("/configure ")
            .or_else(|| text.strip_prefix("/CONFIGURE "))
        {
            let needle = arg_part.trim().to_ascii_lowercase();
            for (cat_id, cat_label) in SETTINGS_CATEGORIES {
                if needle.is_empty()
                    || cat_id.starts_with(&needle)
                    || cat_label.to_ascii_lowercase().contains(&needle)
                {
                    self.autocomplete_items.push(AutocompleteItem {
                        insert_text: format!("/configure {cat_id}"),
                        label: format!("/configure {cat_id}"),
                        description: format!("Open {cat_label} configuration"),
                        category: "Settings".to_string(),
                        is_peer: false,
                        execute_on_accept: true,
                    });
                }
            }
            return;
        }

        for prefix in ["/dm ", "/info ", "/connect ", "/disconnect "] {
            if let Some(arg_part) = text.strip_prefix(prefix) {
                if !arg_part.contains(' ') {
                    let needle = arg_part.trim_start_matches('@').to_ascii_lowercase();
                    for p in &self.peers {
                        let pid = p.peer_id.as_deref().unwrap_or(&p.address);
                        if needle.is_empty()
                            || p.nickname.to_ascii_lowercase().starts_with(&needle)
                            || pid.to_ascii_lowercase().starts_with(&needle)
                            || p.address.to_ascii_lowercase().starts_with(&needle)
                        {
                            let target = if prefix == "/connect " || prefix == "/disconnect " {
                                p.address.clone()
                            } else {
                                format!("@{}", p.nickname)
                            };
                            let suffix = if prefix == "/dm " { " " } else { "" };
                            self.autocomplete_items.push(AutocompleteItem {
                                insert_text: format!("{prefix}{target}{suffix}"),
                                label: format!("{prefix}{target}"),
                                description: format!("{} ({})", pid, p.transport.to_uppercase()),
                                category: "Peer".to_string(),
                                is_peer: true,
                                execute_on_accept: prefix != "/dm ",
                            });
                        }
                    }
                }
                return;
            }
        }

        // 2. Top-level slash commands (unbounded so user can scroll through ALL commands!)
        if text.starts_with('/') && !text.contains(' ') {
            let suggestions = get_suggestions_inner(text);
            for spec in suggestions {
                let insert_text = if spec.arg_type.is_some() {
                    format!("{} ", spec.name)
                } else {
                    spec.name.to_string()
                };
                // Format `/transport` cleanly with spaces around pipes so options never look cramped
                let label = if spec.name == "/transport" {
                    "/transport [bluetooth | lan | offline]".to_string()
                } else {
                    spec.usage.to_string()
                };
                self.autocomplete_items.push(AutocompleteItem {
                    insert_text,
                    label,
                    description: spec.description.to_string(),
                    category: spec.category.to_string(),
                    is_peer: false,
                    execute_on_accept: spec.arg_type.is_none(),
                });
            }
        } else if let Some(after_at) = text.strip_prefix('@') {
            if !after_at.contains(' ') {
                let needle = after_at.to_ascii_lowercase();
                for p in &self.peers {
                    let pid = p.peer_id.as_deref().unwrap_or(&p.address);
                    if needle.is_empty()
                        || p.nickname.to_ascii_lowercase().starts_with(&needle)
                        || pid.to_ascii_lowercase().starts_with(&needle)
                    {
                        self.autocomplete_items.push(AutocompleteItem {
                            insert_text: format!("@{} ", p.nickname),
                            label: format!("@{}", p.nickname),
                            description: format!("{} ({})", pid, p.transport.to_uppercase()),
                            category: "Peer".to_string(),
                            is_peer: true,
                            execute_on_accept: false,
                        });
                    }
                }
            }
        }
    }

    /// Returns true whenever a text input widget (or interactive keybinding capture)
    /// currently captures keystrokes directly.
    pub fn is_text_input_focused(&self) -> bool {
        if let Some(ref modal) = self.modal {
            return match modal {
                Modal::CommandPalette(_) => true,
                Modal::Settings => {
                    self.settings_state.editing_field
                        || self.settings_state.capturing_keybinding.is_some()
                }
                _ => false,
            };
        }
        match self.screen {
            Screen::Chat => self.chat_focus == ChatFocus::Composer,
            Screen::Peers => {
                self.peers_focus == PeersFocus::ManualInput || self.peers_input_focused
            }
            _ => false,
        }
    }
}
