//! Standalone Rust-native BitChat CLI application library (v0.7.1).
//!
//! Operates with zero CPython, zero PyO3, and zero PyInstaller dependency.
//! Shares BitChat's Professional Terminal Design System palette (`style.rs`),
//! authoritative `bitchat-core::settings` schema, and `bitchat-core::updates`
//! Update Center with the native Rust TUI.

pub mod style;

use std::io::{self, BufRead, IsTerminal, Write};
use std::path::{Path, PathBuf};

use _bitchat_core::application::session::{AsyncSessionRuntime, SessionRuntimeOptions};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::core_version;
use _bitchat_core::lan::interfaces::enumerate_lan_interfaces_native;
use _bitchat_core::platform::capabilities::{detect_system_capabilities, format_configure_report};
use _bitchat_core::platform::path_integration::path_integration_status;
use _bitchat_core::platform::single_instance::SingleInstanceGuard;
use _bitchat_core::platform::startup::{disable_startup, enable_startup, startup_status};
use _bitchat_core::platform::uninstaller::{format_uninstall_report, run_native_uninstaller};
use _bitchat_core::platform::windows_firewall::run_windows_firewall_repair;
use _bitchat_core::runtime::shared_runtime;
use _bitchat_core::settings::{
    canonical_setting_key, get_setting_value, list_setting_descriptors, redacted_config_json,
    set_setting_value, validate_settings, NativeSettingsManager, SettingTier,
};
use _bitchat_core::storage::{default_data_dir, LocalIdentity};
use _bitchat_core::updates::{
    UpdateChannel, UpdateService, UpdateServiceConfig, UpdateSnapshot, UpdateStatus,
};
use bitchat_tui::{run_tui, TuiLaunchOptions};

use crate::style::{CliStyle, ColorMode, Tone};

/// Exit code constants for consistent automation and scripting.
pub const EXIT_OK: i32 = 0;
pub const EXIT_RUNTIME_ERROR: i32 = 1;
pub const EXIT_USAGE_OR_VALIDATION: i32 = 2;
pub const EXIT_SECURITY_VERIFICATION: i32 = 3;

/// Maximum bytes accepted per interactive CLI stdin line (prevents OOM on piped abuse).
pub const MAX_CLI_LINE_BYTES: usize = 16 * 1024;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Subcommand {
    Settings(SettingsSubcommand),
    Update(UpdateSubcommand),
    Status,
    Peers,
    Diagnostics,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SettingsSubcommand {
    List { tier: Option<SettingTier> },
    Get { key: String },
    Set { key: String, value: String },
    Reset,
    Validate,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum UpdateSubcommand {
    Check { force: bool },
    Status,
    Download,
    Notes,
}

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
    pub json_output: bool,
    pub quiet: bool,
    pub verbose: bool,
    pub color_mode: Option<ColorMode>,
    pub transport_override: Option<String>,
    pub data_dir: Option<PathBuf>,
    pub subcommand: Option<Subcommand>,
}

pub fn parse_args<I, S>(args: I) -> Result<CliOptions, String>
where
    I: IntoIterator<Item = S>,
    S: AsRef<str>,
{
    let mut opts = CliOptions::default();
    let raw: Vec<String> = args
        .into_iter()
        .skip(1)
        .map(|s| s.as_ref().to_string())
        .collect();
    let mut idx = 0usize;

    while idx < raw.len() {
        let arg = raw[idx].as_str();
        match arg {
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
            "--json" => opts.json_output = true,
            "-q" | "--quiet" => opts.quiet = true,
            "--verbose" => opts.verbose = true,
            "--no-color" => opts.color_mode = Some(ColorMode::Never),
            "--color" => {
                idx += 1;
                let val = raw
                    .get(idx)
                    .ok_or_else(|| "Missing value for --color (auto|always|never)".to_string())?;
                let parsed = ColorMode::parse(val).ok_or_else(|| {
                    format!("Invalid --color value '{val}'. Expected one of: auto, always, never.")
                })?;
                opts.color_mode = Some(parsed);
            }
            "--startup" => {
                idx += 1;
                let val = raw.get(idx).ok_or_else(|| {
                    "Missing value for --startup (enable|disable|status)".to_string()
                })?;
                let action = val.trim().to_ascii_lowercase();
                if !matches!(action.as_str(), "enable" | "disable" | "status") {
                    return Err(format!(
                        "Invalid --startup value '{action}'. Expected one of: enable, disable, status."
                    ));
                }
                opts.startup_action = Some(action);
            }
            "--transport" => {
                idx += 1;
                let val = raw.get(idx).ok_or_else(|| {
                    "Missing value for --transport (bluetooth|lan|offline)".to_string()
                })?;
                let clean = val.trim().to_ascii_lowercase();
                if TransportKind::parse(&clean).is_err() {
                    return Err(format!(
                        "Invalid --transport value '{val}'. Expected one of: bluetooth, lan, offline."
                    ));
                }
                opts.transport_override = Some(clean);
            }
            "--data-dir" => {
                idx += 1;
                let val = raw
                    .get(idx)
                    .ok_or_else(|| "Missing path value for --data-dir".to_string())?;
                if val.trim().is_empty() || val.contains('\0') {
                    return Err("Invalid --data-dir path.".to_string());
                }
                opts.data_dir = Some(PathBuf::from(val));
            }
            "settings" | "config" => {
                let (sub, consumed) = parse_settings_subcommand(&raw[idx + 1..], &mut opts)?;
                opts.subcommand = Some(Subcommand::Settings(sub));
                idx += consumed;
            }
            "update" | "updates" => {
                let (sub, consumed) = parse_update_subcommand(&raw[idx + 1..], &mut opts)?;
                opts.subcommand = Some(Subcommand::Update(sub));
                idx += consumed;
            }
            "status" => {
                opts.subcommand = Some(Subcommand::Status);
            }
            "peers" => {
                opts.subcommand = Some(Subcommand::Peers);
            }
            "diagnostics" | "diag" => {
                opts.subcommand = Some(Subcommand::Diagnostics);
            }
            unknown => {
                return Err(format!(
                    "Unknown argument: '{unknown}'. Run `bitchat --help` for usage."
                ));
            }
        }
        idx += 1;
    }
    Ok(opts)
}

fn parse_settings_subcommand(
    rest: &[String],
    opts: &mut CliOptions,
) -> Result<(SettingsSubcommand, usize), String> {
    let mut pos: Vec<String> = Vec::new();
    let mut tier: Option<SettingTier> = None;
    let mut i = 0usize;

    while i < rest.len() {
        match rest[i].as_str() {
            "--json" => opts.json_output = true,
            "-q" | "--quiet" => opts.quiet = true,
            "--verbose" => opts.verbose = true,
            "--no-color" => opts.color_mode = Some(ColorMode::Never),
            "-y" | "--yes" => opts.yes = true,
            "-h" | "--help" => {
                opts.show_help = true;
                return Ok((SettingsSubcommand::List { tier: None }, rest.len()));
            }
            "--essential" => tier = Some(SettingTier::Essential),
            "--additional" | "--advanced" => tier = Some(SettingTier::Additional),
            "--color" => {
                i += 1;
                let val = rest
                    .get(i)
                    .ok_or_else(|| "Missing value for --color".to_string())?;
                opts.color_mode = Some(
                    ColorMode::parse(val)
                        .ok_or_else(|| format!("Invalid --color value '{val}'"))?,
                );
            }
            "--data-dir" => {
                i += 1;
                let val = rest
                    .get(i)
                    .ok_or_else(|| "Missing path value for --data-dir".to_string())?;
                opts.data_dir = Some(PathBuf::from(val));
            }
            flag if flag.starts_with('-') => {
                return Err(format!(
                    "Unknown option for `bitchat settings`: '{flag}'. Run `bitchat --help`."
                ));
            }
            val => pos.push(val.to_string()),
        }
        i += 1;
    }

    if pos.is_empty() {
        return Ok((SettingsSubcommand::List { tier }, rest.len()));
    }

    match pos[0].to_ascii_lowercase().as_str() {
        "list" | "ls" | "show" => Ok((SettingsSubcommand::List { tier }, rest.len())),
        "get" => {
            let key = pos
                .get(1)
                .cloned()
                .ok_or_else(|| "Usage: bitchat settings get <key>".to_string())?;
            Ok((SettingsSubcommand::Get { key }, rest.len()))
        }
        "set" => {
            let key = pos
                .get(1)
                .cloned()
                .ok_or_else(|| "Usage: bitchat settings set <key> <value>".to_string())?;
            let value = pos
                .get(2)
                .cloned()
                .ok_or_else(|| format!("Missing value for `bitchat settings set {key} <value>`"))?;
            Ok((SettingsSubcommand::Set { key, value }, rest.len()))
        }
        "reset" => Ok((SettingsSubcommand::Reset, rest.len())),
        "validate" | "check" => Ok((SettingsSubcommand::Validate, rest.len())),
        other => Err(format!(
            "Unknown settings action '{other}'. Expected: list, get, set, reset, validate."
        )),
    }
}

fn parse_update_subcommand(
    rest: &[String],
    opts: &mut CliOptions,
) -> Result<(UpdateSubcommand, usize), String> {
    let mut pos: Vec<String> = Vec::new();
    let mut force = false;
    let mut i = 0usize;

    while i < rest.len() {
        match rest[i].as_str() {
            "--json" => opts.json_output = true,
            "-q" | "--quiet" => opts.quiet = true,
            "--verbose" => opts.verbose = true,
            "--no-color" => opts.color_mode = Some(ColorMode::Never),
            "--force" | "-f" => force = true,
            "-h" | "--help" => {
                opts.show_help = true;
                return Ok((UpdateSubcommand::Status, rest.len()));
            }
            "--color" => {
                i += 1;
                let val = rest
                    .get(i)
                    .ok_or_else(|| "Missing value for --color".to_string())?;
                opts.color_mode = Some(
                    ColorMode::parse(val)
                        .ok_or_else(|| format!("Invalid --color value '{val}'"))?,
                );
            }
            "--data-dir" => {
                i += 1;
                let val = rest
                    .get(i)
                    .ok_or_else(|| "Missing path value for --data-dir".to_string())?;
                opts.data_dir = Some(PathBuf::from(val));
            }
            flag if flag.starts_with('-') => {
                return Err(format!(
                    "Unknown option for `bitchat update`: '{flag}'. Run `bitchat --help`."
                ));
            }
            val => pos.push(val.to_string()),
        }
        i += 1;
    }

    if pos.is_empty() {
        return Ok((UpdateSubcommand::Status, rest.len()));
    }

    match pos[0].to_ascii_lowercase().as_str() {
        "check" => Ok((UpdateSubcommand::Check { force }, rest.len())),
        "status" => Ok((UpdateSubcommand::Status, rest.len())),
        "download" | "fetch" => Ok((UpdateSubcommand::Download, rest.len())),
        "notes" | "changelog" => Ok((UpdateSubcommand::Notes, rest.len())),
        other => Err(format!(
            "Unknown update action '{other}'. Expected: check, status, download, notes."
        )),
    }
}

pub fn help_text() -> String {
    format_help_text(&CliStyle::plain())
}

pub fn format_help_text(style: &CliStyle) -> String {
    let mut out = String::new();
    out.push_str(&style.brand_header(
        &format!("BitChat v{}", core_version()),
        "Decentralized, End-to-End Encrypted P2P Mesh Chat (Native Rust)",
    ));
    out.push('\n');
    out.push('\n');
    out.push_str(&style.section("USAGE"));
    out.push('\n');
    out.push_str("  bitchat [OPTIONS] [COMMAND]\n\n");

    out.push_str(&style.section("COMMANDS"));
    out.push('\n');
    let cmd_rows = vec![
        vec![
            (
                "settings [list|get|set|reset|validate]".to_string(),
                Tone::Primary,
            ),
            (
                "Inspect, validate, and edit Essential & Additional settings".to_string(),
                Tone::Secondary,
            ),
        ],
        vec![
            (
                "update [check|status|download|notes]".to_string(),
                Tone::Primary,
            ),
            (
                "Check official GitHub Releases, verify SHA-256, view notes".to_string(),
                Tone::Secondary,
            ),
        ],
        vec![
            ("status".to_string(), Tone::Primary),
            (
                "Show local identity, transport config, interfaces, and updates".to_string(),
                Tone::Secondary,
            ),
        ],
        vec![
            ("peers".to_string(), Tone::Primary),
            (
                "Show trusted peer contacts (redacted) and transport guidance".to_string(),
                Tone::Secondary,
            ),
        ],
        vec![
            ("diagnostics".to_string(), Tone::Primary),
            (
                "Run system hardware, BLE, LAN, and firewall diagnostics".to_string(),
                Tone::Secondary,
            ),
        ],
    ];
    out.push_str(&style.table(&["Command", "Description"], &cmd_rows));
    out.push_str("\n\n");

    out.push_str(&style.section("OPTIONS"));
    out.push('\n');
    out.push_str(
        "  -v, --version                 Print version information and exit\n\
  -h, --help                    Print this help message and exit\n\
  --cli                         Run in interactive Rust-native CLI REPL mode\n\
  --tui                         Launch the official native Rust TUI (default on TTY)\n\
  --transport <MODE>            Override initial transport (bluetooth | lan | offline)\n\
  --data-dir <PATH>             Override ~/.bitchat data directory\n\
  --json                        Emit strictly valid JSON on stdout (diagnostics on stderr)\n\
  -q, --quiet                   Minimize informational output\n\
  --verbose                     Include additional diagnostic detail\n\
  --no-color                    Disable ANSI color output (also honors NO_COLOR)\n\
  --color <auto|always|never>   Explicitly control terminal color output\n\
  --configure                   Run system hardware, BLE, LAN, and firewall diagnostics\n\
  --repair-firewall             Configure Windows Defender Firewall LAN rules via helper\n\
  --allow-public                With --repair-firewall: allow LocalSubnet on Public profile\n\
  --remediate-conflicts         With --repair-firewall: remove conflicting Block rules\n\
  --startup <ACTION>            Manage per-user sign-in startup (enable | disable | status)\n\
  --uninstall                   Uninstall BitChat registrations, shortcuts, and PATH\n\
  --remove-user-data, --purge   With --uninstall: also delete ~/.bitchat identity & config\n\
  -y, --yes                     Confirm non-interactive destructive operations\n\
  --dry-run                     Preview uninstallation actions without modifying disk\n",
    );
    out
}

fn resolve_data_dir(opts: &CliOptions) -> PathBuf {
    opts.data_dir.clone().unwrap_or_else(default_data_dir)
}

fn load_settings_for_dir(data_dir: &Path) -> (NativeSettingsManager, Option<String>) {
    let mut mgr = NativeSettingsManager::new_inner(Some(data_dir.join("config.json")));
    let warning = match mgr.load_from_disk_inner() {
        Ok(_) => None,
        Err(e) => Some(format!(
            "Could not load '{}' ({}); falling back to safe defaults.",
            data_dir.join("config.json").display(),
            CliStyle::safe(&e.message)
        )),
    };
    (mgr, warning)
}

fn resolve_cli_style(opts: &CliOptions, mgr: &NativeSettingsManager) -> CliStyle {
    if opts.json_output {
        return CliStyle::plain();
    }
    let cfg = mgr.committed();
    let mode = opts
        .color_mode
        .or_else(|| ColorMode::parse(&cfg.color_output))
        .unwrap_or(ColorMode::Auto);
    CliStyle::for_stdout(mode, &cfg.base_theme, &cfg.accent)
}

fn resolve_stderr_style(opts: &CliOptions, mgr: &NativeSettingsManager) -> CliStyle {
    if opts.json_output {
        return CliStyle::plain();
    }
    let cfg = mgr.committed();
    let mode = opts
        .color_mode
        .or_else(|| ColorMode::parse(&cfg.color_output))
        .unwrap_or(ColorMode::Auto);
    CliStyle::for_stderr(mode, &cfg.base_theme, &cfg.accent)
}

/// Bounded line reader preventing unbounded memory allocation on piped stdin.
pub fn read_bounded_line<R: BufRead>(
    reader: &mut R,
    max_bytes: usize,
) -> io::Result<Option<(String, bool)>> {
    let mut raw = Vec::new();
    let mut truncated = false;
    loop {
        let available = reader.fill_buf()?;
        if available.is_empty() {
            if raw.is_empty() {
                return Ok(None);
            }
            break;
        }
        if let Some(nl_pos) = available.iter().position(|&b| b == b'\n') {
            let take = &available[..=nl_pos];
            let remaining = max_bytes.saturating_sub(raw.len());
            if take.len() <= remaining {
                raw.extend_from_slice(take);
            } else {
                raw.extend_from_slice(&take[..remaining]);
                truncated = true;
            }
            let consumed = nl_pos + 1;
            reader.consume(consumed);
            break;
        } else {
            let remaining = max_bytes.saturating_sub(raw.len());
            if available.len() <= remaining {
                raw.extend_from_slice(available);
            } else {
                raw.extend_from_slice(&available[..remaining]);
                truncated = true;
            }
            let len = available.len();
            reader.consume(len);
        }
    }
    Ok(Some((
        String::from_utf8_lossy(&raw).into_owned(),
        truncated,
    )))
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
            eprintln!("Error: {}", CliStyle::safe(&msg));
            return EXIT_USAGE_OR_VALIDATION;
        }
    };

    if opts.show_version {
        if opts.json_output {
            let payload = serde_json::json!({
                "name": "bitchat",
                "version": core_version(),
                "runtime": "native-rust",
                "os": std::env::consts::OS,
                "arch": std::env::consts::ARCH,
            });
            println!("{payload}");
        } else {
            println!("bitchat {}", core_version());
        }
        return EXIT_OK;
    }

    let data_dir = resolve_data_dir(&opts);
    let (mut settings_mgr, config_warning) = load_settings_for_dir(&data_dir);
    let style = resolve_cli_style(&opts, &settings_mgr);
    let err_style = resolve_stderr_style(&opts, &settings_mgr);

    if opts.show_help {
        print!("{}", format_help_text(&style));
        return EXIT_OK;
    }

    if let Some(ref warn) = config_warning {
        if !opts.quiet {
            eprintln!("{} {warn}", err_style.badge("WARN", Tone::Warning));
        }
    }

    // Dispatch structured subcommands first
    if let Some(sub) = opts.subcommand.clone() {
        return match sub {
            Subcommand::Settings(cmd) => {
                run_settings_command(&opts, &data_dir, &mut settings_mgr, cmd, &style, &err_style)
            }
            Subcommand::Update(cmd) => {
                run_update_command(&opts, &data_dir, &settings_mgr, cmd, &style, &err_style)
            }
            Subcommand::Status => run_status_command(&opts, &data_dir, &settings_mgr, &style),
            Subcommand::Peers => run_peers_command(&opts, &settings_mgr, &style),
            Subcommand::Diagnostics => run_diagnostics_command(&opts, &settings_mgr, &style),
        };
    }

    if opts.uninstall {
        if opts.remove_user_data && !opts.yes && !opts.dry_run {
            if !io::stdin().is_terminal() {
                eprintln!(
                    "{} Deleting user data (--remove-user-data / --purge) in non-interactive mode requires --yes.",
                    err_style.badge("ERR", Tone::Error)
                );
                return EXIT_USAGE_OR_VALIDATION;
            }
            print!(
                "{} This will permanently delete your BitChat identity keys and config in ~/.bitchat. Continue? [y/N]: ",
                style.badge("WARN", Tone::Warning)
            );
            let _ = io::stdout().flush();
            let mut reply = String::new();
            let _ = io::stdin().read_line(&mut reply);
            let clean = reply.trim().to_ascii_lowercase();
            if clean != "y" && clean != "yes" {
                println!("Uninstallation cancelled; user data was not modified.");
                return EXIT_RUNTIME_ERROR;
            }
        }
        let report = run_native_uninstaller(
            opts.remove_user_data,
            opts.dry_run,
            opts.data_dir.as_deref(),
            None,
        );
        if opts.json_output {
            println!(
                "{}",
                serde_json::to_string_pretty(&report).unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            println!("{}", format_uninstall_report(&report));
        }
        return if report.succeeded() {
            EXIT_OK
        } else {
            EXIT_RUNTIME_ERROR
        };
    }

    if let Some(ref action) = opts.startup_action {
        let res = match action.as_str() {
            "enable" => enable_startup(None, None),
            "disable" => disable_startup(None),
            _ => startup_status(None),
        };
        return match res {
            Ok(st) => {
                if opts.json_output {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&st).unwrap_or_else(|_| "{}".to_string())
                    );
                } else {
                    let tone = if st.enabled {
                        Tone::Success
                    } else {
                        Tone::Muted
                    };
                    println!(
                        "{} {}",
                        style.badge("STARTUP", tone),
                        CliStyle::safe(&st.detail)
                    );
                }
                EXIT_OK
            }
            Err(e) => {
                eprintln!(
                    "{} Startup error: {}",
                    err_style.badge("ERR", Tone::Error),
                    CliStyle::safe(&e.message)
                );
                EXIT_RUNTIME_ERROR
            }
        };
    }

    if opts.repair_firewall {
        let cfg = settings_mgr.committed();
        let outcome = run_windows_firewall_repair(
            cfg.lan_discovery_port,
            cfg.lan_tcp_port,
            opts.allow_public,
            opts.remediate_conflicts,
            None,
        );
        if opts.json_output {
            println!(
                "{}",
                serde_json::to_string_pretty(&outcome).unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            if outcome.status == "conflicts_detected" && !outcome.conflicts.is_empty() {
                println!(
                    "{} Conflicting Windows Defender Firewall inbound Block rule(s) found:",
                    style.badge("WARN", Tone::Warning)
                );
                for c in &outcome.conflicts {
                    println!(
                        "  - {} ({}): {}",
                        CliStyle::safe(&c.display_name),
                        CliStyle::safe(&c.application_name),
                        CliStyle::safe(&c.reason)
                    );
                }
            }
            if let Some(ref post) = outcome.post_status {
                println!("{}", CliStyle::safe(&post.status_label));
                println!("{}", CliStyle::safe(&post.detail));
            } else {
                println!("{}", CliStyle::safe(&outcome.message));
            }
        }
        return if outcome.succeeded {
            EXIT_OK
        } else {
            EXIT_RUNTIME_ERROR
        };
    }

    if opts.configure {
        return run_diagnostics_command(&opts, &settings_mgr, &style);
    }

    // Acquire single-instance guard before starting networking
    let guard = match SingleInstanceGuard::acquire(opts.data_dir.clone()) {
        Ok(g) => g,
        Err(e) => {
            eprintln!(
                "{} BitChat startup error: {}",
                err_style.badge("ERR", Tone::Error),
                CliStyle::safe(&e.message)
            );
            return EXIT_RUNTIME_ERROR;
        }
    };
    if guard.already_running() {
        if opts.startup_launch {
            if !opts.quiet {
                println!(
                    "{} BitChat is already running for the current user; skipping duplicate startup launch.",
                    style.badge("INFO", Tone::Accent)
                );
            }
        } else {
            println!(
                "{} BitChat is already running for this user.",
                style.badge("INFO", Tone::Accent)
            );
        }
        return EXIT_OK;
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
            Ok(()) => EXIT_OK,
            Err(e) => {
                eprintln!(
                    "{} BitChat TUI error: {}",
                    err_style.badge("ERR", Tone::Error),
                    CliStyle::safe(&e.to_string())
                );
                EXIT_RUNTIME_ERROR
            }
        };
    }

    let rt = match shared_runtime() {
        Ok(r) => r,
        Err(e) => {
            eprintln!(
                "{} Fatal runtime error: {}",
                err_style.badge("ERR", Tone::Error),
                CliStyle::safe(&e.message)
            );
            return EXIT_RUNTIME_ERROR;
        }
    };

    rt.block_on(run_interactive_session(opts, style, err_style))
}

// ============================================================================
// Subcommand Implementations (Settings, Update, Status, Peers, Diagnostics)
// ============================================================================

fn run_settings_command(
    opts: &CliOptions,
    data_dir: &Path,
    mgr: &mut NativeSettingsManager,
    cmd: SettingsSubcommand,
    style: &CliStyle,
    err_style: &CliStyle,
) -> i32 {
    match cmd {
        SettingsSubcommand::List { tier } => {
            let cfg = mgr.committed();
            let descriptors: Vec<_> = list_setting_descriptors()
                .iter()
                .filter(|d| tier.is_none_or(|t| d.tier == t))
                .collect();

            if opts.json_output {
                let items: Vec<serde_json::Value> = descriptors
                    .iter()
                    .map(|d| {
                        serde_json::json!({
                            "key": d.key,
                            "tier": d.tier.as_str(),
                            "value": get_setting_value(cfg, d.key).unwrap_or_default(),
                            "value_type": d.value_type,
                            "description": d.description,
                        })
                    })
                    .collect();
                let payload = serde_json::json!({
                    "config_path": data_dir.join("config.json").display().to_string(),
                    "settings": items,
                    "redacted_config": redacted_config_json(cfg),
                });
                println!(
                    "{}",
                    serde_json::to_string_pretty(&payload).unwrap_or_else(|_| "{}".to_string())
                );
                return EXIT_OK;
            }

            if !opts.quiet {
                println!(
                    "{}",
                    style.brand_header(
                        "BitChat Settings",
                        &format!("Config: {}", data_dir.join("config.json").display())
                    )
                );
            }

            let show_tier = |target: SettingTier, heading: &str| {
                if tier.is_some_and(|t| t != target) {
                    return;
                }
                let rows: Vec<Vec<(String, Tone)>> = descriptors
                    .iter()
                    .filter(|d| d.tier == target)
                    .map(|d| {
                        let val = get_setting_value(cfg, d.key).unwrap_or_default();
                        let val_tone = match val.as_str() {
                            "true" => Tone::Success,
                            "false" => Tone::Muted,
                            _ => Tone::Primary,
                        };
                        vec![
                            (d.key.to_string(), Tone::Accent),
                            (val, val_tone),
                            (d.description.to_string(), Tone::Secondary),
                        ]
                    })
                    .collect();
                if !rows.is_empty() {
                    println!("\n{}", style.section(heading));
                    println!("{}", style.table(&["Key", "Value", "Description"], &rows));
                }
            };

            show_tier(SettingTier::Essential, "Essential Settings");
            show_tier(SettingTier::Additional, "Additional & Advanced Settings");
            if !opts.quiet {
                println!(
                    "\n{}",
                    style.paint(
                        "Tip: Use `bitchat settings get <key>`, `bitchat settings set <key> <value>`, or `bitchat settings validate`.",
                        Tone::Muted,
                        false
                    )
                );
            }
            EXIT_OK
        }
        SettingsSubcommand::Get { key } => {
            let cfg = mgr.committed();
            let canon = canonical_setting_key(&key);
            let val = match get_setting_value(cfg, &canon) {
                Ok(v) => v,
                Err(_) => {
                    eprintln!(
                        "{} Unknown setting key '{}'. Run `bitchat settings list` to see available keys.",
                        err_style.badge("ERR", Tone::Error),
                        CliStyle::safe(&key)
                    );
                    return EXIT_USAGE_OR_VALIDATION;
                }
            };
            if opts.json_output {
                let payload = serde_json::json!({
                    "key": canon,
                    "value": val,
                });
                println!("{payload}");
            } else if opts.quiet {
                println!("{}", CliStyle::safe(&val));
            } else {
                println!(
                    "{}",
                    style.kv(&format!("{canon}:"), &val, 28, Tone::Primary)
                );
            }
            EXIT_OK
        }
        SettingsSubcommand::Set { key, value } => {
            let mut next = mgr.committed().clone();
            let (canon, _normalized) = match set_setting_value(&mut next, &key, &value) {
                Ok(pair) => pair,
                Err(e) => {
                    eprintln!(
                        "{} {}",
                        err_style.badge("ERR", Tone::Error),
                        CliStyle::safe(&e.message)
                    );
                    return EXIT_USAGE_OR_VALIDATION;
                }
            };
            *mgr.draft_mut() = next;
            match mgr.validate_and_commit_inner(true) {
                Ok(saved) => {
                    let new_val = get_setting_value(&saved, &canon).unwrap_or_default();
                    if opts.json_output {
                        let payload = serde_json::json!({
                            "updated": true,
                            "key": canon,
                            "value": new_val,
                            "config_path": data_dir.join("config.json").display().to_string(),
                        });
                        println!("{payload}");
                    } else if !opts.quiet {
                        println!(
                            "{} Updated {} = {}",
                            style.badge("OK", Tone::Success),
                            style.paint(&canon, Tone::Accent, true),
                            style.paint(&new_val, Tone::Primary, true)
                        );
                    }
                    EXIT_OK
                }
                Err(e) => {
                    eprintln!(
                        "{} Validation or save failed: {}",
                        err_style.badge("ERR", Tone::Error),
                        CliStyle::safe(&e.message)
                    );
                    EXIT_USAGE_OR_VALIDATION
                }
            }
        }
        SettingsSubcommand::Reset => {
            if !opts.yes {
                if !io::stdin().is_terminal() {
                    eprintln!(
                        "{} Resetting settings in non-interactive mode requires --yes.",
                        err_style.badge("ERR", Tone::Error)
                    );
                    return EXIT_USAGE_OR_VALIDATION;
                }
                print!(
                    "{} Reset all BitChat settings to factory defaults (trusted contacts are preserved)? [y/N]: ",
                    style.badge("WARN", Tone::Warning)
                );
                let _ = io::stdout().flush();
                let mut reply = String::new();
                let _ = io::stdin().read_line(&mut reply);
                let clean = reply.trim().to_ascii_lowercase();
                if clean != "y" && clean != "yes" {
                    println!("Reset cancelled.");
                    return EXIT_RUNTIME_ERROR;
                }
            }
            mgr.reset_draft_to_defaults_inner();
            match mgr.validate_and_commit_inner(true) {
                Ok(_) => {
                    if opts.json_output {
                        println!(
                            "{}",
                            serde_json::json!({
                                "reset": true,
                                "contacts_preserved": true,
                                "config_path": data_dir.join("config.json").display().to_string(),
                            })
                        );
                    } else if !opts.quiet {
                        println!(
                            "{} Settings restored to defaults (trusted contacts preserved).",
                            style.badge("OK", Tone::Success)
                        );
                    }
                    EXIT_OK
                }
                Err(e) => {
                    eprintln!(
                        "{} Reset failed: {}",
                        err_style.badge("ERR", Tone::Error),
                        CliStyle::safe(&e.message)
                    );
                    EXIT_RUNTIME_ERROR
                }
            }
        }
        SettingsSubcommand::Validate => {
            let cfg = mgr.committed();
            let issues = validate_settings(cfg);
            let valid = issues.is_empty();
            if opts.json_output {
                let payload = serde_json::json!({
                    "valid": valid,
                    "config_path": data_dir.join("config.json").display().to_string(),
                    "issue_count": issues.len(),
                    "issues": issues,
                });
                println!(
                    "{}",
                    serde_json::to_string_pretty(&payload).unwrap_or_else(|_| "{}".to_string())
                );
            } else if valid {
                println!(
                    "{} Configuration at '{}' is valid (0 issues).",
                    style.badge("OK", Tone::Success),
                    CliStyle::safe(&data_dir.join("config.json").display().to_string())
                );
            } else {
                println!(
                    "{} Configuration has {} validation issue(s):",
                    style.badge("ERR", Tone::Error),
                    issues.len()
                );
                for issue in &issues {
                    println!(
                        "  - {}: {}",
                        style.paint(&issue.field, Tone::Warning, true),
                        CliStyle::safe(&issue.message)
                    );
                }
            }
            if valid {
                EXIT_OK
            } else {
                EXIT_USAGE_OR_VALIDATION
            }
        }
    }
}

fn run_update_command(
    opts: &CliOptions,
    data_dir: &Path,
    mgr: &NativeSettingsManager,
    cmd: UpdateSubcommand,
    style: &CliStyle,
    err_style: &CliStyle,
) -> i32 {
    let channel = UpdateChannel::parse(&mgr.committed().update_channel);
    let svc = UpdateService::new(UpdateServiceConfig::for_runtime(
        data_dir.to_path_buf(),
        channel,
    ));

    let snap = match cmd {
        UpdateSubcommand::Status => svc.cached_snapshot(),
        UpdateSubcommand::Check { force } => {
            if !opts.json_output && !opts.quiet {
                eprintln!(
                    "{} Checking official GitHub Releases ({} channel)...",
                    err_style.badge("INFO", Tone::Accent),
                    channel.as_str()
                );
            }
            svc.check_for_updates(force)
        }
        UpdateSubcommand::Download => {
            if !opts.json_output && !opts.quiet {
                eprintln!(
                    "{} Downloading and verifying release package ({} channel)...",
                    err_style.badge("INFO", Tone::Accent),
                    channel.as_str()
                );
            }
            svc.download_and_verify_latest()
        }
        UpdateSubcommand::Notes => {
            let cached = svc.cached_snapshot();
            let snap = if cached.release_notes.is_empty() && cached.latest_version.is_none() {
                svc.check_for_updates(false)
            } else {
                cached
            };
            if opts.json_output {
                println!(
                    "{}",
                    serde_json::json!({
                        "current_version": snap.current_version,
                        "latest_version": snap.latest_version,
                        "release_title": snap.release_title,
                        "published_at": snap.published_at,
                        "release_url": snap.release_url,
                        "release_notes": snap.release_notes,
                        "from_cache": snap.from_cache,
                    })
                );
            } else {
                let title = snap
                    .release_title
                    .as_deref()
                    .unwrap_or("BitChat Release Notes");
                println!(
                    "{}",
                    style.brand_header(
                        title,
                        snap.published_at.as_deref().unwrap_or("Cached metadata")
                    )
                );
                if snap.release_notes.trim().is_empty() {
                    println!(
                        "  {}",
                        style.paint(
                            "No release notes cached yet. Run `bitchat update check --force` when online.",
                            Tone::Muted,
                            false
                        )
                    );
                } else {
                    for line in snap.release_notes.lines() {
                        let clean = CliStyle::safe(line);
                        if clean.trim_start().starts_with('#') {
                            println!(
                                "  {}",
                                style.paint(
                                    clean.trim_start_matches('#').trim(),
                                    Tone::Accent,
                                    true
                                )
                            );
                        } else {
                            println!("  {clean}");
                        }
                    }
                }
            }
            return EXIT_OK;
        }
    };

    if opts.json_output {
        println!(
            "{}",
            serde_json::to_string_pretty(&snap).unwrap_or_else(|_| "{}".to_string())
        );
    } else {
        print_update_snapshot(&snap, style, opts.quiet);
    }

    match snap.status {
        UpdateStatus::VerificationFailed => EXIT_SECURITY_VERIFICATION,
        UpdateStatus::DownloadFailed | UpdateStatus::Offline | UpdateStatus::RateLimited => {
            if matches!(cmd, UpdateSubcommand::Status) {
                EXIT_OK
            } else {
                EXIT_RUNTIME_ERROR
            }
        }
        _ => EXIT_OK,
    }
}

fn print_update_snapshot(snap: &UpdateSnapshot, style: &CliStyle, quiet: bool) {
    let status_tone = match snap.status {
        UpdateStatus::UpToDate | UpdateStatus::InstallationPending => Tone::Success,
        UpdateStatus::UpdateAvailable | UpdateStatus::Checking | UpdateStatus::Downloading => {
            Tone::Accent
        }
        UpdateStatus::VerificationFailed | UpdateStatus::DownloadFailed => Tone::Error,
        UpdateStatus::RateLimited | UpdateStatus::RestartRequired => Tone::Warning,
        _ => Tone::Muted,
    };

    if quiet {
        println!(
            "current={} latest={} status={}",
            snap.current_version,
            snap.latest_version.as_deref().unwrap_or("unknown"),
            snap.status.as_str()
        );
        return;
    }

    println!(
        "{}",
        style.brand_header(
            "BitChat Update Center",
            &format!(
                "{} / {} ({})",
                snap.platform,
                snap.arch,
                snap.install_method.display_name()
            )
        )
    );
    println!(
        "{}",
        style.kv(
            "Installed Version:",
            &format!("v{}", snap.current_version),
            20,
            Tone::Primary
        )
    );
    println!(
        "{}",
        style.kv(
            "Latest Release:",
            &snap
                .latest_version
                .as_deref()
                .map(|v| format!("v{v}"))
                .unwrap_or_else(|| "Not checked yet".to_string()),
            20,
            if snap.update_available {
                Tone::Accent
            } else {
                Tone::Primary
            }
        )
    );
    println!(
        "{}",
        style.kv("Status:", snap.status.label(), 20, status_tone)
    );
    println!(
        "{}",
        style.kv("Channel:", snap.channel.label(), 20, Tone::Secondary)
    );
    if let Some(ref pub_at) = snap.published_at {
        println!("{}", style.kv("Published:", pub_at, 20, Tone::Secondary));
    }
    if let Some(ref asset) = snap.selected_asset {
        println!(
            "{}",
            style.kv(
                "Matched Asset:",
                &format!("{} ({:.2} MB)", asset.name, asset.size as f64 / 1_048_576.0),
                20,
                Tone::Secondary
            )
        );
    }
    if let Some(ref dl) = snap.downloaded_path {
        println!("{}", style.kv("Verified File:", dl, 20, Tone::Success));
        println!(
            "{}",
            style.kv("Trust Level:", snap.trust_level.label(), 20, Tone::Success)
        );
    }
    if let Some(ref sha) = snap.downloaded_sha256 {
        println!("{}", style.kv("SHA-256:", sha, 20, Tone::Muted));
    }
    if let Some(ref err) = snap.error_message {
        println!("{}", style.kv("Error:", err, 20, Tone::Error));
    }
    println!(
        "{}",
        style.kv("Next Step:", &snap.guided_action, 20, Tone::Secondary)
    );
}

fn run_status_command(
    opts: &CliOptions,
    data_dir: &Path,
    mgr: &NativeSettingsManager,
    style: &CliStyle,
) -> i32 {
    let cfg = mgr.committed();
    let identity_path = data_dir.join("identity.json");
    let identity_info = if identity_path.is_file() {
        LocalIdentity::load_or_create(&identity_path, false)
            .ok()
            .map(|(id, _)| {
                let fp = id.fingerprint().to_string();
                let short_fp = format!("{}...", &fp[..fp.len().min(16)]);
                (id.peer_id().to_string(), short_fp)
            })
    } else {
        None
    };

    let lan_ifaces = enumerate_lan_interfaces_native();
    let startup = startup_status(None).ok();
    let path_st = path_integration_status(None).ok();
    let update_svc = UpdateService::new(UpdateServiceConfig::for_runtime(
        data_dir.to_path_buf(),
        UpdateChannel::parse(&cfg.update_channel),
    ));
    let update_snap = update_svc.cached_snapshot();

    if opts.json_output {
        let payload = serde_json::json!({
            "version": core_version(),
            "runtime": "native-rust",
            "data_dir": data_dir.display().to_string(),
            "identity_initialized": identity_info.is_some(),
            "peer_id": identity_info.as_ref().map(|(pid, _)| pid.as_str()),
            "fingerprint_prefix": identity_info.as_ref().map(|(_, fp)| fp.as_str()),
            "nickname": cfg.nickname,
            "transport": cfg.transport,
            "security_mode": cfg.security_mode,
            "lan_discovery_port": cfg.lan_discovery_port,
            "lan_tcp_port": cfg.lan_tcp_port,
            "lan_interfaces_count": lan_ifaces.len(),
            "trusted_contacts_count": cfg.contacts.len(),
            "startup_enabled": startup.as_ref().map(|s| s.enabled).unwrap_or(false),
            "path_enabled": path_st.as_ref().map(|p| p.enabled).unwrap_or(false),
            "update": {
                "status": update_snap.status.as_str(),
                "latest_version": update_snap.latest_version,
                "update_available": update_snap.update_available,
                "install_method": update_snap.install_method.as_str(),
            },
        });
        println!(
            "{}",
            serde_json::to_string_pretty(&payload).unwrap_or_else(|_| "{}".to_string())
        );
        return EXIT_OK;
    }

    println!(
        "{}",
        style.brand_header(
            &format!("BitChat v{} Status", core_version()),
            "100% Native Rust Runtime"
        )
    );
    match identity_info {
        Some((pid, fp)) => {
            println!("{}", style.kv("Peer ID:", &pid, 20, Tone::Accent));
            println!("{}", style.kv("Fingerprint:", &fp, 20, Tone::Purple));
        }
        None => {
            println!(
                "{}",
                style.kv(
                    "Identity:",
                    "Not initialized yet (generated on first run)",
                    20,
                    Tone::Muted
                )
            );
        }
    }
    println!(
        "{}",
        style.kv("Nickname:", &cfg.nickname, 20, Tone::Primary)
    );
    println!(
        "{}",
        style.kv("Default Transport:", &cfg.transport, 20, Tone::Primary)
    );
    println!(
        "{}",
        style.kv("Security Mode:", &cfg.security_mode, 20, Tone::Success)
    );
    println!(
        "{}",
        style.kv(
            "LAN Ports:",
            &format!(
                "UDP :{} {} TCP :{}",
                cfg.lan_discovery_port,
                style.sep(),
                cfg.lan_tcp_port
            ),
            20,
            Tone::Secondary
        )
    );
    println!(
        "{}",
        style.kv(
            "Active LAN NICs:",
            &format!("{} interface(s)", lan_ifaces.len()),
            20,
            if lan_ifaces.is_empty() {
                Tone::Warning
            } else {
                Tone::Success
            }
        )
    );
    println!(
        "{}",
        style.kv(
            "Trusted Contacts:",
            &format!("{} pinned peer(s)", cfg.contacts.len()),
            20,
            Tone::Secondary
        )
    );
    println!(
        "{}",
        style.kv(
            "Update Status:",
            update_snap.status.label(),
            20,
            if update_snap.update_available {
                Tone::Accent
            } else {
                Tone::Secondary
            }
        )
    );
    println!(
        "{}",
        style.kv(
            "Data Directory:",
            &data_dir.display().to_string(),
            20,
            Tone::Muted
        )
    );
    EXIT_OK
}

fn run_peers_command(opts: &CliOptions, mgr: &NativeSettingsManager, style: &CliStyle) -> i32 {
    let cfg = mgr.committed();
    let mut contacts: Vec<(&String, &String)> = cfg.contacts.iter().collect();
    contacts.sort_by(|a, b| a.0.cmp(b.0));

    if opts.json_output {
        let items: Vec<serde_json::Value> = contacts
            .iter()
            .map(|(pid, fp)| {
                let prefix = format!("{}...", &fp[..fp.len().min(16)]);
                serde_json::json!({
                    "peer_id": pid,
                    "fingerprint_prefix": prefix,
                    "trust": "pinned_tofu",
                })
            })
            .collect();
        println!(
            "{}",
            serde_json::to_string_pretty(&serde_json::json!({
                "trusted_contacts": items,
                "count": items.len(),
                "note": "Live nearby/connected peers require an active session (`bitchat --tui` or `bitchat --cli`).",
            }))
            .unwrap_or_else(|_| "{}".to_string())
        );
        return EXIT_OK;
    }

    println!(
        "{}",
        style.brand_header("BitChat Trusted Peers", "Pinned Noise XX TOFU Identities")
    );
    if contacts.is_empty() {
        println!(
            "  {}",
            style.paint(
                "No pinned trusted peers recorded yet. Connect in `bitchat --tui` or `bitchat --cli` to discover and verify peers.",
                Tone::Muted,
                false
            )
        );
    } else {
        let rows: Vec<Vec<(String, Tone)>> = contacts
            .iter()
            .map(|(pid, fp)| {
                let prefix = format!("{}...", &fp[..fp.len().min(16)]);
                vec![
                    ((*pid).clone(), Tone::Accent),
                    (prefix, Tone::Purple),
                    ("Pinned (TOFU)".to_string(), Tone::Success),
                ]
            })
            .collect();
        println!(
            "{}",
            style.table(&["Peer ID", "Fingerprint (Prefix)", "Trust State"], &rows)
        );
    }
    EXIT_OK
}

fn run_diagnostics_command(
    opts: &CliOptions,
    mgr: &NativeSettingsManager,
    style: &CliStyle,
) -> i32 {
    let report = detect_system_capabilities(mgr.committed());
    if opts.json_output {
        println!(
            "{}",
            serde_json::to_string_pretty(&report).unwrap_or_else(|_| "{}".to_string())
        );
        return EXIT_OK;
    }
    let formatted = format_configure_report(&report);
    if style.color_enabled() {
        println!(
            "{}",
            style.brand_header(
                "BitChat System Diagnostics",
                "Hardware, BLE, LAN & Firewall"
            )
        );
    }
    println!("{formatted}");
    EXIT_OK
}

// ============================================================================
// Interactive CLI REPL (Hardened against Escape Injection & Unbounded Stdin)
// ============================================================================

async fn run_interactive_session(opts: CliOptions, style: CliStyle, err_style: CliStyle) -> i32 {
    let runtime_opts = SessionRuntimeOptions {
        data_dir: opts.data_dir.clone(),
        ..SessionRuntimeOptions::default()
    };

    let actor = match AsyncSessionRuntime::spawn(runtime_opts) {
        Ok(a) => a,
        Err(e) => {
            eprintln!(
                "{} BitChat startup error: {}",
                err_style.badge("ERR", Tone::Error),
                CliStyle::safe(&e.message)
            );
            eprintln!(
                "Hint: Check permissions and integrity of ~/.bitchat/ \
                 (do not delete identity.json unless resetting your peer ID)."
            );
            return EXIT_RUNTIME_ERROR;
        }
    };

    println!(
        "{} BitChat v{} (Native Rust Runtime) — Peer ID: {}",
        style.paint(style.bullet(), Tone::Accent, true),
        core_version(),
        style.paint(actor.peer_id(), Tone::Accent, true)
    );
    println!(
        "  Fingerprint: {}",
        style.paint(
            &format!(
                "{}...",
                &actor.fingerprint()[..actor.fingerprint().len().min(16)]
            ),
            Tone::Purple,
            false
        )
    );

    if let Some(ref tr) = opts.transport_override {
        match TransportKind::parse(tr) {
            Ok(kind) => match actor.start_transport(kind).await {
                Ok(msg) => println!(
                    "{} {}",
                    style.badge("TRANSPORT", Tone::Success),
                    CliStyle::safe(&msg)
                ),
                Err(e) => eprintln!(
                    "{} {}",
                    err_style.badge("TRANSPORT", Tone::Error),
                    CliStyle::safe(&e.message)
                ),
            },
            Err(e) => eprintln!(
                "{} {}",
                err_style.badge("TRANSPORT", Tone::Error),
                CliStyle::safe(&e.message)
            ),
        }
    }

    if !opts.quiet {
        println!(
            "{}",
            style.paint(
                "Type /help for commands, /transport lan|ble|offline to start networking, or /exit to quit.",
                Tone::Muted,
                false
            )
        );
    }

    let (line_tx, mut line_rx) = tokio::sync::mpsc::channel::<Option<(String, bool)>>(32);
    std::thread::Builder::new()
        .name("bitchat-stdin-reader".to_string())
        .spawn(move || {
            let stdin = io::stdin();
            let mut locked = stdin.lock();
            loop {
                match read_bounded_line(&mut locked, MAX_CLI_LINE_BYTES) {
                    Ok(None) => {
                        let _ = line_tx.blocking_send(None);
                        break;
                    }
                    Ok(Some(item)) => {
                        if line_tx.blocking_send(Some(item)).is_err() {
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
                    let tone = match notice.severity.to_ascii_lowercase().as_str() {
                        "error" => Tone::Error,
                        "warning" | "warn" => Tone::Warning,
                        "success" => Tone::Success,
                        _ => Tone::Accent,
                    };
                    println!(
                        "{} {}: {}",
                        style.badge(&notice.severity, tone),
                        style.paint(&notice.title, Tone::Primary, true),
                        CliStyle::safe(&notice.message)
                    );
                }
            }
            _ = tokio::signal::ctrl_c() => {
                println!("\n{} Shutting down BitChat cleanly...", style.badge("INFO", Tone::Accent));
                break "sigint";
            }
            maybe_line = line_rx.recv() => {
                let Some(Some((raw_line, truncated))) = maybe_line else {
                    break "stdin_eof";
                };
                if truncated {
                    eprintln!(
                        "{} Input line exceeded {} bytes and was safely truncated.",
                        err_style.badge("WARN", Tone::Warning),
                        MAX_CLI_LINE_BYTES
                    );
                }
                let trimmed = raw_line.trim();
                if trimmed.is_empty() {
                    continue;
                }
                if trimmed.starts_with('/') || trimmed.starts_with('@') {
                    match actor.execute_command(trimmed).await {
                        Ok(outcome) => {
                            if let Some(ref fb) = outcome.feedback {
                                println!("{}", CliStyle::safe(fb));
                            }
                            if outcome.navigate_to.as_deref() == Some("peers") {
                                if let Ok(peers) = actor.list_peers().await {
                                    if peers.is_empty() {
                                        println!("{}", style.paint("No peers discovered yet.", Tone::Muted, false));
                                    } else {
                                        for p in peers {
                                            let ident = p.peer_id.as_deref().unwrap_or(&p.address);
                                            println!(
                                                "  - {} ({}) [{}] state={:?}",
                                                style.paint_peer(ident, &p.nickname),
                                                CliStyle::safe(ident),
                                                CliStyle::safe(&p.transport),
                                                p.state
                                            );
                                        }
                                    }
                                }
                            } else if outcome.navigate_to.as_deref() == Some("telemetry") {
                                if let Ok(summary) = actor.status_summary().await {
                                    println!("{} {}", style.badge("STATUS", Tone::Accent), CliStyle::safe(&summary));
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
                        Err(e) => eprintln!(
                            "{} Command error: {}",
                            err_style.badge("ERR", Tone::Error),
                            CliStyle::safe(&e.message)
                        ),
                    }
                } else {
                    match actor.send_active_message(trimmed).await {
                        Ok(msg) => {
                            println!(
                                "[{}] {}: {}",
                                style.paint(&msg.conversation, Tone::Purple, false),
                                style.paint_peer(&msg.sender_id, &msg.sender_name),
                                CliStyle::safe(&msg.content)
                            );
                        }
                        Err(e) => eprintln!(
                            "{} Send error: {}",
                            err_style.badge("ERR", Tone::Error),
                            CliStyle::safe(&e.message)
                        ),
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
    EXIT_OK
}
