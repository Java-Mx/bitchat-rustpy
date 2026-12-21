//! Centralized BitChat Action & Keybinding Registry, context-aware conflict
//! detector, protected-key guard, individual & full default restoration, and
//! Crossterm `KeyEvent` resolver.
//!
//! Single authoritative source consumed by:
//! - Global & screen-contextual action dispatch (`app/actions.rs`)
//! - Interactive keybinding editor in Settings (`ui/screens/settings.rs`)
//! - Active shortcut tables in Help & Commands (`ui/modals/help.rs`, `ui/screens/commands.rs`)
//! - Footer hover/focus tooltips (`ui/components/status_bar.rs`)

use std::collections::BTreeMap;

use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};

/// Scope in which an action's keybinding is active.
/// Used for context-aware conflict detection: `Global` overlaps every context,
/// whereas disjoint screen contexts (e.g. `Peers` vs `Telemetry`) do not collide.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum ActionContext {
    Global,
    Chat,
    Peers,
    Settings,
    Telemetry,
    Commands,
    Dialog,
}

impl ActionContext {
    pub const fn label(self) -> &'static str {
        match self {
            Self::Global => "Global",
            Self::Chat => "Chat",
            Self::Peers => "Peers",
            Self::Settings => "Settings",
            Self::Telemetry => "Telemetry",
            Self::Commands => "Commands",
            Self::Dialog => "Dialog",
        }
    }

    /// Returns true if two contexts can be active simultaneously and therefore
    /// cannot share the same shortcut without conflict.
    pub const fn overlaps(self, other: Self) -> bool {
        matches!(self, Self::Global)
            || matches!(other, Self::Global)
            || (self as u8) == (other as u8)
    }
}

/// Global actions configurable via `config.json::keybindings` or built-in defaults.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum GlobalAction {
    Help,
    EditTheme,
    Settings,
    Peers,
    Telemetry,
    Commands,
    Connect,
    Home,
    Chat,
    ClearChat,
    Quit,
    ScrollUp,
    ScrollDown,
    CommandPalette,
}

/// Authoritative descriptor for a registered BitChat application action.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct KeybindingDescriptor {
    pub action_id: &'static str,
    pub label: &'static str,
    pub default_key: &'static str,
    pub context: ActionContext,
    pub description: &'static str,
    pub global_action: Option<GlobalAction>,
    pub is_destructive: bool,
    pub requires_confirmation: bool,
    pub supports_mouse: bool,
    /// When true, editable inside Settings -> Performance -> Keybinding Editor.
    pub configurable: bool,
}

/// Complete centralized application action & keybinding registry.
pub const KEYBINDING_REGISTRY: &[KeybindingDescriptor] = &[
    // --- Global Application Navigation ---
    KeybindingDescriptor {
        action_id: "help",
        label: "Help",
        default_key: "f1",
        context: ActionContext::Global,
        description: "Open commands and active shortcuts modal",
        global_action: Some(GlobalAction::Help),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "edit_theme",
        label: "Edit Theme",
        default_key: "f2",
        context: ActionContext::Global,
        description: "Open appearance, density, and accent editor",
        global_action: Some(GlobalAction::EditTheme),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "settings",
        label: "Settings",
        default_key: "f3",
        context: ActionContext::Global,
        description: "Open settings and node configuration modal",
        global_action: Some(GlobalAction::Settings),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "peers",
        label: "Peers",
        default_key: "f4",
        context: ActionContext::Global,
        description: "Open peer discovery and connection manager",
        global_action: Some(GlobalAction::Peers),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "telemetry",
        label: "System Telemetry",
        default_key: "f5",
        context: ActionContext::Global,
        description: "Open BLE, Wi-Fi/Network, and LAN diagnostics",
        global_action: Some(GlobalAction::Telemetry),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "commands",
        label: "Commands",
        default_key: "f6",
        context: ActionContext::Global,
        description: "Open slash commands and keyboard shortcuts screen",
        global_action: Some(GlobalAction::Commands),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "connect",
        label: "Connect Transport",
        default_key: "f7",
        context: ActionContext::Global,
        description: "Open transport selector (BLE / LAN / Offline)",
        global_action: Some(GlobalAction::Connect),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "home",
        label: "Dashboard",
        default_key: "f8",
        context: ActionContext::Global,
        description: "Return to BitChat Dashboard Home screen",
        global_action: Some(GlobalAction::Home),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "chat",
        label: "Open Chat",
        default_key: "f9",
        context: ActionContext::Global,
        description: "Switch directly to main Chat conversation",
        global_action: Some(GlobalAction::Chat),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "clear_chat",
        label: "Clear Chat",
        default_key: "ctrl+l",
        context: ActionContext::Chat,
        description: "Clear active conversation history",
        global_action: Some(GlobalAction::ClearChat),
        is_destructive: true,
        requires_confirmation: false,
        supports_mouse: false,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "quit",
        label: "Quit",
        default_key: "ctrl+q",
        context: ActionContext::Global,
        description: "Cleanly stop transport and exit BitChat",
        global_action: Some(GlobalAction::Quit),
        is_destructive: true,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "scroll_up",
        label: "Scroll Up",
        default_key: "pageup",
        context: ActionContext::Global,
        description: "Scroll conversation, settings, or telemetry upward",
        global_action: Some(GlobalAction::ScrollUp),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "scroll_down",
        label: "Scroll Down",
        default_key: "pagedown",
        context: ActionContext::Global,
        description: "Scroll conversation, settings, or telemetry downward",
        global_action: Some(GlobalAction::ScrollDown),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "command_palette",
        label: "Command Palette",
        default_key: "ctrl+shift+p",
        context: ActionContext::Global,
        description: "Open quick action launcher palette",
        global_action: Some(GlobalAction::CommandPalette),
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: false,
    },
    // --- Screen-Contextual Registered Actions (Peers, Settings, Telemetry) ---
    KeybindingDescriptor {
        action_id: "peers_connect",
        label: "Peer: Connect",
        default_key: "c",
        context: ActionContext::Peers,
        description: "Connect to selected peer or focus manual address input",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "peers_disconnect",
        label: "Peer: Disconnect",
        default_key: "d",
        context: ActionContext::Peers,
        description: "Disconnect selected peer",
        global_action: None,
        is_destructive: true,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "peers_refresh",
        label: "Peer: Refresh Scan",
        default_key: "r",
        context: ActionContext::Peers,
        description: "Trigger BLE scan or LAN UDP discovery refresh",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "peers_info",
        label: "Peer: Inspect Info",
        default_key: "i",
        context: ActionContext::Peers,
        description: "Open peer Noise XX & fingerprint diagnostics modal",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "peers_block",
        label: "Peer: Block / Unblock",
        default_key: "b",
        context: ActionContext::Peers,
        description: "Toggle blocked trust state on selected peer",
        global_action: None,
        is_destructive: true,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "telemetry_refresh",
        label: "Telemetry: Refresh",
        default_key: "r",
        context: ActionContext::Telemetry,
        description: "Refresh host Wi-Fi, BLE, LAN, and firewall telemetry",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "telemetry_retry_ble",
        label: "Telemetry: Retry BLE",
        default_key: "b",
        context: ActionContext::Telemetry,
        description: "Retry native Bluetooth LE transport initialization",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "telemetry_retry_lan",
        label: "Telemetry: Retry LAN",
        default_key: "l",
        context: ActionContext::Telemetry,
        description: "Retry native Tokio LAN transport initialization",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "telemetry_export",
        label: "Telemetry: Export JSON",
        default_key: "e",
        context: ActionContext::Telemetry,
        description: "Export sanitized diagnostic report JSON to disk",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: true,
    },
    KeybindingDescriptor {
        action_id: "settings_save",
        label: "Settings: Save",
        default_key: "ctrl+s",
        context: ActionContext::Settings,
        description: "Validate and save Settings changes atomically",
        global_action: None,
        is_destructive: false,
        requires_confirmation: false,
        supports_mouse: true,
        configurable: false,
    },
    KeybindingDescriptor {
        action_id: "settings_reset",
        label: "Settings: Reset",
        default_key: "ctrl+r",
        context: ActionContext::Settings,
        description: "Prompt to reset Settings draft to factory defaults",
        global_action: None,
        is_destructive: true,
        requires_confirmation: true,
        supports_mouse: true,
        configurable: false,
    },
];

/// Return all configurable action descriptors in registry order.
pub fn configurable_descriptors() -> Vec<&'static KeybindingDescriptor> {
    KEYBINDING_REGISTRY
        .iter()
        .filter(|d| d.configurable)
        .collect()
}

/// Keys reserved for essential navigation/editing and emergency exit so users
/// cannot accidentally lock themselves out of BitChat.
const PROTECTED_NAVIGATION_KEYS: &[&str] = &[
    "escape",
    "tab",
    "shift+tab",
    "enter",
    "space",
    "up",
    "down",
    "left",
    "right",
    "backspace",
    "delete",
    "ctrl+c",
];

/// Return the default keybinding map for all configurable actions.
pub fn default_keybindings_map() -> BTreeMap<String, String> {
    let mut map = BTreeMap::new();
    for desc in KEYBINDING_REGISTRY {
        if desc.configurable {
            map.insert(desc.action_id.to_string(), desc.default_key.to_string());
        }
    }
    map
}

/// Restore ONE individual action's keybinding back to its registry default.
pub fn restore_single_keybinding(
    action_id: &str,
    bindings: &mut BTreeMap<String, String>,
) -> Option<&'static str> {
    let desc = KEYBINDING_REGISTRY
        .iter()
        .find(|d| d.action_id == action_id)?;
    bindings.insert(action_id.to_string(), desc.default_key.to_string());
    Some(desc.default_key)
}

/// Resolve the currently active key name for an `action_id` (falling back to registry default).
pub fn active_key_for_action(action_id: &str, keybindings: &BTreeMap<String, String>) -> String {
    if let Some(bound) = keybindings.get(action_id) {
        let trimmed = bound.trim();
        if !trimmed.is_empty() {
            return trimmed.to_ascii_lowercase();
        }
    }
    KEYBINDING_REGISTRY
        .iter()
        .find(|d| d.action_id == action_id)
        .map(|d| d.default_key.to_string())
        .unwrap_or_default()
}

/// Format a canonical key name nicely for UI tables & tooltips (e.g. `"ctrl+q"` -> `"Ctrl+Q"`).
pub fn format_key_display(canon: &str) -> String {
    canon
        .split('+')
        .map(|part| match part.to_ascii_lowercase().as_str() {
            "ctrl" => "Ctrl".to_string(),
            "alt" => "Alt".to_string(),
            "shift" => "Shift".to_string(),
            "pageup" => "PageUp".to_string(),
            "pagedown" => "PageDown".to_string(),
            "escape" => "Esc".to_string(),
            "space" => "Space".to_string(),
            "tab" => "Tab".to_string(),
            "enter" => "Enter".to_string(),
            other if other.starts_with('f') && other.len() <= 3 => other.to_ascii_uppercase(),
            other if other.len() == 1 => other.to_ascii_uppercase(),
            other => {
                let mut chars = other.chars();
                match chars.next() {
                    Some(first) => format!("{}{}", first.to_ascii_uppercase(), chars.as_str()),
                    None => String::new(),
                }
            }
        })
        .collect::<Vec<_>>()
        .join("+")
}

/// Build the complete active shortcut display rows `(key_display, label, description)`
/// reflecting any user customizations plus essential navigation keys.
pub fn active_shortcut_rows(
    keybindings: &BTreeMap<String, String>,
) -> Vec<(String, String, String)> {
    let mut rows = Vec::with_capacity(KEYBINDING_REGISTRY.len() + 3);
    for desc in KEYBINDING_REGISTRY {
        let active = active_key_for_action(desc.action_id, keybindings);
        rows.push((
            format_key_display(&active),
            format!("{} [{}]", desc.label, desc.context.label()),
            desc.description.to_string(),
        ));
    }
    rows.push((
        "Tab / Shift+Tab".to_string(),
        "Cycle Focus [Global]".to_string(),
        "Move focus across sidebar, composer, controls, and buttons".to_string(),
    ));
    rows.push((
        "Enter / Space".to_string(),
        "Activate Control [Global]".to_string(),
        "Trigger the currently focused button, option, or menu item".to_string(),
    ));
    rows.push((
        "Esc".to_string(),
        "Back / Dismiss [Global]".to_string(),
        "Close active modal, cancel input, or return to previous screen".to_string(),
    ));
    rows
}

/// Validate and normalize a candidate keybinding for `action_id` with context-aware
/// conflict detection (Global overlaps every context; disjoint screens do not collide).
pub fn validate_keybinding_change(
    action_id: &str,
    raw_key: &str,
    current_bindings: &BTreeMap<String, String>,
) -> Result<String, String> {
    let normalized = raw_key.trim().to_ascii_lowercase();
    if normalized.is_empty() {
        return Err("Keybinding cannot be empty.".to_string());
    }
    if PROTECTED_NAVIGATION_KEYS.contains(&normalized.as_str()) {
        return Err(format!(
            "'{}' is reserved for essential navigation and cannot be rebound.",
            format_key_display(&normalized)
        ));
    }
    let target_ctx = KEYBINDING_REGISTRY
        .iter()
        .find(|d| d.action_id == action_id)
        .map(|d| d.context)
        .unwrap_or(ActionContext::Global);

    for desc in KEYBINDING_REGISTRY {
        if !desc.configurable || desc.action_id == action_id {
            continue;
        }
        if !target_ctx.overlaps(desc.context) {
            continue;
        }
        let other_key = active_key_for_action(desc.action_id, current_bindings);
        if other_key.eq_ignore_ascii_case(&normalized) {
            return Err(format!(
                "Shortcut '{}' conflicts with '{}' ({}).",
                format_key_display(&normalized),
                desc.label,
                desc.context.label()
            ));
        }
    }
    Ok(normalized)
}

/// Resolve a screen-local contextual action (e.g. `peers_refresh`, `telemetry_retry_ble`)
/// through the centralized registry so user customizations work on screen actions too.
pub fn resolve_context_action(
    key: &KeyEvent,
    keybindings: &BTreeMap<String, String>,
    context: ActionContext,
    input_focused: bool,
) -> Option<&'static str> {
    if input_focused && is_plain_printable_key(key) {
        return None;
    }
    let canon = canonical_key_name(key)?;
    for desc in KEYBINDING_REGISTRY {
        if desc.context == context && desc.global_action.is_none() {
            let active = active_key_for_action(desc.action_id, keybindings);
            if active.eq_ignore_ascii_case(&canon) {
                return Some(desc.action_id);
            }
        }
    }
    None
}

/// Convert a Crossterm `KeyEvent` into the canonical BitChat/Textual key name.
pub fn canonical_key_name(key: &KeyEvent) -> Option<String> {
    let base = match key.code {
        KeyCode::F(n) => format!("f{n}"),
        KeyCode::Up => "up".to_string(),
        KeyCode::Down => "down".to_string(),
        KeyCode::Left => "left".to_string(),
        KeyCode::Right => "right".to_string(),
        KeyCode::Home => "home".to_string(),
        KeyCode::End => "end".to_string(),
        KeyCode::PageUp => "pageup".to_string(),
        KeyCode::PageDown => "pagedown".to_string(),
        KeyCode::Insert => "insert".to_string(),
        KeyCode::Delete => "delete".to_string(),
        KeyCode::Backspace => "backspace".to_string(),
        KeyCode::Tab => "tab".to_string(),
        KeyCode::BackTab => return Some("shift+tab".to_string()),
        KeyCode::Enter => "enter".to_string(),
        KeyCode::Esc => "escape".to_string(),
        KeyCode::Char(' ') => "space".to_string(),
        KeyCode::Char(c) if c.is_ascii_alphanumeric() => c.to_ascii_lowercase().to_string(),
        KeyCode::Char('-') => "minus".to_string(),
        KeyCode::Char('+') => "plus".to_string(),
        KeyCode::Char('=') => "equals".to_string(),
        KeyCode::Char('/') => "slash".to_string(),
        KeyCode::Char('\\') => "backslash".to_string(),
        KeyCode::Char(',') => "comma".to_string(),
        KeyCode::Char('.') => "full_stop".to_string(),
        KeyCode::Char(';') => "semicolon".to_string(),
        KeyCode::Char('\'') => "apostrophe".to_string(),
        KeyCode::Char('`') => "grave_accent".to_string(),
        KeyCode::Char('[') => "left_square_bracket".to_string(),
        KeyCode::Char(']') => "right_square_bracket".to_string(),
        _ => return None,
    };

    let mut parts: Vec<&str> = Vec::with_capacity(4);
    if key.modifiers.contains(KeyModifiers::CONTROL) {
        parts.push("ctrl");
    }
    if key.modifiers.contains(KeyModifiers::ALT) {
        parts.push("alt");
    }
    let is_plain_alpha = matches!(key.code, KeyCode::Char(c) if c.is_ascii_alphabetic());
    if key.modifiers.contains(KeyModifiers::SHIFT)
        && (!is_plain_alpha
            || key.modifiers.contains(KeyModifiers::CONTROL)
            || key.modifiers.contains(KeyModifiers::ALT))
    {
        parts.push("shift");
    }
    parts.push(&base);
    Some(parts.join("+"))
}

/// Returns true if a key event is a plain printable character that should NEVER
/// steal typing when a text input field is focused.
pub fn is_plain_printable_key(key: &KeyEvent) -> bool {
    if key.modifiers.contains(KeyModifiers::CONTROL) || key.modifiers.contains(KeyModifiers::ALT) {
        return false;
    }
    matches!(key.code, KeyCode::Char(_))
}

/// Resolve a key event against active user keybindings + built-in safety bindings.
pub fn resolve_global_action(
    key: &KeyEvent,
    keybindings: &BTreeMap<String, String>,
    input_focused: bool,
) -> Option<GlobalAction> {
    let canon = canonical_key_name(key)?;

    // Always-available hardwired safety shortcuts
    if canon == "ctrl+c" {
        return Some(GlobalAction::Quit);
    }
    if canon == "ctrl+shift+p" {
        return Some(GlobalAction::CommandPalette);
    }

    // Never let single printable characters hijack text input fields
    if input_focused && is_plain_printable_key(key) {
        return None;
    }

    for desc in KEYBINDING_REGISTRY {
        let Some(action) = desc.global_action else {
            continue;
        };
        if !desc.configurable {
            continue;
        }
        let active = active_key_for_action(desc.action_id, keybindings);
        if active.eq_ignore_ascii_case(&canon) {
            return Some(action);
        }
    }

    None
}
