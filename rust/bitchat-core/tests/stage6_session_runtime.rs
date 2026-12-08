//! Stage 6 Pure-Rust Integration Tests:
//! - JSON identity persistence, Python schema compatibility, corruption backup recovery,
//!   maximum-privacy ephemeral mode, secret redaction in Debug
//! - Redacted rotating local logger
//! - Cross-platform startup toggle & safe uninstaller dry-run / purge guard
//! - Live two-node `NativeSessionRuntime` loopback test:
//!   real Tokio TCP connect -> Noise XX handshake -> bidirectional encrypted DM +
//!   public broadcast -> clean 7-phase coordinated shutdown (ZERO Python / PyO3).

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, Instant};

use _bitchat_core::application::lifecycle::AppLifecycleState;
use _bitchat_core::application::session::{
    NativeSessionRuntime, SessionRuntimeOptions, PUBLIC_CHANNEL,
};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::storage::{
    disable_startup, enable_startup, execute_uninstall, plan_uninstall, startup_status,
    IdentityLoadOutcome, LocalIdentity, RedactedFileLogger,
};

fn unique_temp_dir(label: &str) -> PathBuf {
    static SEQ: AtomicU64 = AtomicU64::new(0);
    let n = SEQ.fetch_add(1, Ordering::Relaxed);
    let dir = std::env::temp_dir().join(format!(
        "bitchat_stage6_{label}_{}_{}",
        std::process::id(),
        n
    ));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn test_identity_json_python_compatibility_corruption_recovery_and_ephemeral_mode() {
    let dir = unique_temp_dir("identity");
    let id_path = dir.join("identity.json");

    // 1. Fresh creation writes exact Python-compatible JSON schema
    let (id1, out1) = LocalIdentity::load_or_create(&id_path, false).unwrap();
    assert_eq!(out1, IdentityLoadOutcome::CreatedNew);
    assert_eq!(id1.peer_id().len(), 16);
    assert_eq!(id1.fingerprint().len(), 64);
    assert!(!id1.is_ephemeral());

    // Debug output MUST NEVER leak private keys
    let dbg = format!("{id1:?}");
    assert!(dbg.contains("[REDACTED]"));
    assert!(dbg.contains(id1.peer_id()));

    // Verify exact JSON keys compatible with Python src/bitchat/crypto/identity.py
    let raw_json: serde_json::Value =
        serde_json::from_str(&fs::read_to_string(&id_path).unwrap()).unwrap();
    assert_eq!(raw_json["x25519_private"].as_str().unwrap().len(), 64);
    assert_eq!(raw_json["ed25519_private"].as_str().unwrap().len(), 64);
    assert_eq!(raw_json["fingerprint"].as_str().unwrap(), id1.fingerprint());
    assert_eq!(raw_json["peer_id"].as_str().unwrap(), id1.peer_id());

    // 2. Reload returns identical keys & peer_id
    let (id2, out2) = LocalIdentity::load_or_create(&id_path, false).unwrap();
    assert_eq!(out2, IdentityLoadOutcome::LoadedExisting);
    assert_eq!(id2.peer_id(), id1.peer_id());
    assert_eq!(id2.fingerprint(), id1.fingerprint());
    assert_eq!(id2.x25519_private_bytes(), id1.x25519_private_bytes());

    // 3. Ephemeral maximum-privacy mode generates distinct in-memory identity without touching disk
    let (eph, out_eph) = LocalIdentity::load_or_create(&id_path, true).unwrap();
    assert_eq!(out_eph, IdentityLoadOutcome::EphemeralMaximumPrivacy);
    assert!(eph.is_ephemeral());
    assert_ne!(eph.peer_id(), id1.peer_id());
    assert!(eph.save_to_file(&id_path).is_err());
    // Disk still holds original id1
    let (still_id1, _) = LocalIdentity::load_or_create(&id_path, false).unwrap();
    assert_eq!(still_id1.peer_id(), id1.peer_id());

    // 4. Corrupt file is backed up to identity.json.corrupt.<ts> and cleanly recovered
    fs::write(&id_path, "{corrupt json").unwrap();
    let (recovered, out_rec) = LocalIdentity::load_or_create(&id_path, false).unwrap();
    match out_rec {
        IdentityLoadOutcome::RecoveredFromCorruption { backup_path } => {
            assert!(backup_path.exists());
            assert!(backup_path
                .file_name()
                .unwrap()
                .to_string_lossy()
                .starts_with("identity.json.corrupt."));
        }
        other => panic!("Expected RecoveredFromCorruption, got {other:?}"),
    }
    assert_eq!(recovered.peer_id().len(), 16);

    // 5. Non-corrupt I/O error (e.g., target path is a directory) MUST fail closed
    //    and MUST NOT create a .corrupt backup or silently replace identity.json (DEF-050-02).
    let dir_collision = dir.join("identity_is_dir");
    fs::create_dir_all(&dir_collision).unwrap();
    let io_err = LocalIdentity::load_or_create(&dir_collision, false);
    assert!(
        io_err.is_err(),
        "Non-corrupt OS I/O error must fail closed instead of replacing identity"
    );
    assert!(
        dir_collision.is_dir(),
        "Target directory must remain untouched when I/O fails"
    );
    let stray_backups: Vec<_> = fs::read_dir(&dir)
        .unwrap()
        .flatten()
        .filter(|e| {
            e.file_name()
                .to_string_lossy()
                .starts_with("identity_is_dir.corrupt.")
        })
        .collect();
    assert!(
        stray_backups.is_empty(),
        "I/O failure must not trigger corruption backup rename"
    );

    // 6. Verify owner-only file permissions / ACL applied on persisted identity (DEF-050-01)
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let mode = fs::metadata(&id_path).unwrap().permissions().mode() & 0o777;
        assert_eq!(mode, 0o600, "Unix identity.json must be chmod 0600");
    }
    #[cfg(windows)]
    {
        let meta = fs::metadata(&id_path).unwrap();
        assert!(meta.is_file() && meta.len() > 0);
        // Verify the persisted identity remains readable by the current owner after Win32 DACL hardening
        let (reloaded_after_acl, outcome_after_acl) =
            LocalIdentity::load_or_create(&id_path, false).unwrap();
        assert_eq!(outcome_after_acl, IdentityLoadOutcome::LoadedExisting);
        assert_eq!(reloaded_after_acl.peer_id(), recovered.peer_id());
    }

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_redacted_rotating_logger_never_writes_secrets() {
    let dir = unique_temp_dir("logger");
    let log_path = dir.join("bitchat.log");
    let mut logger = RedactedFileLogger::new(log_path.clone(), false).with_limits(4096, 2);

    let fake_key = "a".repeat(64);
    logger.info("auth", &format!("private_key={fake_key} bearer=secret123"));
    logger.debug("auth", "debug line should be suppressed");

    let content = fs::read_to_string(&log_path).unwrap();
    assert!(!content.contains(&fake_key));
    assert!(!content.contains("debug line should be suppressed"));
    assert!(content.contains("[REDACTED]"));

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_startup_toggle_and_uninstall_dry_run_safety() {
    let dir = unique_temp_dir("uninstall");
    let startup_dir = dir.join("startup");
    let data_dir = dir.join("data");
    fs::create_dir_all(&data_dir).unwrap();
    fs::write(data_dir.join("config.json"), "{}").unwrap();

    // Point startup directory at isolated temp directory
    std::env::set_var("BITCHAT_STARTUP_DIR", &startup_dir);

    let st0 = startup_status().unwrap();
    assert!(!st0.enabled);

    let st1 = enable_startup(None).unwrap();
    assert!(st1.enabled);
    assert!(PathBuf::from(&st1.entry_path).exists());

    // Dry-run uninstall must not delete anything
    let dry_plan = plan_uninstall(Some(&data_dir), false, true);
    let dry_res = execute_uninstall(&dry_plan);
    assert!(dry_res.dry_run);
    assert!(dry_res.removed_items.is_empty());
    assert!(data_dir.join("config.json").exists());
    assert!(PathBuf::from(&st1.entry_path).exists());

    // Non-purge uninstall removes startup entry while preserving user data
    let safe_plan = plan_uninstall(Some(&data_dir), false, false);
    let safe_res = execute_uninstall(&safe_plan);
    assert!(safe_res.errors.is_empty());
    assert!(!PathBuf::from(&st1.entry_path).exists());
    assert!(data_dir.join("config.json").exists());

    let st2 = disable_startup().unwrap();
    assert!(!st2.enabled);
    std::env::remove_var("BITCHAT_STARTUP_DIR");

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_two_native_session_runtimes_loopback_encrypted_dm_public_chat_and_shutdown() {
    let dir_a = unique_temp_dir("node_a");
    let dir_b = unique_temp_dir("node_b");

    let mut node_a = NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir_a.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: true,
        lan_broadcast_interval_secs: 60.0,
    })
    .unwrap();

    let mut node_b = NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir_b.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: true,
        lan_broadcast_interval_secs: 60.0,
    })
    .unwrap();

    node_a.update_nickname("Alice").unwrap();
    node_b.update_nickname("Bob").unwrap();

    node_a.start_transport(TransportKind::Lan).unwrap();
    node_b.start_transport(TransportKind::Lan).unwrap();

    let port_b = node_b.lan_telemetry().listening_port;
    assert!(port_b > 0);

    // Connect Node A -> Node B over real native Tokio TCP
    node_a.connect_peer(&format!("127.0.0.1:{port_b}")).unwrap();

    // Pump both runtimes until initial MSG_ANNOUNCE completes and both learn each other's peer_id
    let deadline = Instant::now() + Duration::from_secs(5);
    while Instant::now() < deadline {
        node_a.poll_events();
        node_b.poll_events();
        if node_a.resolve_peer_id("Bob").is_some() && node_b.resolve_peer_id("Alice").is_some() {
            break;
        }
        thread::sleep(Duration::from_millis(15));
    }

    let bob_id = node_b.identity.peer_id().to_string();
    let alice_id = node_a.identity.peer_id().to_string();
    assert_eq!(
        node_a.resolve_peer_id("Bob").as_deref(),
        Some(bob_id.as_str())
    );
    assert_eq!(
        node_b.resolve_peer_id("Alice").as_deref(),
        Some(alice_id.as_str())
    );

    // Send encrypted Noise XX DM from Alice -> Bob (triggers Noise XX handshake + flushes DM)
    node_a
        .send_direct_message(&bob_id, "Hello Bob over native Rust Noise XX!")
        .unwrap();

    let dm_deadline = Instant::now() + Duration::from_secs(5);
    let mut bob_received_dm = false;
    while Instant::now() < dm_deadline {
        node_a.poll_events();
        node_b.poll_events();
        if node_b
            .messages_for(&alice_id)
            .iter()
            .any(|m| m.is_encrypted && m.content == "Hello Bob over native Rust Noise XX!")
        {
            bob_received_dm = true;
            break;
        }
        thread::sleep(Duration::from_millis(15));
    }
    assert!(
        bob_received_dm,
        "Bob must receive Alice's encrypted Noise XX DM"
    );
    assert_eq!(
        node_a.protocol.get_session_state(&bob_id).as_deref(),
        Some("established")
    );
    assert_eq!(
        node_b.protocol.get_session_state(&alice_id).as_deref(),
        Some("established")
    );

    // Reply DM from Bob -> Alice over established Noise XX session
    node_b
        .send_direct_message(&alice_id, "Confirmed encrypted reply from Bob!")
        .unwrap();
    let reply_deadline = Instant::now() + Duration::from_secs(5);
    let mut alice_received_reply = false;
    while Instant::now() < reply_deadline {
        node_a.poll_events();
        node_b.poll_events();
        if node_a
            .messages_for(&bob_id)
            .iter()
            .any(|m| m.is_encrypted && m.content == "Confirmed encrypted reply from Bob!")
        {
            alice_received_reply = true;
            break;
        }
        thread::sleep(Duration::from_millis(15));
    }
    assert!(
        alice_received_reply,
        "Alice must receive Bob's encrypted reply"
    );

    // Public broadcast from Alice -> Bob
    node_a.send_public_message("Broadcast on #public").unwrap();
    let pub_deadline = Instant::now() + Duration::from_secs(5);
    let mut bob_received_pub = false;
    while Instant::now() < pub_deadline {
        node_a.poll_events();
        node_b.poll_events();
        if node_b
            .messages_for(PUBLIC_CHANNEL)
            .iter()
            .any(|m| !m.is_encrypted && m.content == "Broadcast on #public")
        {
            bob_received_pub = true;
            break;
        }
        thread::sleep(Duration::from_millis(15));
    }
    assert!(
        bob_received_pub,
        "Bob must receive Alice's #public broadcast"
    );

    // Clean 7-phase coordinated shutdown on both nodes
    let sum_a = node_a.shutdown("test_complete");
    let sum_b = node_b.shutdown("test_complete");
    assert_eq!(sum_a.final_state, AppLifecycleState::ShutdownComplete);
    assert_eq!(sum_b.final_state, AppLifecycleState::ShutdownComplete);
    assert_eq!(sum_a.phases.len(), 7);
    assert_eq!(sum_b.phases.len(), 7);
    assert_eq!(node_a.identity.x25519_private_bytes(), &[0u8; 32]);
    assert_eq!(node_b.identity.x25519_private_bytes(), &[0u8; 32]);

    let _ = fs::remove_dir_all(&dir_a);
    let _ = fs::remove_dir_all(&dir_b);
}
