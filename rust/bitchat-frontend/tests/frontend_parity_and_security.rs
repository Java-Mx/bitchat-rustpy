//! Comprehensive Integration Tests for `bitchat-rust-ui` (Custom Crossterm Frontend, Zero Ratatui).

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};

use crossterm::event::{KeyCode, KeyEvent, KeyModifiers};

use _bitchat_core::application::lifecycle::AppLifecycleState;
use _bitchat_core::application::session::{SessionRuntimeOptions, PUBLIC_CHANNEL};
use _bitchat_core::settings::SaveState;

use bitchat_frontend::app::FrontendApp;
use bitchat_frontend::cli::{execute_non_tui_action, parse_cli_args, CliAction};
use bitchat_frontend::renderer::{render_buffer_to_svg, CellBuffer, DiffRenderer, Style};
use bitchat_frontend::sanitize::{sanitize_single_line, sanitize_terminal_text};
use bitchat_frontend::screens::settings::SettingsFocus;
use bitchat_frontend::screens::{ModalKind, ScreenId};
use bitchat_frontend::theme::{Rgb, ThemePalette};

fn temp_data_dir(label: &str) -> PathBuf {
    static SEQ: AtomicU64 = AtomicU64::new(0);
    let n = SEQ.fetch_add(1, Ordering::Relaxed);
    let dir = std::env::temp_dir().join(format!(
        "bitchat_ui_test_{label}_{}_{}",
        std::process::id(),
        n
    ));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

fn key(code: KeyCode) -> KeyEvent {
    KeyEvent::new(code, KeyModifiers::NONE)
}

fn ctrl(ch: char) -> KeyEvent {
    KeyEvent::new(KeyCode::Char(ch), KeyModifiers::CONTROL)
}

#[test]
fn test_diff_renderer_emits_only_changed_cells_and_noop_on_identical_frame() {
    let mut renderer = DiffRenderer::new();
    let bg = Rgb::new(0, 0, 0);
    let fg = Rgb::new(230, 237, 243);
    let mut frame = CellBuffer::new(40, 12, bg, fg);
    frame.draw_str(2, 2, 20, "BitChat Native", Style::new(fg, bg).bold());

    // First flush paints entire 40x12 = 480 grid
    let mut sink1 = Vec::new();
    let m1 = renderer.flush(&mut sink1, &frame).unwrap();
    assert_eq!(m1.total_cells, 480);
    assert_eq!(m1.diff_cells, 480);
    assert!(!sink1.is_empty());

    // Identical second flush emits ZERO cells and ZERO bytes
    let mut sink2 = Vec::new();
    let m2 = renderer.flush(&mut sink2, &frame).unwrap();
    assert_eq!(m2.diff_cells, 0);
    assert_eq!(m2.bytes_emitted, 0);
    assert!(sink2.is_empty());

    // Mutating a single cell emits EXACTLY 1 diff cell
    frame.set_cell(5, 5, 'X', Style::new(Rgb::new(86, 211, 100), bg).bold());
    let mut sink3 = Vec::new();
    let m3 = renderer.flush(&mut sink3, &frame).unwrap();
    assert_eq!(m3.diff_cells, 1);
    assert!(m3.bytes_emitted > 0);
    assert!(m3.bytes_emitted < sink1.len() / 5);
}

#[test]
fn test_escape_sequence_and_bidi_injection_sanitization() {
    // CSI color/clear injection, OSC window title injection, 8-bit C1 CSI, BiDi RLO spoof, BEL/DEL
    let malicious = "\x1b[31mFAKE\x1b[0m\x1b]0;PWNED\x07\x1b]52;c;ZGF0YQ==\x1b\\\u{009B}2J\u{202E}admin\x07\x7f";
    let clean = sanitize_single_line(malicious);
    assert!(!clean.contains('\x1b'));
    assert!(!clean.contains('\x07'));
    assert!(!clean.contains('\u{009B}'));
    assert!(!clean.contains('\u{202E}'));
    assert!(!clean.contains("PWNED"));
    assert_eq!(clean, "FAKEadmin");

    let multi = sanitize_terminal_text("Line 1\x1b[2J\nLine 2\r\x00");
    assert_eq!(multi, "Line 1\nLine 2");

    // Verify rendered chat buffer never leaks raw ESC bytes from an untrusted peer
    let dir = temp_data_dir("sanitize_chat");
    let mut app = FrontendApp::new(SessionRuntimeOptions {
        data_dir: Some(dir.clone()),
        enable_file_logging: false,
        ..Default::default()
    })
    .unwrap();
    app.runtime.push_system_message(PUBLIC_CHANNEL, malicious);
    app.open_screen(ScreenId::Chat);
    let buf = app.render_to_buffer(100, 30);
    let plain = buf.to_plain_text();
    assert!(!plain.contains('\x1b'));
    assert!(!plain.contains("PWNED"));
    assert!(plain.contains("FAKEadmin"));
    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_all_ten_theme_combinations_platinum_black_and_zero_hardcoded_blue() {
    let accents = ["blue", "cyan", "emerald", "purple", "platinum"];
    for base in ["midnight", "platinum_black"] {
        for accent in accents {
            let p = ThemePalette::resolve(base, accent);
            if base == "platinum_black" {
                assert_eq!(
                    p.app_bg,
                    Rgb::new(0, 0, 0),
                    "Platinum Black must use #000000"
                );
            } else {
                assert_eq!(
                    p.app_bg,
                    Rgb::new(8, 10, 15),
                    "Midnight Dark must use #080a0f"
                );
            }
            if accent != "blue" {
                assert_ne!(
                    p.logo_primary,
                    Rgb::new(0x58, 0xa6, 0xff),
                    "Non-blue accent '{accent}' must not fall back to hardcoded blue"
                );
                assert_eq!(p.logo_primary, p.accent);
            }
        }
    }
}

#[test]
fn test_all_screens_and_modals_render_cleanly_across_responsive_terminal_sizes() {
    let dir = temp_data_dir("responsive");
    let mut app = FrontendApp::new(SessionRuntimeOptions {
        data_dir: Some(dir.clone()),
        enable_file_logging: false,
        ..Default::default()
    })
    .unwrap();
    app.seed_demo_state_for_snapshot();

    let sizes = [(72, 24), (80, 24), (100, 30), (120, 36), (160, 48)];
    let screens = [
        ScreenId::Home,
        ScreenId::Connect,
        ScreenId::Chat,
        ScreenId::Peers,
        ScreenId::Settings,
        ScreenId::Commands,
        ScreenId::Telemetry,
    ];

    for (w, h) in sizes {
        for scr in screens {
            app.open_screen(scr);
            let buf = app.render_to_buffer(w, h);
            assert_eq!(buf.width(), w);
            assert_eq!(buf.height(), h);
            let text = buf.to_plain_text();
            assert!(
                !text.trim().is_empty(),
                "Screen {scr:?} rendered empty at {w}x{h}"
            );
        }
        // Modals
        app.open_screen(ScreenId::Home);
        for modal in [
            ModalKind::QuickTheme { selected_row: 1 },
            ModalKind::Help,
            ModalKind::PeerInfo {
                peer_query: "192.168.1.42:41235".to_string(),
            },
            ModalKind::QuitConfirm { selected_yes: true },
        ] {
            app.modal = modal;
            let buf = app.render_to_buffer(w, h);
            assert_eq!(buf.width(), w);
        }
        app.modal = ModalKind::None;
    }

    // Verify SVG export produces well-formed SVG for Platinum Black Home screen
    app.runtime.backend.settings.draft_mut().base_theme = "platinum_black".to_string();
    app.runtime.backend.settings.draft_mut().accent = "platinum".to_string();
    let _ = app
        .runtime
        .backend
        .settings
        .validate_and_commit_inner(false);
    app.open_screen(ScreenId::Home);
    let buf = app.render_to_buffer(100, 30);
    let svg = render_buffer_to_svg(&buf, "BitChat Platinum Black");
    assert!(svg.starts_with("<svg"));
    assert!(svg.contains("#000000"));
    assert!(svg.contains("Encrypted Peer-to-Peer Mesh"));

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_settings_dirty_save_cancel_reset_and_validation_persistence() {
    let dir = temp_data_dir("settings_flow");
    let mut app = FrontendApp::new(SessionRuntimeOptions {
        data_dir: Some(dir.clone()),
        enable_file_logging: false,
        ..Default::default()
    })
    .unwrap();

    // Open Settings -> Appearance (category 5) -> switch to Platinum Black + Emerald
    app.open_screen(ScreenId::Settings);
    app.settings_category = 5;
    app.settings_focus = SettingsFocus::Content;
    app.settings_field_idx = 1; // Base theme
    app.handle_key(key(KeyCode::Right));
    assert_eq!(
        app.runtime.backend.settings.draft().base_theme,
        "platinum_black"
    );
    assert_eq!(
        app.runtime.backend.settings.save_state_enum(),
        SaveState::UnsavedChanges
    );
    // Live preview immediately switches active_theme to #000000
    assert_eq!(app.active_theme().app_bg, Rgb::new(0, 0, 0));

    // Save via Ctrl+S -> persists to disk config.json
    app.handle_key(ctrl('s'));
    assert_eq!(
        app.runtime.backend.settings.save_state_enum(),
        SaveState::AllChangesSaved
    );
    let saved_json = fs::read_to_string(dir.join("config.json")).unwrap();
    assert!(saved_json.contains("\"platinum_black\""));

    // Validation error on empty nickname
    app.settings_category = 0;
    app.settings_field_idx = 0;
    app.settings_nick_input.clear();
    app.runtime.backend.settings.draft_mut().nickname.clear();
    app.save_settings();
    assert_eq!(
        app.runtime.backend.settings.save_state_enum(),
        SaveState::ValidationError
    );

    // Cancel reverts draft cleanly to saved state
    app.settings_focus = SettingsFocus::Footer(1);
    app.handle_key(key(KeyCode::Enter));
    assert_eq!(
        app.runtime.backend.settings.save_state_enum(),
        SaveState::AllChangesSaved
    );
    assert_eq!(
        app.runtime.backend.settings.draft().base_theme,
        "platinum_black"
    );

    // Reset stages defaults in draft
    app.settings_focus = SettingsFocus::Footer(2);
    app.handle_key(key(KeyCode::Enter));
    assert_eq!(app.runtime.backend.settings.draft().base_theme, "midnight");
    assert_eq!(
        app.runtime.backend.settings.save_state_enum(),
        SaveState::UnsavedChanges
    );

    // Clean 7-phase shutdown
    let summary = app.runtime.shutdown("test_done");
    assert_eq!(summary.final_state, AppLifecycleState::ShutdownComplete);
    assert_eq!(summary.phases.len(), 7);

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_keyboard_navigation_and_cli_flags() {
    let dir = temp_data_dir("nav");
    let mut app = FrontendApp::new(SessionRuntimeOptions {
        data_dir: Some(dir.clone()),
        enable_file_logging: false,
        ..Default::default()
    })
    .unwrap();

    // Home -> Connect -> Offline Mode -> Chat
    app.handle_key(key(KeyCode::Enter));
    assert_eq!(app.screen, ScreenId::Connect);
    app.handle_key(key(KeyCode::Char('3'))); // Offline mode
    assert_eq!(app.screen, ScreenId::Chat);

    // Type slash command `/help` -> navigates to Commands screen
    for c in "/help".chars() {
        app.handle_key(key(KeyCode::Char(c)));
    }
    assert!(app.chat_autocomplete_open);
    app.handle_key(key(KeyCode::Enter));
    assert_eq!(app.screen, ScreenId::Commands);

    // Esc returns Home; F4 opens Peers; F3 opens Settings; Ctrl+Q exits cleanly
    app.handle_key(key(KeyCode::Esc));
    assert_eq!(app.screen, ScreenId::Home);
    app.handle_key(key(KeyCode::F(4)));
    assert_eq!(app.screen, ScreenId::Peers);
    app.handle_key(key(KeyCode::F(3)));
    assert_eq!(app.screen, ScreenId::Settings);
    app.handle_key(ctrl('q'));
    assert!(app.should_quit);

    // CLI parser & safety guard checks
    assert_eq!(
        parse_cli_args(&["--version".into()]),
        CliAction::ShowVersion
    );
    assert_eq!(parse_cli_args(&["-h".into()]), CliAction::ShowHelp);
    assert_eq!(
        parse_cli_args(&["--configure".into()]),
        CliAction::ConfigureDiagnostics
    );
    assert_eq!(
        parse_cli_args(&["--startup".into(), "status".into()]),
        CliAction::Startup("status".into())
    );
    // --uninstall --purge without -y MUST be refused (exit code 2)
    let unsafe_uninstall = parse_cli_args(&["--uninstall".into(), "--purge".into()]);
    assert_eq!(execute_non_tui_action(unsafe_uninstall), 2);
    // --uninstall --dry-run succeeds (exit code 0)
    let dry_uninstall = parse_cli_args(&["--uninstall".into(), "--dry-run".into()]);
    assert_eq!(execute_non_tui_action(dry_uninstall), 0);

    let _ = fs::remove_dir_all(&dir);
}
