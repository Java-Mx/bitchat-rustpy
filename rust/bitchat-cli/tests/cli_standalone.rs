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
