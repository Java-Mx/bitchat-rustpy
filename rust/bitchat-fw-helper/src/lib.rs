//! Library modules for `bitchat-fw-helper` (kept separate from `main.rs` so
//! unit tests run unelevated while the `bitchat-fw-helper.exe` binary embeds
//! its `requireAdministrator` UAC manifest).

pub mod policy;
pub mod winfw;

use std::fs;

use policy::{
    validate_app_path, validate_port, HelperReport, LocalPolicyState, DEFAULT_TCP_MESSAGING_PORT,
    DEFAULT_UDP_DISCOVERY_PORT, EXIT_INVALID_ARGS,
};

#[derive(Debug, PartialEq, Eq)]
pub enum Command {
    Install,
    Repair,
    Uninstall,
    Status,
}

#[derive(Debug)]
pub struct CliArgs {
    pub command: Command,
    pub app_path: String,
    pub old_app_path: Option<String>,
    pub udp_port: u16,
    pub tcp_port: u16,
    pub allow_public: bool,
    pub remediate_conflicts: bool,
    pub result_file: Option<String>,
}

pub fn parse_args<I: IntoIterator<Item = String>>(iter: I) -> Result<CliArgs, String> {
    let args: Vec<String> = iter.into_iter().collect();
    if args.is_empty() {
        return Err(
            "Usage: bitchat-fw-helper <install|repair|uninstall|status> --app-path <path-to-bitchat.exe> [--udp-port 41234] [--tcp-port 41235] [--allow-public] [--remediate-conflicts] [--old-app-path <path>] [--result-file <json>]"
                .to_string(),
        );
    }

    let command = match args[0].as_str() {
        "install" => Command::Install,
        "repair" => Command::Repair,
        "uninstall" => Command::Uninstall,
        "status" => Command::Status,
        other => {
            return Err(format!(
                "Unknown command '{}'. Expected install, repair, uninstall, or status.",
                other
            ))
        }
    };

    let mut app_path = String::new();
    let mut old_app_path: Option<String> = None;
    let mut udp_port = DEFAULT_UDP_DISCOVERY_PORT;
    let mut tcp_port = DEFAULT_TCP_MESSAGING_PORT;
    let mut allow_public = false;
    let mut remediate_conflicts = false;
    let mut result_file: Option<String> = None;

    let mut idx = 1;
    while idx < args.len() {
        match args[idx].as_str() {
            "--app-path" => {
                idx += 1;
                if idx >= args.len() {
                    return Err("--app-path requires a value.".to_string());
                }
                app_path = args[idx].clone();
            }
            "--old-app-path" => {
                idx += 1;
                if idx >= args.len() {
                    return Err("--old-app-path requires a value.".to_string());
                }
                old_app_path = Some(args[idx].clone());
            }
            "--udp-port" => {
                idx += 1;
                if idx >= args.len() {
                    return Err("--udp-port requires a numeric port.".to_string());
                }
                let p: u16 = args[idx]
                    .parse()
                    .map_err(|_| format!("Invalid --udp-port '{}'.", args[idx]))?;
                udp_port = validate_port(p, "UDP discovery")?;
            }
            "--tcp-port" => {
                idx += 1;
                if idx >= args.len() {
                    return Err("--tcp-port requires a numeric port.".to_string());
                }
                let p: u16 = args[idx]
                    .parse()
                    .map_err(|_| format!("Invalid --tcp-port '{}'.", args[idx]))?;
                tcp_port = validate_port(p, "TCP messaging")?;
            }
            "--allow-public" => {
                allow_public = true;
            }
            "--remediate-conflicts" => {
                remediate_conflicts = true;
            }
            "--result-file" => {
                idx += 1;
                if idx >= args.len() {
                    return Err("--result-file requires a file path.".to_string());
                }
                result_file = Some(args[idx].clone());
            }
            unknown => {
                return Err(format!("Unrecognized argument '{}'.", unknown));
            }
        }
        idx += 1;
    }

    let require_exists = matches!(command, Command::Install | Command::Repair);
    let validated_app = validate_app_path(&app_path, require_exists)?;
    let validated_old = match old_app_path {
        Some(ref p) if !p.trim().is_empty() => Some(validate_app_path(p, false)?),
        _ => None,
    };

    Ok(CliArgs {
        command,
        app_path: validated_app,
        old_app_path: validated_old,
        udp_port,
        tcp_port,
        allow_public,
        remediate_conflicts,
        result_file,
    })
}

fn write_report(report: &HelperReport, result_file: Option<&str>) {
    let json = report.to_json();
    if let Some(path) = result_file {
        let _ = fs::write(path, &json);
    }
    print!("{}", json);
}

pub fn run_cli<I: IntoIterator<Item = String>>(args: I) -> i32 {
    let raw_args: Vec<String> = args.into_iter().collect();
    // Pre-extract --result-file so argument validation errors are still visible to UAC callers.
    let mut fallback_result_file: Option<String> = None;
    for pair in raw_args.windows(2) {
        if pair[0] == "--result-file" {
            fallback_result_file = Some(pair[1].clone());
        }
    }

    let parsed = match parse_args(raw_args) {
        Ok(a) => a,
        Err(err) => {
            let report = HelperReport {
                operation: "invalid".to_string(),
                status: "invalid_arguments".to_string(),
                exit_code: EXIT_INVALID_ARGS,
                message: err,
                app_path: String::new(),
                udp_port: DEFAULT_UDP_DISCOVERY_PORT,
                tcp_port: DEFAULT_TCP_MESSAGING_PORT,
                allow_public: false,
                active_profiles: 0,
                local_policy_state: LocalPolicyState::Unknown,
                udp_rule_present: false,
                tcp_rule_present: false,
                rules_created: Vec::new(),
                rules_removed: Vec::new(),
                conflicts: Vec::new(),
                remediated_conflicts: Vec::new(),
            };
            write_report(&report, fallback_result_file.as_deref());
            return EXIT_INVALID_ARGS;
        }
    };

    let report = match parsed.command {
        Command::Install => winfw::run_install_or_repair(
            "install",
            &parsed.app_path,
            parsed.old_app_path.as_deref(),
            parsed.udp_port,
            parsed.tcp_port,
            parsed.allow_public,
            parsed.remediate_conflicts,
        ),
        Command::Repair => winfw::run_install_or_repair(
            "repair",
            &parsed.app_path,
            parsed.old_app_path.as_deref(),
            parsed.udp_port,
            parsed.tcp_port,
            parsed.allow_public,
            parsed.remediate_conflicts,
        ),
        Command::Uninstall => {
            winfw::run_uninstall(&parsed.app_path, parsed.udp_port, parsed.tcp_port)
        }
        Command::Status => winfw::run_status(
            &parsed.app_path,
            parsed.udp_port,
            parsed.tcp_port,
            parsed.allow_public,
        ),
    };

    let exit_code = report.exit_code;
    write_report(&report, parsed.result_file.as_deref());
    exit_code
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_cli_status_and_uninstall_args() {
        let parsed = parse_args(vec![
            "status".to_string(),
            "--app-path".to_string(),
            r"C:\Users\Test User\AppData\Local\Programs\BitChat\bitchat.exe".to_string(),
            "--udp-port".to_string(),
            "41234".to_string(),
            "--tcp-port".to_string(),
            "41235".to_string(),
            "--allow-public".to_string(),
        ])
        .expect("valid status args");
        assert_eq!(parsed.command, Command::Status);
        assert!(parsed.allow_public);
        assert_eq!(parsed.udp_port, 41234);
        assert_eq!(parsed.tcp_port, 41235);

        assert!(parse_args(vec![
            "status".to_string(),
            "--app-path".to_string(),
            r"C:\Users\Test\bitchat.exe".to_string(),
            "--udp-port".to_string(),
            "80".to_string(),
        ])
        .is_err());
    }
}
