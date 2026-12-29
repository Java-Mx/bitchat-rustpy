//! Comprehensive layout, usability, accessibility (mouse + keyboard parity),
//! keybinding-registry, autocomplete, settings-feedback, telemetry, and multi-viewport
//! visual-regression `TestBackend` tests for `bitchat-tui`.

use std::collections::BTreeMap;

use _bitchat_core::application::session::{
    ChatMessage, NetworkDiagnosticsSnapshot, PUBLIC_CHANNEL,
};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::lan::{HostNetworkInterface, HostNetworkSnapshot};
use _bitchat_core::peers::{PeerLifecycleState, PeerRecord, TrustState};
use _bitchat_core::platform::windows_firewall::inspect_windows_firewall;
use _bitchat_core::settings::SaveState;
use bitchat_tui::app::actions::{handle_backend_event, handle_key_event, handle_mouse_event};
use bitchat_tui::app::state::{
    AppState, ChatFocus, CommandPaletteState, CommandsFocus, ConnectionModalState,
    EditThemeModalState, Modal, PeerInfoModalState, PeersFocus, Screen, TelemetryFocus,
    TransportErrorModalState, UnsavedChangesTarget,
};
use bitchat_tui::backend::{BackendEvent, BackendRequest};
use bitchat_tui::input::{
    canonical_key_name, resolve_global_action, validate_keybinding_change, GlobalAction,
};
use bitchat_tui::ui;
use bitchat_tui::ui::layout::{split_chat_layout, wrap_text};
use bitchat_tui::ui::theme::{
    crc32_ieee, parse_hex_color, peer_color_hex, ThemePalette, ACCENT_CHOICES, BASE_THEME_CHOICES,
    SELF_COLOR_HEX,
};
use crossterm::event::{KeyCode, KeyEvent, KeyModifiers, MouseButton, MouseEvent, MouseEventKind};
use ratatui::backend::TestBackend;
use ratatui::layout::Rect;
use ratatui::style::Color;
use ratatui::Terminal;

fn key(code: KeyCode) -> KeyEvent {
    KeyEvent::new(code, KeyModifiers::NONE)
}

fn ctrl(c: char) -> KeyEvent {
    KeyEvent::new(KeyCode::Char(c), KeyModifiers::CONTROL)
}

fn click_rect(rect: Rect) -> MouseEvent {
    MouseEvent {
        kind: MouseEventKind::Down(MouseButton::Left),
        column: rect.x + rect.width / 2,
        row: rect.y + rect.height / 2,
        modifiers: KeyModifiers::NONE,
    }
}

fn render_to_terminal(state: &mut AppState, width: u16, height: u16) -> Terminal<TestBackend> {
    let backend = TestBackend::new(width, height);
    let mut terminal = Terminal::new(backend).expect("create test terminal");
    terminal
        .draw(|f| ui::render(f, state))
        .expect("render frame without panic");
    terminal
}

fn buffer_to_string(terminal: &Terminal<TestBackend>, width: u16, height: u16) -> String {
    let buf = terminal.backend().buffer();
    let mut out = String::new();
    for y in 0..height {
        for x in 0..width {
            out.push_str(buf[(x, y)].symbol());
        }
        out.push('\n');
    }
    out
}

fn render_to_string(state: &mut AppState, width: u16, height: u16) -> String {
    let term = render_to_terminal(state, width, height);
    buffer_to_string(&term, width, height)
}

fn sample_peer() -> PeerRecord {
    PeerRecord {
        record_key: "lan::192.168.1.50:41235".into(),
        peer_id: Some("fedcba9876543210".into()),
        nickname: "Bob".into(),
        address: "192.168.1.50:41235".into(),
        transport: "lan".into(),
        state: PeerLifecycleState::Connected,
        trust_state: TrustState::TofuTrusted,
        fingerprint: Some("b".repeat(64)),
        rssi: None,
        first_seen_at: 1.0,
        last_seen_at: 2.0,
        connected_at: Some(1.5),
        authenticated: true,
    }
}

#[test]
fn theme_tokens_match_midnight_platinum_and_all_five_accents() {
    let midnight_blue = ThemePalette::resolve("midnight", "blue");
    assert_eq!(midnight_blue.app_bg, Color::Rgb(0x08, 0x0a, 0x0f));
    assert_eq!(midnight_blue.accent, Color::Rgb(0x58, 0xa6, 0xff));
    assert_eq!(midnight_blue.success, Color::Rgb(0x3f, 0xb9, 0x50));
    assert_eq!(midnight_blue.error, Color::Rgb(0xf8, 0x51, 0x49));
    assert_eq!(midnight_blue.table_header_fg, midnight_blue.primary_text);

    let platinum_emerald = ThemePalette::resolve("platinum_black", "emerald");
    assert_eq!(platinum_emerald.app_bg, Color::Rgb(0x00, 0x00, 0x00));
    assert_eq!(platinum_emerald.accent, Color::Rgb(0x56, 0xd3, 0x64));

    for (base_id, _, _) in BASE_THEME_CHOICES {
        for (acc_id, _, hex) in ACCENT_CHOICES {
            let p = ThemePalette::resolve(base_id, acc_id);
            assert_eq!(p.accent, parse_hex_color(hex).unwrap());
        }
    }
}

#[test]
fn deterministic_crc32_peer_colors_match_ieee_standard() {
    assert_eq!(crc32_ieee(b"123456789"), 0xcbf4_3926);
    assert_eq!(peer_color_hex("you"), SELF_COLOR_HEX);
    assert_eq!(peer_color_hex("self"), SELF_COLOR_HEX);
    assert_eq!(peer_color_hex("Local"), SELF_COLOR_HEX);

    let alice_1 = peer_color_hex("Alice");
    let alice_2 = peer_color_hex("Alice");
    assert_eq!(alice_1, alice_2);
    assert!(alice_1.starts_with('#') && alice_1.len() == 7);
}

#[test]
fn centralized_keybinding_registry_resolves_protects_and_detects_conflicts() {
    let mut kb = BTreeMap::new();
    kb.insert("help".into(), "f1".into());
    kb.insert("quit".into(), "ctrl+q".into());
    kb.insert("clear_chat".into(), "q".into());

    assert_eq!(
        canonical_key_name(&KeyEvent::new(
            KeyCode::Char('P'),
            KeyModifiers::CONTROL | KeyModifiers::SHIFT
        ))
        .as_deref(),
        Some("ctrl+shift+p")
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::F(1)), &kb, true),
        Some(GlobalAction::Help)
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::F(5)), &kb, true),
        Some(GlobalAction::Telemetry)
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::F(6)), &kb, true),
        Some(GlobalAction::Commands)
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::F(7)), &kb, true),
        Some(GlobalAction::Connect)
    );
    assert_eq!(
        resolve_global_action(&ctrl('q'), &kb, true),
        Some(GlobalAction::Quit)
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::Char('q')), &kb, true),
        None
    );
    assert_eq!(
        resolve_global_action(&key(KeyCode::Char('q')), &kb, false),
        Some(GlobalAction::ClearChat)
    );

    // Protected navigation keys cannot be rebound
    assert!(validate_keybinding_change("help", "escape", &kb).is_err());
    assert!(validate_keybinding_change("help", "tab", &kb).is_err());
    assert!(validate_keybinding_change("help", "ctrl+c", &kb).is_err());
    // Duplicate conflicts detected
    assert!(validate_keybinding_change("settings", "f1", &kb).is_err());
    // Unique valid key accepted (F8 is bound to Dashboard/Home; F10 is unbound)
    assert!(validate_keybinding_change("settings", "F8", &kb).is_err());
    assert_eq!(
        validate_keybinding_change("settings", "F10", &kb).as_deref(),
        Ok("f10")
    );
}

#[test]
fn wrap_text_handles_long_tokens_unicode_multiline_and_empty() {
    assert_eq!(wrap_text("", 12), vec![""]);
    let multi = wrap_text("line one\nline two", 20);
    assert_eq!(multi, vec!["line one", "line two"]);

    let long_fp = "a".repeat(64);
    let fp_lines = wrap_text(&long_fp, 20);
    assert_eq!(fp_lines.len(), 4);
    assert!(fp_lines.iter().all(|l| l.chars().count() <= 20));

    let uni = wrap_text("🔒 Encrypted 日本語 メッセージ test", 14);
    assert!(uni.len() >= 2);
    assert!(uni.iter().all(|l| l.chars().count() <= 14));
}

#[test]
fn peer_sidebar_never_clips_headings_in_comfortable_or_compact_density() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.active_transport = TransportKind::Bluetooth;
    state.ble_started = true;
    state.ble_telemetry.scanning_active = true;
    state.ble_telemetry.peripheral_failed = true;

    for density in ["comfortable", "compact"] {
        state.settings.density = density.into();
        let frame = render_to_string(&mut state, 120, 40);
        assert!(
            frame.contains("Local Node [#public]"),
            "density={density} clipped Local Node heading"
        );
        assert!(
            frame.contains("Connected (Enter: Chat)"),
            "density={density} clipped Connected heading"
        );
        assert!(
            frame.contains("Discovered (Nearby)"),
            "density={density} clipped Discovered heading"
        );
        assert!(!frame.contains("Local Node [#pub…"));
        assert!(!frame.contains("Local Node [#pub..."));
        assert!(!frame.contains("Connected (Enter…"));
        assert!(!frame.contains("Discovered (Near…"));
    }

    // Verify dynamic scaling retains conversation majority width
    let area = Rect::new(0, 0, 120, 40);
    let comf = split_chat_layout(area, 0, false);
    let comp = split_chat_layout(area, 0, true);
    assert!(comp.sidebar.unwrap().width < comf.sidebar.unwrap().width);
    assert!(comf.chat_view.width >= 88);
    assert!(comp.chat_view.width >= 90);
}

#[test]
fn consecutive_chat_messages_have_vertical_spacing_even_in_compact_mode() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.inline_entries.clear();
    state.settings.density = "compact".into();
    state.messages.push(ChatMessage {
        conversation: PUBLIC_CHANNEL.into(),
        sender_id: state.peer_id.clone(),
        sender_name: "Anonymous".into(),
        content: "hello".into(),
        timestamp: 1_700_000_001.0,
        is_local: true,
        is_encrypted: false,
        is_system: false,
    });
    state.messages.push(ChatMessage {
        conversation: PUBLIC_CHANNEL.into(),
        sender_id: state.peer_id.clone(),
        sender_name: "Anonymous".into(),
        content: "why\nsecond line".into(),
        timestamp: 1_700_000_002.0,
        is_local: true,
        is_encrypted: false,
        is_system: false,
    });

    let frame = render_to_string(&mut state, 120, 40);
    let lines: Vec<&str> = frame.lines().collect();
    let hello_row = lines
        .iter()
        .position(|l| l.contains("hello"))
        .expect("hello message rendered");
    let second_hdr_row = lines
        .iter()
        .enumerate()
        .skip(hello_row + 1)
        .find(|(_, l)| l.contains("Anonymous (You)"))
        .map(|(i, _)| i)
        .expect("second message header rendered");
    assert!(
        second_hdr_row >= hello_row + 2,
        "Expected blank spacing row between message 1 (row {hello_row}) and message 2 header (row {second_hdr_row})"
    );
    assert!(frame.contains("second line"));
}

#[test]
fn autocomplete_scrolls_formats_transport_cleanly_and_supports_mouse_and_keyboard() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.chat_focus = ChatFocus::Composer;

    // 1. Typing `/` lists ALL commands (> 8) and scrolls smoothly past visible window
    handle_key_event(&mut state, key(KeyCode::Char('/')));
    assert!(
        state.autocomplete_items.len() >= 15,
        "Expected all commands in autocomplete, got {}",
        state.autocomplete_items.len()
    );
    for _ in 0..10 {
        handle_key_event(&mut state, key(KeyCode::Down));
    }
    let frame = render_to_string(&mut state, 120, 40);
    assert!(state.autocomplete_scroll > 0);
    assert!(frame.contains("Suggestions (11/"));

    // 2. Typing `/tr` renders `/transport [bluetooth | lan | offline]` with spacing BEFORE `Network`
    state.composer_text.clear();
    state.composer_cursor = 0;
    for ch in ['/', 't', 'r'] {
        handle_key_event(&mut state, key(KeyCode::Char(ch)));
    }
    let tr_frame = render_to_string(&mut state, 120, 40);
    assert!(tr_frame.contains("/transport [bluetooth | lan | offline]"));
    assert!(
        !tr_frame.contains("]Network"),
        "Transport syntax must NEVER run directly into Network category"
    );

    // 3. Accepting `/transport` via Tab opens distinct selectable Bluetooth / LAN / Offline options
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.composer_text, "/transport ");
    assert_eq!(state.autocomplete_items.len(), 3);
    assert!(state.autocomplete_items[0].label.contains("Bluetooth"));
    assert!(state.autocomplete_items[1].label.contains("LAN"));
    assert!(state.autocomplete_items[2].label.contains("Offline"));

    // 4. Render & click the LAN option with mouse -> executes `/transport lan`!
    let _ = render_to_string(&mut state, 120, 40);
    let lan_rect = state
        .hit_map
        .autocomplete_rows
        .iter()
        .find(|(_, idx)| *idx == 1)
        .map(|(r, _)| *r)
        .expect("LAN suggestion hitbox");
    let reqs = handle_mouse_event(&mut state, click_rect(lan_rect));
    assert!(matches!(
        reqs.as_slice(),
        [BackendRequest::ExecuteCommand(cmd)] if cmd == "/transport lan"
    ));
}

#[test]
fn settings_modal_unclipped_nav_standardized_save_mouse_fields_and_keybinding_capture() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;

    // Open Settings via F3
    handle_key_event(&mut state, key(KeyCode::F(3)));
    assert!(matches!(state.modal, Some(Modal::Settings)));

    let frame = render_to_string(&mut state, 120, 40);
    assert!(
        frame.contains("Network & Connectivity"),
        "Left nav category 'Network & Connectivity' must never clip"
    );
    assert!(frame.contains("ALL CHANGES SAVED"));
    assert!(!frame.contains("All changes saved to ~/.bitchat/config.json."));

    // Click 'Security & Privacy' category (idx 1) via mouse
    let sec_cat = state
        .hit_map
        .settings_categories
        .iter()
        .find(|(_, i)| *i == 1)
        .map(|(r, _)| *r)
        .expect("Security & Privacy hitbox");
    handle_mouse_event(&mut state, click_rect(sec_cat));
    assert_eq!(state.settings_state.active_category, 1);

    // Render Security & Privacy and click 'Maximum' radio option (opt 1) via mouse
    let _ = render_to_string(&mut state, 120, 40);
    let max_radio = state
        .hit_map
        .settings_fields
        .iter()
        .find(|(_, f, opt)| *f == 0 && *opt == Some(1))
        .map(|(r, _, _)| *r)
        .expect("Maximum security mode radio hitbox");
    handle_mouse_event(&mut state, click_rect(max_radio));
    assert_eq!(state.settings_state.draft.security_mode, "maximum");
    assert_eq!(state.settings_state.save_state, SaveState::UnsavedChanges);

    // Click Save button -> dispatches SaveSettings -> SettingsSaved renders ONLY `✓ ALL CHANGES SAVED`
    let save_btn = state.hit_map.settings_footer[0].0;
    let reqs = handle_mouse_event(&mut state, click_rect(save_btn));
    assert!(reqs
        .iter()
        .any(|r| matches!(r, BackendRequest::SaveSettings(_))));
    let saved_cfg = state.settings_state.draft.clone();
    handle_backend_event(&mut state, BackendEvent::SettingsSaved(Ok(saved_cfg)));
    assert_eq!(state.settings_state.save_state, SaveState::AllChangesSaved);
    assert!(state.settings_state.status_message.is_none());
    let saved_frame = render_to_string(&mut state, 120, 40);
    assert!(saved_frame.contains("✓ ALL CHANGES SAVED"));
    assert!(!saved_frame.contains("config.json"));

    // Navigate to Performance (idx 7) -> interactive keybinding capture & conflict check
    let perf_cat = state
        .hit_map
        .settings_categories
        .iter()
        .find(|(_, i)| *i == 7)
        .map(|(r, _)| *r)
        .expect("Performance category hitbox");
    handle_mouse_event(&mut state, click_rect(perf_cat));
    let _ = render_to_string(&mut state, 120, 40);
    // Click Settings keybinding row (field_idx = 3 -> action 'settings')
    let kb_row = state
        .hit_map
        .settings_fields
        .iter()
        .find(|(_, f, _)| *f == 3)
        .map(|(r, _, _)| *r)
        .expect("Settings keybinding row hitbox");
    handle_mouse_event(&mut state, click_rect(kb_row));
    assert_eq!(state.settings_state.capturing_keybinding, Some(2));

    // Press conflicting F1 -> ValidationError
    handle_key_event(&mut state, key(KeyCode::F(1)));
    assert_eq!(state.settings_state.save_state, SaveState::ValidationError);
    assert!(state
        .settings_state
        .status_message
        .as_deref()
        .unwrap_or("")
        .contains("conflicts with"));

    // Re-enter capture and bind unique F10 -> succeeds!
    handle_mouse_event(&mut state, click_rect(kb_row));
    handle_key_event(&mut state, key(KeyCode::F(10)));
    assert_eq!(
        state
            .settings_state
            .draft
            .keybindings
            .get("settings")
            .map(String::as_str),
        Some("f10")
    );
}

#[test]
fn peers_screen_all_seven_buttons_work_via_mouse_and_keyboard() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Peers;
    state.peers.push(sample_peer());
    let _ = render_to_string(&mut state, 120, 40);

    assert_eq!(state.hit_map.peers_footer.len(), 7);
    let footer_hits = state.hit_map.peers_footer.clone();
    let btn_rect = |id: &str| {
        footer_hits
            .iter()
            .find(|(_, b)| *b == id)
            .map(|(r, _)| *r)
            .unwrap_or_else(|| panic!("missing Peers button hitbox for {id}"))
    };

    // Mouse click Refresh
    let r = handle_mouse_event(&mut state, click_rect(btn_rect("refresh")));
    assert!(r.iter().any(|x| matches!(x, BackendRequest::TriggerScan)));

    // Mouse click Connect
    let r = handle_mouse_event(&mut state, click_rect(btn_rect("connect")));
    assert!(r
        .iter()
        .any(|x| matches!(x, BackendRequest::ConnectPeer(_))));

    // Mouse click Disconnect
    let r = handle_mouse_event(&mut state, click_rect(btn_rect("disconnect")));
    assert!(r
        .iter()
        .any(|x| matches!(x, BackendRequest::DisconnectPeer(_))));

    // Mouse click Block
    let r = handle_mouse_event(&mut state, click_rect(btn_rect("block")));
    assert!(r.iter().any(|x| matches!(x, BackendRequest::BlockPeer(_))));

    // Mouse click Peer Info -> opens PeerInfoModal
    handle_mouse_event(&mut state, click_rect(btn_rect("peer_info")));
    assert!(matches!(state.modal, Some(Modal::PeerInfo(_))));
    let _ = render_to_string(&mut state, 120, 40);
    // Click Close in PeerInfoModal via mouse
    let close_rect = state.hit_map.peer_info_buttons[3].0;
    handle_mouse_event(&mut state, click_rect(close_rect));
    assert!(state.modal.is_none());

    // Keyboard Tab -> ManualInput -> Footer(0) -> Space activates Connect
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.peers_focus, PeersFocus::ManualInput);
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.peers_focus, PeersFocus::Footer(0));
    let r = handle_key_event(&mut state, key(KeyCode::Char(' ')));
    assert!(r
        .iter()
        .any(|x| matches!(x, BackendRequest::ConnectPeer(_))));

    // Mouse click Open Chat -> switches to Chat
    let _ = render_to_string(&mut state, 120, 40);
    let r = handle_mouse_event(&mut state, click_rect(btn_rect("open_chat")));
    assert_eq!(state.screen, Screen::Chat);
    assert!(r
        .iter()
        .any(|x| matches!(x, BackendRequest::SetConversation(_))));
}

#[test]
fn modals_support_mouse_and_keyboard_parity_unsaved_edit_theme_and_ble_error() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;

    // 1. UnsavedChangesModal: Tab switches button focus; mouse click Keep Editing restores Settings
    state.modal = Some(Modal::UnsavedChanges {
        target: UnsavedChangesTarget::SettingsModal,
        selected_action: 1,
    });
    let _ = render_to_string(&mut state, 120, 40);
    assert_eq!(state.hit_map.unsaved_buttons.len(), 2);
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert!(matches!(
        state.modal,
        Some(Modal::UnsavedChanges {
            selected_action: 0,
            ..
        })
    ));
    let keep_rect = state.hit_map.unsaved_buttons[1].0;
    handle_mouse_event(&mut state, click_rect(keep_rect));
    assert!(matches!(state.modal, Some(Modal::Settings)));

    // 2. EditThemeModal: mouse click row cycles theme & mouse click Cancel closes
    state.modal = Some(Modal::EditTheme(EditThemeModalState::from_settings(
        &state.settings,
    )));
    let _ = render_to_string(&mut state, 120, 40);
    assert_eq!(state.hit_map.edit_theme_rows.len(), 4);
    assert_eq!(state.hit_map.edit_theme_footer.len(), 3);
    let density_row = state.hit_map.edit_theme_rows[0].0;
    handle_mouse_event(&mut state, click_rect(density_row));
    assert_eq!(state.preview_density.as_deref(), Some("compact"));
    let cancel_rect = state.hit_map.edit_theme_footer[1].0;
    handle_mouse_event(&mut state, click_rect(cancel_rect));
    assert!(state.modal.is_none());

    // 3. TransportErrorModal: mouse click Retry dispatches StartTransport
    state.modal = Some(Modal::TransportError(TransportErrorModalState {
        transport: TransportKind::Bluetooth,
        title: "! Bluetooth Error".into(),
        error_message: "Adapter off".into(),
        details: None,
        bluetooth_available: false,
        central_active: false,
        peripheral_failure: true,
        selected_action: 0,
    }));
    let _ = render_to_string(&mut state, 120, 40);
    assert_eq!(state.hit_map.ble_error_buttons.len(), 3);
    let retry_rect = state.hit_map.ble_error_buttons[0].0;
    let reqs = handle_mouse_event(&mut state, click_rect(retry_rect));
    assert!(matches!(
        reqs.as_slice(),
        [BackendRequest::StartTransport {
            kind: TransportKind::Bluetooth,
            ..
        }]
    ));
}

#[test]
fn telemetry_uses_white_foreground_and_displays_complete_wifi_network_diagnostics() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Telemetry;
    state.network_diag = Some(NetworkDiagnosticsSnapshot {
        lan_interfaces: Vec::new(),
        host_network: HostNetworkSnapshot {
            status: "Connected".into(),
            connection_name: Some("BSNL FIBER 2".into()),
            connection_type: "Wi-Fi".into(),
            active_interface: Some("Wi-Fi".into()),
            adapter_description: Some("Intel(R) Wi-Fi 6E AX211 160MHz".into()),
            interface_state: "Up".into(),
            is_default_route: true,
            ssid: Some("BSNL FIBER".into()),
            signal_percent: Some(97),
            ipv4_addresses: vec!["192.168.1.34".into()],
            ipv6_addresses: vec!["fe80::5b:3d8a:30c9:83c6".into()],
            subnet_prefixes: vec![24, 64],
            default_gateway: Some("192.168.1.1".into()),
            dns_servers: vec!["192.168.1.1".into()],
            network_profile: Some("BSNL FIBER 2".into()),
            provider_backend: "Windows IPHelper + netsh WLAN".into(),
            availability_notes: Vec::new(),
            interfaces: vec![HostNetworkInterface {
                name: "Wi-Fi".into(),
                description: "Intel(R) Wi-Fi 6E AX211 160MHz".into(),
                kind: "Wi-Fi".into(),
                operational_state: "Up".into(),
                is_up: true,
                is_virtual: false,
                is_default_route: true,
                interface_index: 12,
                ipv4_addresses: vec!["192.168.1.34".into()],
                ipv6_addresses: vec!["fe80::5b:3d8a:30c9:83c6".into()],
                subnet_prefixes: vec![24, 64],
                gateways: vec!["192.168.1.1".into()],
                dns_servers: vec!["192.168.1.1".into()],
                ssid: Some("BSNL FIBER".into()),
                signal_percent: Some(97),
                connection_name: Some("BSNL FIBER 2".into()),
            }],
        },
        firewall: inspect_windows_firewall(41234, 41235, None),
        probed_at: 1.0,
    });

    let palette = state.palette();
    let term = render_to_terminal(&mut state, 120, 48);
    let text = buffer_to_string(&term, 120, 48);

    // Rich Wi-Fi/Network diagnostic fields present
    assert!(text.contains("BSNL FIBER 2"));
    assert!(text.contains("Intel(R) Wi-Fi 6E AX211 160MHz"));
    assert!(text.contains("192.168.1.34"));
    assert!(text.contains("fe80::5b:3d8a:30c9:83c6"));
    assert!(text.contains("192.168.1.1"));
    assert!(text.contains("97%"));

    // Ordinary `[✓]` markers MUST render in white (`palette.primary_text`), NOT bright green (`palette.success`)!
    let buf = term.backend().buffer();
    let mut found_white_check = false;
    for y in 0..48 {
        for x in 0..120 {
            if buf[(x, y)].symbol() == "✓" {
                assert_ne!(
                    buf[(x, y)].fg,
                    palette.success,
                    "Ordinary telemetry checkmarks must use white foreground, not green"
                );
                if buf[(x, y)].fg == palette.primary_text {
                    found_white_check = true;
                }
            }
        }
    }
    assert!(
        found_white_check,
        "Expected white [✓] checkmarks in Telemetry"
    );

    // Mouse click collapsible details bar toggles details
    assert!(!state.telemetry_show_details);
    let toggle_rect = *state
        .hit_map
        .telemetry_toggles
        .first()
        .expect("collapsible toggle hitbox");
    handle_mouse_event(&mut state, click_rect(toggle_rect));
    assert!(state.telemetry_show_details);

    // Keyboard Tab focuses footer buttons; Enter triggers Refresh
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.telemetry_focus, TelemetryFocus::Footer(0));
    let reqs = handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(reqs
        .iter()
        .any(|r| matches!(r, BackendRequest::RefreshNetworkDiagnostics)));
}

#[test]
fn chat_footer_and_commands_screen_support_keyboard_tab_and_mouse() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;

    // Tab cycles Composer -> Sidebar -> Footer(0) -> Composer
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.chat_focus, ChatFocus::Sidebar);
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.chat_focus, ChatFocus::Footer(0));
    // Right moves to Settings button (Footer(1)), Enter opens Settings modal
    handle_key_event(&mut state, key(KeyCode::Right));
    assert_eq!(state.chat_focus, ChatFocus::Footer(1));
    handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(matches!(state.modal, Some(Modal::Settings)));
    state.modal = None;

    // CommandsScreen: Tab cycles CommandsTable -> ShortcutsTable -> Footer(0)
    state.screen = Screen::Commands;
    let term = render_to_terminal(&mut state, 120, 40);
    let text = buffer_to_string(&term, 120, 40);
    assert!(text.contains("Slash Commands & Diagnostic Syntax"));
    assert!(text.contains("Global Keyboard Navigation Shortcuts"));
    assert!(!state.hit_map.commands_cmd_rows.is_empty());
    assert!(!state.hit_map.commands_kb_rows.is_empty());

    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.commands_focus, CommandsFocus::ShortcutsTable);
    handle_key_event(&mut state, key(KeyCode::Tab));
    assert_eq!(state.commands_focus, CommandsFocus::Footer(0));
    handle_key_event(&mut state, key(KeyCode::Enter));
    assert_eq!(state.screen, Screen::Chat);
}

#[test]
fn ble_central_only_notification_is_warning_deduplicated_and_bottom_right() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;

    for _ in 0..2 {
        handle_backend_event(
            &mut state,
            BackendEvent::TransportResult {
                requested: TransportKind::Bluetooth,
                result: Ok(
                    "BLE: Central scanning active • Peripheral unavailable (Central-only mode)"
                        .into(),
                ),
                navigate_to_chat: true,
            },
        );
    }

    assert_eq!(state.toasts.len(), 1);
    assert_eq!(state.toasts[0].severity, "warning");
    assert_eq!(state.toasts[0].title, "Bluetooth Notice");
    assert_eq!(state.toasts[0].count, 2);

    let frame = render_to_string(&mut state, 120, 40);
    let lines: Vec<&str> = frame.lines().collect();
    assert!(!lines[2].contains("Bluetooth Notice"));
    let lower_chat: String = lines[20..33].join("\n");
    assert!(lower_chat.contains("Bluetooth Notice"));
    let footer_band: String = lines[34..40].join("\n");
    assert!(!footer_band.contains("Bluetooth Notice"));
}

#[test]
fn every_screen_and_modal_renders_cleanly_across_80x24_to_160x50() {
    let mut state = AppState::for_testing();
    state.peers.push(sample_peer());

    let sizes = [(80, 24), (100, 30), (120, 40), (160, 50)];
    let screens = [
        Screen::Home,
        Screen::Chat,
        Screen::Peers,
        Screen::Commands,
        Screen::Telemetry,
    ];

    for (w, h) in sizes {
        for scr in screens {
            state.screen = scr;
            state.modal = None;
            let _ = render_to_string(&mut state, w, h);
        }

        state.screen = Screen::Chat;
        let peer = state.peers[0].clone();
        let modals = vec![
            Modal::Connection(ConnectionModalState::default()),
            Modal::Settings,
            Modal::Help {
                scroll: 0,
                selected: 0,
                close_focused: false,
            },
            Modal::PeerInfo(PeerInfoModalState {
                peer,
                selected_action: 0,
            }),
            Modal::EditTheme(EditThemeModalState::from_settings(&state.settings)),
            Modal::TransportError(TransportErrorModalState {
                transport: TransportKind::Bluetooth,
                title: "! Bluetooth Unavailable".into(),
                error_message: "Adapter powered off".into(),
                details: Some("stage=probe".into()),
                bluetooth_available: false,
                central_active: false,
                peripheral_failure: true,
                selected_action: 0,
            }),
            Modal::UnsavedChanges {
                target: UnsavedChangesTarget::SettingsModal,
                selected_action: 1,
            },
            Modal::ConfirmReset { selected_action: 1 },
            Modal::CommandPalette(CommandPaletteState {
                query: "set".into(),
                selected_index: 0,
            }),
        ];

        for m in modals {
            state.modal = Some(m);
            let _ = render_to_string(&mut state, w, h);
        }
    }
}

#[test]
fn chat_header_has_horizontal_divider_and_footer_actions_are_real_bold_buttons() {
    use ratatui::style::Modifier;

    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    let p = state.palette();

    let term = render_to_terminal(&mut state, 120, 40);
    let buf = term.backend().buffer();

    // 1. Row 0 contains header (`● BitChat`), Row 1 contains continuous horizontal divider `─`
    let row0: String = (0..120).map(|x| buf[(x, 0)].symbol()).collect();
    let row1: String = (0..120).map(|x| buf[(x, 1)].symbol()).collect();
    assert!(row0.contains("BitChat"), "row0={row0}");
    let divider_count = row1.chars().filter(|c| *c == '─').count();
    assert!(
        divider_count >= 100,
        "Expected full-width horizontal divider on row 1 below header, found {divider_count} chars: {row1}"
    );

    // 2. All 6 Chat footer buttons must be recorded and styled as real dark-backed bold buttons
    assert_eq!(state.hit_map.status_buttons.len(), 6);
    for (rect, id) in &state.hit_map.status_buttons {
        let mid_x = rect.x + rect.width / 2;
        let cell = &buf[(mid_x, rect.y)];
        assert_eq!(
            cell.bg, p.button_bg,
            "Chat footer button '{id}' must use p.button_bg (not header_bg)"
        );
        assert!(
            cell.modifier.contains(Modifier::BOLD),
            "Chat footer button '{id}' must use BOLD typography"
        );
    }

    // 3. Hovering a Chat footer button updates visual state to Hovered (focus_surface)
    let (settings_rect, _) = state
        .hit_map
        .status_buttons
        .iter()
        .find(|(_, id)| *id == "settings")
        .copied()
        .expect("settings footer button");
    handle_mouse_event(
        &mut state,
        MouseEvent {
            kind: MouseEventKind::Moved,
            column: settings_rect.x + 2,
            row: settings_rect.y,
            modifiers: KeyModifiers::NONE,
        },
    );
    assert_eq!(state.hovered_status_action, Some("settings"));
    let term_hover = render_to_terminal(&mut state, 120, 40);
    let hover_cell = &term_hover.backend().buffer()[(settings_rect.x + 2, settings_rect.y)];
    assert_eq!(hover_cell.bg, p.button_hover);
}

#[test]
fn settings_reset_requires_confirmation_and_supports_single_keybinding_reset_and_focus_restore() {
    use bitchat_tui::app::state::SettingsFocus;
    use bitchat_tui::input::{
        active_key_for_action, configurable_descriptors, validate_keybinding_change,
    };

    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.chat_focus = ChatFocus::Footer(1);

    // 1. Opening Settings via Enter on Footer(1) saves chat focus; closing restores Footer(1)
    handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(matches!(state.modal, Some(Modal::Settings)));
    handle_key_event(&mut state, key(KeyCode::Esc));
    assert!(state.modal.is_none());
    assert_eq!(state.chat_focus, ChatFocus::Footer(1));

    // 2. Re-open Settings, click/activate Reset -> opens ConfirmReset (does NOT reset immediately)
    handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(matches!(state.modal, Some(Modal::Settings)));
    let _ = render_to_terminal(&mut state, 120, 40);
    let reset_rect = state
        .hit_map
        .settings_footer
        .iter()
        .find(|(_, idx)| *idx == 2)
        .map(|(r, _)| *r)
        .expect("Reset footer button");
    let reqs = handle_mouse_event(&mut state, click_rect(reset_rect));
    assert!(reqs.is_empty());
    assert!(matches!(state.modal, Some(Modal::ConfirmReset { .. })));

    // Cancelling ConfirmReset returns to Settings without resetting
    let _ = render_to_terminal(&mut state, 120, 40);
    let cancel_rect = state
        .hit_map
        .confirm_reset_buttons
        .iter()
        .find(|(_, idx)| *idx == 1)
        .map(|(r, _)| *r)
        .expect("Cancel button on ConfirmReset");
    let reqs = handle_mouse_event(&mut state, click_rect(cancel_rect));
    assert!(reqs.is_empty());
    assert!(matches!(state.modal, Some(Modal::Settings)));

    // Confirming via Ctrl+R -> 'y' dispatches ResetSettingsDefaults and returns to Settings
    let _ = handle_key_event(
        &mut state,
        KeyEvent::new(KeyCode::Char('r'), KeyModifiers::CONTROL),
    );
    assert!(matches!(state.modal, Some(Modal::ConfirmReset { .. })));
    let reqs = handle_key_event(&mut state, key(KeyCode::Char('y')));
    assert!(matches!(state.modal, Some(Modal::Settings)));
    assert!(reqs
        .iter()
        .any(|r| matches!(r, BackendRequest::ResetSettingsDefaults)));

    // 3. Context-aware conflict detection: same key allowed in disjoint contexts (Peers vs Telemetry),
    //    but rejected when colliding with Global
    let mut map = state.settings_state.draft.keybindings.clone();
    assert!(validate_keybinding_change("peers_refresh", "r", &map).is_ok());
    assert!(validate_keybinding_change("telemetry_refresh", "r", &map).is_ok());
    assert!(validate_keybinding_change("settings", "f1", &map).is_err());

    // 4. Individual keybinding reset via Backspace in Performance -> Keybindings
    let settings_kb_idx = configurable_descriptors()
        .iter()
        .position(|d| d.action_id == "settings")
        .expect("settings descriptor");
    map.insert("settings".into(), "f10".into());
    state.settings_state.draft.keybindings = map;
    state.settings_state.active_category = 7;
    state.settings_state.focus = SettingsFocus::Fields;
    state.settings_state.field_index = 1 + settings_kb_idx;
    assert_eq!(
        active_key_for_action("settings", &state.settings_state.draft.keybindings),
        "f10"
    );
    handle_key_event(&mut state, key(KeyCode::Backspace));
    assert_eq!(
        active_key_for_action("settings", &state.settings_state.draft.keybindings),
        "f3"
    );
}

#[test]
fn chat_and_peer_views_sanitize_malicious_terminal_escapes_at_render_boundary() {
    use _bitchat_core::application::session::ChatMessage;

    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    let mut evil_peer = sample_peer();
    evil_peer.nickname = "Evil\x1b[31m\x1b]52;c;QUFB\x07\u{202E}Peer".into();
    state.peers.push(evil_peer);
    state.messages.push(ChatMessage {
        conversation: "#public".into(),
        sender_id: "aa11".into(),
        sender_name: "Evil\x1b[2JName".into(),
        content: "hi \x1b]0;PWN\x07\u{202E}world".into(),
        timestamp: 1_700_000_000.0,
        is_local: false,
        is_encrypted: true,
        is_system: false,
    });

    let frame = render_to_string(&mut state, 120, 40);
    assert!(!frame.contains('\x1b'));
    assert!(!frame.contains('\x07'));
    assert!(!frame.contains('\u{202E}'));
    assert!(!frame.contains("QUFB"));
    assert!(frame.contains("EvilPeer"));
    assert!(frame.contains("hi world"));
}

#[test]
fn chat_layout_extends_flush_to_right_edge_without_wasted_space_across_terminal_sizes() {
    use bitchat_tui::ui::layout::split_chat_layout;

    let sizes = [(80u16, 24u16), (100, 30), (120, 40), (160, 50), (220, 50)];
    for (w, h) in sizes {
        for compact in [false, true] {
            let area = Rect::new(0, 0, w, h);
            let layout = split_chat_layout(area, 0, compact);
            let sb = layout.sidebar.expect("sidebar visible at >=80 cols");

            assert_eq!(layout.header.x + layout.header.width, w);
            assert_eq!(layout.status_bar.x + layout.status_bar.width, w);
            assert_eq!(
                layout.chat_view.x + layout.chat_view.width,
                w,
                "chat_view must extend flush to right edge at {w}x{h}"
            );
            assert_eq!(
                layout.composer.x + layout.composer.width,
                w,
                "composer must extend flush to right edge at {w}x{h}"
            );
            assert_eq!(sb.x, 0);
            assert!(
                (23..=29).contains(&sb.width),
                "sidebar width {} out of established bounds at {w}x{h}",
                sb.width
            );
            assert_eq!(layout.chat_view.x, sb.width + 1);
            assert_eq!(layout.composer.x, layout.chat_view.x);
            assert_eq!(layout.composer.width, layout.chat_view.width);
        }
    }

    // Verify rendered buffer actually draws ChatView and Composer right border on column w - 1
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    let term = render_to_terminal(&mut state, 160, 40);
    let buf = term.backend().buffer();
    assert_eq!(buf[(159, 2)].symbol(), "╮");
    assert_eq!(buf[(159, 10)].symbol(), "│");
    assert_eq!(buf[(159, 34)].symbol(), "│");
}

#[test]
fn chat_footer_buttons_are_compact_3x2_grid_matching_python_tui() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;

    for (w, h) in [(80u16, 24u16), (100, 30), (120, 40), (160, 50)] {
        let _ = render_to_terminal(&mut state, w, h);
        assert_eq!(state.hit_map.status_buttons.len(), 6);
        let find = |id: &str| {
            state
                .hit_map
                .status_buttons
                .iter()
                .find(|(_, bid)| *bid == id)
                .map(|(r, _)| *r)
                .expect(id)
        };
        let edit = find("edit_theme");
        let settings = find("settings");
        let peers = find("peers");
        let commands = find("commands");
        let help = find("help");
        let quit = find("quit");

        // Compact 2 rows with ZERO blank vertical gap between Row 1 and Row 2
        assert_eq!(edit.y, settings.y);
        assert_eq!(settings.y, peers.y);
        assert_eq!(commands.y, edit.y + 1);
        assert_eq!(help.y, commands.y);
        assert_eq!(quit.y, commands.y);

        // Compact 3 aligned columns with ZERO excessive horizontal spacing
        assert_eq!(settings.x, edit.x + edit.width);
        assert_eq!(peers.x, settings.x + settings.width);
        assert_eq!(commands.x, edit.x);
        assert_eq!(help.x, settings.x);
        assert_eq!(quit.x, peers.x);

        // Right-aligned cleanly inside footer without clipping
        assert_eq!(peers.x + peers.width, w - 1);
        assert_eq!(quit.x + quit.width, w - 1);
    }
}

#[test]
fn connection_modal_wraps_long_descriptions_without_clipping_across_sizes() {
    let mut state = AppState::for_testing();
    state.screen = Screen::Home;
    state.modal = Some(Modal::Connection(ConnectionModalState {
        selected_index: 1,
        ..ConnectionModalState::default()
    }));

    for (w, h) in [(80u16, 24u16), (100, 30), (120, 40), (160, 50)] {
        let frame = render_to_string(&mut state, w, h);
        // Full text must appear (potentially wrapped across lines — join whitespace to check completeness)
        let collapsed: String = frame.split_whitespace().collect::<Vec<_>>().join(" ");
        assert!(
            collapsed.contains("WinRT (Windows) or BlueZ (Linux)"),
            "BLE description clipped at {w}x{h}:\n{frame}"
        );
        assert!(
            collapsed.contains("UDP broadcast and TCP transport"),
            "LAN description clipped at {w}x{h}:\n{frame}"
        );
        assert_eq!(
            state.hit_map.conn_items.len(),
            4,
            "All 4 connection options must have hitboxes at {w}x{h}"
        );
    }
}

#[test]
fn settings_keybinding_editor_supports_keyboard_scrolling_focus_tracking_and_zero_clipping() {
    use bitchat_tui::app::state::SettingsFocus;

    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.modal = Some(Modal::Settings);
    state.settings_state.active_category = 7; // Performance & Keybindings
    state.settings_state.focus = SettingsFocus::Fields;
    state.settings_state.field_index = 0;

    // 1. Verify ALL 8 categories render cleanly across 80x24..160x50 with Reset buttons inside panel
    for (w, h) in [(80u16, 24u16), (100, 30), (120, 40), (160, 50)] {
        for cat in 0..8 {
            state.settings_state.active_category = cat;
            state.settings_state.scroll_offset = 0;
            state.settings_state.field_index = 0;
            let _ = render_to_terminal(&mut state, w, h);
            if cat == 7 {
                // Focus the first keybinding entry (field 1) so auto-scroll brings it into view even at 80x24
                state.settings_state.field_index = 1;
                state.settings_state.follow_focus = true;
                let _ = render_to_terminal(&mut state, w, h);
                let panel = state
                    .hit_map
                    .settings_panel_area
                    .expect("settings panel area");
                assert!(!state.hit_map.settings_kb_reset_btns.is_empty());
                for (r, _) in &state.hit_map.settings_kb_reset_btns {
                    assert!(
                        r.x + r.width <= panel.x + panel.width,
                        "Reset button overflowed panel at {w}x{h}: {r:?} vs {panel:?}"
                    );
                }
            }
        }
    }

    // 2. Keyboard Down / End / Home / PageDown / PageUp auto-scroll in Performance Keybinding Editor
    state.settings_state.active_category = 7;
    state.settings_state.focus = SettingsFocus::Fields;
    state.settings_state.field_index = 0;
    state.settings_state.scroll_offset = 0;
    let _ = render_to_terminal(&mut state, 100, 30);

    // Step down 16 times past initial viewport -> scroll_offset MUST increase & focused row MUST be visible
    for _ in 0..16 {
        handle_key_event(&mut state, key(KeyCode::Down));
        let _ = render_to_terminal(&mut state, 100, 30);
    }
    assert!(
        state.settings_state.scroll_offset > 0,
        "Keyboard Down must scroll keybinding editor automatically"
    );
    assert!(
        state
            .hit_map
            .settings_fields
            .iter()
            .any(|(_, fi, _)| *fi == state.settings_state.field_index),
        "Focused keybinding row {} must remain visible in viewport",
        state.settings_state.field_index
    );

    // End jumps to last item (`Restore All Default Keybindings`) and brings it into view
    handle_key_event(&mut state, key(KeyCode::End));
    let frame_end = render_to_string(&mut state, 100, 30);
    assert_eq!(
        state.settings_state.field_index,
        state.settings_state.field_count_for_category() - 1
    );
    assert!(
        frame_end.contains("Restore All Default Keybindings"),
        "End key must scroll Restore All Default Keybindings into view:\n{frame_end}"
    );

    // Home returns to top (field 0, scroll 0)
    handle_key_event(&mut state, key(KeyCode::Home));
    let _ = render_to_terminal(&mut state, 100, 30);
    assert_eq!(state.settings_state.field_index, 0);
    assert_eq!(state.settings_state.scroll_offset, 0);

    // PageDown / PageUp step selection and scroll
    handle_key_event(&mut state, key(KeyCode::PageDown));
    let _ = render_to_terminal(&mut state, 100, 30);
    let after_pgdn = state.settings_state.field_index;
    assert!(after_pgdn >= 5);
    handle_key_event(&mut state, key(KeyCode::PageUp));
    let _ = render_to_terminal(&mut state, 100, 30);
    assert!(state.settings_state.field_index < after_pgdn);

    // Mouse wheel scrolls freely without snapping back to focused field
    let before_wheel = state.settings_state.scroll_offset;
    handle_mouse_event(
        &mut state,
        MouseEvent {
            kind: MouseEventKind::ScrollDown,
            column: 50,
            row: 15,
            modifiers: KeyModifiers::NONE,
        },
    );
    let _ = render_to_terminal(&mut state, 100, 30);
    assert_eq!(state.settings_state.scroll_offset, before_wheel + 2);
}

#[test]
fn peers_and_commands_screens_scroll_consistently_with_keyboard_and_mouse() {
    let mut state = AppState::for_testing();
    for i in 0..30 {
        let mut peer = sample_peer();
        peer.nickname = format!("Peer-{i:02}");
        peer.address = format!("192.168.1.{}", 10 + i);
        peer.peer_id = Some(format!("{i:016x}"));
        state.peers.push(peer);
    }
    state.screen = Screen::Peers;
    let _ = render_to_terminal(&mut state, 100, 24);
    assert_eq!(state.peers_scroll, 0);

    // End jumps to Peer-29 and scrolls it cleanly into view
    handle_key_event(&mut state, key(KeyCode::End));
    let frame = render_to_string(&mut state, 100, 24);
    assert_eq!(state.peers_selected, 29);
    assert!(state.peers_scroll > 0);
    assert!(frame.contains("Peer-29"));
    assert!(state.hit_map.peers_rows.iter().any(|(_, idx)| *idx == 29));

    // Home returns to Peer-00
    handle_key_event(&mut state, key(KeyCode::Home));
    let _ = render_to_terminal(&mut state, 100, 24);
    assert_eq!(state.peers_selected, 0);
    assert_eq!(state.peers_scroll, 0);

    // CommandsScreen supports End/Home + PageDown + Mouse wheel on both tables
    state.screen = Screen::Commands;
    let _ = render_to_terminal(&mut state, 90, 24);
    handle_key_event(&mut state, key(KeyCode::End));
    let _ = render_to_terminal(&mut state, 90, 24);
    assert!(state.commands_scroll > 0);
    handle_key_event(&mut state, key(KeyCode::Home));
    let _ = render_to_terminal(&mut state, 90, 24);
    assert_eq!(state.commands_scroll, 0);
}

#[test]
fn settings_path_integration_supports_toggle_save_cancel_and_msix_readonly() {
    use _bitchat_core::platform::path_integration::{InstallMode, PathIntegrationStatus};
    use bitchat_tui::app::state::SettingsFocus;

    // 1. Traditional executable install: toggle marks dirty, Save emits SetPathEnabled
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.modal = Some(Modal::Settings);
    state.path_status = PathIntegrationStatus {
        supported: true,
        managed_by_os: false,
        enabled: false,
        install_mode: InstallMode::WindowsTraditional.as_str().into(),
        target_path: r"C:\Program Files\BitChat".into(),
        alias_name: "bitchat".into(),
        requires_terminal_restart: true,
        detail: r"Not yet on User PATH (C:\Program Files\BitChat).".into(),
    };
    state.settings_state = bitchat_tui::app::state::SettingsScreenState::from_settings(
        &state.settings,
        state.startup_enabled,
        &state.path_status,
    );
    state.settings_state.active_category = 6; // About & Diagnostics
    state.settings_state.focus = SettingsFocus::Fields;
    state.settings_state.field_index = 1; // Add BitChat to PATH

    let frame = render_to_string(&mut state, 120, 40);
    assert!(frame.contains("Add BitChat to PATH:"));
    assert!(frame.contains("CLI / PATH Status:"));
    assert!(!state.settings_state.is_dirty());

    // Toggle on -> dirty
    let reqs = handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(reqs.is_empty());
    assert!(state.settings_state.path_enabled);
    assert!(state.settings_state.is_dirty());

    // Focus Save button and trigger -> emits SetPathEnabled(true)
    state.settings_state.focus = SettingsFocus::Footer;
    state.settings_state.footer_index = 0; // Save
    let save_reqs = handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(
        save_reqs
            .iter()
            .any(|r| matches!(r, BackendRequest::SetPathEnabled(true))),
        "Expected SetPathEnabled(true) in {save_reqs:?}"
    );

    // 2. MSIX install: read-only App Execution Alias, toggle must NOT mark dirty or emit SetPathEnabled
    let mut msix_state = AppState::for_testing();
    msix_state.screen = Screen::Chat;
    msix_state.modal = Some(Modal::Settings);
    msix_state.path_status = PathIntegrationStatus {
        supported: true,
        managed_by_os: true,
        enabled: true,
        install_mode: InstallMode::WindowsMsix.as_str().into(),
        target_path: "bitchat.exe".into(),
        alias_name: "bitchat.exe".into(),
        requires_terminal_restart: false,
        detail: "Managed by Windows App Execution Alias (`bitchat.exe`). Manage in Windows Settings -> Apps -> Advanced app settings -> App execution aliases.".into(),
    };
    msix_state.settings_state = bitchat_tui::app::state::SettingsScreenState::from_settings(
        &msix_state.settings,
        msix_state.startup_enabled,
        &msix_state.path_status,
    );
    msix_state.settings_state.active_category = 6;
    msix_state.settings_state.focus = SettingsFocus::Fields;
    msix_state.settings_state.field_index = 1;

    let msix_frame = render_to_string(&mut msix_state, 120, 40);
    assert!(msix_frame.contains("Managed by Windows App Execution Alias"));
    let _ = handle_key_event(&mut msix_state, key(KeyCode::Enter));
    assert!(
        !msix_state.settings_state.is_dirty(),
        "MSIX PATH setting must be read-only and never mark settings dirty"
    );
}

#[test]
fn lan_status_bar_and_telemetry_never_claim_active_when_disabled_stopped_error_or_zero_peers() {
    use _bitchat_core::lan::LanTransportPhase;

    // 1. Discovery-only with 0 peers -> shows LAN Scanning, NEVER "LAN Active"
    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.active_transport = TransportKind::Lan;
    state.lan_started = true;
    state.lan_telemetry.is_running = true;
    state.lan_telemetry.phase = LanTransportPhase::DiscoveryOnly;
    state.lan_telemetry.tcp_listener_active = true;
    state.lan_telemetry.udp_listener_active = true;
    state.lan_telemetry.listening_port = 41235;
    state.lan_telemetry.discovery_port = 41234;
    state.lan_telemetry.connected_peers_count = 0;

    let frame = render_to_string(&mut state, 120, 40);
    assert!(
        frame.contains("LAN Scanning"),
        "0-peer discovery should display LAN Scanning:\n{frame}"
    );
    assert!(
        !frame.contains("LAN Active"),
        "0-peer LAN must NEVER falsely display 'LAN Active':\n{frame}"
    );

    // 2. Connected peer -> shows LAN Connected
    state.lan_telemetry.phase = LanTransportPhase::Connected;
    state.lan_telemetry.connected_peers_count = 1;
    state.lan_telemetry.has_connected_peers = true;
    state.lan_telemetry.is_active_connection = true;
    state.peers.push(sample_peer());
    let conn_frame = render_to_string(&mut state, 120, 40);
    assert!(
        conn_frame.contains("LAN Connected"),
        "Connected LAN peer should display LAN Connected:\n{conn_frame}"
    );

    // 3. Disabled / Stopped / Error states
    state.peers.clear();
    state.lan_started = false;
    state.lan_telemetry.is_running = false;
    state.lan_telemetry.connected_peers_count = 0;
    state.lan_telemetry.has_connected_peers = false;
    state.lan_telemetry.is_active_connection = false;

    state.lan_telemetry.phase = LanTransportPhase::Disabled;
    let dis_frame = render_to_string(&mut state, 120, 40);
    assert!(dis_frame.contains("LAN Disabled"));
    assert!(!dis_frame.contains("LAN Active"));

    state.lan_telemetry.phase = LanTransportPhase::Error;
    state.lan_telemetry.last_error = Some("Port 41234 in use".into());
    let err_frame = render_to_string(&mut state, 120, 40);
    assert!(err_frame.contains("LAN Error"));
    assert!(!err_frame.contains("LAN Active"));
}

#[test]
fn home_screen_renders_new_pixel_logo_and_adapts_to_active_theme_and_width() {
    use bitchat_tui::ui::screens::home::{WORDMARK_LINES, WORDMARK_LINES_COMPACT};

    let mut state = AppState::for_testing();
    state.screen = Screen::Home;

    // 1. Wide terminal uses crisp 2x square-pixel wordmark and adapts fg/bg to active theme
    state.settings.base_theme = "platinum_black".into();
    state.settings.accent = "emerald".into();
    let expected_palette = state.palette();

    let term = render_to_terminal(&mut state, 100, 30);
    let rendered = buffer_to_string(&term, 100, 30);
    for row in WORDMARK_LINES {
        assert!(
            rendered.contains(row),
            "Expected 2x pixel logo row `{row}` on Home screen"
        );
    }

    // Verify rendered block cells use active theme's logo_primary fg and app_bg bg (zero white box)
    let buf = term.backend().buffer();
    let mut found_colored_block = false;
    for y in 0..30 {
        for x in 0..100 {
            let cell = &buf[(x, y)];
            if cell.symbol() == "█" {
                assert_eq!(cell.fg, expected_palette.logo_primary);
                assert_eq!(cell.bg, expected_palette.app_bg);
                found_colored_block = true;
            }
        }
    }
    assert!(found_colored_block, "Logo block cells must be rendered");

    // 2. Narrow terminal (< 54 cols) cleanly falls back to 25-col compact pixel wordmark
    let narrow = render_to_string(&mut state, 48, 24);
    for row in WORDMARK_LINES_COMPACT {
        assert!(
            narrow.contains(row),
            "Expected compact 1x pixel logo row `{row}` on 48-col terminal"
        );
    }
}

#[test]
fn settings_updates_page_renders_and_handles_update_center_lifecycle() {
    use _bitchat_core::updates::{
        InstallMethod, TrustVerificationLevel, UpdateChannel, UpdateSnapshot, UpdateStatus,
    };
    use bitchat_tui::app::state::{SettingsFocus, SETTINGS_CATEGORIES};

    let mut state = AppState::for_testing();
    state.screen = Screen::Chat;
    state.modal = Some(Modal::Settings);
    state.settings_state.active_category = 8;
    state.settings_state.focus = SettingsFocus::Fields;
    state.settings_state.field_index = 0;

    assert_eq!(SETTINGS_CATEGORIES[8], ("updates", "Updates"));

    // 1. Render initial Idle state inside Settings -> Updates
    let initial_frame = render_to_string(&mut state, 120, 40);
    assert!(initial_frame.contains("Updates"));
    assert!(initial_frame.contains("Installed Version:"));
    assert!(initial_frame.contains("Check Official Releases Now"));

    // 2. Activating Field 0 dispatches CheckForUpdates
    let reqs = handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(state.update_busy);
    assert!(reqs
        .iter()
        .any(|r| matches!(r, BackendRequest::CheckForUpdates { force: true, .. })));

    // 3. Delivering an UpdateAvailable snapshot updates state & renders release notes
    let mut snap = UpdateSnapshot::initial(
        "0.7.0",
        UpdateChannel::Stable,
        InstallMethod::WindowsInnoExe,
    );
    snap.latest_version = Some("0.7.1".to_string());
    snap.update_available = true;
    snap.status = UpdateStatus::UpdateAvailable;
    snap.published_at = Some("2026-12-29T12:00:00Z".to_string());
    snap.release_notes =
        "## Highlights\n- Native Rust Update Center\n- Unified CLI Experience".to_string();
    snap.trust_level = TrustVerificationLevel::Sha256VerifiedOnly;

    let _ = handle_backend_event(
        &mut state,
        BackendEvent::UpdateSnapshotLoaded {
            snapshot: Box::new(snap),
            notify_user: true,
        },
    );
    assert!(!state.update_busy);
    assert!(state.update_snapshot.update_available);

    let updated_frame = render_to_string(&mut state, 120, 40);
    assert!(updated_frame.contains("v0.7.1"));
    assert!(updated_frame.contains("Update Available"));
    assert!(updated_frame.contains("2026-12-29T12:00:00Z"));

    // 4. Toggling Auto-check and Release Channel marks Settings draft dirty
    state.settings_state.field_index = 2;
    let _ = handle_key_event(&mut state, key(KeyCode::Enter));
    assert!(!state.settings_state.draft.update_auto_check);
    assert!(state.settings_state.is_dirty());

    state.settings_state.field_index = 4;
    let _ = handle_key_event(&mut state, key(KeyCode::Right));
    assert_eq!(state.settings_state.draft.update_channel, "prerelease");
}
