//! Keyboard and mouse input handling abstractions for `bitchat-tui`.

pub mod keybindings;

pub use keybindings::{
    active_key_for_action, active_shortcut_rows, canonical_key_name, configurable_descriptors,
    default_keybindings_map, format_key_display, is_plain_printable_key, resolve_context_action,
    resolve_global_action, restore_single_keybinding, validate_keybinding_change, ActionContext,
    GlobalAction, KeybindingDescriptor, KEYBINDING_REGISTRY,
};
