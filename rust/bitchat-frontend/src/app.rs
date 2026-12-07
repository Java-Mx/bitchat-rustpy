//! Core Application Controller (`FrontendApp`) bridging Crossterm events
//! and our custom CellBuffer renderer directly to `NativeSessionRuntime`.

use std::time::{Duration, Instant};

use crossterm::event::{KeyCode, KeyEvent, KeyEventKind, KeyModifiers, MouseEvent, MouseEventKind};

use _bitchat_core::application::session::{
    NativeSessionRuntime, SessionNotice, SessionRuntimeOptions, PUBLIC_CHANNEL,
};
use _bitchat_core::commands::{get_suggestions_inner, EXTENDED_REFERENCE};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::errors::CoreError;
use _bitchat_core::peers::PeerLifecycleState;

use crate::renderer::buffer::{CellBuffer, FrameMetrics};
use crate::renderer::widgets::{draw_toast, Rect};
use crate::screens::chat::render_chat;
use crate::screens::commands::render_commands;
use crate::screens::connect::{render_connect, CONNECT_OPTIONS};
use crate::screens::home::{render_home, HOME_NAV_ITEMS};
use crate::screens::modals::render_modal;
use crate::screens::peers::render_peers;
use crate::screens::settings::{
    render_settings, SettingsFocus, ACCENT_OPTIONS, BASE_THEME_OPTIONS, DENSITY_OPTIONS,
    SECURITY_OPTIONS, SETTINGS_CATEGORIES, TRANSPORT_OPTIONS,
};
use crate::screens::telemetry::render_telemetry;
use crate::screens::{ModalKind, ScreenId, TextField};
use crate::theme::ThemePalette;

#[derive(Debug, Clone)]
pub struct ActiveToast {
    pub title: String,
    pub message: String,
    pub severity: String,
    pub expires_at: Instant,
}

pub struct FrontendApp {
    pub runtime: NativeSessionRuntime,
    pub screen: ScreenId,
    pub modal: ModalKind,
    pub should_quit: bool,
    pub dirty: bool,
    pub last_frame_metrics: FrameMetrics,
    pub active_toast: Option<ActiveToast>,

    // Home screen state
    pub home_selected: usize,

    // Connect screen state
    pub connect_selected: usize,
    pub connect_input_focused: bool,
    pub connect_target_input: TextField,
    pub connect_status_message: Option<String>,

    // Chat screen state
    pub chat_input: TextField,
    pub chat_scroll: usize,
    pub chat_sidebar_visible: bool,
    pub chat_sidebar_focused: bool,
    pub chat_sidebar_idx: usize,
    pub chat_autocomplete_open: bool,
    pub chat_autocomplete_idx: usize,

    // Peers screen state
    pub peers_selected: usize,
    pub peers_input_focused: bool,
    pub peers_connect_input: TextField,
    pub peers_transport_filter: Option<String>,
    pub peers_status_message: Option<String>,

    // Settings screen state
    pub settings_category: usize,
    pub settings_focus: SettingsFocus,
    pub settings_field_idx: usize,
    pub settings_nick_input: TextField,

    // Commands screen state
    pub commands_scroll: usize,

    // Telemetry screen state
    pub telemetry_scroll: usize,
    pub telemetry_show_details: bool,
    pub telemetry_status_message: Option<String>,
}

impl FrontendApp {
    pub fn new(options: SessionRuntimeOptions) -> Result<Self, CoreError> {
        let runtime = NativeSessionRuntime::new(options)?;
        let initial_nick = runtime.committed_settings().nickname.clone();
        Ok(Self {
            runtime,
            screen: ScreenId::Home,
            modal: ModalKind::None,
            should_quit: false,
            dirty: true,
            last_frame_metrics: FrameMetrics::default(),
            active_toast: None,

            home_selected: 0,

            connect_selected: 0,
            connect_input_focused: false,
            connect_target_input: TextField::default(),
            connect_status_message: None,

            chat_input: TextField::default(),
            chat_scroll: 0,
            chat_sidebar_visible: true,
            chat_sidebar_focused: false,
            chat_sidebar_idx: 0,
            chat_autocomplete_open: false,
            chat_autocomplete_idx: 0,

            peers_selected: 0,
            peers_input_focused: false,
            peers_connect_input: TextField::default(),
            peers_transport_filter: None,
            peers_status_message: None,

            settings_category: 0,
            settings_focus: SettingsFocus::Categories,
            settings_field_idx: 0,
            settings_nick_input: TextField::with_value(initial_nick),

            commands_scroll: 0,

            telemetry_scroll: 0,
            telemetry_show_details: false,
            telemetry_status_message: None,
        })
    }

    /// Resolve active theme palette (honors live draft preview while in Settings or QuickTheme modal).
    pub fn active_theme(&self) -> ThemePalette {
        let use_draft =
            self.screen == ScreenId::Settings || matches!(self.modal, ModalKind::QuickTheme { .. });
        let cfg = if use_draft {
            self.runtime.backend.settings.draft()
        } else {
            self.runtime.backend.settings.committed()
        };
        ThemePalette::resolve(&cfg.base_theme, &cfg.accent)
    }

    pub fn push_toast(
        &mut self,
        title: impl Into<String>,
        message: impl Into<String>,
        severity: &str,
    ) {
        self.active_toast = Some(ActiveToast {
            title: title.into(),
            message: message.into(),
            severity: severity.to_string(),
            expires_at: Instant::now() + Duration::from_secs(5),
        });
        self.dirty = true;
    }

    /// Poll native transports and protocol engine once per event-loop tick.
    pub fn tick(&mut self) {
        let notices: Vec<SessionNotice> = self.runtime.poll_events();
        if !notices.is_empty() {
            if let Some(last) = notices.last() {
                self.push_toast(last.title.clone(), last.message.clone(), &last.severity);
            }
            self.dirty = true;
        }
        if let Some(ref toast) = self.active_toast {
            if Instant::now() >= toast.expires_at {
                self.active_toast = None;
                self.dirty = true;
            }
        }
    }

    /// Render the complete active screen (plus any modal and toast) into a `CellBuffer`.
    pub fn render_to_buffer(&self, width: u16, height: u16) -> CellBuffer {
        let theme = self.active_theme();
        let mut buf = CellBuffer::new(width, height, theme.app_bg, theme.primary_text);
        let area = Rect::new(0, 0, width, height);

        match self.screen {
            ScreenId::Home => render_home(self, &mut buf, area, &theme),
            ScreenId::Connect => render_connect(self, &mut buf, area, &theme),
            ScreenId::Chat => render_chat(self, &mut buf, area, &theme),
            ScreenId::Peers => render_peers(self, &mut buf, area, &theme),
            ScreenId::Settings => render_settings(self, &mut buf, area, &theme),
            ScreenId::Commands => render_commands(self, &mut buf, area, &theme),
            ScreenId::Telemetry => render_telemetry(self, &mut buf, area, &theme),
        }

        if self.modal != ModalKind::None {
            render_modal(self, &mut buf, area, &theme);
        }

        if let Some(ref toast) = self.active_toast {
            draw_toast(
                &mut buf,
                &toast.title,
                &toast.message,
                &toast.severity,
                &theme,
            );
        }

        buf
    }

    pub fn open_screen(&mut self, screen: ScreenId) {
        self.screen = screen;
        self.modal = ModalKind::None;
        if screen == ScreenId::Settings {
            let nick = self.runtime.backend.settings.draft().nickname.clone();
            self.settings_nick_input.set_value(nick);
        } else if screen == ScreenId::Telemetry {
            self.runtime.refresh_telemetry();
        }
        self.dirty = true;
    }

    pub fn handle_key(&mut self, key: KeyEvent) {
        if key.kind == KeyEventKind::Release {
            return;
        }
        self.dirty = true;

        // Global Ctrl+Q / Ctrl+C coordinated quit
        if key.modifiers.contains(KeyModifiers::CONTROL)
            && matches!(
                key.code,
                KeyCode::Char('q') | KeyCode::Char('Q') | KeyCode::Char('c') | KeyCode::Char('C')
            )
        {
            self.should_quit = true;
            return;
        }

        // Modal takes precedence
        if self.modal != ModalKind::None {
            self.handle_modal_key(key);
            return;
        }

        // Global F1–F4 shortcuts
        match key.code {
            KeyCode::F(1) => {
                self.modal = ModalKind::Help;
                return;
            }
            KeyCode::F(2) => {
                self.modal = ModalKind::QuickTheme { selected_row: 0 };
                return;
            }
            KeyCode::F(3) => {
                self.open_screen(ScreenId::Settings);
                return;
            }
            KeyCode::F(4) => {
                self.open_screen(ScreenId::Peers);
                return;
            }
            _ => {}
        }

        match self.screen {
            ScreenId::Home => self.handle_home_key(key),
            ScreenId::Connect => self.handle_connect_key(key),
            ScreenId::Chat => self.handle_chat_key(key),
            ScreenId::Peers => self.handle_peers_key(key),
            ScreenId::Settings => self.handle_settings_key(key),
            ScreenId::Commands => self.handle_commands_key(key),
            ScreenId::Telemetry => self.handle_telemetry_key(key),
        }
    }

    pub fn handle_mouse(&mut self, mouse: MouseEvent) {
        match mouse.kind {
            MouseEventKind::ScrollUp => {
                match self.screen {
                    ScreenId::Chat => self.chat_scroll = self.chat_scroll.saturating_add(3),
                    ScreenId::Commands => {
                        self.commands_scroll = self.commands_scroll.saturating_sub(2)
                    }
                    ScreenId::Telemetry => {
                        self.telemetry_scroll = self.telemetry_scroll.saturating_sub(2)
                    }
                    _ => {}
                }
                self.dirty = true;
            }
            MouseEventKind::ScrollDown => {
                match self.screen {
                    ScreenId::Chat => self.chat_scroll = self.chat_scroll.saturating_sub(3),
                    ScreenId::Commands => {
                        self.commands_scroll =
                            (self.commands_scroll + 2).min(EXTENDED_REFERENCE.len());
                    }
                    ScreenId::Telemetry => {
                        self.telemetry_scroll = self.telemetry_scroll.saturating_add(2)
                    }
                    _ => {}
                }
                self.dirty = true;
            }
            _ => {}
        }
    }

    fn handle_modal_key(&mut self, key: KeyEvent) {
        match self.modal.clone() {
            ModalKind::None => {}
            ModalKind::Help | ModalKind::PeerInfo { .. } => {
                if matches!(
                    key.code,
                    KeyCode::Esc | KeyCode::Enter | KeyCode::F(1) | KeyCode::Char('q')
                ) {
                    self.modal = ModalKind::None;
                }
            }
            ModalKind::QuitConfirm { selected_yes } => match key.code {
                KeyCode::Esc | KeyCode::Char('n') | KeyCode::Char('N') => {
                    self.modal = ModalKind::None;
                }
                KeyCode::Char('y') | KeyCode::Char('Y') => {
                    self.should_quit = true;
                }
                KeyCode::Left | KeyCode::Right | KeyCode::Tab => {
                    self.modal = ModalKind::QuitConfirm {
                        selected_yes: !selected_yes,
                    };
                }
                KeyCode::Enter => {
                    if selected_yes {
                        self.should_quit = true;
                    } else {
                        self.modal = ModalKind::None;
                    }
                }
                _ => {}
            },
            ModalKind::QuickTheme { selected_row } => {
                let total = BASE_THEME_OPTIONS.len() + ACCENT_OPTIONS.len();
                match key.code {
                    KeyCode::Esc | KeyCode::F(2) => {
                        self.runtime.backend.settings.cancel_draft_inner();
                        self.modal = ModalKind::None;
                    }
                    KeyCode::Up | KeyCode::Char('k') => {
                        let next = if selected_row == 0 {
                            total - 1
                        } else {
                            selected_row - 1
                        };
                        self.modal = ModalKind::QuickTheme { selected_row: next };
                        self.apply_quick_theme_preview(next);
                    }
                    KeyCode::Down | KeyCode::Char('j') => {
                        let next = (selected_row + 1) % total;
                        self.modal = ModalKind::QuickTheme { selected_row: next };
                        self.apply_quick_theme_preview(next);
                    }
                    KeyCode::Enter => {
                        self.apply_quick_theme_preview(selected_row);
                        match self
                            .runtime
                            .backend
                            .settings
                            .validate_and_commit_inner(true)
                        {
                            Ok(_) => {
                                let t = self.active_theme();
                                self.push_toast(
                                    "Theme Saved",
                                    format!("Applied {} / {}.", t.base_theme_name, t.accent_name),
                                    "info",
                                );
                                self.modal = ModalKind::None;
                            }
                            Err(e) => {
                                self.push_toast("Theme Error", e.message, "error");
                            }
                        }
                    }
                    _ => {}
                }
            }
        }
    }

    fn apply_quick_theme_preview(&mut self, row: usize) {
        if row < BASE_THEME_OPTIONS.len() {
            self.runtime.backend.settings.draft_mut().base_theme =
                BASE_THEME_OPTIONS[row].0.to_string();
        } else {
            let acc_idx = row - BASE_THEME_OPTIONS.len();
            if let Some((id, _)) = ACCENT_OPTIONS.get(acc_idx) {
                self.runtime.backend.settings.draft_mut().accent = (*id).to_string();
            }
        }
        self.runtime.backend.settings.refresh_dirty_state();
    }

    fn handle_home_key(&mut self, key: KeyEvent) {
        match key.code {
            KeyCode::Up | KeyCode::Char('k') => {
                self.home_selected = if self.home_selected == 0 {
                    HOME_NAV_ITEMS.len() - 1
                } else {
                    self.home_selected - 1
                };
            }
            KeyCode::Down | KeyCode::Char('j') => {
                self.home_selected = (self.home_selected + 1) % HOME_NAV_ITEMS.len();
            }
            KeyCode::Enter => self.activate_home_item(self.home_selected),
            KeyCode::Char('1') | KeyCode::Char('c') | KeyCode::Char('C') => {
                self.activate_home_item(0);
            }
            KeyCode::Char('2') | KeyCode::Char('p') | KeyCode::Char('P') => {
                self.activate_home_item(1);
            }
            KeyCode::Char('3') | KeyCode::Char('s') | KeyCode::Char('S') => {
                self.activate_home_item(2);
            }
            KeyCode::Char('4') | KeyCode::Char('d') | KeyCode::Char('?') => {
                self.activate_home_item(3);
            }
            KeyCode::Char('5') | KeyCode::Char('t') | KeyCode::Char('T') => {
                self.activate_home_item(4);
            }
            KeyCode::Char('6') | KeyCode::Char('q') | KeyCode::Char('Q') => {
                self.modal = ModalKind::QuitConfirm { selected_yes: true };
            }
            _ => {}
        }
    }

    fn activate_home_item(&mut self, idx: usize) {
        match idx {
            0 => self.open_screen(ScreenId::Connect),
            1 => self.open_screen(ScreenId::Peers),
            2 => self.open_screen(ScreenId::Settings),
            3 => self.open_screen(ScreenId::Commands),
            4 => self.open_screen(ScreenId::Telemetry),
            _ => self.modal = ModalKind::QuitConfirm { selected_yes: true },
        }
    }

    fn handle_connect_key(&mut self, key: KeyEvent) {
        if key.code == KeyCode::Tab {
            self.connect_input_focused = !self.connect_input_focused;
            return;
        }
        if key.code == KeyCode::Esc {
            if self.connect_input_focused {
                self.connect_input_focused = false;
            } else {
                self.open_screen(ScreenId::Home);
            }
            return;
        }
        if self.connect_input_focused {
            match key.code {
                KeyCode::Enter => {
                    let target = self.connect_target_input.value.trim().to_string();
                    if !target.is_empty() {
                        match self.runtime.connect_peer(&target) {
                            Ok(msg) => {
                                self.connect_status_message = Some(msg.clone());
                                self.connect_target_input.clear();
                                self.push_toast("Connect", msg, "info");
                                self.open_screen(ScreenId::Chat);
                            }
                            Err(e) => {
                                self.connect_status_message = Some(e.message.clone());
                                self.push_toast("Connect Failed", e.message, "error");
                            }
                        }
                    }
                }
                KeyCode::Backspace => self.connect_target_input.backspace(),
                KeyCode::Delete => self.connect_target_input.delete(),
                KeyCode::Left => self.connect_target_input.move_left(),
                KeyCode::Right => self.connect_target_input.move_right(),
                KeyCode::Home => self.connect_target_input.move_home(),
                KeyCode::End => self.connect_target_input.move_end(),
                KeyCode::Char(c) => self.connect_target_input.insert_char(c),
                _ => {}
            }
            return;
        }

        match key.code {
            KeyCode::Up | KeyCode::Char('k') => {
                self.connect_selected = if self.connect_selected == 0 {
                    CONNECT_OPTIONS.len() - 1
                } else {
                    self.connect_selected - 1
                };
            }
            KeyCode::Down | KeyCode::Char('j') => {
                self.connect_selected = (self.connect_selected + 1) % CONNECT_OPTIONS.len();
            }
            KeyCode::Enter => self.activate_connect_option(self.connect_selected),
            KeyCode::Char('1') => self.activate_connect_option(0),
            KeyCode::Char('2') => self.activate_connect_option(1),
            KeyCode::Char('3') => self.activate_connect_option(2),
            KeyCode::Char('4') => self.open_screen(ScreenId::Home),
            KeyCode::Char('c') | KeyCode::Char('C') => self.open_screen(ScreenId::Chat),
            _ => {}
        }
    }

    fn activate_connect_option(&mut self, idx: usize) {
        let target_kind = match idx {
            0 => TransportKind::Bluetooth,
            1 => TransportKind::Lan,
            2 => TransportKind::Offline,
            _ => {
                self.open_screen(ScreenId::Home);
                return;
            }
        };
        match self.runtime.start_transport(target_kind) {
            Ok(msg) => {
                self.connect_status_message = Some(msg.clone());
                self.runtime
                    .push_system_message(PUBLIC_CHANNEL, msg.clone());
                let sev = if target_kind == TransportKind::Bluetooth
                    && self
                        .runtime
                        .backend
                        .telemetry
                        .ble_summary()
                        .is_some_and(|s| s.degraded)
                {
                    "warning"
                } else {
                    "info"
                };
                self.push_toast("Transport Ready", msg, sev);
                self.open_screen(ScreenId::Chat);
            }
            Err(e) => {
                self.connect_status_message = Some(e.message.clone());
                self.push_toast("Transport Error", e.message, "error");
            }
        }
    }

    fn handle_chat_key(&mut self, key: KeyEvent) {
        // Ctrl+L clears active conversation
        if key.modifiers.contains(KeyModifiers::CONTROL)
            && matches!(key.code, KeyCode::Char('l') | KeyCode::Char('L'))
        {
            let conv = self.runtime.active_conversation().to_string();
            self.runtime.clear_conversation(&conv);
            self.chat_scroll = 0;
            return;
        }
        // Ctrl+B toggles sidebar
        if key.modifiers.contains(KeyModifiers::CONTROL)
            && matches!(key.code, KeyCode::Char('b') | KeyCode::Char('B'))
        {
            self.chat_sidebar_visible = !self.chat_sidebar_visible;
            if !self.chat_sidebar_visible {
                self.chat_sidebar_focused = false;
            }
            return;
        }

        // Scroll feed
        match key.code {
            KeyCode::PageUp => {
                self.chat_scroll = self.chat_scroll.saturating_add(8);
                return;
            }
            KeyCode::PageDown => {
                self.chat_scroll = self.chat_scroll.saturating_sub(8);
                return;
            }
            _ => {}
        }

        // Sidebar navigation mode
        if self.chat_sidebar_focused {
            let connected_peers: Vec<_> = self
                .runtime
                .list_peers(None)
                .into_iter()
                .filter(|p| {
                    matches!(
                        p.state,
                        PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
                    )
                })
                .collect();
            let total = 1 + connected_peers.len();
            match key.code {
                KeyCode::Tab | KeyCode::Esc => {
                    self.chat_sidebar_focused = false;
                }
                KeyCode::Up | KeyCode::Char('k') => {
                    self.chat_sidebar_idx = self.chat_sidebar_idx.saturating_sub(1);
                }
                KeyCode::Down | KeyCode::Char('j') => {
                    if self.chat_sidebar_idx + 1 < total {
                        self.chat_sidebar_idx += 1;
                    }
                }
                KeyCode::Enter => {
                    if self.chat_sidebar_idx == 0 {
                        self.runtime.set_active_conversation(PUBLIC_CHANNEL);
                    } else if let Some(p) = connected_peers.get(self.chat_sidebar_idx - 1) {
                        let target = p.peer_id.as_deref().unwrap_or(&p.address).to_string();
                        self.runtime.set_active_conversation(&target);
                    }
                    self.chat_scroll = 0;
                    self.chat_sidebar_focused = false;
                }
                KeyCode::Char('i') | KeyCode::Char('I') => {
                    if let Some(p) = self
                        .chat_sidebar_idx
                        .checked_sub(1)
                        .and_then(|idx| connected_peers.get(idx))
                    {
                        self.modal = ModalKind::PeerInfo {
                            peer_query: p.address.clone(),
                        };
                    }
                }
                _ => {}
            }
            return;
        }

        // Composer input mode
        if self.chat_autocomplete_open && self.chat_input.value.starts_with('/') {
            let mut suggestions = get_suggestions_inner(&self.chat_input.value);
            suggestions.truncate(6);
            match key.code {
                KeyCode::Up if !suggestions.is_empty() => {
                    self.chat_autocomplete_idx = if self.chat_autocomplete_idx == 0 {
                        suggestions.len() - 1
                    } else {
                        self.chat_autocomplete_idx - 1
                    };
                    return;
                }
                KeyCode::Down if !suggestions.is_empty() => {
                    self.chat_autocomplete_idx =
                        (self.chat_autocomplete_idx + 1) % suggestions.len();
                    return;
                }
                KeyCode::Tab if !suggestions.is_empty() => {
                    if let Some(spec) = suggestions.get(self.chat_autocomplete_idx) {
                        let filled = if spec.arg_type.is_some() {
                            format!("{} ", spec.name)
                        } else {
                            spec.name.to_string()
                        };
                        self.chat_input.set_value(filled);
                        self.chat_autocomplete_open = false;
                        self.chat_autocomplete_idx = 0;
                    }
                    return;
                }
                KeyCode::Esc => {
                    self.chat_autocomplete_open = false;
                    return;
                }
                _ => {}
            }
        }

        match key.code {
            KeyCode::Esc => {
                if !self.chat_input.value.is_empty() {
                    self.chat_input.clear();
                    self.chat_autocomplete_open = false;
                } else {
                    self.open_screen(ScreenId::Home);
                }
            }
            KeyCode::Tab => {
                if self.chat_sidebar_visible {
                    self.chat_sidebar_focused = true;
                }
            }
            KeyCode::Up => self.chat_input.history_prev(),
            KeyCode::Down => self.chat_input.history_next(),
            KeyCode::Left => self.chat_input.move_left(),
            KeyCode::Right => self.chat_input.move_right(),
            KeyCode::Home => self.chat_input.move_home(),
            KeyCode::End => self.chat_input.move_end(),
            KeyCode::Backspace => {
                self.chat_input.backspace();
                self.chat_autocomplete_open = self.chat_input.value.starts_with('/');
                self.chat_autocomplete_idx = 0;
            }
            KeyCode::Delete => self.chat_input.delete(),
            KeyCode::Enter => {
                let raw = self.chat_input.value.trim().to_string();
                self.chat_autocomplete_open = false;
                if raw.is_empty() {
                    return;
                }
                self.chat_input.record_history(&raw);
                self.chat_input.clear();
                self.chat_scroll = 0;

                if raw.starts_with('/') || raw.starts_with('@') {
                    let outcome = self.runtime.execute_command(&raw);
                    if let Some(fb) = outcome.feedback {
                        let conv = self.runtime.active_conversation().to_string();
                        self.runtime.push_system_message(&conv, fb.clone());
                        if !outcome.dispatch.ok {
                            self.push_toast("Command Error", fb, "error");
                        }
                    }
                    if outcome.should_quit {
                        self.should_quit = true;
                    } else if let Some(dest) = outcome.navigate_to {
                        match dest.as_str() {
                            "peers" => self.open_screen(ScreenId::Peers),
                            "settings" => self.open_screen(ScreenId::Settings),
                            "theme_editor" => {
                                self.modal = ModalKind::QuickTheme { selected_row: 0 };
                            }
                            "telemetry" => self.open_screen(ScreenId::Telemetry),
                            "commands" => self.open_screen(ScreenId::Commands),
                            "home" => self.open_screen(ScreenId::Home),
                            _ => {}
                        }
                    }
                } else if let Err(e) = self.runtime.send_active_message(&raw) {
                    let conv = self.runtime.active_conversation().to_string();
                    self.runtime
                        .push_system_message(&conv, format!("Send error: {}", e.message));
                    self.push_toast("Message Error", e.message, "error");
                }
            }
            KeyCode::Char(c) => {
                self.chat_input.insert_char(c);
                self.chat_autocomplete_open = self.chat_input.value.starts_with('/');
                self.chat_autocomplete_idx = 0;
            }
            _ => {}
        }
    }

    fn handle_peers_key(&mut self, key: KeyEvent) {
        if key.code == KeyCode::Tab {
            self.peers_input_focused = !self.peers_input_focused;
            return;
        }
        if key.code == KeyCode::Esc {
            if self.peers_input_focused {
                self.peers_input_focused = false;
            } else {
                self.open_screen(ScreenId::Home);
            }
            return;
        }

        if self.peers_input_focused {
            match key.code {
                KeyCode::Enter => {
                    let target = self.peers_connect_input.value.trim().to_string();
                    if !target.is_empty() {
                        match self.runtime.connect_peer(&target) {
                            Ok(msg) => {
                                self.peers_status_message = Some(msg.clone());
                                self.peers_connect_input.clear();
                                self.push_toast("Peer Connected", msg, "info");
                            }
                            Err(e) => {
                                self.peers_status_message = Some(e.message.clone());
                                self.push_toast("Connect Failed", e.message, "error");
                            }
                        }
                    }
                }
                KeyCode::Backspace => self.peers_connect_input.backspace(),
                KeyCode::Delete => self.peers_connect_input.delete(),
                KeyCode::Left => self.peers_connect_input.move_left(),
                KeyCode::Right => self.peers_connect_input.move_right(),
                KeyCode::Home => self.peers_connect_input.move_home(),
                KeyCode::End => self.peers_connect_input.move_end(),
                KeyCode::Char(c) => self.peers_connect_input.insert_char(c),
                _ => {}
            }
            return;
        }

        let peers = self
            .runtime
            .list_peers(self.peers_transport_filter.as_deref());
        let selected_peer = peers.get(self.peers_selected).cloned();

        match key.code {
            KeyCode::Up | KeyCode::Char('k') => {
                self.peers_selected = self.peers_selected.saturating_sub(1);
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if self.peers_selected + 1 < peers.len() {
                    self.peers_selected += 1;
                }
            }
            KeyCode::Char('f') | KeyCode::Char('F') => {
                self.peers_transport_filter = match self.peers_transport_filter.as_deref() {
                    None => Some("lan".to_string()),
                    Some("lan") => Some("bluetooth".to_string()),
                    _ => None,
                };
                self.peers_selected = 0;
            }
            KeyCode::Char('r') | KeyCode::Char('R') => match self.runtime.trigger_scan() {
                Ok(msg) => self.peers_status_message = Some(msg),
                Err(e) => self.peers_status_message = Some(e.message),
            },
            KeyCode::Char('c') | KeyCode::Char('C') | KeyCode::Enter => {
                if let Some(p) = selected_peer {
                    match self.runtime.connect_peer(&p.address) {
                        Ok(msg) => self.peers_status_message = Some(msg),
                        Err(e) => self.peers_status_message = Some(e.message),
                    }
                } else {
                    self.peers_input_focused = true;
                }
            }
            KeyCode::Char('d') | KeyCode::Char('D') => {
                let target = selected_peer.map(|p| p.address);
                match self.runtime.disconnect_peer(target.as_deref()) {
                    Ok(msg) => self.peers_status_message = Some(msg),
                    Err(e) => self.peers_status_message = Some(e.message),
                }
            }
            KeyCode::Char('o') | KeyCode::Char('O') => {
                if let Some(p) = selected_peer {
                    let conv = p.peer_id.unwrap_or(p.address);
                    self.runtime.set_active_conversation(&conv);
                }
                self.open_screen(ScreenId::Chat);
            }
            KeyCode::Char('i') | KeyCode::Char('I') => {
                if let Some(p) = selected_peer {
                    self.modal = ModalKind::PeerInfo {
                        peer_query: p.address,
                    };
                }
            }
            KeyCode::Char('b') | KeyCode::Char('B') => {
                if let Some(p) = selected_peer {
                    if p.state == PeerLifecycleState::Blocked {
                        self.runtime.backend.peers.unblock_peer_inner(&p.address);
                        self.peers_status_message = Some(format!("Unblocked {}.", p.address));
                    } else {
                        let _ = self
                            .runtime
                            .backend
                            .peers
                            .block_peer_inner(&p.address, Some("Blocked from Peers screen".into()));
                        self.peers_status_message = Some(format!("Blocked {}.", p.address));
                    }
                }
            }
            _ => {}
        }
    }

    fn handle_settings_key(&mut self, key: KeyEvent) {
        // Ctrl+S saves immediately from anywhere inside Settings
        if key.modifiers.contains(KeyModifiers::CONTROL)
            && matches!(key.code, KeyCode::Char('s') | KeyCode::Char('S'))
        {
            self.save_settings();
            return;
        }

        if key.code == KeyCode::Esc {
            self.runtime.backend.settings.cancel_draft_inner();
            self.open_screen(ScreenId::Home);
            return;
        }

        if key.code == KeyCode::Tab {
            self.settings_focus = match self.settings_focus {
                SettingsFocus::Categories => SettingsFocus::Content,
                SettingsFocus::Content => SettingsFocus::Footer(0),
                SettingsFocus::Footer(i) if i < 2 => SettingsFocus::Footer(i + 1),
                SettingsFocus::Footer(_) => SettingsFocus::Categories,
            };
            return;
        }

        if key.code == KeyCode::BackTab {
            self.settings_focus = match self.settings_focus {
                SettingsFocus::Categories => SettingsFocus::Footer(2),
                SettingsFocus::Content => SettingsFocus::Categories,
                SettingsFocus::Footer(0) => SettingsFocus::Content,
                SettingsFocus::Footer(i) => SettingsFocus::Footer(i - 1),
            };
            return;
        }

        match self.settings_focus {
            SettingsFocus::Categories => match key.code {
                KeyCode::Up | KeyCode::Char('k') => {
                    self.settings_category = if self.settings_category == 0 {
                        SETTINGS_CATEGORIES.len() - 1
                    } else {
                        self.settings_category - 1
                    };
                    self.settings_field_idx = 0;
                }
                KeyCode::Down | KeyCode::Char('j') => {
                    self.settings_category =
                        (self.settings_category + 1) % SETTINGS_CATEGORIES.len();
                    self.settings_field_idx = 0;
                }
                KeyCode::Right | KeyCode::Enter => {
                    self.settings_focus = SettingsFocus::Content;
                    self.settings_field_idx = 0;
                }
                _ => {}
            },
            SettingsFocus::Footer(btn) => match key.code {
                KeyCode::Left => {
                    self.settings_focus = SettingsFocus::Footer(btn.saturating_sub(1));
                }
                KeyCode::Right => {
                    self.settings_focus = SettingsFocus::Footer((btn + 1).min(2));
                }
                KeyCode::Up => {
                    self.settings_focus = SettingsFocus::Content;
                }
                KeyCode::Enter | KeyCode::Char(' ') => match btn {
                    0 => self.save_settings(),
                    1 => {
                        self.runtime.backend.settings.cancel_draft_inner();
                        let nick = self.runtime.backend.settings.draft().nickname.clone();
                        self.settings_nick_input.set_value(nick);
                        self.push_toast("Settings", "Unsaved changes discarded.", "info");
                    }
                    _ => {
                        self.runtime
                            .backend
                            .settings
                            .reset_draft_to_defaults_inner();
                        let nick = self.runtime.backend.settings.draft().nickname.clone();
                        self.settings_nick_input.set_value(nick);
                        self.push_toast(
                            "Settings Reset",
                            "Defaults staged in draft (identity & contacts preserved). Press Save to persist.",
                            "warning",
                        );
                    }
                },
                _ => {}
            },
            SettingsFocus::Content => self.handle_settings_content_key(key),
        }
    }

    fn handle_settings_content_key(&mut self, key: KeyEvent) {
        let max_fields = match self.settings_category {
            0 => 3, // General: nickname, transport, max_hops
            1 => 1, // Security: security_mode
            3 => 2, // Network: udp port, tcp port
            4 => 1, // Messaging: show_timestamps
            5 => 3, // Appearance: density, base_theme, accent
            6 => 1, // About: debug toggle
            7 => 1, // Performance: inter_fragment_delay_ms
            _ => 0,
        };

        // Nickname text field editing on General field 0
        if self.settings_category == 0 && self.settings_field_idx == 0 {
            match key.code {
                KeyCode::Down => {
                    self.settings_field_idx = 1;
                    return;
                }
                KeyCode::Backspace => {
                    self.settings_nick_input.backspace();
                    self.sync_nick_draft();
                    return;
                }
                KeyCode::Delete => {
                    self.settings_nick_input.delete();
                    self.sync_nick_draft();
                    return;
                }
                KeyCode::Left => {
                    self.settings_nick_input.move_left();
                    return;
                }
                KeyCode::Right => {
                    self.settings_nick_input.move_right();
                    return;
                }
                KeyCode::Home => {
                    self.settings_nick_input.move_home();
                    return;
                }
                KeyCode::End => {
                    self.settings_nick_input.move_end();
                    return;
                }
                KeyCode::Char(c) => {
                    self.settings_nick_input.insert_char(c);
                    self.sync_nick_draft();
                    return;
                }
                _ => {}
            }
        }

        match key.code {
            KeyCode::Up => {
                if self.settings_field_idx > 0 {
                    self.settings_field_idx -= 1;
                } else {
                    self.settings_focus = SettingsFocus::Categories;
                }
            }
            KeyCode::Down => {
                if max_fields > 0 && self.settings_field_idx + 1 < max_fields {
                    self.settings_field_idx += 1;
                } else {
                    self.settings_focus = SettingsFocus::Footer(0);
                }
            }
            KeyCode::Left => self.step_settings_field(-1),
            KeyCode::Right | KeyCode::Enter | KeyCode::Char(' ') => self.step_settings_field(1),
            _ => {}
        }
    }

    fn sync_nick_draft(&mut self) {
        self.runtime.backend.settings.draft_mut().nickname = self.settings_nick_input.value.clone();
        self.runtime.backend.settings.refresh_dirty_state();
    }

    fn step_settings_field(&mut self, delta: i32) {
        let draft = self.runtime.backend.settings.draft_mut();
        match (self.settings_category, self.settings_field_idx) {
            (0, 1) => {
                draft.transport = cycle_option(&draft.transport, TRANSPORT_OPTIONS, delta);
            }
            (0, 2) => {
                draft.max_hops = (draft.max_hops as i32 + delta).clamp(1, 7) as u8;
            }
            (1, 0) => {
                draft.security_mode = cycle_option(&draft.security_mode, SECURITY_OPTIONS, delta);
            }
            (3, 0) => {
                draft.lan_discovery_port =
                    (draft.lan_discovery_port as i32 + delta).clamp(1024, 65535) as u16;
            }
            (3, 1) => {
                draft.lan_tcp_port = (draft.lan_tcp_port as i32 + delta).clamp(1024, 65535) as u16;
            }
            (4, 0) => {
                draft.show_timestamps = !draft.show_timestamps;
            }
            (5, 0) => {
                draft.density = cycle_option(&draft.density, DENSITY_OPTIONS, delta);
            }
            (5, 1) => {
                draft.base_theme = cycle_option(&draft.base_theme, BASE_THEME_OPTIONS, delta);
            }
            (5, 2) => {
                draft.accent = cycle_option(&draft.accent, ACCENT_OPTIONS, delta);
            }
            (6, 0) => {
                draft.debug = !draft.debug;
            }
            (7, 0) => {
                draft.inter_fragment_delay_ms =
                    (draft.inter_fragment_delay_ms as i32 + delta * 5).clamp(5, 500) as u16;
            }
            _ => {}
        }
        self.runtime.backend.settings.refresh_dirty_state();
    }

    pub fn save_settings(&mut self) {
        match self
            .runtime
            .backend
            .settings
            .validate_and_commit_inner(true)
        {
            Ok(saved) => {
                self.settings_nick_input.set_value(saved.nickname.clone());
                self.runtime.lan.update_identity(
                    self.runtime.identity.peer_id(),
                    &saved.nickname,
                    "",
                );
                if let Some(ref mut log) = self.runtime.logger {
                    log.set_debug_enabled(saved.debug);
                }
                self.push_toast(
                    "Settings Saved",
                    "All changes saved to config.json.",
                    "info",
                );
            }
            Err(e) => {
                self.push_toast("Validation Error", e.message, "error");
            }
        }
    }

    fn handle_commands_key(&mut self, key: KeyEvent) {
        match key.code {
            KeyCode::Esc | KeyCode::Char('q') | KeyCode::Char('Q') => {
                self.open_screen(ScreenId::Home);
            }
            KeyCode::Char('c') | KeyCode::Char('C') => self.open_screen(ScreenId::Chat),
            KeyCode::Up | KeyCode::Char('k') => {
                self.commands_scroll = self.commands_scroll.saturating_sub(1);
            }
            KeyCode::Down | KeyCode::Char('j') => {
                self.commands_scroll = (self.commands_scroll + 1).min(EXTENDED_REFERENCE.len());
            }
            KeyCode::PageUp => {
                self.commands_scroll = self.commands_scroll.saturating_sub(6);
            }
            KeyCode::PageDown => {
                self.commands_scroll = (self.commands_scroll + 6).min(EXTENDED_REFERENCE.len());
            }
            _ => {}
        }
    }

    fn handle_telemetry_key(&mut self, key: KeyEvent) {
        match key.code {
            KeyCode::Esc => self.open_screen(ScreenId::Home),
            KeyCode::Up | KeyCode::Char('k') => {
                self.telemetry_scroll = self.telemetry_scroll.saturating_sub(1);
            }
            KeyCode::Down | KeyCode::Char('j') => {
                self.telemetry_scroll = self.telemetry_scroll.saturating_add(1);
            }
            KeyCode::Char('d') | KeyCode::Char('D') => {
                self.telemetry_show_details = !self.telemetry_show_details;
            }
            KeyCode::Char('r') | KeyCode::Char('R') => {
                self.runtime.refresh_telemetry();
                self.telemetry_status_message = Some("Telemetry refreshed.".to_string());
            }
            KeyCode::Char('b') | KeyCode::Char('B') => {
                match self.runtime.start_transport(TransportKind::Bluetooth) {
                    Ok(msg) => self.telemetry_status_message = Some(msg),
                    Err(e) => self.telemetry_status_message = Some(e.message),
                }
            }
            KeyCode::Char('l') | KeyCode::Char('L') => {
                match self.runtime.start_transport(TransportKind::Lan) {
                    Ok(msg) => self.telemetry_status_message = Some(msg),
                    Err(e) => self.telemetry_status_message = Some(e.message),
                }
            }
            KeyCode::Char('e') | KeyCode::Char('E') => {
                let report = self.runtime.export_sanitized_diagnostics();
                let out_path = self.runtime.data_dir.join("bitchat-diagnostics.json");
                match std::fs::write(&out_path, report) {
                    Ok(()) => {
                        let msg =
                            format!("Sanitized diagnostics exported to {}", out_path.display());
                        self.telemetry_status_message = Some(msg.clone());
                        self.push_toast("Export Complete", msg, "info");
                    }
                    Err(e) => {
                        self.telemetry_status_message = Some(format!("Export failed: {e}"));
                    }
                }
            }
            _ => {}
        }
    }

    /// Populate representative demo data ONLY for `--render-snapshot --demo-state`
    /// visual review artifacts (never called in live interactive runs).
    pub fn seed_demo_state_for_snapshot(&mut self) {
        let _ = self.runtime.backend.peers.upsert_discovered_inner(
            "192.168.1.42:41235",
            "lan",
            Some("a1b2c3d4e5f60708".into()),
            Some("Alice".into()),
            None,
            None,
        );
        let _ = self
            .runtime
            .backend
            .peers
            .mark_authenticated_and_connected_inner(
                "192.168.1.42:41235",
                "lan",
                "a1b2c3d4e5f60708",
                "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                Some("Alice".into()),
                true,
                false,
            );
        let _ = self.runtime.backend.peers.upsert_discovered_inner(
            "D4:5F:22:19:AA:0C",
            "bluetooth",
            Some("1122334455667788".into()),
            Some("Bob-BLE".into()),
            Some(-62),
            None,
        );
        self.runtime.push_system_message(
            PUBLIC_CHANNEL,
            "Native Rust/Tokio LAN active • Noise XX E2EE ready (Zero Python, Zero Ratatui).",
        );
        self.runtime.push_system_message(
            PUBLIC_CHANNEL,
            "Authenticated peer Alice (192.168.1.42:41235) via Noise_XX_25519_ChaChaPoly_SHA256.",
        );
        let _ = self.runtime.backend.telemetry.update_ble_status_inner(
            true,
            "On",
            true,
            true,
            false,
            true,
            "Windows WinRT (Rust native)",
            Some("gatt_advertising_start"),
            Some(3),
            None,
            Some("Windows GATT Service Provider failed to advertise: Aborted (3)"),
        );
        self.telemetry_show_details = true;
    }
}

fn cycle_option(current: &str, options: &[(&str, &str)], delta: i32) -> String {
    let idx = options
        .iter()
        .position(|(id, _)| id.eq_ignore_ascii_case(current))
        .unwrap_or(0);
    let len = options.len() as i32;
    let next = ((idx as i32 + delta).rem_euclid(len)) as usize;
    options[next].0.to_string()
}
