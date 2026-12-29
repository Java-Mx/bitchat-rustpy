//! Native Rust Settings Manager — Typed configuration schema, v0.4.1->v0.4.2
//! migration, validation, dirty-state tracking, atomic JSON persistence, and
//! centralized theme token resolution (Midnight + Platinum Black + 5 accents).

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, HashSet, VecDeque};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

use crate::errors::CoreError;

pub const CURRENT_SCHEMA_VERSION: u32 = 2;
pub const DEFAULT_LAN_DISCOVERY_PORT: u16 = 41234;
pub const DEFAULT_LAN_TCP_PORT: u16 = 41235;
pub const MAX_SETTINGS_EVENTS: usize = 128;

pub const VALID_DENSITIES: &[&str] = &["comfortable", "compact"];
pub const VALID_BASE_THEMES: &[&str] = &["midnight", "platinum_black"];
pub const VALID_ACCENTS: &[&str] = &["blue", "cyan", "emerald", "purple", "platinum"];
pub const VALID_TRANSPORTS: &[&str] = &["bluetooth", "lan", "offline"];
pub const VALID_SECURITY_MODES: &[&str] = &["normal", "maximum"];
pub const VALID_UPDATE_CHANNELS: &[&str] = &["stable", "prerelease"];
pub const VALID_COLOR_OUTPUTS: &[&str] = &["auto", "always", "never"];
pub const VALID_LOG_LEVELS: &[&str] = &["error", "warn", "info", "debug"];

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

pub fn default_keybindings() -> BTreeMap<String, String> {
    let mut map = BTreeMap::new();
    map.insert("clear_chat".to_string(), "ctrl+l".to_string());
    map.insert("edit_theme".to_string(), "f2".to_string());
    map.insert("help".to_string(), "f1".to_string());
    map.insert("peers".to_string(), "f4".to_string());
    map.insert("quit".to_string(), "ctrl+q".to_string());
    map.insert("scroll_down".to_string(), "pagedown".to_string());
    map.insert("scroll_up".to_string(), "pageup".to_string());
    map.insert("settings".to_string(), "f3".to_string());
    map
}

const SUPPORTED_NAMED_KEYS: &[&str] = &[
    "f1",
    "f2",
    "f3",
    "f4",
    "f5",
    "f6",
    "f7",
    "f8",
    "f9",
    "f10",
    "f11",
    "f12",
    "f13",
    "f14",
    "f15",
    "f16",
    "f17",
    "f18",
    "f19",
    "f20",
    "up",
    "down",
    "left",
    "right",
    "home",
    "end",
    "pageup",
    "pagedown",
    "insert",
    "delete",
    "backspace",
    "space",
    "tab",
    "enter",
    "return",
    "escape",
    "minus",
    "plus",
    "equals",
    "slash",
    "backslash",
    "comma",
    "full_stop",
    "semicolon",
    "apostrophe",
    "grave_accent",
    "left_square_bracket",
    "right_square_bracket",
];

/// Validate and canonicalize one Textual keybinding string in Rust.
pub fn normalize_keybinding_inner(value: &str, action: Option<&str>) -> Result<String, CoreError> {
    let raw = value.trim();
    if raw.is_empty() {
        return Err(CoreError::validation("Key name cannot be empty."));
    }
    let parts: Vec<String> = raw
        .split('+')
        .map(|p| p.trim().to_ascii_lowercase())
        .collect();
    if parts.is_empty() || parts.iter().any(|p| p.is_empty()) {
        return Err(CoreError::validation(
            "Use a key name with optional Ctrl, Alt, or Shift modifiers.",
        ));
    }
    let base = parts.last().unwrap().as_str();
    let modifiers = &parts[..parts.len() - 1];

    let mut seen_mods = HashSet::new();
    for m in modifiers {
        if !matches!(m.as_str(), "ctrl" | "alt" | "shift") {
            return Err(CoreError::validation(
                "Modifiers may be Ctrl, Alt, and Shift, each used once.",
            ));
        }
        if !seen_mods.insert(m.as_str()) {
            return Err(CoreError::validation(
                "Modifiers may be Ctrl, Alt, and Shift, each used once.",
            ));
        }
    }

    let is_single_alnum = base.len() == 1 && base.bytes().all(|b| b.is_ascii_alphanumeric());
    if !is_single_alnum && !SUPPORTED_NAMED_KEYS.contains(&base) {
        return Err(CoreError::validation(format!(
            "Unsupported key name: '{base}'."
        )));
    }

    let mut ordered: Vec<&str> = Vec::with_capacity(modifiers.len() + 1);
    for canon in ["ctrl", "alt", "shift"] {
        if seen_mods.contains(canon) {
            ordered.push(canon);
        }
    }
    let canon_base = if base == "return" { "enter" } else { base };
    ordered.push(canon_base);
    let key = ordered.join("+");

    let reserved_reason = match key.as_str() {
        "escape" => Some("Escape is reserved for Back and dismiss actions."),
        "enter" => Some("Enter is reserved for activating controls."),
        "tab" => Some("Tab is reserved for focus navigation."),
        "shift+tab" => Some("Shift+Tab is reserved for reverse focus navigation."),
        "ctrl+shift+p" => Some("Ctrl+Shift+P is reserved for the command palette."),
        "ctrl+z" => Some("Ctrl+Z is reserved by the terminal."),
        "alt+f4" => Some("Alt+F4 is reserved by the window manager."),
        "ctrl+c" if action != Some("quit") => {
            Some("Ctrl+C is reserved for the terminal interrupt/quit action.")
        }
        _ => None,
    };
    if let Some(reason) = reserved_reason {
        return Err(CoreError::validation(reason));
    }
    Ok(key)
}

pub fn normalize_base_theme(raw: &str) -> String {
    match raw.trim().to_ascii_lowercase().replace('-', "_").as_str() {
        "platinum_black" | "platinum-black" | "platinumblack" | "black" | "oled" => {
            "platinum_black".to_string()
        }
        _ => "midnight".to_string(),
    }
}

pub fn normalize_accent(raw: &str) -> String {
    match raw.trim().to_ascii_lowercase().as_str() {
        "blue" | "midnight-blue" | "midnight_blue" => "blue".to_string(),
        "cyan" | "cyber-cyan" | "cyber_cyan" => "cyan".to_string(),
        "emerald" | "terminal-emerald" | "terminal_emerald" | "green" => "emerald".to_string(),
        "purple" | "amethyst-purple" | "amethyst_purple" => "purple".to_string(),
        "platinum" | "silver" | "neutral" | "platinum-neutral" => "platinum".to_string(),
        _ => "blue".to_string(),
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SettingsSchema {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default = "default_nickname")]
    pub nickname: String,
    #[serde(default)]
    pub debug: bool,
    #[serde(default = "default_density")]
    pub density: String,
    #[serde(default = "default_true")]
    pub show_timestamps: bool,
    #[serde(default = "default_base_theme")]
    pub base_theme: String,
    #[serde(default = "default_accent")]
    pub accent: String,
    #[serde(default = "default_transport")]
    pub transport: String,
    #[serde(default = "default_security_mode")]
    pub security_mode: String,
    #[serde(default = "default_max_hops")]
    pub max_hops: u8,
    #[serde(default = "default_inter_fragment_delay_ms")]
    pub inter_fragment_delay_ms: u16,
    #[serde(default = "default_lan_discovery_port")]
    pub lan_discovery_port: u16,
    #[serde(default = "default_lan_tcp_port")]
    pub lan_tcp_port: u16,
    #[serde(default = "default_true")]
    pub lan_enabled: bool,
    #[serde(default = "default_true")]
    pub ble_enabled: bool,
    #[serde(default = "default_true")]
    pub update_auto_check: bool,
    #[serde(default = "default_true")]
    pub update_notify: bool,
    #[serde(default = "default_update_channel")]
    pub update_channel: String,
    #[serde(default = "default_color_output")]
    pub color_output: String,
    #[serde(default = "default_log_level")]
    pub log_level: String,
    #[serde(default = "default_ble_scan_interval_secs")]
    pub ble_scan_interval_secs: u16,
    #[serde(default = "default_lan_broadcast_interval_secs")]
    pub lan_broadcast_interval_secs: u16,
    #[serde(default = "default_connect_timeout_secs")]
    pub connect_timeout_secs: u16,
    #[serde(default = "default_max_retries")]
    pub max_retries: u8,
    #[serde(default = "default_max_queue_size")]
    pub max_queue_size: u16,
    #[serde(default)]
    pub preferred_lan_interface: String,
    #[serde(default = "default_keybindings")]
    pub keybindings: BTreeMap<String, String>,
    #[serde(default)]
    pub contacts: BTreeMap<String, String>,
}

fn default_schema_version() -> u32 {
    CURRENT_SCHEMA_VERSION
}
fn default_nickname() -> String {
    "Anonymous".to_string()
}
fn default_density() -> String {
    "comfortable".to_string()
}
fn default_true() -> bool {
    true
}
fn default_base_theme() -> String {
    "midnight".to_string()
}
fn default_accent() -> String {
    "blue".to_string()
}
fn default_transport() -> String {
    "bluetooth".to_string()
}
fn default_security_mode() -> String {
    "normal".to_string()
}
fn default_max_hops() -> u8 {
    3
}
fn default_inter_fragment_delay_ms() -> u16 {
    20
}
fn default_lan_discovery_port() -> u16 {
    DEFAULT_LAN_DISCOVERY_PORT
}
fn default_lan_tcp_port() -> u16 {
    DEFAULT_LAN_TCP_PORT
}
fn default_update_channel() -> String {
    "stable".to_string()
}
fn default_color_output() -> String {
    "auto".to_string()
}
fn default_log_level() -> String {
    "info".to_string()
}
fn default_ble_scan_interval_secs() -> u16 {
    15
}
fn default_lan_broadcast_interval_secs() -> u16 {
    3
}
fn default_connect_timeout_secs() -> u16 {
    10
}
fn default_max_retries() -> u8 {
    3
}
fn default_max_queue_size() -> u16 {
    128
}

impl Default for SettingsSchema {
    fn default() -> Self {
        Self {
            schema_version: CURRENT_SCHEMA_VERSION,
            nickname: default_nickname(),
            debug: false,
            density: default_density(),
            show_timestamps: true,
            base_theme: default_base_theme(),
            accent: default_accent(),
            transport: default_transport(),
            security_mode: default_security_mode(),
            max_hops: default_max_hops(),
            inter_fragment_delay_ms: default_inter_fragment_delay_ms(),
            lan_discovery_port: DEFAULT_LAN_DISCOVERY_PORT,
            lan_tcp_port: DEFAULT_LAN_TCP_PORT,
            lan_enabled: true,
            ble_enabled: true,
            update_auto_check: true,
            update_notify: true,
            update_channel: default_update_channel(),
            color_output: default_color_output(),
            log_level: default_log_level(),
            ble_scan_interval_secs: default_ble_scan_interval_secs(),
            lan_broadcast_interval_secs: default_lan_broadcast_interval_secs(),
            connect_timeout_secs: default_connect_timeout_secs(),
            max_retries: default_max_retries(),
            max_queue_size: default_max_queue_size(),
            preferred_lan_interface: String::new(),
            keybindings: default_keybindings(),
            contacts: BTreeMap::new(),
        }
    }
}

fn parse_bool_value(v: Option<&Value>, default: bool) -> bool {
    match v {
        Some(Value::Bool(b)) => *b,
        Some(Value::String(s)) => match s.trim().to_ascii_lowercase().as_str() {
            "true" | "1" | "yes" | "on" => true,
            "false" | "0" | "no" | "off" => false,
            _ => default,
        },
        _ => default,
    }
}

fn parse_i64_value(v: Option<&Value>) -> Option<i64> {
    match v {
        Some(Value::Number(n)) => n.as_i64(),
        Some(Value::String(s)) => s.trim().parse::<i64>().ok(),
        _ => None,
    }
}

/// Migrate a v0.4.1 (or older) JSON configuration object into a validated v0.4.2
/// `SettingsSchema` without discarding valid user preferences or contacts.
pub fn migrate_config_value(raw: &Value) -> Result<(SettingsSchema, Vec<String>), CoreError> {
    let mut notes = Vec::new();
    let Some(obj) = raw.as_object() else {
        notes.push("Non-object config root replaced with defaults.".to_string());
        return Ok((SettingsSchema::default(), notes));
    };

    let prev_schema = parse_i64_value(obj.get("schema_version")).unwrap_or(1);
    if prev_schema < CURRENT_SCHEMA_VERSION as i64 {
        notes.push(format!(
            "Migrated configuration schema v{prev_schema} -> v{CURRENT_SCHEMA_VERSION} (v0.4.2)."
        ));
    }

    let nickname = obj
        .get("nickname")
        .and_then(|v| v.as_str())
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(|s| s.chars().take(32).collect::<String>())
        .unwrap_or_else(default_nickname);

    let debug = parse_bool_value(obj.get("debug"), false);
    let show_timestamps = parse_bool_value(obj.get("show_timestamps"), true);

    let density = obj
        .get("density")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_ascii_lowercase())
        .filter(|s| VALID_DENSITIES.contains(&s.as_str()))
        .unwrap_or_else(default_density);

    let base_theme = match obj.get("base_theme").and_then(|v| v.as_str()) {
        Some(raw_bt) => normalize_base_theme(raw_bt),
        None => {
            notes.push(
                "Initialized missing base_theme='midnight' to preserve existing v0.4.1 appearance."
                    .to_string(),
            );
            "midnight".to_string()
        }
    };

    let accent = obj
        .get("accent")
        .and_then(|v| v.as_str())
        .map(normalize_accent)
        .unwrap_or_else(default_accent);

    let transport = obj
        .get("transport")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_ascii_lowercase())
        .filter(|s| VALID_TRANSPORTS.contains(&s.as_str()))
        .unwrap_or_else(default_transport);

    // Preserve strict security_mode rejection for invalid explicit values (matches existing test contract)
    let security_mode = match obj.get("security_mode") {
        None => "normal".to_string(),
        Some(Value::String(s)) => {
            let clean = s.trim().to_ascii_lowercase();
            if VALID_SECURITY_MODES.contains(&clean.as_str()) {
                clean
            } else {
                return Err(CoreError::validation(format!(
                    "Invalid security_mode: '{s}'"
                )));
            }
        }
        Some(other) => {
            return Err(CoreError::validation(format!(
                "Invalid security_mode: {other}"
            )));
        }
    };

    let max_hops = parse_i64_value(obj.get("max_hops"))
        .map(|h| h.clamp(1, 7) as u8)
        .unwrap_or(3);

    let inter_fragment_delay_ms = parse_i64_value(obj.get("inter_fragment_delay_ms"))
        .map(|d| d.clamp(5, 500) as u16)
        .unwrap_or(20);

    let lan_discovery_port = parse_i64_value(obj.get("lan_discovery_port"))
        .filter(|&p| (1024..=65535).contains(&p))
        .map(|p| p as u16)
        .unwrap_or(DEFAULT_LAN_DISCOVERY_PORT);

    let mut lan_tcp_port = parse_i64_value(obj.get("lan_tcp_port"))
        .filter(|&p| (1024..=65535).contains(&p))
        .map(|p| p as u16)
        .unwrap_or(DEFAULT_LAN_TCP_PORT);

    if lan_tcp_port == lan_discovery_port {
        lan_tcp_port = if lan_discovery_port == DEFAULT_LAN_TCP_PORT {
            DEFAULT_LAN_DISCOVERY_PORT
        } else {
            DEFAULT_LAN_TCP_PORT
        };
        notes.push(format!(
            "Resolved conflicting LAN UDP/TCP port {lan_discovery_port}; reassigned lan_tcp_port={lan_tcp_port}."
        ));
    }

    // Keybindings migration with conflict fallback
    let defaults_kb = default_keybindings();
    let mut keybindings = BTreeMap::new();
    let mut used_keys: HashSet<String> = HashSet::new();
    let raw_kb = obj.get("keybindings").and_then(|v| v.as_object());
    for (action, default_key) in &defaults_kb {
        let candidate = raw_kb
            .and_then(|m| m.get(action))
            .and_then(|v| v.as_str())
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty());
        let chosen = match candidate {
            Some(k) if !used_keys.contains(&k) => k,
            _ => default_key.clone(),
        };
        used_keys.insert(chosen.clone());
        keybindings.insert(action.clone(), chosen);
    }

    // Contacts migration (supports both string and {"fingerprint": ...} legacy forms)
    let mut contacts = BTreeMap::new();
    if let Some(raw_contacts) = obj.get("contacts").and_then(|v| v.as_object()) {
        for (k, v) in raw_contacts {
            let clean_k = k.trim().to_ascii_lowercase();
            if clean_k.is_empty() {
                continue;
            }
            if let Some(fp) = v.as_str() {
                let clean_fp = fp.trim().to_ascii_lowercase();
                if !clean_fp.is_empty() {
                    contacts.insert(clean_k, clean_fp);
                }
            } else if let Some(fp) = v.get("fingerprint").and_then(|x| x.as_str()) {
                let clean_fp = fp.trim().to_ascii_lowercase();
                if !clean_fp.is_empty() {
                    contacts.insert(clean_k, clean_fp);
                }
            }
        }
    }

    let lan_enabled = parse_bool_value(obj.get("lan_enabled"), true);
    let ble_enabled = parse_bool_value(obj.get("ble_enabled"), true);
    let update_auto_check = parse_bool_value(obj.get("update_auto_check"), true);
    let update_notify = parse_bool_value(obj.get("update_notify"), true);
    let update_channel = obj
        .get("update_channel")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_ascii_lowercase())
        .filter(|s| VALID_UPDATE_CHANNELS.contains(&s.as_str()))
        .unwrap_or_else(default_update_channel);
    let color_output = obj
        .get("color_output")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_ascii_lowercase())
        .filter(|s| VALID_COLOR_OUTPUTS.contains(&s.as_str()))
        .unwrap_or_else(default_color_output);
    let log_level = obj
        .get("log_level")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_ascii_lowercase())
        .filter(|s| VALID_LOG_LEVELS.contains(&s.as_str()))
        .unwrap_or_else(|| {
            if debug {
                "debug".to_string()
            } else {
                default_log_level()
            }
        });
    let ble_scan_interval_secs = parse_i64_value(obj.get("ble_scan_interval_secs"))
        .map(|v| v.clamp(5, 300) as u16)
        .unwrap_or_else(default_ble_scan_interval_secs);
    let lan_broadcast_interval_secs = parse_i64_value(obj.get("lan_broadcast_interval_secs"))
        .map(|v| v.clamp(1, 60) as u16)
        .unwrap_or_else(default_lan_broadcast_interval_secs);
    let connect_timeout_secs = parse_i64_value(obj.get("connect_timeout_secs"))
        .map(|v| v.clamp(2, 120) as u16)
        .unwrap_or_else(default_connect_timeout_secs);
    let max_retries = parse_i64_value(obj.get("max_retries"))
        .map(|v| v.clamp(0, 10) as u8)
        .unwrap_or_else(default_max_retries);
    let max_queue_size = parse_i64_value(obj.get("max_queue_size"))
        .map(|v| v.clamp(16, 1024) as u16)
        .unwrap_or_else(default_max_queue_size);
    let preferred_lan_interface = obj
        .get("preferred_lan_interface")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().chars().take(64).collect::<String>())
        .unwrap_or_default();

    Ok((
        SettingsSchema {
            schema_version: CURRENT_SCHEMA_VERSION,
            nickname,
            debug,
            density,
            show_timestamps,
            base_theme,
            accent,
            transport,
            security_mode,
            max_hops,
            inter_fragment_delay_ms,
            lan_discovery_port,
            lan_tcp_port,
            lan_enabled,
            ble_enabled,
            update_auto_check,
            update_notify,
            update_channel,
            color_output,
            log_level,
            ble_scan_interval_secs,
            lan_broadcast_interval_secs,
            connect_timeout_secs,
            max_retries,
            max_queue_size,
            preferred_lan_interface,
            keybindings,
            contacts,
        },
        notes,
    ))
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValidationIssue {
    pub field: String,
    pub message: String,
}

/// Strict full-schema and cross-field validation.
pub fn validate_settings(cfg: &SettingsSchema) -> Vec<ValidationIssue> {
    let mut issues = Vec::new();
    let nick = cfg.nickname.trim();
    if nick.is_empty() {
        issues.push(ValidationIssue {
            field: "nickname".to_string(),
            message: "Nickname cannot be empty.".to_string(),
        });
    } else if nick.chars().count() > 32 {
        issues.push(ValidationIssue {
            field: "nickname".to_string(),
            message: "Nickname must not exceed 32 characters.".to_string(),
        });
    }

    if !(1..=7).contains(&cfg.max_hops) {
        issues.push(ValidationIssue {
            field: "max_hops".to_string(),
            message: "Max hops must be an integer between 1 and 7.".to_string(),
        });
    }
    if !(5..=500).contains(&cfg.inter_fragment_delay_ms) {
        issues.push(ValidationIssue {
            field: "inter_fragment_delay_ms".to_string(),
            message: "Inter-fragment delay must be between 5 and 500 ms.".to_string(),
        });
    }
    if cfg.lan_discovery_port < 1024 {
        issues.push(ValidationIssue {
            field: "lan_discovery_port".to_string(),
            message: "UDP discovery port must be between 1024 and 65535.".to_string(),
        });
    }
    if cfg.lan_tcp_port < 1024 {
        issues.push(ValidationIssue {
            field: "lan_tcp_port".to_string(),
            message: "TCP transport port must be between 1024 and 65535.".to_string(),
        });
    }
    if cfg.lan_discovery_port == cfg.lan_tcp_port {
        issues.push(ValidationIssue {
            field: "lan_tcp_port".to_string(),
            message: "LAN UDP discovery port and TCP transport port must be different.".to_string(),
        });
    }
    if !VALID_DENSITIES.contains(&cfg.density.as_str()) {
        issues.push(ValidationIssue {
            field: "density".to_string(),
            message: format!("Invalid density '{}'.", cfg.density),
        });
    }
    if !VALID_BASE_THEMES.contains(&cfg.base_theme.as_str()) {
        issues.push(ValidationIssue {
            field: "base_theme".to_string(),
            message: format!("Invalid base theme '{}'.", cfg.base_theme),
        });
    }
    if !VALID_ACCENTS.contains(&cfg.accent.as_str()) {
        issues.push(ValidationIssue {
            field: "accent".to_string(),
            message: format!("Invalid accent '{}'.", cfg.accent),
        });
    }
    if !VALID_TRANSPORTS.contains(&cfg.transport.as_str()) {
        issues.push(ValidationIssue {
            field: "transport".to_string(),
            message: format!("Invalid transport '{}'.", cfg.transport),
        });
    }
    if !VALID_SECURITY_MODES.contains(&cfg.security_mode.as_str()) {
        issues.push(ValidationIssue {
            field: "security_mode".to_string(),
            message: format!("Invalid security mode '{}'.", cfg.security_mode),
        });
    }
    if !VALID_UPDATE_CHANNELS.contains(&cfg.update_channel.as_str()) {
        issues.push(ValidationIssue {
            field: "update_channel".to_string(),
            message: format!(
                "Invalid update_channel '{}'. Expected one of: stable, prerelease.",
                cfg.update_channel
            ),
        });
    }
    if !VALID_COLOR_OUTPUTS.contains(&cfg.color_output.as_str()) {
        issues.push(ValidationIssue {
            field: "color_output".to_string(),
            message: format!(
                "Invalid color_output '{}'. Expected one of: auto, always, never.",
                cfg.color_output
            ),
        });
    }
    if !VALID_LOG_LEVELS.contains(&cfg.log_level.as_str()) {
        issues.push(ValidationIssue {
            field: "log_level".to_string(),
            message: format!(
                "Invalid log_level '{}'. Expected one of: error, warn, info, debug.",
                cfg.log_level
            ),
        });
    }
    if !(5..=300).contains(&cfg.ble_scan_interval_secs) {
        issues.push(ValidationIssue {
            field: "ble_scan_interval_secs".to_string(),
            message: "BLE scan interval must be between 5 and 300 seconds.".to_string(),
        });
    }
    if !(1..=60).contains(&cfg.lan_broadcast_interval_secs) {
        issues.push(ValidationIssue {
            field: "lan_broadcast_interval_secs".to_string(),
            message: "LAN broadcast interval must be between 1 and 60 seconds.".to_string(),
        });
    }
    if !(2..=120).contains(&cfg.connect_timeout_secs) {
        issues.push(ValidationIssue {
            field: "connect_timeout_secs".to_string(),
            message: "Connection timeout must be between 2 and 120 seconds.".to_string(),
        });
    }
    if cfg.max_retries > 10 {
        issues.push(ValidationIssue {
            field: "max_retries".to_string(),
            message: "Max retries must be between 0 and 10.".to_string(),
        });
    }
    if !(16..=1024).contains(&cfg.max_queue_size) {
        issues.push(ValidationIssue {
            field: "max_queue_size".to_string(),
            message: "Max queue size must be between 16 and 1024.".to_string(),
        });
    }
    if cfg.preferred_lan_interface.chars().count() > 64
        || cfg.preferred_lan_interface.chars().any(|c| c.is_control())
    {
        issues.push(ValidationIssue {
            field: "preferred_lan_interface".to_string(),
            message: "Preferred LAN interface must be <= 64 printable characters.".to_string(),
        });
    }

    // Validate & cross-check keybindings
    let mut assigned: BTreeMap<String, String> = BTreeMap::new();
    for (action, raw_key) in &cfg.keybindings {
        match normalize_keybinding_inner(raw_key, Some(action.as_str())) {
            Ok(canon) => {
                if let Some(other_action) = assigned.get(&canon) {
                    issues.push(ValidationIssue {
                        field: format!("keybindings.{action}"),
                        message: format!(
                            "Key conflict: '{canon}' is assigned to both '{other_action}' and '{action}'."
                        ),
                    });
                } else {
                    assigned.insert(canon, action.clone());
                }
            }
            Err(err) => {
                issues.push(ValidationIssue {
                    field: format!("keybindings.{action}"),
                    message: format!("Invalid key for '{action}': {}", err.message),
                });
            }
        }
    }

    issues
}

/// Authoritative centralized theme token resolver combining `base_theme` and `accent`.
///
/// Separates neutral background/surface hierarchy (Midnight vs Platinum Black) from
/// the user-selected interactive accent (Midnight Blue, Cyber Cyan, Terminal Emerald,
/// Amethyst Purple, Platinum), while keeping semantic status colors consistent.
pub fn resolve_theme_tokens_map(base_theme: &str, accent: &str) -> BTreeMap<String, String> {
    let norm_base = normalize_base_theme(base_theme);
    let norm_accent = normalize_accent(accent);
    let is_platinum_black = norm_base == "platinum_black";

    let mut tokens = BTreeMap::new();
    tokens.insert("base_theme".into(), norm_base.clone());
    tokens.insert(
        "base_theme_name".into(),
        if is_platinum_black {
            "Platinum Black".into()
        } else {
            "Midnight Dark".into()
        },
    );
    tokens.insert("accent_id".into(), norm_accent.clone());

    // 1. Base surface hierarchy
    if is_platinum_black {
        tokens.insert("app_bg".into(), "#000000".into());
        tokens.insert("primary_surface".into(), "#090a0c".into());
        tokens.insert("secondary_surface".into(), "#111216".into());
        tokens.insert("elevated_surface".into(), "#17191f".into());
        tokens.insert("header_bg".into(), "#050507".into());
        tokens.insert("sidebar_bg".into(), "#060709".into());
        tokens.insert("primary_text".into(), "#e8eaed".into());
        tokens.insert("secondary_text".into(), "#c5cad3".into());
        tokens.insert("muted_text".into(), "#8b909a".into());
        tokens.insert("dim_text".into(), "#565b66".into());
        tokens.insert("border".into(), "#242730".into());
        tokens.insert("divider".into(), "#191b22".into());
        tokens.insert("button_bg".into(), "#14161b".into());
        tokens.insert("button_fg".into(), "#e8eaed".into());
        tokens.insert("button_hover".into(), "#1f222a".into());
        tokens.insert("input_bg".into(), "#0c0d10".into());
        tokens.insert("input_fg".into(), "#e8eaed".into());
        tokens.insert("scrollbar".into(), "#2b2f3a".into());
    } else {
        tokens.insert("app_bg".into(), "#080a0f".into());
        tokens.insert("primary_surface".into(), "#0f121c".into());
        tokens.insert("secondary_surface".into(), "#161b26".into());
        tokens.insert("elevated_surface".into(), "#1b2130".into());
        tokens.insert("header_bg".into(), "#0a0d14".into());
        tokens.insert("sidebar_bg".into(), "#0d1117".into());
        tokens.insert("primary_text".into(), "#e6edf3".into());
        tokens.insert("secondary_text".into(), "#c9d1d9".into());
        tokens.insert("muted_text".into(), "#8b949e".into());
        tokens.insert("dim_text".into(), "#57606a".into());
        tokens.insert("border".into(), "#22283a".into());
        tokens.insert("divider".into(), "#1b2030".into());
        tokens.insert("button_bg".into(), "#161b22".into());
        tokens.insert("button_fg".into(), "#e6edf3".into());
        tokens.insert("button_hover".into(), "#21262d".into());
        tokens.insert("input_bg".into(), "#121624".into());
        tokens.insert("input_fg".into(), "#e6edf3".into());
        tokens.insert("scrollbar".into(), "#30363d".into());
    }

    // 2. Interactive accent palette (never hardcoded blue!)
    let (acc_name, acc_hex, acc_interactive, acc_subtle, sel_bg, focus_bg) =
        match norm_accent.as_str() {
            "cyan" => (
                "Cyber Cyan",
                "#39c5cf",
                "#2ba8b3",
                "#1d3840",
                if is_platinum_black {
                    "#0b1c20"
                } else {
                    "#10262e"
                },
                if is_platinum_black {
                    "#11282e"
                } else {
                    "#14303c"
                },
            ),
            "emerald" => (
                "Terminal Emerald",
                "#56d364",
                "#3fb950",
                "#1d3a24",
                if is_platinum_black {
                    "#0c1d11"
                } else {
                    "#13261a"
                },
                if is_platinum_black {
                    "#122b19"
                } else {
                    "#15331c"
                },
            ),
            "purple" => (
                "Amethyst Purple",
                "#bc8cff",
                "#a371f7",
                "#392557",
                if is_platinum_black {
                    "#181026"
                } else {
                    "#271b3d"
                },
                if is_platinum_black {
                    "#221636"
                } else {
                    "#2a1b42"
                },
            ),
            "platinum" => (
                "Platinum",
                "#e2e8f0",
                "#cbd5e1",
                "#3a3f4b",
                if is_platinum_black {
                    "#1c1e24"
                } else {
                    "#222733"
                },
                if is_platinum_black {
                    "#262932"
                } else {
                    "#2a303f"
                },
            ),
            _ => (
                "Midnight Blue",
                "#58a6ff",
                "#388bfd",
                "#28334e",
                if is_platinum_black {
                    "#0e1929"
                } else {
                    "#1e2438"
                },
                if is_platinum_black {
                    "#15253d"
                } else {
                    "#202838"
                },
            ),
        };

    tokens.insert("name".into(), acc_name.into());
    tokens.insert("accent".into(), acc_hex.into());
    tokens.insert("accent_interactive".into(), acc_interactive.into());
    tokens.insert("border_focus".into(), acc_hex.into());
    tokens.insert("border_subtle".into(), acc_subtle.into());
    tokens.insert("selection".into(), sel_bg.into());
    tokens.insert("focus_surface".into(), focus_bg.into());
    tokens.insert("logo_primary".into(), acc_hex.into());
    tokens.insert(
        "logo_subtitle".into(),
        tokens
            .get("muted_text")
            .cloned()
            .unwrap_or_else(|| "#8b949e".into()),
    );

    // 3. Semantic status colors (always consistent)
    tokens.insert("success".into(), "#3fb950".into());
    tokens.insert("warning".into(), "#d29922".into());
    tokens.insert("error".into(), "#f85149".into());
    tokens.insert("neutral".into(), "#8b949e".into());

    tokens
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SaveState {
    AllChangesSaved,
    UnsavedChanges,
    SavingChanges,
    ValidationError,
    SaveFailed,
}

impl SaveState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::AllChangesSaved => "all_changes_saved",
            Self::UnsavedChanges => "unsaved_changes",
            Self::SavingChanges => "saving_changes",
            Self::ValidationError => "validation_error",
            Self::SaveFailed => "save_failed",
        }
    }

    pub const fn display_label(self) -> &'static str {
        match self {
            Self::AllChangesSaved => "✓ ALL CHANGES SAVED",
            Self::UnsavedChanges => "◈ UNSAVED CHANGES",
            Self::SavingChanges => "SAVING CHANGES...",
            Self::ValidationError => "✕ VALIDATION ERROR",
            Self::SaveFailed => "✕ SAVE FAILED",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SettingsEvent {
    pub event_type: String,
    pub save_state: String,
    pub changed_fields: Vec<String>,
    pub message: String,
    pub timestamp: f64,
}

pub const MAX_CONFIG_FILE_BYTES: u64 = 1_048_576;

fn reject_config_symlink(path: &Path) -> Result<(), CoreError> {
    if let Ok(meta) = fs::symlink_metadata(path) {
        if meta.file_type().is_symlink() {
            return Err(CoreError::configuration(format!(
                "Refusing to read or write symlinked config path: {}",
                path.display()
            )));
        }
    }
    Ok(())
}

/// Atomic JSON persistence on disk (same directory temp file + sync + rename).
/// Never uses SQLite, refuses symlinks fail-closed, and never modifies `identity.json`.
pub fn atomic_write_json_file(path: &Path, cfg: &SettingsSchema) -> Result<(), CoreError> {
    reject_config_symlink(path)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| {
            CoreError::configuration(format!("Failed creating config directory: {e}"))
        })?;
    }
    let serialized = serde_json::to_string_pretty(cfg)
        .map_err(|e| CoreError::configuration(format!("Failed serializing configuration: {e}")))?;

    static TMP_SEQ: AtomicU64 = AtomicU64::new(0);
    let pid = std::process::id();
    let seq = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let file_name = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("config.json");
    let tmp_path = path.with_file_name(format!(".{file_name}.{pid}.{stamp}.{seq}.tmp"));

    let write_res = (|| -> std::io::Result<()> {
        let mut opts = OpenOptions::new();
        opts.write(true).create_new(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            opts.mode(0o600);
        }
        let mut f = opts.open(&tmp_path)?;
        f.write_all(serialized.as_bytes())?;
        f.write_all(b"\n")?;
        f.flush()?;
        f.sync_all()?;
        Ok(())
    })();

    if let Err(e) = write_res {
        let _ = fs::remove_file(&tmp_path);
        return Err(CoreError::configuration(format!(
            "Failed writing temporary config file: {e}"
        )));
    }

    // On Windows fs::rename fails if target exists in older runtimes; handle safely.
    if let Err(first_err) = fs::rename(&tmp_path, path) {
        #[cfg(target_os = "windows")]
        {
            // Retry via std::fs::copy + remove only if rename failed due to existing target lock/overwrite
            if path.exists() {
                if let Err(copy_err) = fs::copy(&tmp_path, path) {
                    let _ = fs::remove_file(&tmp_path);
                    return Err(CoreError::configuration(format!(
                        "Failed replacing config file: {first_err}; fallback copy failed: {copy_err}"
                    )));
                }
                let _ = fs::remove_file(&tmp_path);
                return Ok(());
            }
        }
        let _ = fs::remove_file(&tmp_path);
        return Err(CoreError::configuration(format!(
            "Failed replacing config file atomically: {first_err}"
        )));
    }
    Ok(())
}

/// Authoritative Rust Settings Manager.
pub struct NativeSettingsManager {
    config_path: Option<PathBuf>,
    committed: SettingsSchema,
    draft: SettingsSchema,
    save_state: SaveState,
    last_error: Option<String>,
    migration_notes: Vec<String>,
    events: VecDeque<SettingsEvent>,
}

impl NativeSettingsManager {
    pub fn new_inner(config_path: Option<PathBuf>) -> Self {
        Self {
            config_path,
            committed: SettingsSchema::default(),
            draft: SettingsSchema::default(),
            save_state: SaveState::AllChangesSaved,
            last_error: None,
            migration_notes: Vec::new(),
            events: VecDeque::with_capacity(MAX_SETTINGS_EVENTS),
        }
    }

    fn push_event(&mut self, event_type: &str, message: impl Into<String>) {
        if self.events.len() >= MAX_SETTINGS_EVENTS {
            self.events.pop_front();
        }
        self.events.push_back(SettingsEvent {
            event_type: event_type.to_string(),
            save_state: self.save_state.as_str().to_string(),
            changed_fields: self.changed_fields_inner(),
            message: message.into(),
            timestamp: now_epoch_secs(),
        });
    }

    pub fn load_from_json_str(&mut self, json_str: &str) -> Result<SettingsSchema, CoreError> {
        let parsed: Value = serde_json::from_str(json_str)
            .map_err(|e| CoreError::configuration(format!("Corrupted configuration JSON: {e}")))?;
        let (migrated, notes) = migrate_config_value(&parsed)?;
        self.committed = migrated.clone();
        self.draft = migrated.clone();
        self.migration_notes = notes;
        self.save_state = SaveState::AllChangesSaved;
        self.last_error = None;
        self.push_event("loaded", "Configuration loaded and validated.");
        Ok(migrated)
    }

    pub fn load_from_disk_inner(&mut self) -> Result<SettingsSchema, CoreError> {
        let Some(ref path) = self.config_path else {
            return Ok(self.committed.clone());
        };
        if !path.exists() {
            self.committed = SettingsSchema::default();
            self.draft = self.committed.clone();
            self.save_state = SaveState::AllChangesSaved;
            self.migration_notes.clear();
            return Ok(self.committed.clone());
        }
        reject_config_symlink(path)?;
        if let Ok(meta) = fs::metadata(path) {
            if meta.len() > MAX_CONFIG_FILE_BYTES {
                return Err(CoreError::configuration(format!(
                    "Config file '{}' exceeds maximum safe size ({} > {} bytes)",
                    path.display(),
                    meta.len(),
                    MAX_CONFIG_FILE_BYTES
                )));
            }
        }
        let content = fs::read_to_string(path).map_err(|e| {
            CoreError::configuration(format!("Failed reading config '{}': {e}", path.display()))
        })?;
        self.load_from_json_str(&content)
    }

    pub fn changed_fields_inner(&self) -> Vec<String> {
        let mut fields = Vec::new();
        if self.draft.nickname != self.committed.nickname {
            fields.push("nickname".to_string());
        }
        if self.draft.debug != self.committed.debug {
            fields.push("debug".to_string());
        }
        if self.draft.density != self.committed.density {
            fields.push("density".to_string());
        }
        if self.draft.show_timestamps != self.committed.show_timestamps {
            fields.push("show_timestamps".to_string());
        }
        if self.draft.base_theme != self.committed.base_theme {
            fields.push("base_theme".to_string());
        }
        if self.draft.accent != self.committed.accent {
            fields.push("accent".to_string());
        }
        if self.draft.transport != self.committed.transport {
            fields.push("transport".to_string());
        }
        if self.draft.security_mode != self.committed.security_mode {
            fields.push("security_mode".to_string());
        }
        if self.draft.max_hops != self.committed.max_hops {
            fields.push("max_hops".to_string());
        }
        if self.draft.inter_fragment_delay_ms != self.committed.inter_fragment_delay_ms {
            fields.push("inter_fragment_delay_ms".to_string());
        }
        if self.draft.lan_discovery_port != self.committed.lan_discovery_port {
            fields.push("lan_discovery_port".to_string());
        }
        if self.draft.lan_tcp_port != self.committed.lan_tcp_port {
            fields.push("lan_tcp_port".to_string());
        }
        if self.draft.lan_enabled != self.committed.lan_enabled {
            fields.push("lan_enabled".to_string());
        }
        if self.draft.ble_enabled != self.committed.ble_enabled {
            fields.push("ble_enabled".to_string());
        }
        if self.draft.update_auto_check != self.committed.update_auto_check {
            fields.push("update_auto_check".to_string());
        }
        if self.draft.update_notify != self.committed.update_notify {
            fields.push("update_notify".to_string());
        }
        if self.draft.update_channel != self.committed.update_channel {
            fields.push("update_channel".to_string());
        }
        if self.draft.color_output != self.committed.color_output {
            fields.push("color_output".to_string());
        }
        if self.draft.log_level != self.committed.log_level {
            fields.push("log_level".to_string());
        }
        if self.draft.ble_scan_interval_secs != self.committed.ble_scan_interval_secs {
            fields.push("ble_scan_interval_secs".to_string());
        }
        if self.draft.lan_broadcast_interval_secs != self.committed.lan_broadcast_interval_secs {
            fields.push("lan_broadcast_interval_secs".to_string());
        }
        if self.draft.connect_timeout_secs != self.committed.connect_timeout_secs {
            fields.push("connect_timeout_secs".to_string());
        }
        if self.draft.max_retries != self.committed.max_retries {
            fields.push("max_retries".to_string());
        }
        if self.draft.max_queue_size != self.committed.max_queue_size {
            fields.push("max_queue_size".to_string());
        }
        if self.draft.preferred_lan_interface != self.committed.preferred_lan_interface {
            fields.push("preferred_lan_interface".to_string());
        }
        if self.draft.keybindings != self.committed.keybindings {
            fields.push("keybindings".to_string());
        }
        fields
    }

    pub fn is_dirty_inner(&self) -> bool {
        !self.changed_fields_inner().is_empty()
    }

    pub fn cancel_draft_inner(&mut self) {
        self.draft = self.committed.clone();
        self.save_state = SaveState::AllChangesSaved;
        self.last_error = None;
        self.push_event("cancelled", "Unsaved changes discarded.");
    }

    /// Reset draft settings to documented defaults while explicitly preserving
    /// trusted contacts and never touching identity files.
    pub fn reset_draft_to_defaults_inner(&mut self) {
        let preserved_contacts = self.committed.contacts.clone();
        let defaults = SettingsSchema {
            contacts: preserved_contacts,
            ..Default::default()
        };
        self.draft = defaults;
        self.save_state = if self.is_dirty_inner() {
            SaveState::UnsavedChanges
        } else {
            SaveState::AllChangesSaved
        };
        self.last_error = None;
        self.push_event(
            "reset_defaults",
            "Restored factory defaults in draft (identity and contacts preserved).",
        );
    }

    pub fn validate_and_commit_inner(
        &mut self,
        persist_to_disk: bool,
    ) -> Result<SettingsSchema, CoreError> {
        let issues = validate_settings(&self.draft);
        if !issues.is_empty() {
            self.save_state = SaveState::ValidationError;
            let summary = issues
                .iter()
                .map(|i| i.message.as_str())
                .collect::<Vec<_>>()
                .join("; ");
            self.last_error = Some(summary.clone());
            self.push_event("validation_failed", summary.clone());
            return Err(CoreError::validation(summary));
        }

        // Canonicalize keybindings & trimmed nickname before commit
        let mut normalized = self.draft.clone();
        normalized.nickname = normalized.nickname.trim().to_string();
        normalized.base_theme = normalize_base_theme(&normalized.base_theme);
        normalized.accent = normalize_accent(&normalized.accent);
        let mut canon_kb = BTreeMap::new();
        for (action, key) in &normalized.keybindings {
            let ck = normalize_keybinding_inner(key, Some(action.as_str()))?;
            canon_kb.insert(action.clone(), ck);
        }
        normalized.keybindings = canon_kb;
        normalized.schema_version = CURRENT_SCHEMA_VERSION;

        self.save_state = SaveState::SavingChanges;
        if persist_to_disk {
            if let Some(ref path) = self.config_path {
                if let Err(err) = atomic_write_json_file(path, &normalized) {
                    self.save_state = SaveState::SaveFailed;
                    self.last_error = Some(err.message.clone());
                    self.push_event("save_failed", err.message.clone());
                    return Err(err);
                }
            }
        }

        self.committed = normalized.clone();
        self.draft = normalized.clone();
        self.save_state = SaveState::AllChangesSaved;
        self.last_error = None;
        self.push_event("saved", "All changes saved.");
        Ok(normalized)
    }

    pub fn committed(&self) -> &SettingsSchema {
        &self.committed
    }

    pub fn draft(&self) -> &SettingsSchema {
        &self.draft
    }

    pub fn draft_mut(&mut self) -> &mut SettingsSchema {
        &mut self.draft
    }

    pub fn refresh_dirty_state(&mut self) -> bool {
        let dirty = self.is_dirty_inner();
        self.save_state = if dirty {
            SaveState::UnsavedChanges
        } else {
            SaveState::AllChangesSaved
        };
        dirty
    }

    pub fn save_state_enum(&self) -> SaveState {
        self.save_state
    }

    pub fn save_state_label_inner(&self) -> &'static str {
        self.save_state.display_label()
    }

    pub fn last_error_inner(&self) -> Option<&str> {
        self.last_error.as_deref()
    }

    pub fn config_path(&self) -> Option<&Path> {
        self.config_path.as_deref()
    }

    pub fn migration_notes(&self) -> &[String] {
        &self.migration_notes
    }

    pub fn resolved_theme_tokens(&self, use_draft: bool) -> BTreeMap<String, String> {
        let src = if use_draft {
            &self.draft
        } else {
            &self.committed
        };
        resolve_theme_tokens_map(&src.base_theme, &src.accent)
    }
}

/// Categorization of user-facing settings shared across CLI and TUI.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SettingTier {
    Essential,
    Additional,
}

impl SettingTier {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Essential => "essential",
            Self::Additional => "additional",
        }
    }
}

/// Authoritative metadata for a single configurable setting key.
#[derive(Debug, Clone, Serialize)]
pub struct SettingKeyMeta {
    pub key: &'static str,
    pub tier: SettingTier,
    pub value_type: &'static str,
    pub allowed: &'static str,
    pub default_value: &'static str,
    pub description: &'static str,
}

/// Return all user-configurable setting descriptors organized into Essential and Additional tiers.
pub fn list_setting_descriptors() -> &'static [SettingKeyMeta] {
    &[
        // Essential settings
        SettingKeyMeta {
            key: "nickname",
            tier: SettingTier::Essential,
            value_type: "string",
            allowed: "1..=32 printable chars",
            default_value: "Anonymous",
            description: "Display nickname announced to nearby peers",
        },
        SettingKeyMeta {
            key: "transport",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "bluetooth | lan | offline",
            default_value: "bluetooth",
            description: "Default network mode used on startup",
        },
        SettingKeyMeta {
            key: "lan_enabled",
            tier: SettingTier::Essential,
            value_type: "bool",
            allowed: "true | false",
            default_value: "true",
            description: "Enable Local Area Network (LAN / Wi-Fi) transport",
        },
        SettingKeyMeta {
            key: "ble_enabled",
            tier: SettingTier::Essential,
            value_type: "bool",
            allowed: "true | false",
            default_value: "true",
            description: "Enable Bluetooth Low Energy (BLE) transport",
        },
        SettingKeyMeta {
            key: "security_mode",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "normal | maximum",
            default_value: "normal",
            description:
                "normal = persistent ~/.bitchat identity; maximum = ephemeral in-memory identity",
        },
        SettingKeyMeta {
            key: "log_level",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "error | warn | info | debug",
            default_value: "info",
            description: "Redacted diagnostic logging verbosity",
        },
        SettingKeyMeta {
            key: "base_theme",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "midnight | platinum_black",
            default_value: "midnight",
            description: "Base surface palette (Midnight Dark or true-black Platinum Black)",
        },
        SettingKeyMeta {
            key: "accent",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "blue | cyan | emerald | purple | platinum",
            default_value: "blue",
            description: "Interactive accent color palette",
        },
        SettingKeyMeta {
            key: "color_output",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "auto | always | never",
            default_value: "auto",
            description: "CLI color output policy (respects NO_COLOR and --no-color)",
        },
        SettingKeyMeta {
            key: "update_auto_check",
            tier: SettingTier::Essential,
            value_type: "bool",
            allowed: "true | false",
            default_value: "true",
            description: "Automatically check GitHub Releases for updates using cached ETag",
        },
        SettingKeyMeta {
            key: "update_notify",
            tier: SettingTier::Essential,
            value_type: "bool",
            allowed: "true | false",
            default_value: "true",
            description: "Show non-intrusive notice when a verified update is available",
        },
        SettingKeyMeta {
            key: "update_channel",
            tier: SettingTier::Essential,
            value_type: "enum",
            allowed: "stable | prerelease",
            default_value: "stable",
            description: "Release channel tracked by Update Center",
        },
        // Additional / Advanced settings
        SettingKeyMeta {
            key: "density",
            tier: SettingTier::Additional,
            value_type: "enum",
            allowed: "comfortable | compact",
            default_value: "comfortable",
            description: "Terminal information density",
        },
        SettingKeyMeta {
            key: "show_timestamps",
            tier: SettingTier::Additional,
            value_type: "bool",
            allowed: "true | false",
            default_value: "true",
            description: "Display local HH:MM timestamps beside chat messages",
        },
        SettingKeyMeta {
            key: "debug",
            tier: SettingTier::Additional,
            value_type: "bool",
            allowed: "true | false",
            default_value: "false",
            description: "Enable verbose diagnostic logging (syncs with log_level=debug)",
        },
        SettingKeyMeta {
            key: "max_hops",
            tier: SettingTier::Additional,
            value_type: "u8",
            allowed: "1..=7",
            default_value: "3",
            description: "Maximum multi-hop mesh relay TTL",
        },
        SettingKeyMeta {
            key: "inter_fragment_delay_ms",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "5..=500",
            default_value: "20",
            description: "Delay in milliseconds between outbound BLE packet fragments",
        },
        SettingKeyMeta {
            key: "ble_scan_interval_secs",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "5..=300",
            default_value: "15",
            description: "BLE Central discovery scan cadence in seconds",
        },
        SettingKeyMeta {
            key: "lan_discovery_port",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "1024..=65535 (distinct from lan_tcp_port)",
            default_value: "41234",
            description: "UDP port for LAN peer discovery beacons",
        },
        SettingKeyMeta {
            key: "lan_tcp_port",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "1024..=65535 (distinct from lan_discovery_port)",
            default_value: "41235",
            description: "TCP port for framed Noise XX LAN peer connections",
        },
        SettingKeyMeta {
            key: "lan_broadcast_interval_secs",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "1..=60",
            default_value: "3",
            description: "Interval in seconds between LAN UDP discovery beacons",
        },
        SettingKeyMeta {
            key: "preferred_lan_interface",
            tier: SettingTier::Additional,
            value_type: "string",
            allowed: "empty (auto) or adapter name <= 64 chars",
            default_value: "",
            description: "Preferred physical network adapter name (blank = automatic scoring)",
        },
        SettingKeyMeta {
            key: "connect_timeout_secs",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "2..=120",
            default_value: "10",
            description: "Peer TCP/BLE connection establishment timeout in seconds",
        },
        SettingKeyMeta {
            key: "max_retries",
            tier: SettingTier::Additional,
            value_type: "u8",
            allowed: "0..=10",
            default_value: "3",
            description: "Maximum bounded retry attempts with exponential backoff",
        },
        SettingKeyMeta {
            key: "max_queue_size",
            tier: SettingTier::Additional,
            value_type: "u16",
            allowed: "16..=1024",
            default_value: "128",
            description: "Maximum bounded outbound message/event queue capacity",
        },
    ]
}

/// Canonicalize common setting key aliases (e.g. `username` -> `nickname`, `network_mode` -> `transport`).
pub fn canonical_setting_key(raw: &str) -> String {
    match raw.trim().to_ascii_lowercase().replace('-', "_").as_str() {
        "username" | "display_name" | "name" => "nickname".to_string(),
        "network_mode" | "mode" => "transport".to_string(),
        "theme" => "base_theme".to_string(),
        "channel" | "release_channel" => "update_channel".to_string(),
        "auto_update_check" | "auto_check" => "update_auto_check".to_string(),
        other => other.to_string(),
    }
}

/// Read any documented setting key as a safe display string.
pub fn get_setting_value(cfg: &SettingsSchema, key: &str) -> Result<String, CoreError> {
    let k = canonical_setting_key(key);
    let val = match k.as_str() {
        "nickname" => cfg.nickname.clone(),
        "transport" => cfg.transport.clone(),
        "lan_enabled" => cfg.lan_enabled.to_string(),
        "ble_enabled" => cfg.ble_enabled.to_string(),
        "security_mode" => cfg.security_mode.clone(),
        "log_level" => cfg.log_level.clone(),
        "debug" => cfg.debug.to_string(),
        "density" => cfg.density.clone(),
        "show_timestamps" => cfg.show_timestamps.to_string(),
        "base_theme" => cfg.base_theme.clone(),
        "accent" => cfg.accent.clone(),
        "color_output" => cfg.color_output.clone(),
        "update_auto_check" => cfg.update_auto_check.to_string(),
        "update_notify" => cfg.update_notify.to_string(),
        "update_channel" => cfg.update_channel.clone(),
        "max_hops" => cfg.max_hops.to_string(),
        "inter_fragment_delay_ms" => cfg.inter_fragment_delay_ms.to_string(),
        "ble_scan_interval_secs" => cfg.ble_scan_interval_secs.to_string(),
        "lan_discovery_port" => cfg.lan_discovery_port.to_string(),
        "lan_tcp_port" => cfg.lan_tcp_port.to_string(),
        "lan_broadcast_interval_secs" => cfg.lan_broadcast_interval_secs.to_string(),
        "preferred_lan_interface" => cfg.preferred_lan_interface.clone(),
        "connect_timeout_secs" => cfg.connect_timeout_secs.to_string(),
        "max_retries" => cfg.max_retries.to_string(),
        "max_queue_size" => cfg.max_queue_size.to_string(),
        _ => {
            return Err(CoreError::validation(format!(
                "Unknown setting key '{key}'. Run `bitchat settings list` to see available keys."
            )));
        }
    };
    Ok(val)
}

fn parse_strict_bool(raw: &str, key: &str) -> Result<bool, CoreError> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "true" | "1" | "yes" | "on" => Ok(true),
        "false" | "0" | "no" | "off" => Ok(false),
        _ => Err(CoreError::validation(format!(
            "Invalid boolean value '{raw}' for '{key}'. Expected true or false."
        ))),
    }
}

/// Apply a typed setting update to `cfg`, validating against the full schema before returning.
pub fn set_setting_value(
    cfg: &mut SettingsSchema,
    key: &str,
    raw_value: &str,
) -> Result<(String, String), CoreError> {
    let k = canonical_setting_key(key);
    let mut candidate = cfg.clone();
    let val_trim = raw_value.trim();

    match k.as_str() {
        "nickname" => {
            if val_trim.chars().any(|c| c.is_control()) {
                return Err(CoreError::validation(
                    "Nickname must not contain control characters.",
                ));
            }
            candidate.nickname = val_trim.to_string();
        }
        "transport" => candidate.transport = val_trim.to_ascii_lowercase(),
        "lan_enabled" => candidate.lan_enabled = parse_strict_bool(val_trim, &k)?,
        "ble_enabled" => candidate.ble_enabled = parse_strict_bool(val_trim, &k)?,
        "security_mode" => candidate.security_mode = val_trim.to_ascii_lowercase(),
        "log_level" => {
            let lvl = val_trim.to_ascii_lowercase();
            candidate.debug = lvl == "debug";
            candidate.log_level = lvl;
        }
        "debug" => {
            let b = parse_strict_bool(val_trim, &k)?;
            candidate.debug = b;
            if b {
                candidate.log_level = "debug".to_string();
            } else if candidate.log_level == "debug" {
                candidate.log_level = "info".to_string();
            }
        }
        "density" => candidate.density = val_trim.to_ascii_lowercase(),
        "show_timestamps" => candidate.show_timestamps = parse_strict_bool(val_trim, &k)?,
        "base_theme" => {
            let norm = val_trim.to_ascii_lowercase().replace('-', "_");
            if !VALID_BASE_THEMES.contains(&norm.as_str()) {
                return Err(CoreError::validation(format!(
                    "Invalid base_theme '{raw_value}'. Expected one of: midnight, platinum_black."
                )));
            }
            candidate.base_theme = norm;
        }
        "accent" => {
            let norm = val_trim.to_ascii_lowercase();
            if !VALID_ACCENTS.contains(&norm.as_str()) {
                return Err(CoreError::validation(format!(
                    "Invalid accent '{raw_value}'. Expected one of: blue, cyan, emerald, purple, platinum."
                )));
            }
            candidate.accent = norm;
        }
        "color_output" => candidate.color_output = val_trim.to_ascii_lowercase(),
        "update_auto_check" => candidate.update_auto_check = parse_strict_bool(val_trim, &k)?,
        "update_notify" => candidate.update_notify = parse_strict_bool(val_trim, &k)?,
        "update_channel" => candidate.update_channel = val_trim.to_ascii_lowercase(),
        "max_hops" => {
            candidate.max_hops = val_trim.parse::<u8>().map_err(|_| {
                CoreError::validation("max_hops must be an integer between 1 and 7.")
            })?;
        }
        "inter_fragment_delay_ms" => {
            candidate.inter_fragment_delay_ms = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation(
                    "inter_fragment_delay_ms must be an integer between 5 and 500.",
                )
            })?;
        }
        "ble_scan_interval_secs" => {
            candidate.ble_scan_interval_secs = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation(
                    "ble_scan_interval_secs must be an integer between 5 and 300.",
                )
            })?;
        }
        "lan_discovery_port" => {
            candidate.lan_discovery_port = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation(
                    "lan_discovery_port must be an integer between 1024 and 65535.",
                )
            })?;
        }
        "lan_tcp_port" => {
            candidate.lan_tcp_port = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation("lan_tcp_port must be an integer between 1024 and 65535.")
            })?;
        }
        "lan_broadcast_interval_secs" => {
            candidate.lan_broadcast_interval_secs = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation(
                    "lan_broadcast_interval_secs must be an integer between 1 and 60.",
                )
            })?;
        }
        "preferred_lan_interface" => {
            if val_trim.eq_ignore_ascii_case("auto") {
                candidate.preferred_lan_interface.clear();
            } else {
                candidate.preferred_lan_interface = val_trim.to_string();
            }
        }
        "connect_timeout_secs" => {
            candidate.connect_timeout_secs = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation("connect_timeout_secs must be an integer between 2 and 120.")
            })?;
        }
        "max_retries" => {
            candidate.max_retries = val_trim.parse::<u8>().map_err(|_| {
                CoreError::validation("max_retries must be an integer between 0 and 10.")
            })?;
        }
        "max_queue_size" => {
            candidate.max_queue_size = val_trim.parse::<u16>().map_err(|_| {
                CoreError::validation("max_queue_size must be an integer between 16 and 1024.")
            })?;
        }
        _ => {
            return Err(CoreError::validation(format!(
                "Unknown setting key '{key}'. Run `bitchat settings list` to see available keys."
            )));
        }
    }

    let issues = validate_settings(&candidate);
    if !issues.is_empty() {
        let msg = issues
            .into_iter()
            .map(|i| i.message)
            .collect::<Vec<_>>()
            .join("; ");
        return Err(CoreError::validation(msg));
    }

    *cfg = candidate;
    let resolved = get_setting_value(cfg, &k)?;
    Ok((k, resolved))
}

/// Produce a redacted JSON view of `SettingsSchema` safe for CLI/diagnostic output.
/// Replaces raw trusted contact fingerprints with short truncated prefixes and count.
pub fn redacted_config_json(cfg: &SettingsSchema) -> Value {
    let mut val = serde_json::to_value(cfg).unwrap_or_else(|_| serde_json::json!({}));
    if let Some(obj) = val.as_object_mut() {
        let count = cfg.contacts.len();
        obj.insert(
            "contacts".to_string(),
            serde_json::json!({
                "redacted": true,
                "trusted_contacts_count": count,
            }),
        );
    }
    val
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_v041_migration_preserves_preferences_and_contacts() {
        let v041_json = r#"{
            "nickname": "AliceV41",
            "debug": true,
            "density": "compact",
            "show_timestamps": false,
            "accent": "emerald",
            "transport": "lan",
            "security_mode": "normal",
            "max_hops": 5,
            "inter_fragment_delay_ms": 40,
            "lan_discovery_port": 42000,
            "lan_tcp_port": 42001,
            "contacts": {"aabbccddeeff0011": "0123456789abcdef"}
        }"#;
        let mut mgr = NativeSettingsManager::new_inner(None);
        let cfg = mgr.load_from_json_str(v041_json).unwrap();
        assert_eq!(cfg.schema_version, CURRENT_SCHEMA_VERSION);
        assert_eq!(cfg.nickname, "AliceV41");
        assert_eq!(cfg.accent, "emerald");
        assert_eq!(cfg.base_theme, "midnight"); // migrated without overwriting accent
        assert_eq!(cfg.density, "compact");
        assert_eq!(cfg.transport, "lan");
        assert_eq!(cfg.max_hops, 5);
        assert_eq!(cfg.lan_discovery_port, 42000);
        assert_eq!(cfg.lan_tcp_port, 42001);
        assert_eq!(
            cfg.contacts.get("aabbccddeeff0011").map(String::as_str),
            Some("0123456789abcdef")
        );
        assert!(!mgr.is_dirty_inner());
    }

    #[test]
    fn test_dirty_tracking_cancel_reset_and_cross_field_validation() {
        let mut mgr = NativeSettingsManager::new_inner(None);
        mgr.committed.contacts.insert("peer1".into(), "fp1".into());
        mgr.draft = mgr.committed.clone();

        mgr.draft.base_theme = "platinum_black".into();
        mgr.draft.accent = "platinum".into();
        assert!(mgr.is_dirty_inner());
        assert!(mgr
            .changed_fields_inner()
            .contains(&"base_theme".to_string()));

        // Cancel restores committed
        mgr.cancel_draft_inner();
        assert!(!mgr.is_dirty_inner());
        assert_eq!(mgr.draft.base_theme, "midnight");

        // Cross-field port collision fails validation
        mgr.draft.lan_discovery_port = 45000;
        mgr.draft.lan_tcp_port = 45000;
        let err = mgr.validate_and_commit_inner(false).unwrap_err();
        assert_eq!(err.kind.tag(), "ValidationError");
        assert_eq!(mgr.save_state, SaveState::ValidationError);

        // Reset preserves contacts
        mgr.reset_draft_to_defaults_inner();
        assert_eq!(
            mgr.draft.contacts.get("peer1").map(String::as_str),
            Some("fp1")
        );
    }

    #[test]
    fn test_platinum_black_theme_tokens_and_accents() {
        let pb_plat = resolve_theme_tokens_map("platinum_black", "platinum");
        assert_eq!(pb_plat.get("app_bg").map(String::as_str), Some("#000000"));
        assert_eq!(pb_plat.get("accent").map(String::as_str), Some("#e2e8f0"));
        assert_eq!(
            pb_plat.get("logo_primary").map(String::as_str),
            Some("#e2e8f0")
        );

        let pb_emerald = resolve_theme_tokens_map("platinum_black", "emerald");
        assert_eq!(
            pb_emerald.get("app_bg").map(String::as_str),
            Some("#000000")
        );
        assert_eq!(
            pb_emerald.get("accent").map(String::as_str),
            Some("#56d364")
        );
        assert_ne!(pb_emerald.get("accent"), Some(&"#58a6ff".to_string()));
    }

    #[test]
    fn test_atomic_disk_persistence() {
        let tmp =
            std::env::temp_dir().join(format!("bitchat_settings_test_{}.json", std::process::id()));
        let _ = fs::remove_file(&tmp);
        let mut mgr = NativeSettingsManager::new_inner(Some(tmp.clone()));
        mgr.draft.nickname = "RustSaved".into();
        mgr.draft.base_theme = "platinum_black".into();
        mgr.draft.accent = "cyan".into();
        mgr.validate_and_commit_inner(true).unwrap();

        let mut mgr2 = NativeSettingsManager::new_inner(Some(tmp.clone()));
        let loaded = mgr2.load_from_disk_inner().unwrap();
        assert_eq!(loaded.nickname, "RustSaved");
        assert_eq!(loaded.base_theme, "platinum_black");
        assert_eq!(loaded.accent, "cyan");

        // Rapid consecutive atomic writes must never collide on temp filename
        for i in 0..5 {
            mgr.draft.nickname = format!("Node{i}");
            mgr.validate_and_commit_inner(true).unwrap();
        }
        let _ = fs::remove_file(&tmp);
    }

    #[test]
    fn test_migration_recovers_conflicting_lan_ports() {
        let raw = serde_json::json!({
            "nickname": "LegacyPorts",
            "lan_discovery_port": 41234,
            "lan_tcp_port": 41234
        });
        let (cfg, notes) = migrate_config_value(&raw).unwrap();
        assert_ne!(cfg.lan_discovery_port, cfg.lan_tcp_port);
        assert!(validate_settings(&cfg).is_empty());
        assert!(notes.iter().any(|n| n.contains("conflicting LAN UDP/TCP")));
    }
}
