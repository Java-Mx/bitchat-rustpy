//! Native Rust Settings Manager — Typed configuration schema, v0.4.1->v0.4.2
//! migration, validation, dirty-state tracking, atomic JSON persistence, and
//! centralized theme token resolution (Midnight + Platinum Black + 5 accents).

use std::collections::{BTreeMap, HashSet, VecDeque};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};
use serde_json::Value;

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
#[cfg_attr(feature = "python", pyclass)]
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

    pub fn resolved_theme_tokens(&self, use_draft: bool) -> BTreeMap<String, String> {
        let src = if use_draft {
            &self.draft
        } else {
            &self.committed
        };
        resolve_theme_tokens_map(&src.base_theme, &src.accent)
    }
}

#[cfg(feature = "python")]
fn schema_to_pydict(py: Python<'_>, cfg: &SettingsSchema) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("schema_version", cfg.schema_version)?;
    d.set_item("nickname", &cfg.nickname)?;
    d.set_item("debug", cfg.debug)?;
    d.set_item("density", &cfg.density)?;
    d.set_item("show_timestamps", cfg.show_timestamps)?;
    d.set_item("base_theme", &cfg.base_theme)?;
    d.set_item("accent", &cfg.accent)?;
    d.set_item("transport", &cfg.transport)?;
    d.set_item("security_mode", &cfg.security_mode)?;
    d.set_item("max_hops", cfg.max_hops)?;
    d.set_item("inter_fragment_delay_ms", cfg.inter_fragment_delay_ms)?;
    d.set_item("lan_discovery_port", cfg.lan_discovery_port)?;
    d.set_item("lan_tcp_port", cfg.lan_tcp_port)?;
    let kb = PyDict::new(py);
    for (k, v) in &cfg.keybindings {
        kb.set_item(k, v)?;
    }
    d.set_item("keybindings", kb)?;
    let contacts = PyDict::new(py);
    for (k, v) in &cfg.contacts {
        contacts.set_item(k, v)?;
    }
    d.set_item("contacts", contacts)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (value, action=None))]
pub fn normalize_keybinding_raw(value: &str, action: Option<&str>) -> PyResult<String> {
    Ok(normalize_keybinding_inner(value, action)?)
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (base_theme="midnight", accent="blue"))]
pub fn resolve_theme_tokens_raw(
    py: Python<'_>,
    base_theme: &str,
    accent: &str,
) -> PyResult<Py<PyAny>> {
    let map = resolve_theme_tokens_map(base_theme, accent);
    let d = PyDict::new(py);
    for (k, v) in map {
        d.set_item(k, v)?;
    }
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pyfunction]
pub fn migrate_settings_json_raw(py: Python<'_>, json_str: &str) -> PyResult<Py<PyAny>> {
    let parsed: Value = serde_json::from_str(json_str)
        .map_err(|e| CoreError::configuration(format!("Invalid JSON: {e}")))?;
    let (schema, notes) = migrate_config_value(&parsed)?;
    let out = PyDict::new(py);
    out.set_item("config", schema_to_pydict(py, &schema)?)?;
    out.set_item("migration_notes", notes)?;
    Ok(out.into_any().unbind())
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeSettingsManager {
    #[new]
    #[pyo3(signature = (config_path=None))]
    pub fn py_new(config_path: Option<String>) -> Self {
        Self::new_inner(config_path.map(PathBuf::from))
    }

    pub fn load_from_disk(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let cfg = py.detach(|| self.load_from_disk_inner())?;
        schema_to_pydict(py, &cfg)
    }

    pub fn load_from_json(&mut self, py: Python<'_>, json_str: &str) -> PyResult<Py<PyAny>> {
        let cfg = self.load_from_json_str(json_str)?;
        schema_to_pydict(py, &cfg)
    }

    pub fn get_committed(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        schema_to_pydict(py, &self.committed)
    }

    pub fn get_draft(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        schema_to_pydict(py, &self.draft)
    }

    pub fn get_resolved_theme(&self, py: Python<'_>, use_draft: bool) -> PyResult<Py<PyAny>> {
        let src = if use_draft {
            &self.draft
        } else {
            &self.committed
        };
        resolve_theme_tokens_raw(py, &src.base_theme, &src.accent)
    }

    pub fn update_draft_from_json(&mut self, json_str: &str) -> PyResult<bool> {
        let parsed: Value = serde_json::from_str(json_str)
            .map_err(|e| CoreError::validation(format!("Invalid draft JSON: {e}")))?;
        let Some(obj) = parsed.as_object() else {
            return Err(CoreError::validation("Draft payload must be a JSON object.").into());
        };
        if let Some(v) = obj.get("nickname").and_then(|x| x.as_str()) {
            self.draft.nickname = v.to_string();
        }
        if let Some(v) = obj.get("debug") {
            self.draft.debug = parse_bool_value(Some(v), self.draft.debug);
        }
        if let Some(v) = obj.get("density").and_then(|x| x.as_str()) {
            self.draft.density = v.trim().to_ascii_lowercase();
        }
        if let Some(v) = obj.get("show_timestamps") {
            self.draft.show_timestamps = parse_bool_value(Some(v), self.draft.show_timestamps);
        }
        if let Some(v) = obj.get("base_theme").and_then(|x| x.as_str()) {
            self.draft.base_theme = normalize_base_theme(v);
        }
        if let Some(v) = obj.get("accent").and_then(|x| x.as_str()) {
            self.draft.accent = normalize_accent(v);
        }
        if let Some(v) = obj.get("transport").and_then(|x| x.as_str()) {
            self.draft.transport = v.trim().to_ascii_lowercase();
        }
        if let Some(v) = obj.get("security_mode").and_then(|x| x.as_str()) {
            self.draft.security_mode = v.trim().to_ascii_lowercase();
        }
        if let Some(v) = obj.get("max_hops") {
            let h = parse_i64_value(Some(v))
                .ok_or_else(|| CoreError::validation("Max hops must be an integer 1-7."))?;
            if !(1..=7).contains(&h) {
                return Err(CoreError::validation("Max hops must be an integer 1-7.").into());
            }
            self.draft.max_hops = h as u8;
        }
        if let Some(v) = obj.get("inter_fragment_delay_ms") {
            let d = parse_i64_value(Some(v)).ok_or_else(|| {
                CoreError::validation("Fragment delay must be an integer 5-500 ms.")
            })?;
            if !(5..=500).contains(&d) {
                return Err(
                    CoreError::validation("Fragment delay must be an integer 5-500 ms.").into(),
                );
            }
            self.draft.inter_fragment_delay_ms = d as u16;
        }
        if let Some(v) = obj.get("lan_discovery_port") {
            let p = parse_i64_value(Some(v)).ok_or_else(|| {
                CoreError::validation("LAN ports must be integers from 1024 to 65535.")
            })?;
            if !(1024..=65535).contains(&p) {
                return Err(CoreError::validation(
                    "LAN ports must be integers from 1024 to 65535.",
                )
                .into());
            }
            self.draft.lan_discovery_port = p as u16;
        }
        if let Some(v) = obj.get("lan_tcp_port") {
            let p = parse_i64_value(Some(v)).ok_or_else(|| {
                CoreError::validation("LAN ports must be integers from 1024 to 65535.")
            })?;
            if !(1024..=65535).contains(&p) {
                return Err(CoreError::validation(
                    "LAN ports must be integers from 1024 to 65535.",
                )
                .into());
            }
            self.draft.lan_tcp_port = p as u16;
        }
        if let Some(kb_obj) = obj.get("keybindings").and_then(|x| x.as_object()) {
            let mut next_kb = BTreeMap::new();
            for (k, v) in kb_obj {
                if let Some(s) = v.as_str() {
                    next_kb.insert(k.clone(), s.to_string());
                }
            }
            if !next_kb.is_empty() {
                self.draft.keybindings = next_kb;
            }
        }
        let dirty = self.is_dirty_inner();
        self.save_state = if dirty {
            SaveState::UnsavedChanges
        } else {
            SaveState::AllChangesSaved
        };
        Ok(dirty)
    }

    pub fn validate_draft(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let issues = validate_settings(&self.draft);
        let list = PyList::empty(py);
        for issue in issues {
            let d = PyDict::new(py);
            d.set_item("field", issue.field)?;
            d.set_item("message", issue.message)?;
            list.append(d)?;
        }
        Ok(list.into_any().unbind())
    }

    #[pyo3(signature = (persist_to_disk=true))]
    pub fn save(&mut self, py: Python<'_>, persist_to_disk: bool) -> PyResult<Py<PyAny>> {
        let committed = py.detach(|| self.validate_and_commit_inner(persist_to_disk))?;
        schema_to_pydict(py, &committed)
    }

    pub fn cancel(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        self.cancel_draft_inner();
        schema_to_pydict(py, &self.committed)
    }

    pub fn reset_to_defaults(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        self.reset_draft_to_defaults_inner();
        schema_to_pydict(py, &self.draft)
    }

    #[getter]
    pub fn is_dirty(&self) -> bool {
        self.is_dirty_inner()
    }

    pub fn changed_fields(&self) -> Vec<String> {
        self.changed_fields_inner()
    }

    #[getter]
    pub fn save_state(&self) -> &'static str {
        self.save_state.as_str()
    }

    #[getter]
    pub fn save_state_label(&self) -> &'static str {
        self.save_state.display_label()
    }

    #[getter]
    pub fn last_error(&self) -> Option<String> {
        self.last_error.clone()
    }

    pub fn migration_notes(&self) -> Vec<String> {
        self.migration_notes.clone()
    }

    pub fn drain_events(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        while let Some(ev) = self.events.pop_front() {
            let d = PyDict::new(py);
            d.set_item("event_type", ev.event_type)?;
            d.set_item("save_state", ev.save_state)?;
            d.set_item("changed_fields", ev.changed_fields)?;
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
