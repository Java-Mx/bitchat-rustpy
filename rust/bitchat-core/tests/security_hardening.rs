//! Phase 2 security hardening regression tests for `bitchat-core`.
//!
//! Verifies:
//! - SEC-01: ANSI/VT100/OSC/8-bit-CSI/BiDi sanitization across LAN discovery
//!   beacons, redacted file logging, and terminal text rendering helpers.
//! - SEC-02 / SEC-04: Bounded config & identity file loading and fail-closed
//!   oversized input rejection.
//! - SEC-03: Startup registration executable path metacharacter rejection.
//! - Core cryptographic invariants: Noise XX tampered ciphertext rejection and
//!   replayed packet rejection.

use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use _bitchat_core::lan::protocol::{decode_discovery_beacon_checked, encode_discovery_beacon};
use _bitchat_core::noise::{HandshakeRole, NativeNoiseSession};
use _bitchat_core::settings::NativeSettingsManager;
use _bitchat_core::storage::identity::LocalIdentity;
use _bitchat_core::storage::logging::RedactedFileLogger;
use _bitchat_core::storage::uninstall::validate_startup_executable_path;
use _bitchat_core::telemetry::sanitize_terminal_text;

fn unique_test_dir(tag: &str) -> PathBuf {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let dir = std::env::temp_dir().join(format!(
        "bitchat_sec_{tag}_{}_{}",
        std::process::id(),
        nanos
    ));
    std::fs::create_dir_all(&dir).expect("create temp test dir");
    dir
}

#[test]
fn sec01_discovery_beacon_strips_terminal_escapes_and_bidi() {
    let wire = encode_discovery_beacon(
        "0123456789abcdef",
        41235,
        "Mallory\x1b[31m\x1b]0;PWNED\x07\u{202E}",
        "abcd1234",
        1,
        "FreeWifi\x1b[2J\u{2066}spoof",
        "bitchat",
        "lan",
    )
    .expect("encode beacon");

    let parsed = decode_discovery_beacon_checked(&wire).expect("decode beacon");
    assert_eq!(parsed.nickname, "Mallory");
    assert_eq!(parsed.ssid, "FreeWifispoof");
    assert!(!parsed.nickname.contains('\x1b'));
    assert!(!parsed.nickname.contains('\u{202E}'));
    assert!(!parsed.ssid.contains('\x1b'));
}

#[test]
fn sec01_redacted_file_logger_strips_escapes_and_redacts_secrets() {
    let dir = unique_test_dir("logger");
    let log_path = dir.join("bitchat.log");
    let mut logger = RedactedFileLogger::new(log_path.clone(), true);
    let fake_key = "ab".repeat(32);
    logger.info(
        "test",
        &format!("peer \x1b[31mMallory\x1b[0m leaked private_key={fake_key}\u{202E}"),
    );

    let content = std::fs::read_to_string(&log_path).expect("read log");
    assert!(!content.contains('\x1b'));
    assert!(!content.contains('\u{202E}'));
    assert!(!content.contains(&fake_key));
    assert!(content.contains("Mallory"));
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn sec03_startup_path_validator_rejects_shell_and_xml_metacharacters() {
    let dangerous_paths = [
        r#"C:\Users\Alice\bitchat.exe" & calc.exe"#,
        r#"C:\Users\Alice\bitchat|evil.exe"#,
        r#"C:\Users\Alice\%COMSPEC%\bitchat.exe"#,
        r#"C:\Users\Alice\bitchat<tag>.exe"#,
        "/tmp/bitchat;rm -rf /",
        "/tmp/bitchat\nevil",
    ];
    for raw in dangerous_paths {
        let err = validate_startup_executable_path(Path::new(raw))
            .expect_err("metacharacter executable path must be rejected");
        assert!(
            err.message.to_lowercase().contains("unsafe"),
            "unexpected error for {raw:?}: {}",
            err.message
        );
    }

    // Valid paths (including spaces and Windows drive letters) must be accepted
    assert!(
        validate_startup_executable_path(Path::new(r"C:\Program Files\BitChat\bitchat.exe"))
            .is_ok()
    );
    assert!(validate_startup_executable_path(Path::new("/usr/local/bin/bitchat")).is_ok());
}

#[test]
fn sec04_oversized_identity_and_config_files_are_rejected_fail_closed() {
    let dir = unique_test_dir("bounds");

    // Oversized config (> 1 MiB)
    let cfg_path = dir.join("config.json");
    let huge_cfg = vec![b' '; 1_048_576 + 128];
    std::fs::write(&cfg_path, &huge_cfg).expect("write oversized config");
    let mut mgr = NativeSettingsManager::new_inner(Some(cfg_path));
    let cfg_err = mgr
        .load_from_disk_inner()
        .expect_err("oversized config must fail");
    assert!(
        cfg_err.message.to_lowercase().contains("maximum safe size"),
        "unexpected config error: {}",
        cfg_err.message
    );

    // Oversized identity (> 64 KiB)
    let id_path = dir.join("identity.json");
    let huge_id = vec![b'{'; 65_536 + 128];
    std::fs::write(&id_path, &huge_id).expect("write oversized identity");
    let id_err = LocalIdentity::load_from_file(&id_path).expect_err("oversized identity must fail");
    assert!(
        id_err.message.to_lowercase().contains("maximum safe size"),
        "unexpected identity error: {}",
        id_err.message
    );

    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn noise_xx_rejects_tampered_ciphertext_and_replayed_packets() {
    let alice_id = LocalIdentity::generate(true).expect("alice id");
    let bob_id = LocalIdentity::generate(true).expect("bob id");
    let mut alice = NativeNoiseSession::new_internal(
        alice_id.x25519_private_bytes(),
        alice_id.peer_id(),
        bob_id.peer_id(),
        Some(HandshakeRole::Initiator),
        "lan",
        1000.0,
        false,
        None,
    )
    .expect("initiator");
    let mut bob = NativeNoiseSession::new_internal(
        bob_id.x25519_private_bytes(),
        bob_id.peer_id(),
        alice_id.peer_id(),
        Some(HandshakeRole::Responder),
        "lan",
        1000.0,
        false,
        None,
    )
    .expect("responder");

    let msg1 = alice
        .start_handshake_internal(1000.0)
        .expect("start_handshake")
        .expect("msg1");
    let msg2 = bob
        .process_handshake_message_internal(&msg1, 1000.1)
        .expect("bob read 1")
        .expect("msg2");
    let msg3 = alice
        .process_handshake_message_internal(&msg2, 1000.2)
        .expect("alice read 2")
        .expect("msg3");
    let _ = bob
        .process_handshake_message_internal(&msg3, 1000.3)
        .expect("bob read 3");

    assert!(alice.is_established_internal());
    assert!(bob.is_established_internal());

    let ct = alice
        .encrypt_internal(b"authentic message")
        .expect("encrypt");
    // Tampering with even 1 bit must fail AEAD authentication
    let mut tampered = ct.clone();
    let last = tampered.len() - 1;
    tampered[last] ^= 0x01;
    assert!(bob.decrypt_internal(&tampered).is_err());

    // Genuine packet succeeds once
    assert_eq!(
        bob.decrypt_internal(&ct).expect("decrypt"),
        b"authentic message"
    );
    // Replaying the exact same ciphertext must be rejected by the replay window
    assert!(bob.decrypt_internal(&ct).is_err());
}

#[test]
fn sanitize_terminal_text_preserves_utf8_and_strips_c1_controls_and_osc52() {
    let raw = "Hello 🌍 BitChat — café\x1b]52;c;c2VjcmV0\x07\u{0085}\u{009B}31m\u{202E}!";
    let clean = sanitize_terminal_text(raw, false);
    assert_eq!(clean, "Hello 🌍 BitChat — café!");
}
