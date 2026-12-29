//! Pure state transition & action dispatcher for `bitchat-tui`.
//!
//! All keyboard events, mouse click/hover/scroll events, and asynchronous
//! `BackendEvent`s flow through this module, mutating `AppState` deterministically
//! and returning zero or more `BackendRequest`s for `TuiBackendClient`.

use _bitchat_core::application::session::PUBLIC_CHANNEL;
use _bitchat_core::commands::EXTENDED_REFERENCE;
use _bitchat_core::connect::TransportKind;
use _bitchat_core::peers::PeerLifecycleState;
use _bitchat_core::settings::{validate_settings, SaveState};
use _bitchat_core::updates::UpdateStatus;
use crossterm::event::{KeyCode, KeyEvent, KeyEventKind, KeyModifiers, MouseEvent, MouseEventKind};

use crate::app::state::{
    AppState, ChatFocus, CommandPaletteState, CommandsFocus, ConnectionModalState,
    EditThemeModalState, InlineKind, Modal, PeerInfoModalState, PeersFocus, Screen, SettingsFocus,
    SettingsScreenState, TelemetryFocus, TransportErrorModalState, UnsavedChangesTarget,
    SETTINGS_CATEGORIES,
};
use crate::backend::{BackendEvent, BackendRequest};
use crate::input::{
    active_shortcut_rows, canonical_key_name, configurable_descriptors, default_keybindings_map,
    resolve_context_action, resolve_global_action, restore_single_keybinding,
    validate_keybinding_change, ActionContext, GlobalAction,
};
use crate::ui::components::status_bar::STATUS_ACTION_IDS;
use crate::ui::layout::rect_contains;
use crate::ui::modals::command_palette::filtered_palette_entries;
use crate::ui::modals::connection::CONN_OPTIONS;
use crate::ui::modals::help::help_total_rows;
use crate::ui::screens::home::HOME_MENU_ITEMS;
use crate::ui::screens::peers::PEERS_BUTTON_IDS;
use crate::ui::screens::telemetry::TELEMETRY_BUTTON_IDS;
use crate::ui::theme::{ACCENT_CHOICES, BASE_THEME_CHOICES};

/// Handle one keyboard event and return any backend requests to dispatch.
pub fn handle_key_event(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if key.kind == KeyEventKind::Release {
        return Vec::new();
    }

    // 0. If interactive keybinding capture is active in Settings, intercept BEFORE global bindings!
    if matches!(state.modal, Some(Modal::Settings))
        && state.settings_state.capturing_keybinding.is_some()
    {
        return handle_keybinding_capture(state, key);
    }

    // 1. Check centralized global actions (Ctrl+C, Ctrl+Shift+P, F1-F7, Ctrl+Q, Ctrl+L, PgUp/PgDn, custom keys)
    let input_focused = state.is_text_input_focused();
    if let Some(action) = resolve_global_action(&key, &state.settings.keybindings, input_focused) {
        return handle_global_action(state, action);
    }

    // 2. If a modal is open, route directly to the modal handler
    if state.modal.is_some() {
        return handle_modal_key(state, key);
    }

    // 3. Otherwise route to active screen
    match state.screen {
        Screen::Home => handle_home_key(state, key),
        Screen::Chat => handle_chat_key(state, key),
        Screen::Peers => handle_peers_key(state, key),
        Screen::Commands => handle_commands_key(state, key),
        Screen::Telemetry => handle_telemetry_key(state, key),
    }
}

/// Handle mouse click, hover, and scroll events using exact hitboxes from the last render.
pub fn handle_mouse_event(state: &mut AppState, mouse: MouseEvent) -> Vec<BackendRequest> {
    let col = mouse.column;
    let row = mouse.row;

    match mouse.kind {
        MouseEventKind::Moved => {
            state.hover_pos = Some((col, row));
            if state.modal.is_none() && state.screen == Screen::Chat {
                state.hovered_status_action = state
                    .hit_map
                    .status_buttons
                    .iter()
                    .find(|(rect, _)| rect_contains(*rect, col, row))
                    .map(|(_, id)| *id);
                state.autocomplete_hovered = state
                    .hit_map
                    .autocomplete_rows
                    .iter()
                    .find(|(rect, _)| rect_contains(*rect, col, row))
                    .map(|(_, idx)| *idx);
            } else {
                state.hovered_status_action = None;
                state.autocomplete_hovered = None;
            }
            if state.modal.is_none() && state.screen == Screen::Home {
                if let Some((_, idx)) = state
                    .hit_map
                    .home_items
                    .iter()
                    .find(|(rect, _)| rect_contains(*rect, col, row))
                {
                    state.home_selected = *idx;
                }
            }
            if let Some(Modal::Connection(ref mut cm)) = state.modal {
                if !cm.is_connecting {
                    if let Some((_, idx)) = state
                        .hit_map
                        .conn_items
                        .iter()
                        .find(|(rect, _)| rect_contains(*rect, col, row))
                    {
                        cm.selected_index = *idx;
                    }
                }
            }
            Vec::new()
        }
        MouseEventKind::ScrollUp => {
            if let Some(ref mut modal) = state.modal {
                match modal {
                    Modal::Help {
                        scroll, selected, ..
                    } => {
                        *scroll = scroll.saturating_sub(2);
                        *selected = selected.saturating_sub(2);
                    }
                    Modal::Settings => {
                        state.settings_state.follow_focus = false;
                        state.settings_state.scroll_offset =
                            state.settings_state.scroll_offset.saturating_sub(2);
                    }
                    _ => {}
                }
                return Vec::new();
            }
            match state.screen {
                Screen::Chat => {
                    if !state.autocomplete_items.is_empty()
                        && state
                            .hit_map
                            .autocomplete_area
                            .is_some_and(|r| rect_contains(r, col, row))
                    {
                        state.autocomplete_selected = state.autocomplete_selected.saturating_sub(1);
                        state.autocomplete_scroll = state.autocomplete_scroll.saturating_sub(1);
                    } else {
                        state.chat_scroll_from_bottom =
                            state.chat_scroll_from_bottom.saturating_add(3);
                    }
                }
                Screen::Peers => {
                    state.peers_follow_focus = false;
                    state.peers_scroll = state.peers_scroll.saturating_sub(2);
                }
                Screen::Commands => {
                    if state.commands_focus == CommandsFocus::ShortcutsTable {
                        state.shortcuts_follow_focus = false;
                        state.shortcuts_scroll = state.shortcuts_scroll.saturating_sub(2);
                    } else {
                        state.commands_follow_focus = false;
                        state.commands_scroll = state.commands_scroll.saturating_sub(2);
                    }
                }
                Screen::Telemetry => {
                    state.telemetry_scroll = state.telemetry_scroll.saturating_sub(2);
                }
                _ => {}
            }
            Vec::new()
        }
        MouseEventKind::ScrollDown => {
            let help_max = help_total_rows(state).saturating_sub(1);
            if let Some(ref mut modal) = state.modal {
                match modal {
                    Modal::Help {
                        scroll, selected, ..
                    } => {
                        *scroll = (*scroll + 2).min(help_max);
                        *selected = (*selected + 2).min(help_max);
                    }
                    Modal::Settings => {
                        state.settings_state.follow_focus = false;
                        state.settings_state.scroll_offset =
                            state.settings_state.scroll_offset.saturating_add(2);
                    }
                    _ => {}
                }
                return Vec::new();
            }
            match state.screen {
                Screen::Chat => {
                    if !state.autocomplete_items.is_empty()
                        && state
                            .hit_map
                            .autocomplete_area
                            .is_some_and(|r| rect_contains(r, col, row))
                    {
                        let max_idx = state.autocomplete_items.len().saturating_sub(1);
                        state.autocomplete_selected =
                            (state.autocomplete_selected + 1).min(max_idx);
                        state.autocomplete_scroll = (state.autocomplete_scroll + 1).min(max_idx);
                    } else {
                        state.chat_scroll_from_bottom =
                            state.chat_scroll_from_bottom.saturating_sub(3);
                    }
                }
                Screen::Peers => {
                    state.peers_follow_focus = false;
                    state.peers_scroll = state.peers_scroll.saturating_add(2);
                }
                Screen::Commands => {
                    if state.commands_focus == CommandsFocus::ShortcutsTable {
                        state.shortcuts_follow_focus = false;
                        state.shortcuts_scroll = state.shortcuts_scroll.saturating_add(2);
                    } else {
                        state.commands_follow_focus = false;
                        state.commands_scroll = state.commands_scroll.saturating_add(2);
                    }
                }
                Screen::Telemetry => {
                    state.telemetry_scroll = state.telemetry_scroll.saturating_add(2);
                }
                _ => {}
            }
            Vec::new()
        }
        MouseEventKind::Down(crossterm::event::MouseButton::Left) => {
            // 1. Modal hitboxes first (modals intercept all clicks)
            if let Some(modal) = state.modal.clone() {
                match modal {
                    Modal::Connection(cm) => {
                        if !cm.is_connecting {
                            let items = state.hit_map.conn_items.clone();
                            for (rect, idx) in items {
                                if rect_contains(rect, col, row) {
                                    return activate_connection_option(state, idx);
                                }
                            }
                        }
                    }
                    Modal::Settings => {
                        let cats = state.hit_map.settings_categories.clone();
                        for (rect, idx) in cats {
                            if rect_contains(rect, col, row) {
                                state.settings_state.focus = SettingsFocus::Categories;
                                return select_settings_category(state, idx);
                            }
                        }
                        // Check inline per-action [ Reset ] buttons BEFORE row capture
                        let kb_resets = state.hit_map.settings_kb_reset_btns.clone();
                        for (rect, kb_idx) in kb_resets {
                            if rect_contains(rect, col, row) {
                                state.settings_state.focus = SettingsFocus::Fields;
                                state.settings_state.field_index = 1 + kb_idx;
                                state.settings_state.capturing_keybinding = None;
                                return reset_single_keybinding_by_index(state, kb_idx);
                            }
                        }
                        let fields = state.hit_map.settings_fields.clone();
                        for (rect, field_idx, opt_idx) in fields {
                            if rect_contains(rect, col, row) {
                                state.settings_state.focus = SettingsFocus::Fields;
                                state.settings_state.field_index = field_idx;
                                state.settings_state.editing_field = false;
                                state.settings_state.capturing_keybinding = None;
                                if let Some(opt_i) = opt_idx {
                                    return select_settings_radio_option(state, field_idx, opt_i);
                                }
                                return activate_settings_field(state);
                            }
                        }
                        let footer = state.hit_map.settings_footer.clone();
                        for (rect, idx) in footer {
                            if rect_contains(rect, col, row) {
                                state.settings_state.focus = SettingsFocus::Footer;
                                state.settings_state.footer_index = idx;
                                state.settings_state.editing_field = false;
                                state.settings_state.capturing_keybinding = None;
                                return activate_settings_footer(state, idx);
                            }
                        }
                    }
                    Modal::Help { scroll, .. } => {
                        if let Some(btn) = state.hit_map.help_close_btn {
                            if rect_contains(btn, col, row) {
                                close_modal_restore_focus(state);
                                return Vec::new();
                            }
                        }
                        let rows = state.hit_map.help_rows.clone();
                        for (rect, idx) in rows {
                            if rect_contains(rect, col, row) {
                                state.modal = Some(Modal::Help {
                                    scroll,
                                    selected: idx,
                                    close_focused: false,
                                });
                                return Vec::new();
                            }
                        }
                    }
                    Modal::EditTheme(mut et) => {
                        let rows = state.hit_map.edit_theme_rows.clone();
                        for (rect, row_idx) in rows {
                            if rect_contains(rect, col, row) {
                                et.selected_row = row_idx;
                                adjust_edit_theme(state, &mut et, 1);
                                state.modal = Some(Modal::EditTheme(et));
                                return Vec::new();
                            }
                        }
                        let footer = state.hit_map.edit_theme_footer.clone();
                        for (rect, btn_idx) in footer {
                            if rect_contains(rect, col, row) {
                                et.selected_row = 4;
                                et.footer_index = btn_idx;
                                return activate_edit_theme_footer(state, et, btn_idx);
                            }
                        }
                    }
                    Modal::UnsavedChanges { target, .. } => {
                        let btns = state.hit_map.unsaved_buttons.clone();
                        for (rect, btn_idx) in btns {
                            if rect_contains(rect, col, row) {
                                return activate_unsaved_changes_button(state, target, btn_idx);
                            }
                        }
                    }
                    Modal::ConfirmReset { .. } => {
                        let btns = state.hit_map.confirm_reset_buttons.clone();
                        for (rect, btn_idx) in btns {
                            if rect_contains(rect, col, row) {
                                return activate_confirm_reset_button(state, btn_idx);
                            }
                        }
                    }
                    Modal::PeerInfo(pm) => {
                        let btns = state.hit_map.peer_info_buttons.clone();
                        for (rect, btn_idx) in btns {
                            if rect_contains(rect, col, row) {
                                return activate_peer_info_action(state, pm, btn_idx);
                            }
                        }
                    }
                    Modal::TransportError(te) => {
                        let btns = state.hit_map.ble_error_buttons.clone();
                        for (rect, btn_idx) in btns {
                            if rect_contains(rect, col, row) {
                                return activate_transport_error_action(state, te, btn_idx);
                            }
                        }
                    }
                    Modal::CommandPalette(cp) => {
                        let rows = state.hit_map.palette_rows.clone();
                        for (rect, idx) in rows {
                            if rect_contains(rect, col, row) {
                                let items = filtered_palette_entries(&cp.query);
                                state.modal = None;
                                if let Some((id, _, _)) = items.get(idx) {
                                    return run_palette_action(state, id);
                                }
                                return Vec::new();
                            }
                        }
                    }
                }
                return Vec::new();
            }

            // 2. Active full-screen hitboxes
            match state.screen {
                Screen::Home => {
                    let items = state.hit_map.home_items.clone();
                    for (rect, idx) in items {
                        if rect_contains(rect, col, row) {
                            state.home_selected = idx;
                            return activate_home_item(state, idx);
                        }
                    }
                }
                Screen::Chat => {
                    // Check autocomplete overlay rows first
                    let ac_rows = state.hit_map.autocomplete_rows.clone();
                    for (rect, idx) in ac_rows {
                        if rect_contains(rect, col, row) {
                            state.autocomplete_selected = idx;
                            return activate_selected_autocomplete(state);
                        }
                    }
                    let btns = state.hit_map.status_buttons.clone();
                    for (rect, action_id) in btns {
                        if rect_contains(rect, col, row) {
                            return trigger_named_action(state, action_id);
                        }
                    }
                    let rows = state.hit_map.sidebar_rows.clone();
                    for (rect, idx) in rows {
                        if rect_contains(rect, col, row) {
                            state.chat_focus = ChatFocus::Sidebar;
                            state.sidebar_selected = idx;
                            return activate_sidebar_selection(state);
                        }
                    }
                    if let Some(comp) = state.hit_map.composer_area {
                        if rect_contains(comp, col, row) {
                            state.chat_focus = ChatFocus::Composer;
                        }
                    }
                }
                Screen::Peers => {
                    let footer = state.hit_map.peers_footer.clone();
                    for (rect, action_id) in footer {
                        if rect_contains(rect, col, row) {
                            return activate_peers_action(state, action_id);
                        }
                    }
                    if let Some(inp) = state.hit_map.peers_input_area {
                        if rect_contains(inp, col, row) {
                            state.peers_focus = PeersFocus::ManualInput;
                            state.peers_input_focused = true;
                            return Vec::new();
                        }
                    }
                    let rows = state.hit_map.peers_rows.clone();
                    for (rect, idx) in rows {
                        if rect_contains(rect, col, row) {
                            state.peers_focus = PeersFocus::List;
                            state.peers_input_focused = false;
                            state.peers_selected = idx;
                            return Vec::new();
                        }
                    }
                }
                Screen::Commands => {
                    let btns = state.hit_map.commands_footer.clone();
                    for (rect, id) in btns {
                        if rect_contains(rect, col, row) {
                            return activate_commands_footer(state, id);
                        }
                    }
                    let cmd_rows = state.hit_map.commands_cmd_rows.clone();
                    for (rect, idx) in cmd_rows {
                        if rect_contains(rect, col, row) {
                            state.commands_focus = CommandsFocus::CommandsTable;
                            state.commands_active_table = 0;
                            state.commands_selected = idx;
                            return Vec::new();
                        }
                    }
                    let kb_rows = state.hit_map.commands_kb_rows.clone();
                    for (rect, idx) in kb_rows {
                        if rect_contains(rect, col, row) {
                            state.commands_focus = CommandsFocus::ShortcutsTable;
                            state.commands_active_table = 1;
                            state.shortcuts_selected = idx;
                            return Vec::new();
                        }
                    }
                }
                Screen::Telemetry => {
                    let btns = state.hit_map.telemetry_footer.clone();
                    for (rect, id) in btns {
                        if rect_contains(rect, col, row) {
                            return activate_telemetry_action(state, id);
                        }
                    }
                    let toggles = state.hit_map.telemetry_toggles.clone();
                    for rect in toggles {
                        if rect_contains(rect, col, row) {
                            state.telemetry_show_details = !state.telemetry_show_details;
                            return Vec::new();
                        }
                    }
                }
            }
            Vec::new()
        }
        _ => Vec::new(),
    }
}

/// Apply an asynchronous `BackendEvent` into `AppState`.
pub fn handle_backend_event(state: &mut AppState, event: BackendEvent) -> Vec<BackendRequest> {
    match event {
        BackendEvent::Snapshot(snap) => {
            state.apply_snapshot(*snap);
            Vec::new()
        }
        BackendEvent::Notices(notices) => {
            state.apply_notices(notices);
            Vec::new()
        }
        BackendEvent::TransportResult {
            requested,
            result,
            navigate_to_chat,
        } => {
            match result {
                Ok(msg) => {
                    state.active_transport = requested;
                    let lower = msg.to_ascii_lowercase();
                    let is_ble_central_only = requested == TransportKind::Bluetooth
                        && (lower.contains("central-only")
                            || lower.contains("peripheral unavailable"));
                    if is_ble_central_only {
                        let friendly = "BLE Central-only mode active — Windows could not start GATT advertising. Device discovery may still work in Central mode.";
                        state.push_inline(InlineKind::System, friendly);
                        state.push_toast("warning", "Bluetooth Notice", friendly);
                    } else if requested == TransportKind::Bluetooth && lower.contains("unavailable")
                    {
                        state.push_inline(InlineKind::Error, msg.clone());
                        state.push_toast("error", "Bluetooth Unavailable", msg);
                    } else {
                        state.push_inline(InlineKind::System, msg.clone());
                        state.push_toast("success", "Transport Ready", msg);
                    }
                    if matches!(state.modal, Some(Modal::Connection(_))) {
                        state.modal = None;
                    }
                    if navigate_to_chat {
                        navigate_to(state, Screen::Chat);
                    }
                    state.telemetry_status_banner = Some(format!(
                        "Transport {} initialized.",
                        requested.as_str().to_uppercase()
                    ));
                    if state.settings_state.save_state == SaveState::AllChangesSaved {
                        state.settings_state.status_message = None;
                    }
                }
                Err(err) => {
                    if matches!(state.modal, Some(Modal::Connection(_))) {
                        state.modal = None;
                    }
                    let title = match requested {
                        TransportKind::Lan => "! LAN / Network Transport Error".to_string(),
                        TransportKind::Bluetooth => "! Bluetooth Transport Error".to_string(),
                        TransportKind::Offline => "! Transport Error".to_string(),
                    };
                    state.modal = Some(Modal::TransportError(TransportErrorModalState {
                        transport: requested,
                        title,
                        error_message: err.clone(),
                        details: state.ble_telemetry.peripheral_error.clone(),
                        bluetooth_available: state.ble_telemetry.adapter_present,
                        central_active: state.ble_telemetry.scanning_active,
                        peripheral_failure: state.ble_telemetry.peripheral_failed,
                        selected_action: 0,
                    }));
                    state.push_toast("error", "Transport Failed", err);
                }
            }
            Vec::new()
        }
        BackendEvent::ScanResult(res) => {
            match res {
                Ok(msg) => {
                    state.peers_status_banner = Some(msg.clone());
                    state.push_toast("info", "Discovery", msg);
                }
                Err(err) => {
                    state.peers_status_banner = Some(err.clone());
                    state.push_toast("warning", "Discovery Unavailable", err);
                }
            }
            Vec::new()
        }
        BackendEvent::ConnectPeerResult { target, result } => {
            match result {
                Ok(msg) => {
                    state.peers_status_banner = Some(msg.clone());
                    state.push_inline(InlineKind::System, msg.clone());
                    state.push_toast("success", format!("Connected {target}"), msg);
                }
                Err(err) => {
                    state.peers_status_banner = Some(format!("Connect failed: {err}"));
                    state.push_inline(
                        InlineKind::Error,
                        format!("Connect failed ({target}): {err}"),
                    );
                    state.push_toast("error", "Connection Failed", err);
                }
            }
            Vec::new()
        }
        BackendEvent::DisconnectPeerResult(res) => {
            match res {
                Ok(msg) => {
                    state.peers_status_banner = Some(msg.clone());
                    state.push_inline(InlineKind::System, msg.clone());
                    state.push_toast("info", "Disconnected", msg);
                }
                Err(err) => state.push_toast("error", "Disconnect Error", err),
            }
            Vec::new()
        }
        BackendEvent::MessageSent(res) => {
            match res {
                Ok(msg) => {
                    if msg.conversation == state.active_conversation {
                        state.chat_scroll_from_bottom = 0;
                    }
                }
                Err(err) => {
                    state.push_inline(InlineKind::Error, err.clone());
                    state.push_toast("error", "Send Failed", err);
                }
            }
            Vec::new()
        }
        BackendEvent::ConversationLoaded {
            conversation,
            messages,
        } => {
            state.active_conversation = conversation;
            state.messages = messages;
            state.chat_scroll_from_bottom = 0;
            Vec::new()
        }
        BackendEvent::CommandExecuted(res) => match res {
            Ok(outcome) => {
                if let Some(fb) = outcome.feedback {
                    let kind = if outcome.dispatch.ok {
                        InlineKind::System
                    } else {
                        InlineKind::Error
                    };
                    state.push_inline(kind, fb);
                }
                if outcome.clear_active_chat {
                    state
                        .inline_entries
                        .retain(|e| e.conversation != state.active_conversation);
                }
                if outcome.should_quit {
                    state.should_quit = true;
                    state.quit_reason = "command_quit".to_string();
                    return Vec::new();
                }
                if let Some(nav) = outcome.navigate_to {
                    return match nav.as_str() {
                        "peers" => {
                            navigate_to(state, Screen::Peers);
                            vec![BackendRequest::RefreshSnapshot]
                        }
                        "settings" => {
                            let cat_idx = outcome
                                .dispatch
                                .args
                                .first()
                                .map(|c| normalize_settings_category_idx(c))
                                .unwrap_or(0);
                            open_settings_modal(state, cat_idx)
                        }
                        "theme_editor" => {
                            open_edit_theme_modal(state);
                            Vec::new()
                        }
                        "telemetry" => open_telemetry_screen(state),
                        "commands" => {
                            navigate_to(state, Screen::Commands);
                            Vec::new()
                        }
                        "home" => {
                            navigate_to(state, Screen::Home);
                            Vec::new()
                        }
                        _ => Vec::new(),
                    };
                }
                Vec::new()
            }
            Err(err) => {
                state.push_inline(InlineKind::Error, err.clone());
                state.push_toast("error", "Command Error", err);
                Vec::new()
            }
        },
        BackendEvent::SettingsSaved(res) => match res {
            Ok(saved) => {
                state.settings = saved.clone();
                state.nickname = saved.nickname.clone();
                state.clear_theme_preview();
                state.settings_state.initial_committed = saved.clone();
                state.settings_state.draft = saved;
                state.settings_state.save_state = SaveState::AllChangesSaved;
                // Section 8 Mandatory Rule: NO redundant save subtitle beneath `✓ ALL CHANGES SAVED`!
                state.settings_state.status_message = None;
                if matches!(state.modal, Some(Modal::EditTheme(_))) {
                    state.modal = None;
                }
                Vec::new()
            }
            Err(err) => {
                state.settings_state.save_state = SaveState::ValidationError;
                state.settings_state.status_message = Some(err.clone());
                if let Some(Modal::EditTheme(ref mut et)) = state.modal {
                    et.save_state = SaveState::SaveFailed;
                    et.hint = Some(err.clone());
                }
                state.push_toast("error", "Settings Error", err);
                Vec::new()
            }
        },
        BackendEvent::SettingsReset(defaults) => {
            state.settings_state.draft = defaults.clone();
            state.settings_state.save_state = if state.settings_state.is_dirty() {
                SaveState::UnsavedChanges
            } else {
                SaveState::AllChangesSaved
            };
            state.settings_state.status_message = if state.settings_state.is_dirty() {
                Some("Defaults loaded into draft. Select Save to persist.".to_string())
            } else {
                None
            };
            state.preview_base_theme = Some(defaults.base_theme);
            state.preview_accent = Some(defaults.accent);
            state.preview_density = Some(defaults.density);
            state.preview_show_timestamps = Some(defaults.show_timestamps);
            Vec::new()
        }
        BackendEvent::PeerVerified(res) => {
            match res {
                Ok(msg) => {
                    state.push_inline(InlineKind::Security, msg.clone());
                    state.push_toast("success", "Peer Verified", msg);
                }
                Err(err) => state.push_toast("error", "Verification Failed", err),
            }
            Vec::new()
        }
        BackendEvent::PeerBlockUpdated(res) => {
            match res {
                Ok(msg) => {
                    state.push_inline(InlineKind::Security, msg.clone());
                    state.push_toast("warning", "Peer Trust Updated", msg);
                }
                Err(err) => state.push_toast("error", "Peer Action Failed", err),
            }
            Vec::new()
        }
        BackendEvent::BleDiagnostics(diag) => {
            let diag = *diag;
            state.ble_telemetry = diag.telemetry.clone();
            state.ble_summary = diag.summary.clone();
            state.ble_probe = Some(diag);
            state.telemetry_status_banner = Some("Bluetooth diagnostics refreshed.".to_string());
            if state.settings_state.save_state == SaveState::AllChangesSaved {
                state.settings_state.status_message = None;
            }
            Vec::new()
        }
        BackendEvent::NetworkDiagnostics(diag) => {
            state.network_diag = Some(*diag);
            state.telemetry_status_banner =
                Some("Host network & firewall diagnostics refreshed.".to_string());
            if state.settings_state.save_state == SaveState::AllChangesSaved {
                state.settings_state.status_message = None;
            }
            Vec::new()
        }
        BackendEvent::DiagnosticsExported(res) => {
            match res {
                Ok(path) => {
                    state.last_export_path = Some(path.clone());
                    let msg = format!("Exported sanitized report to {}", path.display());
                    state.telemetry_status_banner = Some(msg.clone());
                    state.push_toast("success", "Diagnostics Exported", msg);
                }
                Err(err) => {
                    state.telemetry_status_banner = Some(format!("Export failed: {err}"));
                    state.push_toast("error", "Export Failed", err);
                }
            }
            Vec::new()
        }
        BackendEvent::StartupStatus(res) => {
            match res {
                Ok(st) => {
                    state.startup_enabled = st.enabled;
                    state.startup_detail = st.detail.clone();
                    state.settings_state.startup_enabled = st.enabled;
                    state.settings_state.startup_initial = st.enabled;
                }
                Err(err) => {
                    state.startup_detail = err;
                }
            }
            Vec::new()
        }
        BackendEvent::PathStatus(res) => {
            match res {
                Ok(st) => {
                    let prev_enabled = state.path_status.enabled;
                    let changed =
                        state.path_status.install_mode != "unknown" && prev_enabled != st.enabled;
                    state.settings_state.path_enabled = st.enabled;
                    state.settings_state.path_initial = st.enabled;
                    state.settings_state.path_supported = st.supported;
                    state.settings_state.path_managed_by_os = st.managed_by_os;
                    if changed {
                        state.push_toast("info", "CLI PATH Updated", st.detail.clone());
                    }
                    state.path_status = st;
                }
                Err(err) => {
                    state.path_status.detail = err.clone();
                    state.push_toast("warning", "PATH Integration", err);
                }
            }
            Vec::new()
        }
        BackendEvent::FirewallRepair(outcome) => {
            let sev = if outcome.succeeded {
                "success"
            } else {
                "warning"
            };
            state.push_toast(sev, "Windows Firewall", outcome.message);
            Vec::new()
        }
        BackendEvent::UpdateSnapshotLoaded {
            snapshot,
            notify_user,
        } => {
            state.update_busy = false;
            let snap = *snapshot;
            let should_toast = notify_user
                || (snap.update_available && state.settings.update_notify && !snap.from_cache);
            if should_toast {
                match snap.status {
                    UpdateStatus::UpdateAvailable => {
                        let ver = snap.latest_version.as_deref().unwrap_or("newer");
                        state.push_toast(
                            "info",
                            "Update Available",
                            format!("BitChat v{ver} is available. Open Settings -> Updates."),
                        );
                    }
                    UpdateStatus::UpToDate => {
                        state.push_toast(
                            "success",
                            "Updates",
                            format!("BitChat v{} is up to date.", snap.current_version),
                        );
                    }
                    UpdateStatus::InstallationPending => {
                        state.push_toast("success", "Update Verified", snap.guided_action.clone());
                    }
                    UpdateStatus::VerificationFailed | UpdateStatus::DownloadFailed => {
                        state.push_toast(
                            "error",
                            "Update Error",
                            snap.error_message.clone().unwrap_or_else(|| {
                                "Update verification or download failed.".to_string()
                            }),
                        );
                    }
                    UpdateStatus::RateLimited | UpdateStatus::Offline => {
                        state.push_toast(
                            "warning",
                            "Update Check",
                            snap.error_message
                                .clone()
                                .unwrap_or_else(|| snap.status.label().to_string()),
                        );
                    }
                    UpdateStatus::UnsupportedInstallMethod => {
                        state.push_toast("info", "Upgrade Guidance", snap.guided_action.clone());
                    }
                    _ => {}
                }
            }
            state.update_snapshot = snap;
            Vec::new()
        }
    }
}

fn navigate_to(state: &mut AppState, target: Screen) {
    if state.screen != target {
        state.previous_screen = state.screen;
        state.screen = target;
        state.hovered_status_action = None;
        state.autocomplete_hovered = None;
    }
}

fn open_modal_save_focus(state: &mut AppState, modal: Modal) {
    if state.modal.is_none() && state.screen == Screen::Chat {
        state.saved_chat_focus = Some(state.chat_focus);
    }
    state.modal = Some(modal);
}

fn close_modal_restore_focus(state: &mut AppState) {
    state.modal = None;
    if state.screen == Screen::Chat {
        if let Some(prev_focus) = state.saved_chat_focus.take() {
            state.chat_focus = prev_focus;
        }
    } else {
        state.saved_chat_focus = None;
    }
}

fn handle_global_action(state: &mut AppState, action: GlobalAction) -> Vec<BackendRequest> {
    match action {
        GlobalAction::Quit => {
            state.should_quit = true;
            state.quit_reason = "user_quit".to_string();
            Vec::new()
        }
        GlobalAction::CommandPalette => {
            if matches!(state.modal, Some(Modal::CommandPalette(_))) {
                close_modal_restore_focus(state);
            } else {
                open_modal_save_focus(
                    state,
                    Modal::CommandPalette(CommandPaletteState {
                        query: String::new(),
                        selected_index: 0,
                    }),
                );
            }
            Vec::new()
        }
        GlobalAction::Help => {
            if matches!(state.modal, Some(Modal::Help { .. })) {
                close_modal_restore_focus(state);
            } else {
                open_modal_save_focus(
                    state,
                    Modal::Help {
                        scroll: 0,
                        selected: 0,
                        close_focused: false,
                    },
                );
            }
            Vec::new()
        }
        GlobalAction::EditTheme => {
            if matches!(state.modal, Some(Modal::EditTheme(_))) {
                attempt_close_edit_theme(state);
            } else {
                open_edit_theme_modal(state);
            }
            Vec::new()
        }
        GlobalAction::Settings => {
            if matches!(state.modal, Some(Modal::Settings)) {
                attempt_close_settings(state);
                Vec::new()
            } else {
                open_settings_modal(state, 0)
            }
        }
        GlobalAction::Peers => {
            close_modal_restore_focus(state);
            if state.screen == Screen::Peers {
                navigate_to(state, Screen::Chat);
            } else {
                navigate_to(state, Screen::Peers);
            }
            vec![BackendRequest::RefreshSnapshot]
        }
        GlobalAction::Telemetry => {
            close_modal_restore_focus(state);
            open_telemetry_screen(state)
        }
        GlobalAction::Commands => {
            close_modal_restore_focus(state);
            navigate_to(state, Screen::Commands);
            Vec::new()
        }
        GlobalAction::Connect => {
            open_modal_save_focus(state, Modal::Connection(ConnectionModalState::default()));
            Vec::new()
        }
        GlobalAction::Home => {
            close_modal_restore_focus(state);
            navigate_to(state, Screen::Home);
            Vec::new()
        }
        GlobalAction::Chat => {
            close_modal_restore_focus(state);
            navigate_to(state, Screen::Chat);
            Vec::new()
        }
        GlobalAction::ClearChat => {
            state
                .inline_entries
                .retain(|e| e.conversation != state.active_conversation);
            vec![BackendRequest::ClearConversation]
        }
        GlobalAction::ScrollUp => {
            if matches!(state.modal, Some(Modal::Settings)) {
                let step = (state.settings_state.last_viewport_height / 2).max(5);
                if state.settings_state.focus == SettingsFocus::Fields {
                    state.settings_state.field_index =
                        state.settings_state.field_index.saturating_sub(step);
                    state.settings_state.follow_focus = true;
                } else {
                    state.settings_state.follow_focus = false;
                    state.settings_state.scroll_offset =
                        state.settings_state.scroll_offset.saturating_sub(step);
                }
                return Vec::new();
            }
            if let Some(Modal::Help {
                scroll, selected, ..
            }) = state.modal.as_mut()
            {
                *scroll = scroll.saturating_sub(6);
                *selected = selected.saturating_sub(6);
                return Vec::new();
            }
            match state.screen {
                Screen::Chat => {
                    if !state.autocomplete_items.is_empty() {
                        state.autocomplete_selected = state.autocomplete_selected.saturating_sub(4);
                    } else {
                        state.chat_scroll_from_bottom =
                            state.chat_scroll_from_bottom.saturating_add(5);
                    }
                }
                Screen::Peers => {
                    state.peers_selected = state.peers_selected.saturating_sub(6);
                    state.peers_follow_focus = true;
                }
                Screen::Commands => {
                    if state.commands_focus == CommandsFocus::ShortcutsTable {
                        state.shortcuts_selected = state.shortcuts_selected.saturating_sub(6);
                        state.shortcuts_follow_focus = true;
                    } else {
                        state.commands_selected = state.commands_selected.saturating_sub(6);
                        state.commands_follow_focus = true;
                    }
                }
                Screen::Telemetry => {
                    state.telemetry_scroll = state.telemetry_scroll.saturating_sub(6);
                }
                _ => {}
            }
            Vec::new()
        }
        GlobalAction::ScrollDown => {
            let help_max = help_total_rows(state).saturating_sub(1);
            if matches!(state.modal, Some(Modal::Settings)) {
                let step = (state.settings_state.last_viewport_height / 2).max(5);
                let count = state.settings_state.field_count_for_category();
                if state.settings_state.focus == SettingsFocus::Fields && count > 0 {
                    state.settings_state.field_index =
                        (state.settings_state.field_index + step).min(count - 1);
                    state.settings_state.follow_focus = true;
                } else {
                    state.settings_state.follow_focus = false;
                    state.settings_state.scroll_offset =
                        state.settings_state.scroll_offset.saturating_add(step);
                }
                return Vec::new();
            }
            if let Some(Modal::Help {
                scroll, selected, ..
            }) = state.modal.as_mut()
            {
                *scroll = (*scroll + 6).min(help_max);
                *selected = (*selected + 6).min(help_max);
                return Vec::new();
            }
            match state.screen {
                Screen::Chat => {
                    if !state.autocomplete_items.is_empty() {
                        let max_idx = state.autocomplete_items.len().saturating_sub(1);
                        state.autocomplete_selected =
                            (state.autocomplete_selected + 4).min(max_idx);
                    } else {
                        state.chat_scroll_from_bottom =
                            state.chat_scroll_from_bottom.saturating_sub(5);
                    }
                }
                Screen::Peers => {
                    if !state.peers.is_empty() {
                        let max_idx = state.peers.len() - 1;
                        state.peers_selected = (state.peers_selected + 6).min(max_idx);
                        state.peers_follow_focus = true;
                    }
                }
                Screen::Commands => {
                    if state.commands_focus == CommandsFocus::ShortcutsTable {
                        let max_idx = active_shortcut_rows(&state.settings.keybindings)
                            .len()
                            .saturating_sub(1);
                        state.shortcuts_selected = (state.shortcuts_selected + 6).min(max_idx);
                        state.shortcuts_follow_focus = true;
                    } else {
                        let max_idx = EXTENDED_REFERENCE.len().saturating_sub(1);
                        state.commands_selected = (state.commands_selected + 6).min(max_idx);
                        state.commands_follow_focus = true;
                    }
                }
                Screen::Telemetry => {
                    state.telemetry_scroll = state.telemetry_scroll.saturating_add(6);
                }
                _ => {}
            }
            Vec::new()
        }
    }
}

fn trigger_named_action(state: &mut AppState, name: &str) -> Vec<BackendRequest> {
    state.mark_button_activated(name);
    match name {
        "edit_theme" => {
            open_edit_theme_modal(state);
            Vec::new()
        }
        "settings" => open_settings_modal(state, 0),
        "peers" => {
            navigate_to(state, Screen::Peers);
            vec![BackendRequest::RefreshSnapshot]
        }
        "commands" => {
            navigate_to(state, Screen::Commands);
            Vec::new()
        }
        "help" => {
            open_modal_save_focus(
                state,
                Modal::Help {
                    scroll: 0,
                    selected: 0,
                    close_focused: false,
                },
            );
            Vec::new()
        }
        "quit" => {
            state.should_quit = true;
            state.quit_reason = "status_bar_quit".to_string();
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn open_edit_theme_modal(state: &mut AppState) {
    open_modal_save_focus(
        state,
        Modal::EditTheme(EditThemeModalState::from_settings(&state.settings)),
    );
}

fn open_settings_modal(state: &mut AppState, category_idx: usize) -> Vec<BackendRequest> {
    state.settings_state = SettingsScreenState::from_settings(
        &state.settings,
        state.startup_enabled,
        &state.path_status,
    );
    state.settings_state.active_category = category_idx.min(SETTINGS_CATEGORIES.len() - 1);
    open_modal_save_focus(state, Modal::Settings);
    let mut reqs = vec![
        BackendRequest::QueryStartupStatus,
        BackendRequest::QueryPathStatus,
    ];
    if state.settings_state.active_category == 2 {
        reqs.push(BackendRequest::ProbeBleDiagnostics);
    } else if state.settings_state.active_category == 3 {
        reqs.push(BackendRequest::RefreshNetworkDiagnostics);
    }
    reqs
}

fn open_telemetry_screen(state: &mut AppState) -> Vec<BackendRequest> {
    state.telemetry_scroll = 0;
    state.telemetry_focus = TelemetryFocus::Content;
    navigate_to(state, Screen::Telemetry);
    vec![
        BackendRequest::RefreshSnapshot,
        BackendRequest::ProbeBleDiagnostics,
        BackendRequest::RefreshNetworkDiagnostics,
    ]
}

fn normalize_settings_category_idx(raw: &str) -> usize {
    match raw.trim().to_ascii_lowercase().as_str() {
        "identity" | "security" | "privacy" => 1,
        "bluetooth" | "ble" | "bt" => 2,
        "network" | "lan" | "wifi" | "wi-fi" => 3,
        "notifications" | "messaging" | "chat" => 4,
        "appearance" | "theme" | "accent" | "density" => 5,
        "startup" | "about" | "diagnostics" => 6,
        "advanced" | "performance" | "keybindings" => 7,
        "updates" | "update" => 8,
        _ => 0,
    }
}

// ---------------------------------------------------------------------------
// HomeScreen
// ---------------------------------------------------------------------------

fn handle_home_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    let count = HOME_MENU_ITEMS.len();
    match key.code {
        KeyCode::Up | KeyCode::BackTab | KeyCode::Char('k') | KeyCode::Char('K') => {
            state.home_selected = (state.home_selected + count - 1) % count;
            Vec::new()
        }
        KeyCode::Down | KeyCode::Tab | KeyCode::Char('j') | KeyCode::Char('J') => {
            state.home_selected = (state.home_selected + 1) % count;
            Vec::new()
        }
        KeyCode::Enter | KeyCode::Char(' ') => activate_home_item(state, state.home_selected),
        KeyCode::Char('1') | KeyCode::Char('c') | KeyCode::Char('C') => {
            state.home_selected = 0;
            activate_home_item(state, 0)
        }
        KeyCode::Char('2') | KeyCode::Char('p') | KeyCode::Char('P') => {
            state.home_selected = 1;
            activate_home_item(state, 1)
        }
        KeyCode::Char('3') | KeyCode::Char('s') | KeyCode::Char('S') => {
            state.home_selected = 2;
            activate_home_item(state, 2)
        }
        KeyCode::Char('4') | KeyCode::Char('d') | KeyCode::Char('D') | KeyCode::Char('?') => {
            state.home_selected = 3;
            activate_home_item(state, 3)
        }
        KeyCode::Char('5')
        | KeyCode::Char('t')
        | KeyCode::Char('T')
        | KeyCode::Char('r')
        | KeyCode::Char('R') => {
            state.home_selected = 4;
            activate_home_item(state, 4)
        }
        KeyCode::Char('6') | KeyCode::Char('q') | KeyCode::Char('Q') => {
            state.home_selected = 5;
            activate_home_item(state, 5)
        }
        _ => Vec::new(),
    }
}

fn activate_home_item(state: &mut AppState, idx: usize) -> Vec<BackendRequest> {
    match idx {
        0 => {
            state.modal = Some(Modal::Connection(ConnectionModalState::default()));
            Vec::new()
        }
        1 => {
            state.peers_focus = PeersFocus::List;
            state.peers_input_focused = false;
            navigate_to(state, Screen::Peers);
            vec![BackendRequest::RefreshSnapshot]
        }
        2 => open_settings_modal(state, 0),
        3 => {
            state.commands_focus = CommandsFocus::CommandsTable;
            navigate_to(state, Screen::Commands);
            Vec::new()
        }
        4 => open_telemetry_screen(state),
        5 => {
            state.should_quit = true;
            state.quit_reason = "home_quit".to_string();
            Vec::new()
        }
        _ => Vec::new(),
    }
}

// ---------------------------------------------------------------------------
// ChatScreen (Composer <-> Sidebar <-> Footer buttons)
// ---------------------------------------------------------------------------

fn handle_chat_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if state.autocomplete_items.is_empty() {
        if key.code == KeyCode::Tab {
            state.chat_focus = match state.chat_focus {
                ChatFocus::Composer => ChatFocus::Sidebar,
                ChatFocus::Sidebar => ChatFocus::Footer(0),
                ChatFocus::Footer(_) => ChatFocus::Composer,
            };
            return Vec::new();
        }
        if key.code == KeyCode::BackTab {
            state.chat_focus = match state.chat_focus {
                ChatFocus::Composer => ChatFocus::Footer(0),
                ChatFocus::Sidebar => ChatFocus::Composer,
                ChatFocus::Footer(_) => ChatFocus::Sidebar,
            };
            return Vec::new();
        }
    }

    match state.chat_focus {
        ChatFocus::Sidebar => handle_chat_sidebar_key(state, key),
        ChatFocus::Composer => handle_chat_composer_key(state, key),
        ChatFocus::Footer(idx) => handle_chat_footer_key(state, idx, key),
    }
}

fn handle_chat_footer_key(state: &mut AppState, idx: usize, key: KeyEvent) -> Vec<BackendRequest> {
    let count = STATUS_ACTION_IDS.len();
    match key.code {
        KeyCode::Esc => {
            state.chat_focus = ChatFocus::Composer;
            Vec::new()
        }
        KeyCode::Left | KeyCode::Char('h') => {
            state.chat_focus = ChatFocus::Footer((idx + count - 1) % count);
            Vec::new()
        }
        KeyCode::Right | KeyCode::Char('l') => {
            state.chat_focus = ChatFocus::Footer((idx + 1) % count);
            Vec::new()
        }
        KeyCode::Up | KeyCode::Down => {
            let next = if idx < 3 { idx + 3 } else { idx - 3 };
            state.chat_focus = ChatFocus::Footer(next);
            Vec::new()
        }
        KeyCode::Enter | KeyCode::Char(' ') => {
            let action_id = STATUS_ACTION_IDS[idx];
            trigger_named_action(state, action_id)
        }
        _ => Vec::new(),
    }
}

fn handle_chat_sidebar_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    let total = 1 + state.sidebar_ordered_peers().len();
    match key.code {
        KeyCode::Esc => {
            state.chat_focus = ChatFocus::Composer;
            Vec::new()
        }
        KeyCode::Up | KeyCode::Char('k') => {
            state.sidebar_selected = (state.sidebar_selected + total - 1) % total;
            Vec::new()
        }
        KeyCode::Down | KeyCode::Char('j') => {
            state.sidebar_selected = (state.sidebar_selected + 1) % total;
            Vec::new()
        }
        KeyCode::Enter | KeyCode::Char(' ') => activate_sidebar_selection(state),
        KeyCode::Char('i') | KeyCode::Char('I') => {
            if state.sidebar_selected > 0 {
                let ordered = state.sidebar_ordered_peers();
                if let Some(peer) = ordered.get(state.sidebar_selected - 1) {
                    state.modal = Some(Modal::PeerInfo(PeerInfoModalState {
                        peer: (*peer).clone(),
                        selected_action: 0,
                    }));
                }
            }
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn activate_sidebar_selection(state: &mut AppState) -> Vec<BackendRequest> {
    if state.sidebar_selected == 0 {
        state.chat_focus = ChatFocus::Composer;
        return vec![BackendRequest::SetConversation(PUBLIC_CHANNEL.to_string())];
    }
    let selected_peer = state
        .sidebar_ordered_peers()
        .get(state.sidebar_selected - 1)
        .map(|p| (p.state, p.peer_id.clone(), p.address.clone()));
    if let Some((peer_state, peer_id, addr)) = selected_peer {
        let is_connected = matches!(
            peer_state,
            PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
        );
        if is_connected {
            if let Some(pid) = peer_id {
                state.chat_focus = ChatFocus::Composer;
                return vec![BackendRequest::SetConversation(pid)];
            }
        }
        state.push_inline(InlineKind::System, format!("Connecting to {addr}..."));
        state.chat_focus = ChatFocus::Composer;
        return vec![BackendRequest::ConnectPeer(addr)];
    }
    Vec::new()
}

fn handle_chat_composer_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if !state.autocomplete_items.is_empty() {
        match key.code {
            KeyCode::Up => {
                let len = state.autocomplete_items.len();
                state.autocomplete_selected = (state.autocomplete_selected + len - 1) % len;
                return Vec::new();
            }
            KeyCode::Down => {
                let len = state.autocomplete_items.len();
                state.autocomplete_selected = (state.autocomplete_selected + 1) % len;
                return Vec::new();
            }
            KeyCode::Tab => {
                accept_autocomplete(state);
                return Vec::new();
            }
            KeyCode::Esc => {
                state.autocomplete_items.clear();
                state.autocomplete_selected = 0;
                state.autocomplete_scroll = 0;
                state.autocomplete_hovered = None;
                return Vec::new();
            }
            KeyCode::Enter => {
                return activate_selected_autocomplete(state);
            }
            _ => {}
        }
    }

    match key.code {
        KeyCode::Esc => {
            if !state.composer_text.is_empty() {
                state.composer_text.clear();
                state.composer_cursor = 0;
                state.autocomplete_items.clear();
                state.autocomplete_scroll = 0;
            } else {
                navigate_to(state, Screen::Home);
            }
            Vec::new()
        }
        KeyCode::Enter => submit_composer(state),
        KeyCode::Left => {
            state.composer_cursor = state.composer_cursor.saturating_sub(1);
            Vec::new()
        }
        KeyCode::Right => {
            let len = state.composer_text.chars().count();
            state.composer_cursor = (state.composer_cursor + 1).min(len);
            Vec::new()
        }
        KeyCode::Home => {
            if key.modifiers.contains(KeyModifiers::CONTROL) {
                state.chat_scroll_from_bottom = usize::MAX;
            } else {
                state.composer_cursor = 0;
            }
            Vec::new()
        }
        KeyCode::End => {
            if key.modifiers.contains(KeyModifiers::CONTROL) {
                state.chat_scroll_from_bottom = 0;
            } else {
                state.composer_cursor = state.composer_text.chars().count();
            }
            Vec::new()
        }
        KeyCode::Up => {
            navigate_history_up(state);
            Vec::new()
        }
        KeyCode::Down => {
            navigate_history_down(state);
            Vec::new()
        }
        KeyCode::Backspace => {
            if state.composer_cursor > 0 {
                remove_char_at(&mut state.composer_text, state.composer_cursor - 1);
                state.composer_cursor -= 1;
                state.refresh_autocomplete();
            }
            Vec::new()
        }
        KeyCode::Delete => {
            let len = state.composer_text.chars().count();
            if state.composer_cursor < len {
                remove_char_at(&mut state.composer_text, state.composer_cursor);
                state.refresh_autocomplete();
            }
            Vec::new()
        }
        KeyCode::Char(c)
            if !key.modifiers.contains(KeyModifiers::CONTROL)
                && !key.modifiers.contains(KeyModifiers::ALT) =>
        {
            insert_char_at(&mut state.composer_text, state.composer_cursor, c);
            state.composer_cursor += 1;
            state.history_index = None;
            state.refresh_autocomplete();
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn accept_autocomplete(state: &mut AppState) {
    let mut needs_sub_refresh = false;
    if let Some(item) = state.autocomplete_items.get(state.autocomplete_selected) {
        let insert = item.insert_text.clone();
        needs_sub_refresh = insert.ends_with(' ');
        state.composer_text = insert;
        state.composer_cursor = state.composer_text.chars().count();
    }
    state.autocomplete_items.clear();
    state.autocomplete_selected = 0;
    state.autocomplete_scroll = 0;
    state.autocomplete_hovered = None;
    if needs_sub_refresh {
        state.refresh_autocomplete();
    }
}

fn activate_selected_autocomplete(state: &mut AppState) -> Vec<BackendRequest> {
    if let Some(item) = state
        .autocomplete_items
        .get(state.autocomplete_selected)
        .cloned()
    {
        if state.composer_text.trim() != item.insert_text.trim() {
            accept_autocomplete(state);
            if item.execute_on_accept {
                return submit_composer(state);
            }
            return Vec::new();
        }
    }
    state.autocomplete_items.clear();
    state.autocomplete_scroll = 0;
    submit_composer(state)
}

fn submit_composer(state: &mut AppState) -> Vec<BackendRequest> {
    let text = state.composer_text.trim().to_string();
    state.composer_text.clear();
    state.composer_cursor = 0;
    state.autocomplete_items.clear();
    state.autocomplete_scroll = 0;
    state.history_index = None;
    if text.is_empty() {
        return Vec::new();
    }

    if state.message_history.last().map(String::as_str) != Some(text.as_str()) {
        state.message_history.push(text.clone());
        if state.message_history.len() > 128 {
            state.message_history.remove(0);
        }
    }

    if text.starts_with('/') || text.starts_with('@') {
        vec![BackendRequest::ExecuteCommand(text)]
    } else {
        vec![BackendRequest::SendMessage(text)]
    }
}

fn navigate_history_up(state: &mut AppState) {
    if state.message_history.is_empty() {
        return;
    }
    match state.history_index {
        None => {
            state.history_draft_backup = state.composer_text.clone();
            let idx = state.message_history.len() - 1;
            state.history_index = Some(idx);
            state.composer_text = state.message_history[idx].clone();
        }
        Some(idx) if idx > 0 => {
            let next = idx - 1;
            state.history_index = Some(next);
            state.composer_text = state.message_history[next].clone();
        }
        _ => {}
    }
    state.composer_cursor = state.composer_text.chars().count();
}

fn navigate_history_down(state: &mut AppState) {
    let Some(idx) = state.history_index else {
        return;
    };
    if idx + 1 < state.message_history.len() {
        let next = idx + 1;
        state.history_index = Some(next);
        state.composer_text = state.message_history[next].clone();
    } else {
        state.history_index = None;
        state.composer_text = state.history_draft_backup.clone();
    }
    state.composer_cursor = state.composer_text.chars().count();
}

// ---------------------------------------------------------------------------
// PeersScreen (List <-> ManualInput <-> 7 Footer Buttons)
// ---------------------------------------------------------------------------

fn handle_peers_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if key.code == KeyCode::Tab {
        state.peers_focus = match state.peers_focus {
            PeersFocus::List => PeersFocus::ManualInput,
            PeersFocus::ManualInput => PeersFocus::Footer(0),
            PeersFocus::Footer(_) => PeersFocus::List,
        };
        state.peers_input_focused = state.peers_focus == PeersFocus::ManualInput;
        return Vec::new();
    }
    if key.code == KeyCode::BackTab {
        state.peers_focus = match state.peers_focus {
            PeersFocus::List => PeersFocus::Footer(0),
            PeersFocus::ManualInput => PeersFocus::List,
            PeersFocus::Footer(_) => PeersFocus::ManualInput,
        };
        state.peers_input_focused = state.peers_focus == PeersFocus::ManualInput;
        return Vec::new();
    }

    if state.peers_input_focused || state.peers_focus == PeersFocus::ManualInput {
        return match key.code {
            KeyCode::Esc => {
                state.peers_input_focused = false;
                state.peers_focus = PeersFocus::List;
                Vec::new()
            }
            KeyCode::Enter => {
                let target = state.peers_manual_input.trim().to_string();
                state.peers_input_focused = false;
                state.peers_focus = PeersFocus::List;
                if target.is_empty() {
                    return Vec::new();
                }
                state.peers_manual_input.clear();
                state.peers_status_banner = Some(format!("Connecting to {target}..."));
                vec![BackendRequest::ConnectPeer(target)]
            }
            KeyCode::Backspace => {
                state.peers_manual_input.pop();
                Vec::new()
            }
            KeyCode::Char(c) if !key.modifiers.contains(KeyModifiers::CONTROL) => {
                state.peers_manual_input.push(c);
                Vec::new()
            }
            _ => Vec::new(),
        };
    }

    if let PeersFocus::Footer(idx) = state.peers_focus {
        let count = PEERS_BUTTON_IDS.len();
        return match key.code {
            KeyCode::Esc => activate_peers_action(state, "back"),
            KeyCode::Left | KeyCode::Char('h') => {
                state.peers_focus = PeersFocus::Footer((idx + count - 1) % count);
                Vec::new()
            }
            KeyCode::Right | KeyCode::Char('l') => {
                state.peers_focus = PeersFocus::Footer((idx + 1) % count);
                Vec::new()
            }
            KeyCode::Up => {
                state.peers_focus = PeersFocus::List;
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                activate_peers_action(state, PEERS_BUTTON_IDS[idx])
            }
            _ => Vec::new(),
        };
    }

    // Check customizable Peers-context shortcuts from central registry first
    if let Some(ctx_action) = resolve_context_action(
        &key,
        &state.settings.keybindings,
        ActionContext::Peers,
        false,
    ) {
        return match ctx_action {
            "peers_connect" => activate_peers_action(state, "connect"),
            "peers_disconnect" => activate_peers_action(state, "disconnect"),
            "peers_refresh" => activate_peers_action(state, "refresh"),
            "peers_open_chat" => activate_peers_action(state, "open_chat"),
            "peers_info" => activate_peers_action(state, "peer_info"),
            "peers_block" => activate_peers_action(state, "block"),
            "peers_manual" => {
                state.peers_focus = PeersFocus::ManualInput;
                state.peers_input_focused = true;
                Vec::new()
            }
            _ => Vec::new(),
        };
    }

    match key.code {
        KeyCode::Esc => activate_peers_action(state, "back"),
        KeyCode::Up | KeyCode::Char('k') => {
            if !state.peers.is_empty() {
                let len = state.peers.len();
                state.peers_selected = (state.peers_selected + len - 1) % len;
                state.peers_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::Down | KeyCode::Char('j') => {
            if !state.peers.is_empty() {
                let len = state.peers.len();
                state.peers_selected = (state.peers_selected + 1) % len;
                state.peers_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::Home => {
            state.peers_selected = 0;
            state.peers_scroll = 0;
            state.peers_follow_focus = true;
            Vec::new()
        }
        KeyCode::End => {
            if !state.peers.is_empty() {
                state.peers_selected = state.peers.len() - 1;
                state.peers_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::Char('/') => {
            state.peers_focus = PeersFocus::ManualInput;
            state.peers_input_focused = true;
            Vec::new()
        }
        KeyCode::Enter => activate_peers_action(state, "open_chat"),
        _ => Vec::new(),
    }
}

fn activate_peers_action(state: &mut AppState, action_id: &str) -> Vec<BackendRequest> {
    state.mark_button_activated(format!("peers_{action_id}"));
    match action_id {
        "connect" => {
            let manual = state.peers_manual_input.trim().to_string();
            if !manual.is_empty() {
                state.peers_manual_input.clear();
                state.peers_input_focused = false;
                state.peers_focus = PeersFocus::List;
                state.peers_status_banner = Some(format!("Connecting to {manual}..."));
                return vec![BackendRequest::ConnectPeer(manual)];
            }
            if let Some(peer) = state.peers.get(state.peers_selected) {
                let addr = peer.address.clone();
                state.peers_status_banner = Some(format!("Connecting to {addr}..."));
                vec![BackendRequest::ConnectPeer(addr)]
            } else {
                state.peers_focus = PeersFocus::ManualInput;
                state.peers_input_focused = true;
                state.peers_status_banner =
                    Some("Enter a LAN host:port or BLE address below and press Enter.".to_string());
                Vec::new()
            }
        }
        "disconnect" => {
            if let Some(peer) = state.peers.get(state.peers_selected) {
                let id = peer.peer_id.clone().unwrap_or_else(|| peer.address.clone());
                vec![BackendRequest::DisconnectPeer(Some(id))]
            } else {
                vec![BackendRequest::DisconnectPeer(None)]
            }
        }
        "refresh" => {
            state.peers_status_banner =
                Some("Refreshing discovery scan / LAN beacon...".to_string());
            vec![BackendRequest::TriggerScan, BackendRequest::RefreshSnapshot]
        }
        "open_chat" => {
            if let Some(peer) = state.peers.get(state.peers_selected) {
                if let Some(ref pid) = peer.peer_id {
                    let target = pid.clone();
                    navigate_to(state, Screen::Chat);
                    return vec![BackendRequest::SetConversation(target)];
                }
            }
            navigate_to(state, Screen::Chat);
            Vec::new()
        }
        "peer_info" => {
            if let Some(peer) = state.peers.get(state.peers_selected) {
                state.modal = Some(Modal::PeerInfo(PeerInfoModalState {
                    peer: peer.clone(),
                    selected_action: 0,
                }));
            } else {
                state.peers_status_banner =
                    Some("Select a discovered or connected peer to inspect details.".to_string());
            }
            Vec::new()
        }
        "block" => {
            if let Some(peer) = state.peers.get(state.peers_selected) {
                let ident = peer.peer_id.clone().unwrap_or_else(|| peer.address.clone());
                if peer.state == PeerLifecycleState::Blocked {
                    vec![BackendRequest::UnblockPeer(ident)]
                } else {
                    vec![BackendRequest::BlockPeer(ident)]
                }
            } else {
                state.peers_status_banner =
                    Some("Select a peer before blocking or unblocking.".to_string());
                Vec::new()
            }
        }
        _ => {
            let back = if state.previous_screen == Screen::Chat {
                Screen::Chat
            } else {
                Screen::Home
            };
            navigate_to(state, back);
            Vec::new()
        }
    }
}

// ---------------------------------------------------------------------------
// Settings Modal & Interactive Keybinding Capture
// ---------------------------------------------------------------------------

fn handle_keybinding_capture(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    let Some(kb_idx) = state.settings_state.capturing_keybinding else {
        return Vec::new();
    };
    if key.code == KeyCode::Esc {
        state.settings_state.capturing_keybinding = None;
        if state.settings_state.save_state == SaveState::ValidationError {
            update_settings_dirty_and_preview(state);
        }
        state.settings_state.status_message = None;
        return Vec::new();
    }

    let Some(canon) = canonical_key_name(&key) else {
        return Vec::new();
    };
    let descriptors = configurable_descriptors();
    let Some(desc) = descriptors.get(kb_idx) else {
        state.settings_state.capturing_keybinding = None;
        return Vec::new();
    };
    let action_id = desc.action_id;

    match validate_keybinding_change(action_id, &canon, &state.settings_state.draft.keybindings) {
        Ok(normalized) => {
            state
                .settings_state
                .draft
                .keybindings
                .insert(action_id.to_string(), normalized);
            state.settings_state.capturing_keybinding = None;
            state.settings_state.status_message = None;
            update_settings_dirty_and_preview(state);
        }
        Err(err_msg) => {
            state.settings_state.capturing_keybinding = None;
            state.settings_state.save_state = SaveState::ValidationError;
            state.settings_state.status_message = Some(err_msg);
        }
    }
    Vec::new()
}

fn reset_single_keybinding_by_index(state: &mut AppState, kb_idx: usize) -> Vec<BackendRequest> {
    let descriptors = configurable_descriptors();
    if let Some(desc) = descriptors.get(kb_idx) {
        restore_single_keybinding(desc.action_id, &mut state.settings_state.draft.keybindings);
        state.settings_state.status_message = None;
        update_settings_dirty_and_preview(state);
    }
    Vec::new()
}

fn select_settings_category(state: &mut AppState, idx: usize) -> Vec<BackendRequest> {
    let clamped = idx.min(SETTINGS_CATEGORIES.len() - 1);
    state.settings_state.active_category = clamped;
    state.settings_state.field_index = 0;
    state.settings_state.scroll_offset = 0;
    state.settings_state.follow_focus = true;
    state.settings_state.editing_field = false;
    state.settings_state.capturing_keybinding = None;
    match clamped {
        2 => vec![BackendRequest::ProbeBleDiagnostics],
        3 => vec![BackendRequest::RefreshNetworkDiagnostics],
        6 => vec![BackendRequest::QueryStartupStatus],
        8 => vec![BackendRequest::LoadCachedUpdateState {
            channel: state.settings_state.draft.update_channel.clone(),
        }],
        _ => Vec::new(),
    }
}

fn select_settings_radio_option(
    state: &mut AppState,
    field_idx: usize,
    opt_idx: usize,
) -> Vec<BackendRequest> {
    let cat = state.settings_state.active_category;
    let draft = &mut state.settings_state.draft;
    match (cat, field_idx) {
        (0, 1) => {
            let modes = ["bluetooth", "lan", "offline"];
            if let Some(m) = modes.get(opt_idx) {
                draft.transport = (*m).to_string();
            }
        }
        (1, 0) => {
            draft.security_mode = if opt_idx == 1 {
                "maximum".to_string()
            } else {
                "normal".to_string()
            };
        }
        (5, 0) => {
            if let Some((id, _, _)) = BASE_THEME_CHOICES.get(opt_idx) {
                draft.base_theme = (*id).to_string();
            }
        }
        (5, 1) => {
            if let Some((id, _, _)) = ACCENT_CHOICES.get(opt_idx) {
                draft.accent = (*id).to_string();
            }
        }
        (5, 2) => {
            draft.density = if opt_idx == 1 {
                "compact".to_string()
            } else {
                "comfortable".to_string()
            };
        }
        (8, 4) => {
            draft.update_channel = if opt_idx == 1 {
                "prerelease".to_string()
            } else {
                "stable".to_string()
            };
        }
        _ => return Vec::new(),
    }
    state.settings_state.status_message = None;
    update_settings_dirty_and_preview(state);
    Vec::new()
}

fn handle_settings_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if key.modifiers.contains(KeyModifiers::CONTROL)
        && matches!(key.code, KeyCode::Char('s') | KeyCode::Char('S'))
    {
        state.mark_button_activated("settings_save");
        return save_settings_draft(state);
    }
    if key.modifiers.contains(KeyModifiers::CONTROL)
        && matches!(key.code, KeyCode::Char('r') | KeyCode::Char('R'))
    {
        return activate_settings_footer(state, 2);
    }

    if state.settings_state.editing_field {
        return match key.code {
            KeyCode::Esc => {
                state.settings_state.editing_field = false;
                state.settings_state.edit_buffer.clear();
                Vec::new()
            }
            KeyCode::Enter => {
                commit_settings_field_edit(state);
                Vec::new()
            }
            KeyCode::Backspace => {
                state.settings_state.edit_buffer.pop();
                Vec::new()
            }
            KeyCode::Char(c) if !key.modifiers.contains(KeyModifiers::CONTROL) => {
                state.settings_state.edit_buffer.push(c);
                Vec::new()
            }
            _ => Vec::new(),
        };
    }

    match key.code {
        KeyCode::Esc => {
            attempt_close_settings(state);
            Vec::new()
        }
        KeyCode::Tab => {
            state.settings_state.focus = match state.settings_state.focus {
                SettingsFocus::Categories => {
                    state.settings_state.follow_focus = true;
                    SettingsFocus::Fields
                }
                SettingsFocus::Fields => SettingsFocus::Footer,
                SettingsFocus::Footer => SettingsFocus::Categories,
            };
            Vec::new()
        }
        KeyCode::BackTab => {
            state.settings_state.focus = match state.settings_state.focus {
                SettingsFocus::Categories => SettingsFocus::Footer,
                SettingsFocus::Fields => SettingsFocus::Categories,
                SettingsFocus::Footer => {
                    state.settings_state.follow_focus = true;
                    SettingsFocus::Fields
                }
            };
            Vec::new()
        }
        _ => match state.settings_state.focus {
            SettingsFocus::Categories => match key.code {
                KeyCode::Up | KeyCode::Char('k') => {
                    let len = SETTINGS_CATEGORIES.len();
                    let next = (state.settings_state.active_category + len - 1) % len;
                    select_settings_category(state, next)
                }
                KeyCode::Down | KeyCode::Char('j') => {
                    let len = SETTINGS_CATEGORIES.len();
                    let next = (state.settings_state.active_category + 1) % len;
                    select_settings_category(state, next)
                }
                KeyCode::Right | KeyCode::Enter | KeyCode::Char(' ') => {
                    state.settings_state.focus = SettingsFocus::Fields;
                    state.settings_state.follow_focus = true;
                    Vec::new()
                }
                _ => Vec::new(),
            },
            SettingsFocus::Fields => {
                let count = state.settings_state.field_count_for_category();
                match key.code {
                    KeyCode::Up | KeyCode::Char('k') => {
                        if count > 0 {
                            state.settings_state.field_index =
                                (state.settings_state.field_index + count - 1) % count;
                            state.settings_state.follow_focus = true;
                        }
                        Vec::new()
                    }
                    KeyCode::Down | KeyCode::Char('j') => {
                        if count > 0 {
                            state.settings_state.field_index =
                                (state.settings_state.field_index + 1) % count;
                            state.settings_state.follow_focus = true;
                        }
                        Vec::new()
                    }
                    KeyCode::Home => {
                        state.settings_state.field_index = 0;
                        state.settings_state.scroll_offset = 0;
                        state.settings_state.follow_focus = true;
                        Vec::new()
                    }
                    KeyCode::End => {
                        if count > 0 {
                            state.settings_state.field_index = count - 1;
                            state.settings_state.follow_focus = true;
                        }
                        Vec::new()
                    }
                    KeyCode::Left => adjust_settings_field(state, -1),
                    KeyCode::Right => adjust_settings_field(state, 1),
                    KeyCode::Backspace | KeyCode::Delete
                        if state.settings_state.active_category == 7
                            && state.settings_state.field_index >= 1
                            && (state.settings_state.field_index - 1)
                                < configurable_descriptors().len() =>
                    {
                        reset_single_keybinding_by_index(
                            state,
                            state.settings_state.field_index - 1,
                        )
                    }
                    KeyCode::Enter | KeyCode::Char(' ') => activate_settings_field(state),
                    _ => Vec::new(),
                }
            }
            SettingsFocus::Footer => match key.code {
                KeyCode::Left | KeyCode::Char('h') => {
                    state.settings_state.footer_index = (state.settings_state.footer_index + 2) % 3;
                    Vec::new()
                }
                KeyCode::Right | KeyCode::Char('l') => {
                    state.settings_state.footer_index = (state.settings_state.footer_index + 1) % 3;
                    Vec::new()
                }
                KeyCode::Enter | KeyCode::Char(' ') => {
                    activate_settings_footer(state, state.settings_state.footer_index)
                }
                _ => Vec::new(),
            },
        },
    }
}

fn update_settings_dirty_and_preview(state: &mut AppState) {
    let dirty = state.settings_state.is_dirty();
    state.settings_state.save_state = if dirty {
        SaveState::UnsavedChanges
    } else {
        SaveState::AllChangesSaved
    };
    if !dirty {
        state.settings_state.status_message = None;
    }
    state.preview_base_theme = Some(state.settings_state.draft.base_theme.clone());
    state.preview_accent = Some(state.settings_state.draft.accent.clone());
    state.preview_density = Some(state.settings_state.draft.density.clone());
    state.preview_show_timestamps = Some(state.settings_state.draft.show_timestamps);
}

fn adjust_settings_field(state: &mut AppState, delta: i32) -> Vec<BackendRequest> {
    let cat = state.settings_state.active_category;
    let idx = state.settings_state.field_index;
    let draft = &mut state.settings_state.draft;
    match (cat, idx) {
        (0, 1) => {
            let modes = ["bluetooth", "lan", "offline"];
            let pos = modes
                .iter()
                .position(|m| *m == draft.transport)
                .unwrap_or(0);
            let next = (pos as i32 + delta).rem_euclid(modes.len() as i32) as usize;
            draft.transport = modes[next].to_string();
        }
        (0, 2) => {
            let v = (draft.max_hops as i32 + delta).clamp(1, 7) as u8;
            draft.max_hops = v;
        }
        (0, 3) => {
            let v = (draft.inter_fragment_delay_ms as i32 + delta * 5).clamp(5, 500) as u16;
            draft.inter_fragment_delay_ms = v;
        }
        (1, 0) => {
            draft.security_mode = if draft.security_mode == "maximum" {
                "normal".to_string()
            } else {
                "maximum".to_string()
            };
        }
        (4, 0) => {
            draft.show_timestamps = !draft.show_timestamps;
        }
        (5, 0) => {
            let pos = BASE_THEME_CHOICES
                .iter()
                .position(|(id, _, _)| *id == draft.base_theme)
                .unwrap_or(0);
            let next = (pos as i32 + delta).rem_euclid(BASE_THEME_CHOICES.len() as i32) as usize;
            draft.base_theme = BASE_THEME_CHOICES[next].0.to_string();
        }
        (5, 1) => {
            let pos = ACCENT_CHOICES
                .iter()
                .position(|(id, _, _)| *id == draft.accent)
                .unwrap_or(0);
            let next = (pos as i32 + delta).rem_euclid(ACCENT_CHOICES.len() as i32) as usize;
            draft.accent = ACCENT_CHOICES[next].0.to_string();
        }
        (5, 2) => {
            draft.density = if draft.density == "compact" {
                "comfortable".to_string()
            } else {
                "compact".to_string()
            };
        }
        (6, 0) => {
            state.settings_state.startup_enabled = !state.settings_state.startup_enabled;
        }
        (6, 1) => {
            if state.settings_state.path_managed_by_os {
                state.settings_state.status_message = Some(
                    "MSIX uses Windows App Execution Alias (bitchat.exe); manage in Windows Settings -> App execution aliases."
                        .to_string(),
                );
                return Vec::new();
            }
            if !state.settings_state.path_supported {
                state.settings_state.status_message = Some(
                    "Automatic PATH integration is not supported on this installation.".to_string(),
                );
                return Vec::new();
            }
            state.settings_state.path_enabled = !state.settings_state.path_enabled;
        }
        (7, 0) => {
            draft.debug = !draft.debug;
        }
        (8, 2) => {
            draft.update_auto_check = !draft.update_auto_check;
        }
        (8, 3) => {
            draft.update_notify = !draft.update_notify;
        }
        (8, 4) => {
            draft.update_channel = if draft.update_channel == "prerelease" {
                "stable".to_string()
            } else {
                "prerelease".to_string()
            };
        }
        _ => return Vec::new(),
    }
    update_settings_dirty_and_preview(state);
    Vec::new()
}

fn activate_settings_field(state: &mut AppState) -> Vec<BackendRequest> {
    let cat = state.settings_state.active_category;
    let idx = state.settings_state.field_index;
    match (cat, idx) {
        (0, 0) => {
            state.settings_state.edit_buffer = state.settings_state.draft.nickname.clone();
            state.settings_state.editing_field = true;
            Vec::new()
        }
        (0, 2) => {
            state.settings_state.edit_buffer = state.settings_state.draft.max_hops.to_string();
            state.settings_state.editing_field = true;
            Vec::new()
        }
        (0, 3) => {
            state.settings_state.edit_buffer = state
                .settings_state
                .draft
                .inter_fragment_delay_ms
                .to_string();
            state.settings_state.editing_field = true;
            Vec::new()
        }
        (3, 0) => {
            state.settings_state.edit_buffer =
                state.settings_state.draft.lan_discovery_port.to_string();
            state.settings_state.editing_field = true;
            Vec::new()
        }
        (3, 1) => {
            state.settings_state.edit_buffer = state.settings_state.draft.lan_tcp_port.to_string();
            state.settings_state.editing_field = true;
            Vec::new()
        }
        (2, 0) => {
            state.push_toast("info", "Bluetooth", "Probing native Bluetooth adapter...");
            vec![BackendRequest::ProbeBleDiagnostics]
        }
        (3, 2) => {
            state.push_toast(
                "info",
                "Network",
                "Refreshing host network & firewall status...",
            );
            vec![BackendRequest::RefreshNetworkDiagnostics]
        }
        (3, 3) => {
            state.push_toast("info", "LAN Transport", "Retrying native LAN transport...");
            vec![BackendRequest::StartTransport {
                kind: TransportKind::Lan,
                navigate_to_chat: false,
            }]
        }
        (3, 4) => {
            state.push_toast(
                "info",
                "Windows Firewall",
                "Launching Windows Defender Firewall helper...",
            );
            vec![BackendRequest::RepairFirewall {
                allow_public: false,
                remediate_conflicts: true,
            }]
        }
        (7, i) if i >= 1 && (i - 1) < configurable_descriptors().len() => {
            state.settings_state.capturing_keybinding = Some(i - 1);
            state.settings_state.status_message = None;
            Vec::new()
        }
        (7, i) if i == 1 + configurable_descriptors().len() => {
            state.settings_state.draft.keybindings = default_keybindings_map();
            state.settings_state.capturing_keybinding = None;
            state.settings_state.status_message = None;
            update_settings_dirty_and_preview(state);
            Vec::new()
        }
        (8, 0) => {
            if state.update_busy {
                return Vec::new();
            }
            state.update_busy = true;
            state.update_snapshot.status = UpdateStatus::Checking;
            state.update_snapshot.error_message = None;
            state.push_toast("info", "Updates", "Checking official GitHub Releases...");
            vec![BackendRequest::CheckForUpdates {
                force: true,
                channel: state.settings_state.draft.update_channel.clone(),
            }]
        }
        (8, 1) => {
            if state.update_busy {
                return Vec::new();
            }
            if !state.update_snapshot.update_available {
                state.push_toast(
                    "info",
                    "Updates",
                    "No newer release is currently available. Check for Updates first.",
                );
                return Vec::new();
            }
            if state.update_snapshot.downloaded_path.is_some()
                || !state
                    .update_snapshot
                    .install_method
                    .supports_verified_download()
            {
                state.push_toast(
                    "info",
                    "Upgrade Guidance",
                    state.update_snapshot.guided_action.clone(),
                );
                return Vec::new();
            }
            state.update_busy = true;
            state.update_snapshot.status = UpdateStatus::Downloading;
            state.update_snapshot.error_message = None;
            state.push_toast(
                "info",
                "Updates",
                "Downloading and verifying release package...",
            );
            vec![BackendRequest::DownloadUpdate {
                channel: state.settings_state.draft.update_channel.clone(),
            }]
        }
        _ => adjust_settings_field(state, 1),
    }
}

fn commit_settings_field_edit(state: &mut AppState) {
    let val = state.settings_state.edit_buffer.trim().to_string();
    state.settings_state.editing_field = false;
    state.settings_state.edit_buffer.clear();

    let cat = state.settings_state.active_category;
    let idx = state.settings_state.field_index;
    match (cat, idx) {
        (0, 0) => state.settings_state.draft.nickname = val,
        (0, 2) => {
            if let Ok(n) = val.parse::<u8>() {
                state.settings_state.draft.max_hops = n;
            } else {
                state.settings_state.save_state = SaveState::ValidationError;
                state.settings_state.status_message =
                    Some("Max hops must be an integer between 1 and 7.".to_string());
                return;
            }
        }
        (0, 3) => {
            if let Ok(n) = val.parse::<u16>() {
                state.settings_state.draft.inter_fragment_delay_ms = n;
            } else {
                state.settings_state.save_state = SaveState::ValidationError;
                state.settings_state.status_message =
                    Some("Inter-fragment delay must be between 5 and 500 ms.".to_string());
                return;
            }
        }
        (3, 0) => {
            if let Ok(n) = val.parse::<u16>() {
                state.settings_state.draft.lan_discovery_port = n;
            } else {
                state.settings_state.save_state = SaveState::ValidationError;
                state.settings_state.status_message =
                    Some("UDP discovery port must be between 1024 and 65535.".to_string());
                return;
            }
        }
        (3, 1) => {
            if let Ok(n) = val.parse::<u16>() {
                state.settings_state.draft.lan_tcp_port = n;
            } else {
                state.settings_state.save_state = SaveState::ValidationError;
                state.settings_state.status_message =
                    Some("TCP transport port must be between 1024 and 65535.".to_string());
                return;
            }
        }
        _ => {}
    }
    state.settings_state.status_message = None;
    update_settings_dirty_and_preview(state);
}

fn activate_settings_footer(state: &mut AppState, btn_idx: usize) -> Vec<BackendRequest> {
    match btn_idx {
        0 => {
            state.mark_button_activated("settings_save");
            save_settings_draft(state)
        }
        1 => {
            state.mark_button_activated("settings_cancel");
            state.clear_theme_preview();
            state.settings_state.draft = state.settings_state.initial_committed.clone();
            state.settings_state.startup_enabled = state.settings_state.startup_initial;
            state.settings_state.path_enabled = state.settings_state.path_initial;
            state.settings_state.save_state = SaveState::AllChangesSaved;
            state.settings_state.status_message = None;
            close_modal_restore_focus(state);
            state.push_toast("info", "Settings", "Changes discarded.");
            Vec::new()
        }
        2 => {
            state.mark_button_activated("settings_reset");
            state.modal = Some(Modal::ConfirmReset { selected_action: 1 });
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn save_settings_draft(state: &mut AppState) -> Vec<BackendRequest> {
    let issues = validate_settings(&state.settings_state.draft);
    if !issues.is_empty() {
        let summary = issues
            .iter()
            .map(|i| i.message.as_str())
            .collect::<Vec<_>>()
            .join("; ");
        state.settings_state.save_state = SaveState::ValidationError;
        state.settings_state.status_message = Some(summary);
        return Vec::new();
    }

    state.settings_state.save_state = SaveState::SavingChanges;
    state.settings_state.status_message = None;
    let mut reqs = vec![BackendRequest::SaveSettings(Box::new(
        state.settings_state.draft.clone(),
    ))];
    if state.settings_state.startup_enabled != state.settings_state.startup_initial {
        reqs.push(BackendRequest::SetStartupEnabled(
            state.settings_state.startup_enabled,
        ));
    }
    if state.settings_state.path_supported
        && !state.settings_state.path_managed_by_os
        && state.settings_state.path_enabled != state.settings_state.path_initial
    {
        reqs.push(BackendRequest::SetPathEnabled(
            state.settings_state.path_enabled,
        ));
    }
    reqs
}

fn attempt_close_settings(state: &mut AppState) {
    if state.settings_state.is_dirty() {
        state.modal = Some(Modal::UnsavedChanges {
            target: UnsavedChangesTarget::SettingsModal,
            selected_action: 1,
        });
    } else {
        state.clear_theme_preview();
        close_modal_restore_focus(state);
    }
}

// ---------------------------------------------------------------------------
// CommandsScreen & TelemetryScreen
// ---------------------------------------------------------------------------

fn handle_commands_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if key.code == KeyCode::Tab {
        state.commands_focus = match state.commands_focus {
            CommandsFocus::CommandsTable => CommandsFocus::ShortcutsTable,
            CommandsFocus::ShortcutsTable => CommandsFocus::Footer(0),
            CommandsFocus::Footer(_) => CommandsFocus::CommandsTable,
        };
        state.commands_active_table =
            usize::from(state.commands_focus == CommandsFocus::ShortcutsTable);
        return Vec::new();
    }
    if key.code == KeyCode::BackTab {
        state.commands_focus = match state.commands_focus {
            CommandsFocus::CommandsTable => CommandsFocus::Footer(0),
            CommandsFocus::ShortcutsTable => CommandsFocus::CommandsTable,
            CommandsFocus::Footer(_) => CommandsFocus::ShortcutsTable,
        };
        state.commands_active_table =
            usize::from(state.commands_focus == CommandsFocus::ShortcutsTable);
        return Vec::new();
    }

    if let CommandsFocus::Footer(idx) = state.commands_focus {
        return match key.code {
            KeyCode::Esc => activate_commands_footer(state, "back"),
            KeyCode::Left | KeyCode::Right | KeyCode::Char('h') | KeyCode::Char('l') => {
                state.commands_focus = CommandsFocus::Footer(1 - idx);
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                activate_commands_footer(state, if idx == 0 { "chat" } else { "back" })
            }
            _ => Vec::new(),
        };
    }

    match key.code {
        KeyCode::Esc | KeyCode::Char('q') | KeyCode::Char('Q') => {
            activate_commands_footer(state, "back")
        }
        KeyCode::Char('c') | KeyCode::Char('C') => activate_commands_footer(state, "chat"),
        KeyCode::Up | KeyCode::Char('k') => {
            if state.commands_focus == CommandsFocus::CommandsTable {
                let len = EXTENDED_REFERENCE.len();
                state.commands_selected = (state.commands_selected + len - 1) % len;
                state.commands_follow_focus = true;
            } else {
                let len = active_shortcut_rows(&state.settings.keybindings).len();
                state.shortcuts_selected = (state.shortcuts_selected + len - 1) % len;
                state.shortcuts_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::Down | KeyCode::Char('j') => {
            if state.commands_focus == CommandsFocus::CommandsTable {
                let len = EXTENDED_REFERENCE.len();
                state.commands_selected = (state.commands_selected + 1) % len;
                state.commands_follow_focus = true;
            } else {
                let len = active_shortcut_rows(&state.settings.keybindings).len();
                state.shortcuts_selected = (state.shortcuts_selected + 1) % len;
                state.shortcuts_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::Home => {
            if state.commands_focus == CommandsFocus::CommandsTable {
                state.commands_selected = 0;
                state.commands_scroll = 0;
                state.commands_follow_focus = true;
            } else {
                state.shortcuts_selected = 0;
                state.shortcuts_scroll = 0;
                state.shortcuts_follow_focus = true;
            }
            Vec::new()
        }
        KeyCode::End => {
            if state.commands_focus == CommandsFocus::CommandsTable {
                state.commands_selected = EXTENDED_REFERENCE.len().saturating_sub(1);
                state.commands_follow_focus = true;
            } else {
                state.shortcuts_selected = active_shortcut_rows(&state.settings.keybindings)
                    .len()
                    .saturating_sub(1);
                state.shortcuts_follow_focus = true;
            }
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn activate_commands_footer(state: &mut AppState, id: &str) -> Vec<BackendRequest> {
    if id == "chat" {
        navigate_to(state, Screen::Chat);
    } else {
        let back = if state.previous_screen == Screen::Chat {
            Screen::Chat
        } else {
            Screen::Home
        };
        navigate_to(state, back);
    }
    Vec::new()
}

fn handle_telemetry_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    if key.code == KeyCode::Tab {
        state.telemetry_focus = match state.telemetry_focus {
            TelemetryFocus::Content => TelemetryFocus::Footer(0),
            TelemetryFocus::Footer(_) => TelemetryFocus::Content,
        };
        return Vec::new();
    }
    if key.code == KeyCode::BackTab {
        state.telemetry_focus = match state.telemetry_focus {
            TelemetryFocus::Content => TelemetryFocus::Footer(TELEMETRY_BUTTON_IDS.len() - 1),
            TelemetryFocus::Footer(_) => TelemetryFocus::Content,
        };
        return Vec::new();
    }

    if let TelemetryFocus::Footer(idx) = state.telemetry_focus {
        let count = TELEMETRY_BUTTON_IDS.len();
        return match key.code {
            KeyCode::Esc => activate_telemetry_action(state, "back"),
            KeyCode::Left | KeyCode::Char('h') => {
                state.telemetry_focus = TelemetryFocus::Footer((idx + count - 1) % count);
                Vec::new()
            }
            KeyCode::Right | KeyCode::Char('l') => {
                state.telemetry_focus = TelemetryFocus::Footer((idx + 1) % count);
                Vec::new()
            }
            KeyCode::Up => {
                state.telemetry_focus = TelemetryFocus::Content;
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                activate_telemetry_action(state, TELEMETRY_BUTTON_IDS[idx])
            }
            _ => Vec::new(),
        };
    }

    if let Some(ctx_action) = resolve_context_action(
        &key,
        &state.settings.keybindings,
        ActionContext::Telemetry,
        false,
    ) {
        return match ctx_action {
            "telemetry_refresh" => activate_telemetry_action(state, "refresh"),
            "telemetry_retry_ble" => activate_telemetry_action(state, "retry_ble"),
            "telemetry_retry_lan" => activate_telemetry_action(state, "retry_lan"),
            "telemetry_export" => activate_telemetry_action(state, "export"),
            "telemetry_toggle" => {
                state.telemetry_show_details = !state.telemetry_show_details;
                Vec::new()
            }
            _ => Vec::new(),
        };
    }

    match key.code {
        KeyCode::Esc => activate_telemetry_action(state, "back"),
        KeyCode::Up | KeyCode::Char('k') => {
            state.telemetry_scroll = state.telemetry_scroll.saturating_sub(1);
            Vec::new()
        }
        KeyCode::Down | KeyCode::Char('j') => {
            state.telemetry_scroll = state.telemetry_scroll.saturating_add(1);
            Vec::new()
        }
        KeyCode::Home => {
            state.telemetry_scroll = 0;
            Vec::new()
        }
        KeyCode::End => {
            state.telemetry_scroll = usize::MAX;
            Vec::new()
        }
        KeyCode::Enter | KeyCode::Char(' ') => {
            state.telemetry_show_details = !state.telemetry_show_details;
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn activate_telemetry_action(state: &mut AppState, id: &str) -> Vec<BackendRequest> {
    match id {
        "refresh" => {
            state.telemetry_status_banner =
                Some("Refreshing system, BLE, and LAN telemetry...".to_string());
            vec![
                BackendRequest::RefreshSnapshot,
                BackendRequest::ProbeBleDiagnostics,
                BackendRequest::RefreshNetworkDiagnostics,
            ]
        }
        "retry_ble" => {
            state.telemetry_status_banner = Some("Retrying native BLE transport...".to_string());
            vec![BackendRequest::StartTransport {
                kind: TransportKind::Bluetooth,
                navigate_to_chat: false,
            }]
        }
        "retry_lan" => {
            state.telemetry_status_banner =
                Some("Retrying native Tokio LAN transport...".to_string());
            vec![BackendRequest::StartTransport {
                kind: TransportKind::Lan,
                navigate_to_chat: false,
            }]
        }
        "export" => {
            state.telemetry_status_banner =
                Some("Exporting sanitized diagnostics JSON...".to_string());
            vec![BackendRequest::ExportDiagnostics]
        }
        _ => {
            let back = if state.previous_screen == Screen::Chat {
                Screen::Chat
            } else {
                Screen::Home
            };
            navigate_to(state, back);
            Vec::new()
        }
    }
}

// ---------------------------------------------------------------------------
// Modals (Full keyboard + mouse parity)
// ---------------------------------------------------------------------------

fn handle_modal_key(state: &mut AppState, key: KeyEvent) -> Vec<BackendRequest> {
    let Some(modal) = state.modal.clone() else {
        return Vec::new();
    };
    match modal {
        Modal::Settings => handle_settings_key(state, key),
        Modal::Connection(mut cm) => {
            if cm.is_connecting {
                return Vec::new();
            }
            let len = CONN_OPTIONS.len();
            match key.code {
                KeyCode::Esc | KeyCode::Char('4') => {
                    close_modal_restore_focus(state);
                    Vec::new()
                }
                KeyCode::Up | KeyCode::BackTab | KeyCode::Char('k') => {
                    cm.selected_index = (cm.selected_index + len - 1) % len;
                    state.modal = Some(Modal::Connection(cm));
                    Vec::new()
                }
                KeyCode::Down | KeyCode::Tab | KeyCode::Char('j') => {
                    cm.selected_index = (cm.selected_index + 1) % len;
                    state.modal = Some(Modal::Connection(cm));
                    Vec::new()
                }
                KeyCode::Char('1') => activate_connection_option(state, 0),
                KeyCode::Char('2') => activate_connection_option(state, 1),
                KeyCode::Char('3') => activate_connection_option(state, 2),
                KeyCode::Enter | KeyCode::Char(' ') => {
                    activate_connection_option(state, cm.selected_index)
                }
                _ => Vec::new(),
            }
        }
        Modal::Help {
            scroll,
            selected,
            close_focused,
        } => {
            let total = help_total_rows(state);
            match key.code {
                KeyCode::Esc | KeyCode::Char('q') | KeyCode::Char('Q') => {
                    close_modal_restore_focus(state);
                    Vec::new()
                }
                KeyCode::Tab | KeyCode::BackTab => {
                    state.modal = Some(Modal::Help {
                        scroll,
                        selected,
                        close_focused: !close_focused,
                    });
                    Vec::new()
                }
                KeyCode::Enter | KeyCode::Char(' ') if close_focused => {
                    close_modal_restore_focus(state);
                    Vec::new()
                }
                KeyCode::Up | KeyCode::Char('k') => {
                    let next_sel = (selected + total - 1) % total;
                    state.modal = Some(Modal::Help {
                        scroll: scroll.min(next_sel),
                        selected: next_sel,
                        close_focused: false,
                    });
                    Vec::new()
                }
                KeyCode::Down | KeyCode::Char('j') => {
                    let next_sel = (selected + 1) % total;
                    state.modal = Some(Modal::Help {
                        scroll,
                        selected: next_sel,
                        close_focused: false,
                    });
                    Vec::new()
                }
                KeyCode::Home => {
                    state.modal = Some(Modal::Help {
                        scroll: 0,
                        selected: 0,
                        close_focused: false,
                    });
                    Vec::new()
                }
                KeyCode::End => {
                    state.modal = Some(Modal::Help {
                        scroll: total.saturating_sub(1),
                        selected: total.saturating_sub(1),
                        close_focused: false,
                    });
                    Vec::new()
                }
                _ => Vec::new(),
            }
        }
        Modal::PeerInfo(mut pm) => match key.code {
            KeyCode::Esc | KeyCode::Char('q') | KeyCode::Char('Q') => {
                close_modal_restore_focus(state);
                Vec::new()
            }
            KeyCode::Left | KeyCode::BackTab | KeyCode::Char('h') => {
                pm.selected_action = (pm.selected_action + 3) % 4;
                state.modal = Some(Modal::PeerInfo(pm));
                Vec::new()
            }
            KeyCode::Right | KeyCode::Tab | KeyCode::Char('l') => {
                pm.selected_action = (pm.selected_action + 1) % 4;
                state.modal = Some(Modal::PeerInfo(pm));
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                let idx = pm.selected_action;
                activate_peer_info_action(state, pm, idx)
            }
            _ => Vec::new(),
        },
        Modal::EditTheme(mut et) => match key.code {
            KeyCode::Esc => {
                attempt_close_edit_theme(state);
                Vec::new()
            }
            KeyCode::Tab => {
                et.selected_row = if et.selected_row < 4 { 4 } else { 0 };
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::BackTab => {
                et.selected_row = if et.selected_row == 4 { 3 } else { 4 };
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::Up | KeyCode::Char('k') => {
                et.selected_row = (et.selected_row + 4) % 5;
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::Down | KeyCode::Char('j') => {
                et.selected_row = (et.selected_row + 1) % 5;
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::Left => {
                adjust_edit_theme(state, &mut et, -1);
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::Right => {
                adjust_edit_theme(state, &mut et, 1);
                state.modal = Some(Modal::EditTheme(et));
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                if et.selected_row < 4 {
                    adjust_edit_theme(state, &mut et, 1);
                    state.modal = Some(Modal::EditTheme(et));
                    Vec::new()
                } else {
                    let btn_idx = et.footer_index;
                    activate_edit_theme_footer(state, et, btn_idx)
                }
            }
            _ => Vec::new(),
        },
        Modal::TransportError(mut te) => match key.code {
            KeyCode::Esc | KeyCode::Char('q') | KeyCode::Char('Q') => {
                activate_transport_error_action(state, te, 2)
            }
            KeyCode::Left | KeyCode::BackTab | KeyCode::Char('h') => {
                te.selected_action = (te.selected_action + 2) % 3;
                state.modal = Some(Modal::TransportError(te));
                Vec::new()
            }
            KeyCode::Right | KeyCode::Tab | KeyCode::Char('l') => {
                te.selected_action = (te.selected_action + 1) % 3;
                state.modal = Some(Modal::TransportError(te));
                Vec::new()
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                let idx = te.selected_action;
                activate_transport_error_action(state, te, idx)
            }
            _ => Vec::new(),
        },
        Modal::UnsavedChanges {
            target,
            selected_action,
        } => match key.code {
            KeyCode::Left
            | KeyCode::Right
            | KeyCode::Tab
            | KeyCode::BackTab
            | KeyCode::Char('h')
            | KeyCode::Char('l') => {
                state.modal = Some(Modal::UnsavedChanges {
                    target,
                    selected_action: 1 - selected_action,
                });
                Vec::new()
            }
            KeyCode::Char('y') | KeyCode::Char('Y') | KeyCode::Char('d') | KeyCode::Char('D') => {
                activate_unsaved_changes_button(state, target, 0)
            }
            KeyCode::Esc | KeyCode::Char('n') | KeyCode::Char('N') => {
                activate_unsaved_changes_button(state, target, 1)
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                activate_unsaved_changes_button(state, target, selected_action)
            }
            _ => Vec::new(),
        },
        Modal::ConfirmReset { selected_action } => match key.code {
            KeyCode::Left
            | KeyCode::Right
            | KeyCode::Tab
            | KeyCode::BackTab
            | KeyCode::Char('h')
            | KeyCode::Char('l') => {
                state.modal = Some(Modal::ConfirmReset {
                    selected_action: 1 - selected_action,
                });
                Vec::new()
            }
            KeyCode::Char('y') | KeyCode::Char('Y') | KeyCode::Char('r') | KeyCode::Char('R') => {
                activate_confirm_reset_button(state, 0)
            }
            KeyCode::Esc | KeyCode::Char('n') | KeyCode::Char('N') => {
                activate_confirm_reset_button(state, 1)
            }
            KeyCode::Enter | KeyCode::Char(' ') => {
                activate_confirm_reset_button(state, selected_action)
            }
            _ => Vec::new(),
        },
        Modal::CommandPalette(mut cp) => {
            let items = filtered_palette_entries(&cp.query);
            match key.code {
                KeyCode::Esc => {
                    close_modal_restore_focus(state);
                    Vec::new()
                }
                KeyCode::Up => {
                    if !items.is_empty() {
                        cp.selected_index = (cp.selected_index + items.len() - 1) % items.len();
                    }
                    state.modal = Some(Modal::CommandPalette(cp));
                    Vec::new()
                }
                KeyCode::Down => {
                    if !items.is_empty() {
                        cp.selected_index = (cp.selected_index + 1) % items.len();
                    }
                    state.modal = Some(Modal::CommandPalette(cp));
                    Vec::new()
                }
                KeyCode::Backspace => {
                    cp.query.pop();
                    cp.selected_index = 0;
                    state.modal = Some(Modal::CommandPalette(cp));
                    Vec::new()
                }
                KeyCode::Enter => {
                    state.modal = None;
                    if let Some((id, _, _)) = items.get(cp.selected_index) {
                        return run_palette_action(state, id);
                    }
                    Vec::new()
                }
                KeyCode::Char(c) if !key.modifiers.contains(KeyModifiers::CONTROL) => {
                    cp.query.push(c);
                    cp.selected_index = 0;
                    state.modal = Some(Modal::CommandPalette(cp));
                    Vec::new()
                }
                _ => Vec::new(),
            }
        }
    }
}

fn activate_peer_info_action(
    state: &mut AppState,
    pm: PeerInfoModalState,
    btn_idx: usize,
) -> Vec<BackendRequest> {
    state.modal = None;
    match btn_idx {
        0 => {
            if let Some(pid) = pm.peer.peer_id {
                navigate_to(state, Screen::Chat);
                vec![BackendRequest::SetConversation(pid)]
            } else {
                Vec::new()
            }
        }
        1 => {
            if let (Some(pid), Some(fp)) = (pm.peer.peer_id, pm.peer.fingerprint) {
                vec![BackendRequest::VerifyPeer {
                    peer_id: pid,
                    fingerprint: fp,
                }]
            } else {
                state.push_toast(
                    "warning",
                    "Cannot Verify Yet",
                    "Complete a Noise XX handshake before pinning fingerprint.",
                );
                Vec::new()
            }
        }
        2 => {
            let ident = pm.peer.peer_id.unwrap_or(pm.peer.address);
            if pm.peer.state == PeerLifecycleState::Blocked {
                vec![BackendRequest::UnblockPeer(ident)]
            } else {
                vec![BackendRequest::BlockPeer(ident)]
            }
        }
        _ => Vec::new(),
    }
}

fn activate_edit_theme_footer(
    state: &mut AppState,
    mut et: EditThemeModalState,
    btn_idx: usize,
) -> Vec<BackendRequest> {
    match btn_idx {
        0 => {
            let mut next = state.settings.clone();
            next.density = et.density.clone();
            next.show_timestamps = et.show_timestamps;
            next.base_theme = et.base_theme.clone();
            next.accent = et.accent.clone();
            et.save_state = SaveState::SavingChanges;
            state.modal = Some(Modal::EditTheme(et));
            vec![BackendRequest::SaveSettings(Box::new(next))]
        }
        1 => {
            state.clear_theme_preview();
            close_modal_restore_focus(state);
            Vec::new()
        }
        _ => {
            et.density = "comfortable".to_string();
            et.show_timestamps = true;
            et.base_theme = "midnight".to_string();
            et.accent = "blue".to_string();
            et.save_state = if et.is_dirty() {
                SaveState::UnsavedChanges
            } else {
                SaveState::AllChangesSaved
            };
            et.hint = Some("Defaults loaded in preview. Select Apply to persist.".to_string());
            apply_edit_theme_preview(state, &et);
            state.modal = Some(Modal::EditTheme(et));
            Vec::new()
        }
    }
}

fn activate_transport_error_action(
    state: &mut AppState,
    te: TransportErrorModalState,
    btn_idx: usize,
) -> Vec<BackendRequest> {
    state.modal = None;
    let next_kind = match btn_idx {
        0 => te.transport,
        1 => {
            if te.transport == TransportKind::Lan {
                TransportKind::Bluetooth
            } else {
                TransportKind::Lan
            }
        }
        _ => TransportKind::Offline,
    };
    vec![BackendRequest::StartTransport {
        kind: next_kind,
        navigate_to_chat: true,
    }]
}

fn activate_unsaved_changes_button(
    state: &mut AppState,
    target: UnsavedChangesTarget,
    btn_idx: usize,
) -> Vec<BackendRequest> {
    if btn_idx == 0 {
        state.clear_theme_preview();
        state.paused_edit_theme = None;
        close_modal_restore_focus(state);
        if target == UnsavedChangesTarget::SettingsModal {
            state.settings_state.draft = state.settings_state.initial_committed.clone();
            state.settings_state.startup_enabled = state.settings_state.startup_initial;
            state.settings_state.path_enabled = state.settings_state.path_initial;
            state.settings_state.save_state = SaveState::AllChangesSaved;
            state.settings_state.status_message = None;
        }
        state.push_toast(
            "info",
            "Changes Discarded",
            "Reverted to saved configuration.",
        );
    } else {
        match target {
            UnsavedChangesTarget::SettingsModal => {
                state.modal = Some(Modal::Settings);
            }
            UnsavedChangesTarget::EditThemeModal => {
                if let Some(et) = state.paused_edit_theme.take() {
                    state.modal = Some(Modal::EditTheme(et));
                } else {
                    close_modal_restore_focus(state);
                }
            }
        }
    }
    Vec::new()
}

fn activate_confirm_reset_button(state: &mut AppState, btn_idx: usize) -> Vec<BackendRequest> {
    state.modal = Some(Modal::Settings);
    if btn_idx == 0 {
        vec![BackendRequest::ResetSettingsDefaults]
    } else {
        Vec::new()
    }
}

fn activate_connection_option(state: &mut AppState, idx: usize) -> Vec<BackendRequest> {
    let (kind, busy_msg) = match idx {
        0 => (
            TransportKind::Bluetooth,
            "Initializing Bluetooth adapter and native GATT...",
        ),
        1 => (
            TransportKind::Lan,
            "Initializing LAN UDP discovery and TCP listener...",
        ),
        2 => (TransportKind::Offline, "Entering Offline Mode..."),
        _ => {
            state.modal = None;
            return Vec::new();
        }
    };
    state.modal = Some(Modal::Connection(ConnectionModalState {
        selected_index: idx,
        is_connecting: true,
        status_message: Some(busy_msg.to_string()),
        is_error: false,
    }));
    vec![BackendRequest::StartTransport {
        kind,
        navigate_to_chat: true,
    }]
}

fn adjust_edit_theme(state: &mut AppState, et: &mut EditThemeModalState, delta: i32) {
    match et.selected_row {
        0 => {
            et.density = if et.density == "compact" {
                "comfortable".to_string()
            } else {
                "compact".to_string()
            };
        }
        1 => {
            et.show_timestamps = !et.show_timestamps;
        }
        2 => {
            let pos = BASE_THEME_CHOICES
                .iter()
                .position(|(id, _, _)| *id == et.base_theme)
                .unwrap_or(0);
            let next = (pos as i32 + delta).rem_euclid(BASE_THEME_CHOICES.len() as i32) as usize;
            et.base_theme = BASE_THEME_CHOICES[next].0.to_string();
        }
        3 => {
            let pos = ACCENT_CHOICES
                .iter()
                .position(|(id, _, _)| *id == et.accent)
                .unwrap_or(0);
            let next = (pos as i32 + delta).rem_euclid(ACCENT_CHOICES.len() as i32) as usize;
            et.accent = ACCENT_CHOICES[next].0.to_string();
        }
        4 => {
            et.footer_index = (et.footer_index as i32 + delta).rem_euclid(3) as usize;
            return;
        }
        _ => return,
    }
    et.save_state = if et.is_dirty() {
        SaveState::UnsavedChanges
    } else {
        SaveState::AllChangesSaved
    };
    apply_edit_theme_preview(state, et);
}

fn apply_edit_theme_preview(state: &mut AppState, et: &EditThemeModalState) {
    state.preview_base_theme = Some(et.base_theme.clone());
    state.preview_accent = Some(et.accent.clone());
    state.preview_density = Some(et.density.clone());
    state.preview_show_timestamps = Some(et.show_timestamps);
}

fn attempt_close_edit_theme(state: &mut AppState) {
    if let Some(Modal::EditTheme(et)) = state.modal.clone() {
        if et.is_dirty() {
            state.paused_edit_theme = Some(et);
            state.modal = Some(Modal::UnsavedChanges {
                target: UnsavedChangesTarget::EditThemeModal,
                selected_action: 1,
            });
            return;
        }
    }
    state.clear_theme_preview();
    close_modal_restore_focus(state);
}

fn run_palette_action(state: &mut AppState, id: &str) -> Vec<BackendRequest> {
    match id {
        "connect" => {
            state.modal = Some(Modal::Connection(ConnectionModalState::default()));
            Vec::new()
        }
        "chat" => {
            navigate_to(state, Screen::Chat);
            Vec::new()
        }
        "peers" => {
            navigate_to(state, Screen::Peers);
            vec![BackendRequest::RefreshSnapshot]
        }
        "settings" => open_settings_modal(state, 0),
        "edit_theme" => {
            open_edit_theme_modal(state);
            Vec::new()
        }
        "commands" => {
            navigate_to(state, Screen::Commands);
            Vec::new()
        }
        "telemetry" => open_telemetry_screen(state),
        "scan" => vec![BackendRequest::TriggerScan],
        "home" => {
            navigate_to(state, Screen::Home);
            Vec::new()
        }
        "clear" => {
            state
                .inline_entries
                .retain(|e| e.conversation != state.active_conversation);
            vec![BackendRequest::ClearConversation]
        }
        "quit" => {
            state.should_quit = true;
            state.quit_reason = "palette_quit".to_string();
            Vec::new()
        }
        _ => Vec::new(),
    }
}

fn insert_char_at(s: &mut String, char_idx: usize, ch: char) {
    let byte_idx = s
        .char_indices()
        .nth(char_idx)
        .map(|(b, _)| b)
        .unwrap_or(s.len());
    s.insert(byte_idx, ch);
}

fn remove_char_at(s: &mut String, char_idx: usize) {
    if let Some((byte_idx, _)) = s.char_indices().nth(char_idx) {
        s.remove(byte_idx);
    }
}
