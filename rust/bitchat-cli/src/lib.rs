//! Standalone Rust-native BitChat CLI application library (v0.6.0).
//!
//! Operates with zero CPython, zero PyO3, and zero PyInstaller dependency.
//! Connects directly to `bitchat-core`'s pure-Rust `NativeSessionRuntime`,
//! `AsyncSessionRuntime`, `SingleInstanceGuard`, startup/uninstall/firewall
//! host services, and `--configure` system capability diagnostics.

use std::io::{self, BufRead, IsTerminal, Write};
use std::path::PathBuf;

use _bitchat_core::application::session::{AsyncSessionRuntime, SessionRuntimeOptions};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::core_version;
use _bitchat_core::platform::capabilities::{detect_system_capabilities, format_configure_report};
use _bitchat_core::platform::single_instance::SingleInstanceGuard;
use _bitchat_core::platform::startup::{disable_startup, enable_startup, startup_status};
use _bitchat_core::platform::uninstaller::{format_uninstall_report, run_native_uninstaller};
use _bitchat_core::platform::windows_firewall::run_windows_firewall_repair;
use _bitchat_core::runtime::shared_runtime;
use _bitchat_core::settings::NativeSettingsManager;
use _bitchat_core::storage::default_data_dir;
use bitchat_tui::{run_tui, TuiLaunchOptions};

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct CliOptions {
    pub show_version: bool,
    pub show_help: bool,
    pub cli_mode: bool,
    pub tui_requested: bool,
    pub configure: bool,
    pub repair_firewall: bool,
    pub allow_public: bool,
    pub remediate_conflicts: bool,
    pub startup_action: Option<String>,
    pub startup_launch: bool,
    pub uninstall: bool,
    pub remove_user_data: bool,
    pub yes: bool,
    pub dry_run: bool,
    pub transport_override: Option<String>,
    pub data_dir: Option<PathBuf>,
}

pub fn parse_args<I, S>(args: I) -> Result<CliOptions, String>
where
    I: IntoIterator<Item = S>,
    S: AsRef<str>,
{
    let mut opts = CliOptions::default();
    let mut iter = args.into_iter().skip(1);
    while let Some(arg) = iter.next() {
        match arg.as_ref() {
            "-v" | "--version" => opts.show_version = true,
            "-h" | "--help" => opts.show_help = true,
            "--cli" => opts.cli_mode = true,
            "--tui" => opts.tui_requested = true,
            "--configure" => opts.configure = true,
            "--repair-firewall" => opts.repair_firewall = true,
            "--allow-public" => opts.allow_public = true,
            "--remediate-conflicts" => opts.remediate_conflicts = true,
            "--startup-launch" => opts.startup_launch = true,
            "--uninstall" => opts.uninstall = true,
            "--remove-user-data" | "--purge" => opts.remove_user_data = true,
            "-y" | "--yes" => opts.yes = true,
            "--dry-run" => opts.dry_run = true,
            "--startup" => {
                let val = iter.next().ok_or_else(|| {
                    "Missing value for --startup (enable|disable|status)".to_string()
                })?;
                let action = val.as_ref().trim().to_ascii_lowercase();
                if !matches!(action.as_str(), "enable" | "disable" | "status") {
                    return Err(format!(
                        "Invalid --startup value '{action}'. Expected one of: enable, disable, status."
                    ));
                }
                opts.startup_action = Some(action);
            }
            "--transport" => {
                let val = iter.next().ok_or_else(|| {
                    "Missing value for --transport (bluetooth|lan|offline)".to_string()
                })?;
                opts.transport_override = Some(val.as_ref().trim().to_ascii_lowercase());
            }
            "--data-dir" => {
                let val = iter
                    .next()
                    .ok_or_else(|| "Missing path value for --data-dir".to_string())?;
                opts.data_dir = Some(PathBuf::from(val.as_ref()));
            }
            unknown => {
                return Err(format!(
                    "Unknown argument: '{unknown}'. Run `bitchat --help` for usage."
                ));
            }
        }
    }
    Ok(opts)
}

pub fn help_text() -> String {
    format!(
        "BitChat {} — Decentralized, End-to-End Encrypted P2P Mesh Chat (Native Rust)\n\n\
USAGE:\n  bitchat [OPTIONS]\n\n\
OPTIONS:\n  \
-v, --version              Print version information and exit\n  \
-h, --help                 Print this help message and exit\n  \
--cli                      Run in interactive Rust-native CLI REPL mode\n  \
--tui                      Launch the official native Rust TUI (default on interactive terminals)\n  \
--transport <MODE>         Override initial transport (bluetooth | lan | offline)\n  \
--data-dir <PATH>          Override ~/.bitchat data directory\n  \
--configure                Run system hardware, BLE, LAN, and firewall diagnostics\n  \
--repair-firewall          Configure Windows Defender Firewall LAN rules via elevated helper\n  \
--allow-public             With --repair-firewall: allow LocalSubnet LAN on Public networks\n  \
--remediate-conflicts      With --repair-firewall: remove conflicting BitChat Block rules\n  \
--startup <ACTION>         Manage per-user sign-in startup (enable | disable | status)\n  \
--uninstall                Uninstall BitChat registrations, shortcuts, and PATH entries\n  \
--remove-user-data, --purge  With --uninstall: also delete ~/.bitchat identity & config\n  \
-y, --yes                  Confirm non-interactive destructive operations\n  \
--dry-run                  Preview uninstallation actions without modifying disk\n",
        core_version()
    )
}

fn load_settings_for_dir(data_dir: Option<&PathBuf>) -> NativeSettingsManager {
    let dir = data_dir.cloned().unwrap_or_else(default_data_dir);
    let mut mgr = NativeSettingsManager::new_inner(Some(dir.join("config.json")));
    let _ = mgr.load_from_disk_inner();
    mgr
}

/// Main CLI entry point returning process exit code.
pub fn run_cli<I, S>(args: I) -> i32
where
    I: IntoIterator<Item = S>,
    S: AsRef<str>,
{
    let opts = match parse_args(args) {
        Ok(o) => o,
        Err(msg) => {
            eprintln!("Error: {msg}");
            return 2;
        }
    };

    if opts.show_version {
        println!("bitchat {}", core_version());
        return 0;
    }

    if opts.show_help {
        print!("{}", help_text());
        return 0;
    }

    if opts.uninstall {
        if opts.remove_user_data && !opts.yes && !opts.dry_run {
            if !io::stdin().is_terminal() {
                eprintln!(
                    "Error: Deleting user data (--remove-user-data / --purge) in non-interactive mode requires --yes."
                );
                return 2;
            }
            print!(
                "WARNING: This will permanently delete your BitChat identity keys and config in ~/.bitchat. Continue? [y/N]: "
            );
            let _ = io::stdout().flush();
            let mut reply = String::new();
            let _ = io::stdin().read_line(&mut reply);
            let clean = reply.trim().to_ascii_lowercase();
            if clean != "y" && clean != "yes" {
                println!("Uninstallation cancelled; user data was not modified.");
                return 1;
            }
        }
        let report = run_native_uninstaller(
            opts.remove_user_data,
            opts.dry_run,
            opts.data_dir.as_deref(),
            None,
        );
        println!("{}", format_uninstall_report(&report));
        return if report.succeeded() { 0 } else { 1 };
    }

    if let Some(ref action) = opts.startup_action {
        let res = match action.as_str() {
            "enable" => enable_startup(None, None),
            "disable" => disable_startup(None),
            _ => startup_status(None),
        };
        return match res {
            Ok(st) => {
                println!("{}", st.detail);
                0
            }
            Err(e) => {
                eprintln!("Startup error: {}", e.message);
                1
            }
        };
    }

    if opts.repair_firewall {
        let settings = load_settings_for_dir(opts.data_dir.as_ref());
        let cfg = settings.committed();
        let outcome = run_windows_firewall_repair(
            cfg.lan_discovery_port,
            cfg.lan_tcp_port,
            opts.allow_public,
            opts.remediate_conflicts,
            None,
        );
        if outcome.status == "conflicts_detected" && !outcome.conflicts.is_empty() {
            println!("Conflicting Windows Defender Firewall inbound Block rule(s) found:");
            for c in &outcome.conflicts {
                println!(
                    "  - {} ({}): {}",
                    c.display_name, c.application_name, c.reason
                );
            }
        }
        if let Some(ref post) = outcome.post_status {
            println!("{}", post.status_label);
            println!("{}", post.detail);
        } else {
            println!("{}", outcome.message);
        }
        return if outcome.succeeded { 0 } else { 1 };
    }

    if opts.configure {
        let settings = load_settings_for_dir(opts.data_dir.as_ref());
        let report = detect_system_capabilities(settings.committed());
        println!("{}", format_configure_report(&report));
        return 0;
    }

    // Acquire single-instance guard before starting networking
    let guard = match SingleInstanceGuard::acquire(opts.data_dir.clone()) {
        Ok(g) => g,
        Err(e) => {
            eprintln!("BitChat startup error: {}", e.message);
            return 1;
        }
    };
    if guard.already_running() {
        if opts.startup_launch {
            println!(
                "BitChat is already running for the current user; skipping duplicate startup launch."
            );
        } else {
            println!("BitChat is already running for this user.");
        }
        return 0;
    }

    // Launch official native Rust TUI when `--tui` is requested or when running in an interactive terminal
    // without `--cli`. Non-TTY stdin/stdout defaults to CLI REPL so scripted invocations work cleanly.
    let use_tui = if opts.cli_mode {
        false
    } else if opts.tui_requested {
        true
    } else {
        io::stdin().is_terminal() && io::stdout().is_terminal()
    };

    if use_tui {
        let launch_opts = TuiLaunchOptions {
            data_dir: opts.data_dir.clone(),
            transport_override: opts.transport_override.clone(),
            allow_loopback: false,
        };
        return match run_tui(launch_opts) {
            Ok(()) => 0,
            Err(e) => {
                eprintln!("BitChat TUI error: {e}");
                1
            }
        };
    }

    let rt = match shared_runtime() {
        Ok(r) => r,
        Err(e) => {
            eprintln!("Fatal runtime error: {}", e.message);
            return 1;
        }
    };

    rt.block_on(run_interactive_session(opts))
}

async fn run_interactive_session(opts: CliOptions) -> i32 {
    let runtime_opts = SessionRuntimeOptions {
        data_dir: opts.data_dir.clone(),
        ..SessionRuntimeOptions::default()
    };

    let actor = match AsyncSessionRuntime::spawn(runtime_opts) {
        Ok(a) => a,
        Err(e) => {
            eprintln!("BitChat startup error: {}", e.message);
            eprintln!(
                "Hint: Check permissions and integrity of ~/.bitchat/ \
                 (do not delete identity.json unless resetting your peer ID)."
            );
            return 1;
        }
    };

    println!(
        "BitChat v{} (Native Rust Runtime) — Peer ID: {}",
        core_version(),
        actor.peer_id()
    );
    println!(
        "Fingerprint: {}...",
        &actor.fingerprint()[..actor.fingerprint().len().min(16)]
    );

    if let Some(ref tr) = opts.transport_override {
        match TransportKind::parse(tr) {
            Ok(kind) => match actor.start_transport(kind).await {
                Ok(msg) => println!("[transport] {msg}"),
                Err(e) => eprintln!("[transport error] {}", e.message),
            },
            Err(e) => eprintln!("[transport error] {}", e.message),
        }
    }

    println!("Type /help for commands, /transport lan|ble|offline to start networking, or /exit to quit.");

    let (line_tx, mut line_rx) = tokio::sync::mpsc::channel::<Option<String>>(32);
    std::thread::Builder::new()
        .name("bitchat-stdin-reader".to_string())
        .spawn(move || {
            let stdin = io::stdin();
            let mut locked = stdin.lock();
            loop {
                let mut buf = String::new();
                match locked.read_line(&mut buf) {
                    Ok(0) => {
                        let _ = line_tx.blocking_send(None);
                        break;
                    }
                    Ok(_) => {
                        if line_tx.blocking_send(Some(buf)).is_err() {
                            break;
                        }
                    }
                    Err(_) => {
                        let _ = line_tx.blocking_send(None);
                        break;
                    }
                }
            }
        })
        .ok();

    let mut notice_tick = tokio::time::interval(std::time::Duration::from_millis(120));

    let exit_reason = loop {
        tokio::select! {
            _ = notice_tick.tick() => {
                for notice in actor.drain_notices().await {
                    println!("[{}] {}: {}", notice.severity.to_uppercase(), notice.title, notice.message);
                }
            }
            _ = tokio::signal::ctrl_c() => {
                println!("\nShutting down BitChat cleanly...");
                break "sigint";
            }
            maybe_line = line_rx.recv() => {
                let Some(Some(raw_line)) = maybe_line else {
                    break "stdin_eof";
                };
                let trimmed = raw_line.trim();
                if trimmed.is_empty() {
                    continue;
                }
                if trimmed.starts_with('/') || trimmed.starts_with('@') {
                    match actor.execute_command(trimmed).await {
                        Ok(outcome) => {
                            if let Some(ref fb) = outcome.feedback {
                                println!("{fb}");
                            }
                            if outcome.navigate_to.as_deref() == Some("peers") {
                                if let Ok(peers) = actor.list_peers().await {
                                    if peers.is_empty() {
                                        println!("No peers discovered yet.");
                                    } else {
                                        for p in peers {
                                            println!(
                                                "  - {} ({}) [{}] state={:?}",
                                                p.nickname,
                                                p.peer_id.as_deref().unwrap_or(&p.address),
                                                p.transport,
                                                p.state
                                            );
                                        }
                                    }
                                }
                            } else if outcome.navigate_to.as_deref() == Some("telemetry") {
                                if let Ok(summary) = actor.status_summary().await {
                                    println!("[status] {summary}");
                                }
                            } else if outcome.navigate_to.as_deref() == Some("commands") {
                                println!(
                                    "Commands: /transport <ble|lan|offline>, /scan, /connect <addr>, \
                                     /disconnect [peer], /peers, /dm <peer> <msg>, @<peer> <msg>, \
                                     /public, /name <nick>, /status, /info <peer>, /clear, /exit"
                                );
                            }
                            if outcome.should_quit {
                                break "command_quit";
                            }
                        }
                        Err(e) => eprintln!("Command error: {}", e.message),
                    }
                } else {
                    match actor.send_active_message(trimmed).await {
                        Ok(msg) => {
                            println!(
                                "[{}] {}: {}",
                                msg.conversation, msg.sender_name, msg.content
                            );
                        }
                        Err(e) => eprintln!("Send error: {}", e.message),
                    }
                }
            }
        }
    };

    match actor.shutdown(exit_reason).await {
        Ok(summary) => {
            println!(
                "Goodbye! (Shutdown {:?}, {} phases completed)",
                summary.final_state,
                summary.phases.len()
            );
        }
        Err(_) => {
            println!("Goodbye!");
        }
    }
    0
}
