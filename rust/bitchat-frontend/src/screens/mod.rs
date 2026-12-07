//! Screen modules & shared UI state structs for `bitchat-rust-ui`.

pub mod chat;
pub mod commands;
pub mod connect;
pub mod home;
pub mod modals;
pub mod peers;
pub mod settings;
pub mod telemetry;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ScreenId {
    Home,
    Connect,
    Chat,
    Peers,
    Settings,
    Commands,
    Telemetry,
}

impl ScreenId {
    pub fn parse(name: &str) -> Option<Self> {
        match name.trim().to_ascii_lowercase().as_str() {
            "home" | "dashboard" => Some(Self::Home),
            "connect" | "connection" => Some(Self::Connect),
            "chat" => Some(Self::Chat),
            "peers" | "peer" => Some(Self::Peers),
            "settings" | "config" => Some(Self::Settings),
            "commands" | "help" => Some(Self::Commands),
            "telemetry" | "status" | "diagnostics" => Some(Self::Telemetry),
            _ => None,
        }
    }

    pub const fn title(self) -> &'static str {
        match self {
            Self::Home => "BitChat — Home Dashboard",
            Self::Connect => "BitChat — Connect Transport",
            Self::Chat => "BitChat — Encrypted Mesh Chat",
            Self::Peers => "BitChat — Peer Management",
            Self::Settings => "BitChat — Settings & Configuration",
            Self::Commands => "BitChat — Commands & Shortcuts",
            Self::Telemetry => "BitChat — System Telemetry",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ModalKind {
    None,
    QuickTheme { selected_row: usize },
    PeerInfo { peer_query: String },
    Help,
    QuitConfirm { selected_yes: bool },
}

/// Reusable single-line editable text field with UTF-8 char-indexed cursor & history.
#[derive(Debug, Clone, Default)]
pub struct TextField {
    pub value: String,
    pub cursor: usize,
    pub history: Vec<String>,
    pub history_idx: Option<usize>,
    pub scratch: String,
}

impl TextField {
    pub fn with_value(s: impl Into<String>) -> Self {
        let val = s.into();
        let len = val.chars().count();
        Self {
            value: val,
            cursor: len,
            history: Vec::new(),
            history_idx: None,
            scratch: String::new(),
        }
    }

    pub fn set_value(&mut self, s: impl Into<String>) {
        self.value = s.into();
        self.cursor = self.value.chars().count();
    }

    pub fn clear(&mut self) {
        self.value.clear();
        self.cursor = 0;
        self.history_idx = None;
    }

    pub fn insert_char(&mut self, c: char) {
        if c.is_control() {
            return;
        }
        let byte_idx = self.byte_index_for_char(self.cursor);
        self.value.insert(byte_idx, c);
        self.cursor += 1;
    }

    pub fn backspace(&mut self) {
        if self.cursor == 0 {
            return;
        }
        let end = self.byte_index_for_char(self.cursor);
        let start = self.byte_index_for_char(self.cursor - 1);
        self.value.replace_range(start..end, "");
        self.cursor -= 1;
    }

    pub fn delete(&mut self) {
        let len = self.value.chars().count();
        if self.cursor >= len {
            return;
        }
        let start = self.byte_index_for_char(self.cursor);
        let end = self.byte_index_for_char(self.cursor + 1);
        self.value.replace_range(start..end, "");
    }

    pub fn move_left(&mut self) {
        self.cursor = self.cursor.saturating_sub(1);
    }

    pub fn move_right(&mut self) {
        let len = self.value.chars().count();
        if self.cursor < len {
            self.cursor += 1;
        }
    }

    pub fn move_home(&mut self) {
        self.cursor = 0;
    }

    pub fn move_end(&mut self) {
        self.cursor = self.value.chars().count();
    }

    pub fn record_history(&mut self, text: &str) {
        let trimmed = text.trim();
        if !trimmed.is_empty() && self.history.last().map(|s| s.as_str()) != Some(trimmed) {
            self.history.push(trimmed.to_string());
            if self.history.len() > 128 {
                self.history.remove(0);
            }
        }
        self.history_idx = None;
        self.scratch.clear();
    }

    pub fn history_prev(&mut self) {
        if self.history.is_empty() {
            return;
        }
        match self.history_idx {
            None => {
                self.scratch = self.value.clone();
                let idx = self.history.len() - 1;
                self.history_idx = Some(idx);
                self.set_value(self.history[idx].clone());
            }
            Some(idx) if idx > 0 => {
                let next = idx - 1;
                self.history_idx = Some(next);
                self.set_value(self.history[next].clone());
            }
            _ => {}
        }
    }

    pub fn history_next(&mut self) {
        if let Some(idx) = self.history_idx {
            if idx + 1 < self.history.len() {
                let next = idx + 1;
                self.history_idx = Some(next);
                self.set_value(self.history[next].clone());
            } else {
                self.history_idx = None;
                let restored = std::mem::take(&mut self.scratch);
                self.set_value(restored);
            }
        }
    }

    fn byte_index_for_char(&self, char_idx: usize) -> usize {
        self.value
            .char_indices()
            .nth(char_idx)
            .map(|(i, _)| i)
            .unwrap_or(self.value.len())
    }
}
