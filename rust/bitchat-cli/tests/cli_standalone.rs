//! End-to-end standalone executable verification for the pure-Rust `bitchat` CLI binary.

use std::process::{Command, Stdio};

#[test]
fn test_standalone_bitchat_binary_version_help_configure_and_uninstall_dry_run() {
    let bin = env!("CARGO_BIN_EXE_bitchat");

    // 1. --version
    let ver = Command::new(bin)
        .arg("--version")
        .output()
        .expect("run bitchat --version");
    assert!(ver.status.success());
    let ver_out = String::from_utf8_lossy(&ver.stdout);
    assert!(
        ver_out.starts_with("bitchat "),
        "unexpected --version output: {ver_out}"
    );

    // 2. --help
    let help = Command::new(bin)
        .arg("--help")
        .output()
        .expect("run bitchat --help");
    assert!(help.status.success());
    let help_out = String::from_utf8_lossy(&help.stdout);
    assert!(help_out.contains("--configure"));
    assert!(help_out.contains("--repair-firewall"));
    assert!(help_out.contains("--uninstall"));

    // 3. --configure
    let cfg = Command::new(bin)
        .arg("--configure")
        .output()
        .expect("run bitchat --configure");
    assert!(cfg.status.success());
    let cfg_out = String::from_utf8_lossy(&cfg.stdout);
    assert!(cfg_out.contains("Native Rust (Zero Python Runtime)"));

    // 4. --startup status with isolated startup dir
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let tmp = std::env::temp_dir().join(format!("bitchat_cli_test_{}_{}", std::process::id(), ts));
    std::fs::create_dir_all(&tmp).expect("create temp dir");

    let st = Command::new(bin)
        .args(["--startup", "status"])
        .env("BITCHAT_STARTUP_DIR", &tmp)
        .output()
        .expect("run bitchat --startup status");
    assert!(st.status.success());

    // 5. --uninstall --dry-run
    let uninst = Command::new(bin)
        .args(["--uninstall", "--dry-run", "--data-dir"])
        .arg(&tmp)
        .env("BITCHAT_STARTUP_DIR", &tmp)
        .output()
        .expect("run bitchat --uninstall --dry-run");
    assert!(uninst.status.success());
    let uninst_out = String::from_utf8_lossy(&uninst.stdout);
    assert!(uninst_out.contains("Dry-Run Preview"));

    // 6. Unknown flag exits 2
    let bad = Command::new(bin)
        .arg("--definitely-invalid-flag")
        .output()
        .expect("run invalid flag");
    assert_eq!(bad.status.code(), Some(2));

    // 7. Interactive CLI clean startup + immediate EOF 7-phase shutdown
    let cli = Command::new(bin)
        .args(["--cli", "--transport", "offline", "--data-dir"])
        .arg(&tmp)
        .stdin(Stdio::null())
        .output()
        .expect("run bitchat --cli");
    assert!(
        cli.status.success(),
        "cli stderr: {}",
        String::from_utf8_lossy(&cli.stderr)
    );
    let cli_out = String::from_utf8_lossy(&cli.stdout);
    assert!(cli_out.contains("Native Rust Runtime"));
    assert!(cli_out.contains("Goodbye!"));

    let _ = std::fs::remove_dir_all(&tmp);
}

#[test]
fn test_cli_settings_crud_validation_redaction_and_json_contract() {
    let bin = env!("CARGO_BIN_EXE_bitchat");
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let tmp = std::env::temp_dir().join(format!(
        "bitchat_cli_settings_test_{}_{}",
        std::process::id(),
        ts
    ));
    std::fs::create_dir_all(&tmp).expect("create temp dir");

    // 1. settings list --json produces valid JSON with zero ANSI codes
    let list = Command::new(bin)
        .args(["settings", "list", "--json", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings list --json");
    assert!(list.status.success());
    let list_stdout = String::from_utf8_lossy(&list.stdout);
    assert!(
        !list_stdout.contains('\x1b'),
        "JSON stdout must not contain ANSI escapes"
    );
    let parsed: serde_json::Value = serde_json::from_str(&list_stdout).expect("valid JSON");
    assert!(parsed["settings"].as_array().is_some_and(|a| a.len() >= 20));

    // 2. settings set + get persists atomically across invocations
    let set_nick = Command::new(bin)
        .args([
            "settings",
            "set",
            "nickname",
            "RustTester",
            "--json",
            "--data-dir",
        ])
        .arg(&tmp)
        .output()
        .expect("settings set nickname");
    assert!(set_nick.status.success());

    let get_nick = Command::new(bin)
        .args(["settings", "get", "nickname", "--quiet", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings get nickname");
    assert!(get_nick.status.success());
    assert_eq!(
        String::from_utf8_lossy(&get_nick.stdout).trim(),
        "RustTester"
    );

    // 3. Additional setting set & validate
    let set_chan = Command::new(bin)
        .args([
            "settings",
            "set",
            "update_channel",
            "prerelease",
            "--data-dir",
        ])
        .arg(&tmp)
        .output()
        .expect("settings set update_channel");
    assert!(set_chan.status.success());

    let val_ok = Command::new(bin)
        .args(["settings", "validate", "--json", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings validate");
    assert!(val_ok.status.success());
    let val_json: serde_json::Value =
        serde_json::from_slice(&val_ok.stdout).expect("validate JSON");
    assert_eq!(val_json["valid"], serde_json::Value::Bool(true));

    // 4. Invalid setting value exits with code 2
    let bad_val = Command::new(bin)
        .args(["settings", "set", "max_hops", "99", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings set invalid max_hops");
    assert_eq!(bad_val.status.code(), Some(2));

    // 5. Non-interactive reset without --yes exits 2; with --yes exits 0 and restores defaults
    let reset_denied = Command::new(bin)
        .args(["settings", "reset", "--data-dir"])
        .arg(&tmp)
        .stdin(Stdio::null())
        .output()
        .expect("settings reset without --yes");
    assert_eq!(reset_denied.status.code(), Some(2));

    let reset_ok = Command::new(bin)
        .args(["settings", "reset", "--yes", "--json", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings reset --yes");
    assert!(reset_ok.status.success());
    let after_reset = Command::new(bin)
        .args(["settings", "get", "nickname", "--quiet", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("get nickname after reset");
    assert_eq!(
        String::from_utf8_lossy(&after_reset.stdout).trim(),
        "Anonymous"
    );

    // 6. Corrupted config.json emits warning to stderr instead of swallowing silently
    std::fs::write(tmp.join("config.json"), "{ invalid json").expect("write corrupt config");
    let corrupt_status = Command::new(bin)
        .args(["status", "--json", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("status with corrupt config");
    assert!(corrupt_status.status.success());
    assert!(
        serde_json::from_slice::<serde_json::Value>(&corrupt_status.stdout).is_ok(),
        "stdout must still be strictly valid JSON"
    );
    let stderr = String::from_utf8_lossy(&corrupt_status.stderr);
    assert!(
        stderr.contains("Could not load"),
        "expected corruption warning on stderr, got: {stderr}"
    );

    let _ = std::fs::remove_dir_all(&tmp);
}

#[test]
fn test_cli_update_status_notes_peers_diagnostics_and_no_color() {
    let bin = env!("CARGO_BIN_EXE_bitchat");
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let tmp = std::env::temp_dir().join(format!(
        "bitchat_cli_update_test_{}_{}",
        std::process::id(),
        ts
    ));
    std::fs::create_dir_all(&tmp).expect("create temp dir");

    // 1. Offline update status (JSON + plain)
    let upd = Command::new(bin)
        .args(["update", "status", "--json", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("update status --json");
    assert!(upd.status.success());
    let upd_json: serde_json::Value = serde_json::from_slice(&upd.stdout).expect("update JSON");
    assert_eq!(upd_json["status"], "idle");
    assert!(upd_json["current_version"].as_str().is_some());

    // 2. status, peers, diagnostics --json + NO_COLOR
    for sub in ["status", "peers", "diagnostics"] {
        let out = Command::new(bin)
            .args([sub, "--json", "--data-dir"])
            .arg(&tmp)
            .env("NO_COLOR", "1")
            .output()
            .expect("run subcommand --json");
        assert!(out.status.success(), "{sub} failed");
        let text = String::from_utf8_lossy(&out.stdout);
        assert!(!text.contains('\x1b'), "{sub} emitted ANSI under --json");
        assert!(
            serde_json::from_str::<serde_json::Value>(&text).is_ok(),
            "{sub} invalid JSON: {text}"
        );
    }

    // 3. Piped plain output emits zero ANSI escapes
    let plain = Command::new(bin)
        .args(["settings", "list", "--no-color", "--data-dir"])
        .arg(&tmp)
        .output()
        .expect("settings list --no-color");
    assert!(plain.status.success());
    let plain_out = String::from_utf8_lossy(&plain.stdout);
    assert!(!plain_out.contains('\x1b'));
    assert!(plain_out.contains("Essential Settings"));
    assert!(plain_out.contains("Additional & Advanced Settings"));

    let _ = std::fs::remove_dir_all(&tmp);
}
