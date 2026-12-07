//! Native Rust Command Registry, Parser, Validator & Dispatcher (v0.4.2).
//!
//! Owns authoritative command definitions, slash / @peer / CLI parsing,
//! argument validation, capability/permission checks (e.g., offline mode
//! restrictions), typed dispatch plans, autocomplete suggestions, and help metadata.

use std::collections::VecDeque;
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};

pub const MAX_COMMAND_HISTORY: usize = 128;

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommandSpecRecord {
    pub name: &'static str,
    pub usage: &'static str,
    pub description: &'static str,
    pub category: &'static str,
    pub arg_type: Option<&'static str>,
    pub example: &'static str,
    pub requires_network: bool,
}

pub const COMMAND_SPECS: &[CommandSpecRecord] = &[
    CommandSpecRecord {
        name: "/connect",
        usage: "/connect <address>",
        description: "Connect to a peer BLE address or IP",
        category: "Network",
        arg_type: Some("peer_address"),
        example: "/connect 11:22:33:44:55:66",
        requires_network: true,
    },
    CommandSpecRecord {
        name: "/disconnect",
        usage: "/disconnect [address]",
        description: "Disconnect from peer or all",
        category: "Network",
        arg_type: Some("peer_address"),
        example: "/disconnect",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/scan",
        usage: "/scan",
        description: "Scan for nearby BitChat peers",
        category: "Network",
        arg_type: None,
        example: "/scan",
        requires_network: true,
    },
    CommandSpecRecord {
        name: "/online",
        usage: "/online",
        description: "List connected and known peers",
        category: "Network",
        arg_type: None,
        example: "/online",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/peers",
        usage: "/peers",
        description: "Inspect connected and nearby peers",
        category: "Network",
        arg_type: None,
        example: "/peers",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/dm",
        usage: "/dm <peer> <message>",
        description: "Send encrypted direct message",
        category: "Chat",
        arg_type: Some("peer_id"),
        example: "/dm @Bob Hello!",
        requires_network: true,
    },
    CommandSpecRecord {
        name: "/public",
        usage: "/public",
        description: "Switch active conversation to #public",
        category: "Chat",
        arg_type: None,
        example: "/public",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/transport",
        usage: "/transport [bluetooth|lan|offline]",
        description: "Switch active transport medium (bluetooth, lan, or offline)",
        category: "Network",
        arg_type: Some("transport_medium"),
        example: "/transport lan",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/info",
        usage: "/info <peer>",
        description: "View peer fingerprint and crypto state",
        category: "Security",
        arg_type: Some("peer_id"),
        example: "/info @Bob",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/name",
        usage: "/name <nickname>",
        description: "Set local nickname and announce",
        category: "Identity",
        arg_type: Some("nickname"),
        example: "/name Alice",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/settings",
        usage: "/settings",
        description: "Open settings and node configuration",
        category: "System",
        arg_type: None,
        example: "/settings",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/edit",
        usage: "/edit",
        description: "Open appearance & theme editor",
        category: "UI",
        arg_type: None,
        example: "/edit",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/status",
        usage: "/status",
        description: "Show network & security diagnostics",
        category: "System",
        arg_type: None,
        example: "/status",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/large",
        usage: "/large <peer>",
        description: "Send 1000B test fragmented message",
        category: "Debug",
        arg_type: Some("peer_id"),
        example: "/large @Bob",
        requires_network: true,
    },
    CommandSpecRecord {
        name: "/clear",
        usage: "/clear",
        description: "Clear chat history",
        category: "System",
        arg_type: None,
        example: "/clear",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/help",
        usage: "/help",
        description: "Show help and command list",
        category: "System",
        arg_type: None,
        example: "/help",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/home",
        usage: "/home",
        description: "Return to the BitChat dashboard home screen",
        category: "Navigation",
        arg_type: None,
        example: "/home",
        requires_network: false,
    },
    CommandSpecRecord {
        name: "/exit",
        usage: "/exit",
        description: "Exit BitChat",
        category: "System",
        arg_type: None,
        example: "/exit",
        requires_network: false,
    },
];

pub const CONFIGURE_SPEC: CommandSpecRecord = CommandSpecRecord {
    name: "/configure",
    usage: "/configure [general|network|bluetooth|appearance]",
    description: "Run system diagnostics, or open a settings category when specified",
    category: "System",
    arg_type: Some("category"),
    example: "/configure appearance",
    requires_network: false,
};

pub const EXTENDED_REFERENCE: &[(&str, &str, &str, &str)] = &[
    (
        "/configure [category]",
        "System",
        "Run system diagnostics, or open a settings category",
        "/configure",
    ),
    (
        "/configure general",
        "System",
        "Open General configuration (nickname, identity)",
        "/configure general",
    ),
    (
        "/configure network",
        "System",
        "Open LAN / Wi-Fi network settings",
        "/configure network",
    ),
    (
        "/configure bluetooth",
        "System",
        "Open BLE mesh parameters & roles",
        "/configure bluetooth",
    ),
    (
        "/configure appearance",
        "System",
        "Open theme, density & accent settings",
        "/configure appearance",
    ),
    (
        "/connect <address>",
        "Network",
        "Connect to a peer BLE address or IP",
        "/connect 11:22:33:44:55:66",
    ),
    (
        "/disconnect [address]",
        "Network",
        "Disconnect from a peer or all peers",
        "/disconnect",
    ),
    (
        "/scan",
        "Network",
        "Scan for nearby BitChat BLE or LAN peers",
        "/scan",
    ),
    (
        "/online / /peers",
        "Network",
        "List connected and discovered peers",
        "/online",
    ),
    (
        "/dm <peer> <message>",
        "Chat",
        "Send encrypted Noise XX direct message",
        "/dm @Bob Hello!",
    ),
    (
        "/public",
        "Chat",
        "Switch active conversation context to #public",
        "/public",
    ),
    (
        "/transport [medium]",
        "Network",
        "Switch active transport (bluetooth, lan, or offline)",
        "/transport lan",
    ),
    (
        "/name <nickname>",
        "Identity",
        "Set local nickname and announce to mesh",
        "/name Alice",
    ),
    (
        "/info <peer>",
        "Security",
        "Inspect peer cryptographic identity & fingerprint",
        "/info @Bob",
    ),
    (
        "/clear",
        "System",
        "Clear active chat history log",
        "/clear",
    ),
    (
        "/help",
        "System",
        "Show this commands and navigation screen",
        "/help",
    ),
    ("/exit", "System", "Exit BitChat safely", "/exit"),
];

pub const KEYBOARD_SHORTCUTS: &[(&str, &str, &str)] = &[
    (
        "F1 / ?",
        "Help / Commands",
        "Open available commands and shortcuts",
    ),
    (
        "F2",
        "Theme & Appearance",
        "Open base theme, density, and accent editor",
    ),
    (
        "F3",
        "Settings",
        "Open application settings and configuration",
    ),
    ("F4", "Peers", "Open peer discovery and connection manager"),
    ("Ctrl+L", "Clear Chat", "Clear the current chat log history"),
    ("Ctrl+Q", "Quit", "Cleanly stop transport and exit BitChat"),
    (
        "PageUp",
        "Scroll Chat Up",
        "Scroll back through message history",
    ),
    (
        "PageDown",
        "Scroll Chat Down",
        "Scroll forward towards recent messages",
    ),
    (
        "Escape",
        "Back / Dismiss",
        "Close current modal or return to previous screen",
    ),
];

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ParsedCommand {
    pub command_type: String,
    pub raw_input: String,
    pub args: Vec<String>,
    pub error_message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DispatchResult {
    pub ok: bool,
    pub command_type: String,
    pub action: String,
    pub args: Vec<String>,
    pub message: Option<String>,
    pub error_category: Option<String>,
    pub requires_async: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommandExecutionRecord {
    pub command_type: String,
    pub ok: bool,
    pub error_category: Option<String>,
    pub timestamp: f64,
}

pub fn parse_command_inner(text: &str, slash_only: bool) -> ParsedCommand {
    let stripped = text.trim();
    if stripped.is_empty() {
        return ParsedCommand {
            command_type: "empty".to_string(),
            raw_input: text.to_string(),
            args: Vec::new(),
            error_message: None,
        };
    }

    // Direct message shorthand: @peer <message>
    if let Some(after_at) = stripped.strip_prefix('@') {
        let mut parts = after_at.splitn(2, char::is_whitespace);
        let target = parts.next().unwrap_or("").trim();
        let body = parts.next().unwrap_or("").trim();
        if target.is_empty() {
            return ParsedCommand {
                command_type: "dm".to_string(),
                raw_input: text.to_string(),
                args: Vec::new(),
                error_message: Some("Usage: @<peer> <message>".to_string()),
            };
        }
        if body.is_empty() {
            return ParsedCommand {
                command_type: "dm".to_string(),
                raw_input: text.to_string(),
                args: vec![target.to_string()],
                error_message: Some(format!("Usage: @{target} <message>")),
            };
        }
        return ParsedCommand {
            command_type: "dm".to_string(),
            raw_input: text.to_string(),
            args: vec![target.to_string(), body.to_string()],
            error_message: None,
        };
    }

    if slash_only && !stripped.starts_with('/') {
        return ParsedCommand {
            command_type: "unknown".to_string(),
            raw_input: text.to_string(),
            args: stripped.split_whitespace().map(String::from).collect(),
            error_message: Some(format!(
                "Unknown command: '{stripped}'. Slash commands must begin with '/'."
            )),
        };
    }

    let tokens: Vec<String> = stripped.split_whitespace().map(String::from).collect();
    let lower_tokens: Vec<String> = tokens.iter().map(|t| t.to_ascii_lowercase()).collect();

    if lower_tokens.len() >= 2 && lower_tokens[0] == "initialize" && lower_tokens[1] == "chat" {
        return ParsedCommand {
            command_type: "initialize_chat".to_string(),
            raw_input: text.to_string(),
            args: tokens[2..].to_vec(),
            error_message: None,
        };
    }

    let first = lower_tokens[0].as_str();
    match first {
        "help" | "?" | "/help" | "/?" => ParsedCommand {
            command_type: "help".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "exit" | "quit" | "/exit" | "/quit" => ParsedCommand {
            command_type: "exit".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "home" | "/home" | "dashboard" | "/dashboard" => ParsedCommand {
            command_type: "home".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "connect" | "/connect" => {
            if tokens.len() < 2 || tokens[1].trim().is_empty() {
                ParsedCommand {
                    command_type: "connect".into(),
                    raw_input: text.into(),
                    args: Vec::new(),
                    error_message: Some("Usage: /connect <peer_address_or_id>".into()),
                }
            } else {
                ParsedCommand {
                    command_type: "connect".into(),
                    raw_input: text.into(),
                    args: vec![tokens[1].trim().to_string()],
                    error_message: None,
                }
            }
        }
        "disconnect" | "/disconnect" => {
            let args = if tokens.len() > 1 && !tokens[1].trim().is_empty() {
                vec![tokens[1].clone()]
            } else {
                Vec::new()
            };
            ParsedCommand {
                command_type: "disconnect".into(),
                raw_input: text.into(),
                args,
                error_message: None,
            }
        }
        "scan" | "/scan" => ParsedCommand {
            command_type: "scan".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "online" | "/online" | "peers" | "/peers" | "nodes" | "/nodes" => ParsedCommand {
            command_type: "online".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "name" | "/name" | "nick" | "/nick" => {
            if tokens.len() < 2 {
                ParsedCommand {
                    command_type: "name".into(),
                    raw_input: text.into(),
                    args: Vec::new(),
                    error_message: Some("Usage: /name <nickname>".into()),
                }
            } else {
                ParsedCommand {
                    command_type: "name".into(),
                    raw_input: text.into(),
                    args: vec![tokens[1].clone()],
                    error_message: None,
                }
            }
        }
        "dm" | "/dm" | "msg" | "/msg" => {
            if tokens.len() < 3 {
                ParsedCommand {
                    command_type: "dm".into(),
                    raw_input: text.into(),
                    args: Vec::new(),
                    error_message: Some("Usage: /dm <peer> <message>".into()),
                }
            } else {
                // Split into 3 parts preserving spaces in message body
                let mut iter = stripped.splitn(3, char::is_whitespace);
                let _cmd = iter.next();
                let peer = iter.next().unwrap_or("").trim();
                let msg = iter.next().unwrap_or("").trim();
                if peer.is_empty() || msg.is_empty() {
                    ParsedCommand {
                        command_type: "dm".into(),
                        raw_input: text.into(),
                        args: Vec::new(),
                        error_message: Some("Usage: /dm <peer> <message>".into()),
                    }
                } else {
                    ParsedCommand {
                        command_type: "dm".into(),
                        raw_input: text.into(),
                        args: vec![peer.to_string(), msg.to_string()],
                        error_message: None,
                    }
                }
            }
        }
        "info" | "/info" | "peer" | "/peer" => {
            if tokens.len() < 2 {
                ParsedCommand {
                    command_type: "info".into(),
                    raw_input: text.into(),
                    args: Vec::new(),
                    error_message: Some("Usage: /info <peer>".into()),
                }
            } else {
                ParsedCommand {
                    command_type: "info".into(),
                    raw_input: text.into(),
                    args: vec![tokens[1].clone()],
                    error_message: None,
                }
            }
        }
        "configure" | "/configure" | "diagnostics" | "/diagnostics" => ParsedCommand {
            command_type: "configure".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "settings" | "/settings" | "config" | "/config" => ParsedCommand {
            command_type: "settings".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "edit" | "/edit" | "theme" | "/theme" | "appearance" | "/appearance" => ParsedCommand {
            command_type: "edit".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "status" | "/status" | "diag" | "/diag" => ParsedCommand {
            command_type: "status".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "public" | "/public" | "channel" | "/channel" => ParsedCommand {
            command_type: "public".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "transport" | "/transport" | "medium" | "/medium" => ParsedCommand {
            command_type: "transport".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        "large" | "/large" => {
            if tokens.len() < 2 {
                ParsedCommand {
                    command_type: "large".into(),
                    raw_input: text.into(),
                    args: Vec::new(),
                    error_message: Some("Usage: /large <peer>".into()),
                }
            } else {
                ParsedCommand {
                    command_type: "large".into(),
                    raw_input: text.into(),
                    args: vec![tokens[1].clone()],
                    error_message: None,
                }
            }
        }
        "clear" | "/clear" => ParsedCommand {
            command_type: "clear".into(),
            raw_input: text.into(),
            args: tokens[1..].to_vec(),
            error_message: None,
        },
        _ => ParsedCommand {
            command_type: "unknown".into(),
            raw_input: text.into(),
            args: tokens,
            error_message: Some(format!(
                "Unknown command: '{stripped}'. Type 'help' for available commands."
            )),
        },
    }
}

pub fn get_suggestions_inner(prefix: &str) -> Vec<&'static CommandSpecRecord> {
    let norm = prefix.trim().to_ascii_lowercase();
    if !norm.starts_with('/') {
        return Vec::new();
    }
    if norm == "/" {
        return COMMAND_SPECS.iter().collect();
    }
    let mut results: Vec<&'static CommandSpecRecord> = COMMAND_SPECS
        .iter()
        .filter(|s| s.name.to_ascii_lowercase().starts_with(&norm))
        .collect();
    if norm.starts_with("/conf") && !results.iter().any(|s| s.name == CONFIGURE_SPEC.name) {
        results.push(&CONFIGURE_SPEC);
    }
    results
}

/// Authoritative Rust Command Engine.
#[cfg_attr(feature = "python", pyclass)]
pub struct NativeCommandEngine {
    slash_only: bool,
    history: VecDeque<CommandExecutionRecord>,
}

impl NativeCommandEngine {
    pub fn new_inner(slash_only: bool) -> Self {
        Self {
            slash_only,
            history: VecDeque::with_capacity(MAX_COMMAND_HISTORY),
        }
    }

    fn record_history(&mut self, command_type: &str, ok: bool, error_category: Option<String>) {
        if self.history.len() >= MAX_COMMAND_HISTORY {
            self.history.pop_front();
        }
        self.history.push_back(CommandExecutionRecord {
            command_type: command_type.to_string(),
            ok,
            error_category,
            timestamp: now_epoch_secs(),
        });
    }

    /// Parse, validate arguments, enforce capability/permission checks, and produce a typed dispatch plan.
    pub fn dispatch_inner(
        &mut self,
        text: &str,
        offline_mode: bool,
        has_coordinator: bool,
        slash_only_override: Option<bool>,
    ) -> DispatchResult {
        let parsed = parse_command_inner(text, slash_only_override.unwrap_or(self.slash_only));

        if let Some(err) = parsed.error_message {
            let cat = if parsed.command_type == "unknown" {
                "unsupported_command"
            } else {
                "validation_error"
            };
            self.record_history(&parsed.command_type, false, Some(cat.to_string()));
            return DispatchResult {
                ok: false,
                command_type: parsed.command_type,
                action: "error".to_string(),
                args: parsed.args,
                message: Some(err),
                error_category: Some(cat.to_string()),
                requires_async: false,
            };
        }

        // Enforce capability / permission / security restrictions
        match parsed.command_type.as_str() {
            "empty" => DispatchResult {
                ok: true,
                command_type: "empty".into(),
                action: "noop".into(),
                args: Vec::new(),
                message: None,
                error_category: None,
                requires_async: false,
            },
            "connect" | "scan" | "dm" | "large" if offline_mode => {
                let msg = format!(
                    "Cannot run /{} while in Offline Mode. Select Bluetooth or LAN first.",
                    parsed.command_type
                );
                self.record_history(
                    &parsed.command_type,
                    false,
                    Some("permission_denied".into()),
                );
                DispatchResult {
                    ok: false,
                    command_type: parsed.command_type,
                    action: "error".into(),
                    args: parsed.args,
                    message: Some(msg),
                    error_category: Some("permission_denied".into()),
                    requires_async: false,
                }
            }
            "connect" | "disconnect" | "scan" | "dm" | "large" if !has_coordinator => {
                let msg = "Transport coordinator is not active.".to_string();
                self.record_history(&parsed.command_type, false, Some("unavailable".into()));
                DispatchResult {
                    ok: false,
                    command_type: parsed.command_type,
                    action: "error".into(),
                    args: parsed.args,
                    message: Some(msg),
                    error_category: Some("unavailable".into()),
                    requires_async: false,
                }
            }
            "name" => {
                let nick = parsed.args.first().map(|s| s.trim()).unwrap_or("");
                if nick.is_empty() || nick.chars().count() > 32 {
                    let msg = "Nickname must be between 1 and 32 characters.".to_string();
                    self.record_history("name", false, Some("validation_error".into()));
                    return DispatchResult {
                        ok: false,
                        command_type: "name".into(),
                        action: "error".into(),
                        args: parsed.args,
                        message: Some(msg),
                        error_category: Some("validation_error".into()),
                        requires_async: false,
                    };
                }
                self.record_history("name", true, None);
                DispatchResult {
                    ok: true,
                    command_type: "name".into(),
                    action: "set_nickname".into(),
                    args: vec![nick.to_string()],
                    message: Some(format!("Nickname changed to '{nick}'")),
                    error_category: None,
                    requires_async: true,
                }
            }
            "transport" => {
                if let Some(arg) = parsed.args.first() {
                    let norm = match arg.trim().to_ascii_lowercase().as_str() {
                        "ble" | "bt" | "bluetooth" => Some("bluetooth"),
                        "lan" | "wifi" | "wi-fi" | "ethernet" => Some("lan"),
                        "offline" | "local" => Some("offline"),
                        _ => None,
                    };
                    if let Some(valid) = norm {
                        self.record_history("transport", true, None);
                        return DispatchResult {
                            ok: true,
                            command_type: "transport".into(),
                            action: "switch_transport".into(),
                            args: vec![valid.to_string()],
                            message: None,
                            error_category: None,
                            requires_async: true,
                        };
                    }
                    let msg = format!(
                        "Unsupported transport '{arg}'. Valid options: bluetooth, lan, offline."
                    );
                    self.record_history("transport", false, Some("validation_error".into()));
                    return DispatchResult {
                        ok: false,
                        command_type: "transport".into(),
                        action: "error".into(),
                        args: parsed.args,
                        message: Some(msg),
                        error_category: Some("validation_error".into()),
                        requires_async: false,
                    };
                }
                self.record_history("transport", true, None);
                DispatchResult {
                    ok: true,
                    command_type: "transport".into(),
                    action: "show_transport".into(),
                    args: Vec::new(),
                    message: None,
                    error_category: None,
                    requires_async: false,
                }
            }
            "configure" => {
                if let Some(raw_cat) = parsed.args.first() {
                    let cat = raw_cat.trim().to_ascii_lowercase();
                    let valid = matches!(
                        cat.as_str(),
                        "general"
                            | "identity"
                            | "security"
                            | "privacy"
                            | "bluetooth"
                            | "ble"
                            | "network"
                            | "lan"
                            | "wifi"
                            | "notifications"
                            | "messaging"
                            | "appearance"
                            | "theme"
                            | "startup"
                            | "about"
                            | "diagnostics"
                            | "advanced"
                            | "performance"
                    );
                    if !valid {
                        let msg = format!(
                            "Unknown configuration category: '{cat}'. Valid: general, network, bluetooth, appearance."
                        );
                        self.record_history("configure", false, Some("validation_error".into()));
                        return DispatchResult {
                            ok: false,
                            command_type: "configure".into(),
                            action: "error".into(),
                            args: parsed.args,
                            message: Some(msg),
                            error_category: Some("validation_error".into()),
                            requires_async: false,
                        };
                    }
                    self.record_history("configure", true, None);
                    return DispatchResult {
                        ok: true,
                        command_type: "configure".into(),
                        action: "open_settings_category".into(),
                        args: vec![cat],
                        message: None,
                        error_category: None,
                        requires_async: false,
                    };
                }
                self.record_history("configure", true, None);
                DispatchResult {
                    ok: true,
                    command_type: "configure".into(),
                    action: "run_diagnostics".into(),
                    args: Vec::new(),
                    message: None,
                    error_category: None,
                    requires_async: true,
                }
            }
            other => {
                let requires_async = matches!(
                    other,
                    "connect" | "disconnect" | "scan" | "dm" | "large" | "exit" | "initialize_chat"
                );
                let action = match other {
                    "online" => {
                        let raw_l = text.trim().to_ascii_lowercase();
                        if raw_l.starts_with("/peers") || raw_l == "peers" {
                            "open_peers"
                        } else {
                            "list_online"
                        }
                    }
                    "help" => "show_help",
                    "exit" => "quit",
                    "home" => "open_home",
                    "settings" => "open_settings",
                    "edit" => "open_edit_theme",
                    "status" => "show_status",
                    "info" => "show_peer_info",
                    "public" => "switch_public",
                    "clear" => "clear_chat",
                    "connect" => "connect_peer",
                    "disconnect" => "disconnect_peer",
                    "scan" => "scan_peers",
                    "dm" => "send_dm",
                    "large" => "send_large",
                    "initialize_chat" => "initialize_chat",
                    _ => "unknown",
                };
                self.record_history(other, true, None);
                DispatchResult {
                    ok: true,
                    command_type: other.to_string(),
                    action: action.to_string(),
                    args: parsed.args,
                    message: None,
                    error_category: None,
                    requires_async,
                }
            }
        }
    }
}

#[cfg(feature = "python")]
fn spec_to_pydict(py: Python<'_>, s: &CommandSpecRecord) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("name", s.name)?;
    d.set_item("usage", s.usage)?;
    d.set_item("description", s.description)?;
    d.set_item("category", s.category)?;
    d.set_item("arg_type", s.arg_type)?;
    d.set_item("example", s.example)?;
    d.set_item("requires_network", s.requires_network)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (text, slash_only=false))]
pub fn parse_command_raw(py: Python<'_>, text: &str, slash_only: bool) -> PyResult<Py<PyAny>> {
    let parsed = parse_command_inner(text, slash_only);
    let d = PyDict::new(py);
    d.set_item("command_type", parsed.command_type)?;
    d.set_item("raw_input", parsed.raw_input)?;
    d.set_item("args", parsed.args)?;
    d.set_item("error_message", parsed.error_message)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pyfunction]
pub fn get_command_suggestions_raw(py: Python<'_>, prefix: &str) -> PyResult<Py<PyAny>> {
    let list = PyList::empty(py);
    for spec in get_suggestions_inner(prefix) {
        list.append(spec_to_pydict(py, spec)?)?;
    }
    Ok(list.into_any().unbind())
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeCommandEngine {
    #[new]
    #[pyo3(signature = (slash_only=false))]
    pub fn py_new(slash_only: bool) -> Self {
        Self::new_inner(slash_only)
    }

    #[pyo3(signature = (text, slash_only=None))]
    pub fn parse(
        &self,
        py: Python<'_>,
        text: &str,
        slash_only: Option<bool>,
    ) -> PyResult<Py<PyAny>> {
        parse_command_raw(py, text, slash_only.unwrap_or(self.slash_only))
    }

    #[pyo3(signature = (text, offline_mode=false, has_coordinator=true, slash_only=None))]
    pub fn dispatch(
        &mut self,
        py: Python<'_>,
        text: &str,
        offline_mode: bool,
        has_coordinator: bool,
        slash_only: Option<bool>,
    ) -> PyResult<Py<PyAny>> {
        let res = self.dispatch_inner(text, offline_mode, has_coordinator, slash_only);
        let d = PyDict::new(py);
        d.set_item("ok", res.ok)?;
        d.set_item("command_type", res.command_type)?;
        d.set_item("action", res.action)?;
        d.set_item("args", res.args)?;
        d.set_item("message", res.message)?;
        d.set_item("error_category", res.error_category)?;
        d.set_item("requires_async", res.requires_async)?;
        Ok(d.into_any().unbind())
    }

    pub fn get_suggestions(&self, py: Python<'_>, prefix: &str) -> PyResult<Py<PyAny>> {
        get_command_suggestions_raw(py, prefix)
    }

    pub fn get_registry(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        for spec in COMMAND_SPECS {
            list.append(spec_to_pydict(py, spec)?)?;
        }
        Ok(list.into_any().unbind())
    }

    pub fn get_extended_commands(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        for (syntax, cat, desc, example) in EXTENDED_REFERENCE {
            list.append((*syntax, *cat, *desc, *example))?;
        }
        Ok(list.into_any().unbind())
    }

    pub fn get_keyboard_shortcuts(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        for (key, action, desc) in KEYBOARD_SHORTCUTS {
            list.append((*key, *action, *desc))?;
        }
        Ok(list.into_any().unbind())
    }

    pub fn recent_history(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        for rec in &self.history {
            let d = PyDict::new(py);
            d.set_item("command_type", &rec.command_type)?;
            d.set_item("ok", rec.ok)?;
            d.set_item("error_category", rec.error_category.as_deref())?;
            d.set_item("timestamp", rec.timestamp)?;
            list.append(d)?;
        }
        Ok(list.into_any().unbind())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_all_core_commands_and_shorthands() {
        let dm = parse_command_inner("@Bob hello world!", true);
        assert_eq!(dm.command_type, "dm");
        assert_eq!(dm.args, vec!["Bob", "hello world!"]);
        assert!(dm.error_message.is_none());

        let init = parse_command_inner("initialize chat", false);
        assert_eq!(init.command_type, "initialize_chat");

        let slash_dm = parse_command_inner("/dm Alice hi there", true);
        assert_eq!(slash_dm.command_type, "dm");
        assert_eq!(slash_dm.args, vec!["Alice", "hi there"]);

        let missing = parse_command_inner("/connect", true);
        assert_eq!(missing.command_type, "connect");
        assert!(missing.error_message.is_some());

        let non_slash = parse_command_inner("help", true);
        assert_eq!(non_slash.command_type, "unknown");
        assert!(non_slash.error_message.is_some());
    }

    #[test]
    fn test_dispatch_enforces_offline_permissions_and_validation() {
        let mut engine = NativeCommandEngine::new_inner(true);

        let blocked = engine.dispatch_inner("/scan", true, true, None);
        assert!(!blocked.ok);
        assert_eq!(blocked.error_category.as_deref(), Some("permission_denied"));

        let bad_transport = engine.dispatch_inner("/transport carrier-pigeon", false, true, None);
        assert!(!bad_transport.ok);
        assert_eq!(
            bad_transport.error_category.as_deref(),
            Some("validation_error")
        );

        let ok_transport = engine.dispatch_inner("/transport lan", false, true, None);
        assert!(ok_transport.ok);
        assert_eq!(ok_transport.action, "switch_transport");
        assert_eq!(ok_transport.args, vec!["lan"]);

        let long_nick = format!("/name {}", "a".repeat(40));
        let bad_nick = engine.dispatch_inner(&long_nick, false, true, None);
        assert!(!bad_nick.ok);

        let suggestions = get_suggestions_inner("/conf");
        assert!(suggestions.iter().any(|s| s.name == "/configure"));
    }
}
