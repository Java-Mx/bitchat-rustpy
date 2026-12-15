//! Integration & regression tests for BitChat v0.6.0 Rust-Native Transition.
//!
//! Verifies audit blockers closed in v0.6.0 without any Python runtime:
//! 1. Shared single Tokio runtime (`runtime::shared_runtime` == `lan_runtime`).
//! 2. Pure-Rust outbound BLE MTU fragmentation & reassembly round-trip.
//! 3. Cross-runtime OS advisory lockfile interoperability on `identity.json.lock`.
//! 4. Strict TOFU contact persistence + MITM fingerprint mismatch rejection.
//! 5. `AsyncSessionRuntime` non-blocking 2-node loopback Noise XX encrypted DM & shutdown.
//! 6. Pure-Rust host services (`SingleInstanceGuard`, `startup`, `uninstaller`, `capabilities`).

use std::fs;
use std::time::{Duration, Instant};

use _bitchat_core::application::lifecycle::AppLifecycleState;
use _bitchat_core::application::session::{
    AsyncSessionRuntime, NativeSessionRuntime, SessionRuntimeOptions,
};
use _bitchat_core::connect::TransportKind;
use _bitchat_core::fragmentation::{
    fragment_wire_packet_for_ble, NativeFragmentReassembler, MSG_FRAGMENT_CONTINUE,
    MSG_FRAGMENT_END, MSG_FRAGMENT_START,
};
use _bitchat_core::lan::manager::lan_runtime;
use _bitchat_core::platform::capabilities::{detect_system_capabilities, format_configure_report};
use _bitchat_core::platform::single_instance::SingleInstanceGuard;
use _bitchat_core::platform::startup::{disable_startup, enable_startup, startup_status};
use _bitchat_core::platform::uninstaller::{is_bitchat_owned_path_entry, run_native_uninstaller};
use _bitchat_core::protocol::{decode_packet_slice, encode_packet_bytes, PROTOCOL_VERSION};
use _bitchat_core::runtime::shared_runtime;
use _bitchat_core::settings::SettingsSchema;
use _bitchat_core::storage::{IdentityLoadOutcome, LocalIdentity};

fn unique_temp_dir(label: &str) -> std::path::PathBuf {
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let dir = std::env::temp_dir().join(format!(
        "bitchat_v060_{label}_{}_{}",
        std::process::id(),
        ts
    ));
    fs::create_dir_all(&dir).expect("create temp dir");
    dir
}

#[test]
fn test_shared_tokio_runtime_unifies_lan_runtime() {
    let shared = shared_runtime().expect("shared runtime");
    let lan = lan_runtime().expect("lan runtime");
    assert!(
        std::ptr::eq(shared, lan),
        "LAN and core must share one Tokio runtime instance"
    );
}

#[test]
fn test_ble_mtu_fragmentation_and_reassembly_roundtrip() {
    let sender = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];
    let payload = vec![b'A'; 420];
    let wire = encode_packet_bytes(
        PROTOCOL_VERSION as i64,
        0x04,
        7,
        1_700_000_000_000,
        0,
        &sender,
        None,
        &payload,
        None,
        false,
    )
    .expect("encode wire packet");

    // MTU 23 -> 20B write limit must split into multiple valid BitChat fragments
    let fragments = fragment_wire_packet_for_ble(&wire, 20).expect("fragment for 20B BLE MTU");
    assert!(
        fragments.len() > 2,
        "expected >2 fragments for 420B payload at 20B MTU"
    );

    let mut reassembler = NativeFragmentReassembler::new(100, 1000, 150_000);
    let mut reassembled: Option<Vec<u8>> = None;
    for (idx, frag_wire) in fragments.iter().enumerate() {
        let decoded = decode_packet_slice(frag_wire).expect("decode fragment wire");
        let expected_type = if idx == 0 {
            MSG_FRAGMENT_START
        } else if idx + 1 == fragments.len() {
            MSG_FRAGMENT_END
        } else {
            MSG_FRAGMENT_CONTINUE
        };
        assert_eq!(decoded.1, expected_type);
        let res = reassembler
            .add_fragment_internal(decoded.1, &decoded.5, &decoded.7)
            .expect("reassemble fragment");
        if let Some(full) = res {
            reassembled = Some(full);
        }
    }
    assert_eq!(reassembled.expect("completed reassembly"), wire);
}

#[test]
fn test_os_advisory_lock_tolerates_preexisting_python_lockfile() {
    let dir = unique_temp_dir("py_lock_compat");
    let id_path = dir.join("identity.json");
    let lock_path = dir.join("identity.json.lock");

    // Simulate legacy Python FileConfigStorage leaving an unlocked identity.json.lock behind
    fs::write(&lock_path, b"\0").expect("write legacy lockfile");

    let start = Instant::now();
    let (id1, outcome1) = LocalIdentity::load_or_create(&id_path, false)
        .expect("load_or_create with preexisting lock");
    assert_eq!(outcome1, IdentityLoadOutcome::CreatedNew);
    assert!(
        start.elapsed() < Duration::from_secs(2),
        "OS advisory lock must not stall on an unlocked preexisting Python lockfile"
    );

    let (id2, outcome2) = LocalIdentity::load_or_create(&id_path, false).expect("reload identity");
    assert_eq!(outcome2, IdentityLoadOutcome::LoadedExisting);
    assert_eq!(id1.peer_id(), id2.peer_id());

    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn test_async_session_runtime_two_nodes_encrypted_dm_tofu_and_shutdown() {
    let dir_a = unique_temp_dir("async_a");
    let dir_b = unique_temp_dir("async_b");

    let rt = shared_runtime().expect("shared runtime");
    rt.block_on(async {
        let opts_a = SessionRuntimeOptions {
            data_dir: Some(dir_a.clone()),
            lan_bind_host: "127.0.0.1".to_string(),
            lan_tcp_port_override: Some(0),
            lan_discovery_port_override: Some(0),
            allow_loopback: true,
            enable_file_logging: true,
            lan_broadcast_interval_secs: 0.25,
        };
        let opts_b = SessionRuntimeOptions {
            data_dir: Some(dir_b.clone()),
            lan_bind_host: "127.0.0.1".to_string(),
            lan_tcp_port_override: Some(0),
            lan_discovery_port_override: Some(0),
            allow_loopback: true,
            enable_file_logging: true,
            lan_broadcast_interval_secs: 0.25,
        };

        let alice = AsyncSessionRuntime::spawn(opts_a).expect("spawn alice");
        let bob = AsyncSessionRuntime::spawn(opts_b).expect("spawn bob");

        alice
            .start_transport(TransportKind::Lan)
            .await
            .expect("alice lan start");
        bob.start_transport(TransportKind::Lan)
            .await
            .expect("bob lan start");

        let bob_status = bob.status_summary().await.expect("bob status");
        let bob_port: u16 = bob_status
            .split_whitespace()
            .find_map(|tok| tok.strip_prefix("lan_tcp="))
            .and_then(|s| s.parse().ok())
            .expect("bob bound tcp port");
        assert!(bob_port > 0);

        alice
            .connect_peer(format!("127.0.0.1:{bob_port}"))
            .await
            .expect("alice connect bob");

        // Wait for announce exchange
        let mut discovered = false;
        for _ in 0..40 {
            let peers = alice.list_peers().await.expect("list peers");
            if peers
                .iter()
                .any(|p| p.peer_id.as_deref() == Some(bob.peer_id()))
            {
                discovered = true;
                break;
            }
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        assert!(
            discovered,
            "Alice must learn Bob's peer_id over loopback TCP"
        );

        // Send encrypted DM via command dispatch
        let cmd = format!("/dm {} Hello from pure-Rust v0.6.0!", bob.peer_id());
        let outcome = alice.execute_command(&cmd).await.expect("execute /dm");
        assert!(outcome.dispatch.ok);

        let mut received = false;
        for _ in 0..80 {
            let msgs = bob
                .messages_for(alice.peer_id())
                .await
                .expect("bob messages");
            if msgs
                .iter()
                .any(|m| m.is_encrypted && m.content == "Hello from pure-Rust v0.6.0!")
            {
                received = true;
                break;
            }
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        assert!(received, "Bob must decrypt Alice's Noise XX DM");

        let sum_a = alice.shutdown("test_done").await.expect("shutdown alice");
        let sum_b = bob.shutdown("test_done").await.expect("shutdown bob");
        assert_eq!(sum_a.final_state, AppLifecycleState::ShutdownComplete);
        assert_eq!(sum_b.final_state, AppLifecycleState::ShutdownComplete);
    });

    // Verify TOFU persisted Alice's fingerprint into Bob's config.json on disk
    let bob_cfg_txt = fs::read_to_string(dir_b.join("config.json")).expect("bob config.json");
    assert!(
        bob_cfg_txt.contains("\"contacts\""),
        "TOFU must persist authenticated contact fingerprint in config.json"
    );

    let _ = fs::remove_dir_all(&dir_a);
    let _ = fs::remove_dir_all(&dir_b);
}

#[test]
fn test_tofu_fingerprint_mismatch_is_rejected_fail_closed() {
    let dir_a = unique_temp_dir("tofu_a");
    let dir_b = unique_temp_dir("tofu_b");

    let mut rt_a = NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir_a.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 1.0,
    })
    .expect("rt_a");
    let mut rt_b = NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir_b.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 1.0,
    })
    .expect("rt_b");

    // Pre-seed a DIFFERENT pinned fingerprint for Alice in Bob's trusted contacts
    let bogus_fp = "f".repeat(64);
    rt_b.backend
        .settings
        .draft_mut()
        .contacts
        .insert(rt_a.identity.peer_id().to_string(), bogus_fp);
    rt_b.backend
        .settings
        .validate_and_commit_inner(true)
        .expect("commit pinned contact");

    rt_a.start_transport(TransportKind::Lan).expect("a lan");
    rt_b.start_transport(TransportKind::Lan).expect("b lan");
    let port_b = rt_b.lan.bound_tcp_port();
    rt_a.connect_peer(&format!("127.0.0.1:{port_b}"))
        .expect("connect");

    for _ in 0..30 {
        let _ = rt_a.poll_events();
        let _ = rt_b.poll_events();
        std::thread::sleep(Duration::from_millis(25));
    }

    let _ = rt_a.send_direct_message(rt_b.identity.peer_id(), "MITM test");

    let mut rejected_notice = false;
    for _ in 0..60 {
        let _ = rt_a.poll_events();
        for n in rt_b.poll_events() {
            if n.severity == "error" && n.title.contains("Key Mismatch") {
                rejected_notice = true;
            }
        }
        if rejected_notice {
            break;
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    assert!(
        rejected_notice,
        "Bob must fail closed and emit a Key Mismatch error when static fingerprint disagrees with pinned TOFU contact"
    );

    let _ = rt_a.shutdown("done");
    let _ = rt_b.shutdown("done");
    let _ = fs::remove_dir_all(&dir_a);
    let _ = fs::remove_dir_all(&dir_b);
}

#[test]
fn test_platform_host_services_startup_uninstaller_and_configure() {
    let dir = unique_temp_dir("platform_host");
    let startup_dir = dir.join("startup");
    let data_dir = dir.join("data");
    fs::create_dir_all(&data_dir).expect("data dir");
    fs::write(data_dir.join("identity.json"), "{}").expect("fake id");

    // 1. SingleInstanceGuard acquires cleanly
    let guard = SingleInstanceGuard::acquire(Some(dir.clone())).expect("acquire guard");
    assert!(!guard.already_running());
    drop(guard);

    // 2. Startup toggle in isolated directory
    let st0 = startup_status(Some(&startup_dir)).expect("status before");
    assert!(!st0.enabled);
    let st1 = enable_startup(None, Some(&startup_dir)).expect("enable startup");
    assert!(st1.enabled);
    let st2 = startup_status(Some(&startup_dir)).expect("status after");
    assert!(st2.enabled);

    // 3. Uninstaller dry-run preserves data and never flags shared dirs
    assert!(is_bitchat_owned_path_entry(
        r"C:\Users\Test\AppData\Local\Programs\BitChat"
    ));
    assert!(!is_bitchat_owned_path_entry(r"C:\Windows\System32"));
    assert!(!is_bitchat_owned_path_entry(r"C:\Python312\Scripts"));

    let dry = run_native_uninstaller(false, true, Some(&data_dir), Some(&startup_dir));
    assert!(dry.succeeded());
    assert!(data_dir.exists());
    assert!(!dry.preserved_user_data.is_empty());

    let st3 = disable_startup(Some(&startup_dir)).expect("disable startup");
    assert!(!st3.enabled);

    // 4. --configure report succeeds cleanly without Python
    let cfg = SettingsSchema::default();
    let report = detect_system_capabilities(&cfg);
    let rendered = format_configure_report(&report);
    assert!(rendered.contains("Native Rust (Zero Python Runtime)"));
    assert!(rendered.contains("[Bluetooth Low Energy (BLE)]"));
    assert!(rendered.contains("[Local Area Network (LAN / Tokio)]"));

    let _ = fs::remove_dir_all(&dir);
}
