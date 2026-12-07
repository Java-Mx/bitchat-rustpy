//! Non-Interactive CLI Modes & Deterministic Visual Snapshot Exporter.
//!
//! Matches BitChat's CLI flags:
//! - `--version` / `-v`
//! - `--help` / `-h`
//! - `--configure`
//! - `--startup enable|disable|status`
//! - `--uninstall [--remove-user-data|--purge] [-y|--yes] [--dry-run]`
//! - `--cli` (headless interactive/piped command loop)
//! - `--tui` (default interactive TUI)
//! - `--render-snapshot <screen> [--theme midnight|platinum_black] [--accent blue|cyan|emerald|purple|platinum] [--width N] [--height N] [--format text|svg] [--out PATH] [--demo-state] [--category N]`

use std::io::{self, BufRead, Write};
use std::path::PathBuf;

use _bitchat_core::application::session::{NativeSessionRuntime, SessionRuntimeOptions};
use _bitchat_core::ble::probe_native_adapter_sync;
use _bitchat_core::lan::interfaces::enumerate_lan_interfaces_native;
use _bitchat_core::storage::{
    disable_startup, enable_startup, execute_uninstall, plan_uninstall, startup_status,
};

use crate::app::FrontendApp;
use crate::renderer::render_buffer_to_svg;
use crate::screens::ScreenId;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum CliAction {
    RunTui {
        startup_launch: bool,
    },
    RunHeadlessCli,
    ShowVersion,
    ShowHelp,
    ConfigureDiagnostics,
    Startup(String),
    Uninstall {
        remove_user_data: bool,
        assume_yes: bool,
        dry_run: bool,
    },
    RenderSnapshot {
        screen: String,
        theme: String,
        accent: String,
        width: u16,
        height: u16,
        format: String,
        out_path: Option<PathBuf>,
        demo_state: bool,
        settings_category: usize,
    },
    Error(String),
}

pub fn parse_cli_args(args: &[String]) -> CliAction {
    let mut i = 0usize;
    let mut startup_launch = false;

    while i < args.len() {
        match args[i].as_str() {
            "-v" | "--version" => return CliAction::ShowVersion,
            "-h" | "--help" => return CliAction::ShowHelp,
            "--configure" => return CliAction::ConfigureDiagnostics,
            "--cli" => return CliAction::RunHeadlessCli,
            "--tui" => {
                i += 1;
            }
            "--startup-launch" => {
                startup_launch = true;
                i += 1;
            }
            "--startup" => {
                let sub = args
                    .get(i + 1)
                    .cloned()
                    .unwrap_or_else(|| "status".to_string());
                return CliAction::Startup(sub);
            }
            "--uninstall" => {
                let mut remove_user_data = false;
                let mut assume_yes = false;
                let mut dry_run = false;
                for arg in &args[(i + 1)..] {
                    match arg.as_str() {
                        "--remove-user-data" | "--purge" => remove_user_data = true,
                        "-y" | "--yes" => assume_yes = true,
                        "--dry-run" => dry_run = true,
                        other => {
                            return CliAction::Error(format!("Unknown --uninstall flag: {other}"))
                        }
                    }
                }
                return CliAction::Uninstall {
                    remove_user_data,
                    assume_yes,
                    dry_run,
                };
            }
            "--render-snapshot" => {
                let screen = args
                    .get(i + 1)
                    .cloned()
                    .unwrap_or_else(|| "home".to_string());
                let mut theme = "midnight".to_string();
                let mut accent = "blue".to_string();
                let mut width = 120u16;
                let mut height = 34u16;
                let mut format = "text".to_string();
                let mut out_path = None;
                let mut demo_state = false;
                let mut settings_category = 0usize;
                let mut j = i + 2;
                while j < args.len() {
                    match args[j].as_str() {
                        "--theme" => {
                            if let Some(v) = args.get(j + 1) {
                                theme = v.clone();
                                j += 2;
                                continue;
                            }
                        }
                        "--accent" => {
                            if let Some(v) = args.get(j + 1) {
                                accent = v.clone();
                                j += 2;
                                continue;
                            }
                        }
                        "--width" => {
                            if let Some(v) = args.get(j + 1).and_then(|s| s.parse().ok()) {
                                width = v;
                                j += 2;
                                continue;
                            }
                        }
                        "--height" => {
                            if let Some(v) = args.get(j + 1).and_then(|s| s.parse().ok()) {
                                height = v;
                                j += 2;
                                continue;
                            }
                        }
                        "--format" => {
                            if let Some(v) = args.get(j + 1) {
                                format = v.to_ascii_lowercase();
                                j += 2;
                                continue;
                            }
                        }
                        "--out" => {
                            if let Some(v) = args.get(j + 1) {
                                out_path = Some(PathBuf::from(v));
                                j += 2;
                                continue;
                            }
                        }
                        "--category" => {
                            if let Some(v) = args.get(j + 1).and_then(|s| s.parse().ok()) {
                                settings_category = v;
                                j += 2;
                                continue;
                            }
                        }
                        "--demo-state" => {
                            demo_state = true;
                            j += 1;
                            continue;
                        }
                        _ => {}
                    }
                    j += 1;
                }
                return CliAction::RenderSnapshot {
                    screen,
                    theme,
                    accent,
                    width: width.clamp(60, 240),
                    height: height.clamp(20, 80),
                    format,
                    out_path,
                    demo_state,
                    settings_category,
                };
            }
            other => {
                return CliAction::Error(format!(
                    "Unknown argument: {other}\nRun with --help for usage."
                ))
            }
        }
    }

    CliAction::RunTui { startup_launch }
}

pub fn help_text() -> String {
    format!(
        "BitChat Native Rust Frontend Prototype (bitchat-rust-ui) v{}\n\
         Zero Ratatui • Zero CPython / PyO3 • JSON-only storage\n\n\
         USAGE:\n\
           bitchat-rust-ui [OPTIONS]\n\n\
         OPTIONS:\n\
           -v, --version                         Print version and native architecture info\n\
           -h, --help                            Print this help message\n\
           --tui                                 Launch interactive native terminal UI (default)\n\
           --cli                                 Launch non-TUI interactive/piped CLI mode\n\
           --configure                           Probe native BLE & LAN hardware diagnostics\n\
           --startup <enable|disable|status>     Manage OS launch-on-startup registration\n\
           --uninstall [--dry-run] [--purge -y]  Inspect or uninstall BitChat registration/data\n\
           --render-snapshot <screen> [FLAGS]    Render deterministic text or SVG snapshot\n",
        _bitchat_core::core_version()
    )
}

pub fn execute_non_tui_action(action: CliAction) -> i32 {
    match action {
        CliAction::ShowVersion => {
            println!(
                "bitchat-rust-ui {} (bitchat-core {}, {}/{}, custom Crossterm renderer, no Ratatui, no Python)",
                env!("CARGO_PKG_VERSION"),
                _bitchat_core::core_version(),
                std::env::consts::OS,
                std::env::consts::ARCH
            );
            0
        }
        CliAction::ShowHelp => {
            print!("{}", help_text());
            0
        }
        CliAction::ConfigureDiagnostics => {
            let ble = probe_native_adapter_sync();
            let ifaces = enumerate_lan_interfaces_native();
            println!(
                "BitChat Native Hardware & Network Diagnostics (v{})",
                _bitchat_core::core_version()
            );
            println!(
                "OS / Arch        : {} / {}",
                std::env::consts::OS,
                std::env::consts::ARCH
            );
            println!("BLE Backend      : {}", ble.platform_backend);
            println!(
                "BLE Adapter      : {} (present={}, radio={})",
                ble.adapter_name, ble.adapter_present, ble.radio_state
            );
            println!(
                "BLE Capabilities : central={}, peripheral={}",
                ble.central_supported, ble.peripheral_supported
            );
            println!("Active LAN IPv4 Interfaces:");
            let active: Vec<_> = ifaces
                .into_iter()
                .filter(|i| i.is_up && !i.ipv4.is_loopback())
                .collect();
            if active.is_empty() {
                println!("  (none active)");
            } else {
                for i in active {
                    println!(
                        "  - {} [{}] {}/{} (default_route={})",
                        i.name,
                        if i.is_virtual { "virtual" } else { &i.kind },
                        i.ipv4,
                        i.prefix_len
                            .map(|p| p.to_string())
                            .unwrap_or_else(|| "?".to_string()),
                        i.is_default_route
                    );
                }
            }
            0
        }
        CliAction::Startup(sub) => {
            let res = match sub.to_ascii_lowercase().as_str() {
                "enable" => enable_startup(None),
                "disable" => disable_startup(),
                "status" => startup_status(),
                other => {
                    eprintln!(
                        "Invalid --startup action '{other}'. Use enable, disable, or status."
                    );
                    return 2;
                }
            };
            match res {
                Ok(st) => {
                    println!(
                        "{} (enabled={}, path={})",
                        st.detail, st.enabled, st.entry_path
                    );
                    0
                }
                Err(e) => {
                    eprintln!("Startup error: {}", e.message);
                    1
                }
            }
        }
        CliAction::Uninstall {
            remove_user_data,
            assume_yes,
            dry_run,
        } => {
            if remove_user_data && !assume_yes && !dry_run {
                eprintln!(
                    "Safety guard: --remove-user-data / --purge requires --yes (-y) in non-interactive mode (or use --dry-run)."
                );
                return 2;
            }
            let plan = plan_uninstall(None, remove_user_data, dry_run);
            let result = execute_uninstall(&plan);
            println!(
                "{}",
                serde_json::to_string_pretty(&result).unwrap_or_else(|_| "{}".to_string())
            );
            if result.errors.is_empty() {
                0
            } else {
                1
            }
        }
        CliAction::RunHeadlessCli => run_headless_cli(),
        CliAction::RenderSnapshot {
            screen,
            theme,
            accent,
            width,
            height,
            format,
            out_path,
            demo_state,
            settings_category,
        } => {
            let Some(screen_id) = ScreenId::parse(&screen) else {
                eprintln!(
                    "Unknown screen '{screen}'. Expected home, connect, chat, peers, settings, commands, or telemetry."
                );
                return 2;
            };
            // Use isolated temp data_dir so snapshot generation never mutates user ~/.bitchat
            let snap_dir =
                std::env::temp_dir().join(format!("bitchat_snap_{}", std::process::id()));
            let mut app = match FrontendApp::new(SessionRuntimeOptions {
                data_dir: Some(snap_dir.clone()),
                enable_file_logging: false,
                ..Default::default()
            }) {
                Ok(a) => a,
                Err(e) => {
                    eprintln!("Failed initializing snapshot app: {}", e.message);
                    return 1;
                }
            };
            app.runtime.backend.settings.draft_mut().base_theme = theme.clone();
            app.runtime.backend.settings.draft_mut().accent = accent.clone();
            let _ = app
                .runtime
                .backend
                .settings
                .validate_and_commit_inner(false);
            if demo_state {
                app.seed_demo_state_for_snapshot();
            }
            app.open_screen(screen_id);
            if screen_id == ScreenId::Settings {
                app.settings_category = settings_category.min(7);
            }
            let buf = app.render_to_buffer(width, height);
            let output = if format == "svg" {
                let t = app.active_theme();
                let title = format!(
                    "bitchat-rust-ui • {} • {} / {}",
                    screen_id.title(),
                    t.base_theme_name,
                    t.accent_name
                );
                render_buffer_to_svg(&buf, &title)
            } else {
                buf.to_plain_text()
            };
            let _ = std::fs::remove_dir_all(&snap_dir);

            if let Some(path) = out_path {
                if let Some(parent) = path.parent() {
                    let _ = std::fs::create_dir_all(parent);
                }
                if let Err(e) = std::fs::write(&path, output) {
                    eprintln!("Failed writing snapshot {}: {e}", path.display());
                    return 1;
                }
                println!("Wrote snapshot to {}", path.display());
            } else {
                print!("{output}");
            }
            0
        }
        CliAction::Error(msg) => {
            eprintln!("{msg}");
            2
        }
        CliAction::RunTui { .. } => 0,
    }
}

fn run_headless_cli() -> i32 {
    let mut rt = match NativeSessionRuntime::new(SessionRuntimeOptions::default()) {
        Ok(r) => r,
        Err(e) => {
            eprintln!("Failed initializing NativeSessionRuntime: {}", e.message);
            return 1;
        }
    };
    println!(
        "BitChat Native Rust CLI v{} (peer_id={}). Type /help or /quit.",
        _bitchat_core::core_version(),
        rt.identity.peer_id()
    );
    let stdin = io::stdin();
    let mut stdout = io::stdout();
    for line_res in stdin.lock().lines() {
        let Ok(line) = line_res else {
            break;
        };
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        if trimmed.starts_with('/') || trimmed.starts_with('@') {
            let out = rt.execute_command(trimmed);
            if let Some(fb) = out.feedback {
                println!("{fb}");
            }
            if out.should_quit {
                break;
            }
        } else {
            match rt.send_active_message(trimmed) {
                Ok(m) => println!("[{}] {}: {}", m.conversation, m.sender_name, m.content),
                Err(e) => eprintln!("Error: {}", e.message),
            }
        }
        let _ = stdout.flush();
    }
    let summary = rt.shutdown("cli_exit");
    println!("Shutdown complete ({}).", summary.final_state.as_str());
    0
}
