//! Live end-to-end integration tests verifying `TuiBackendClient` <-> `AsyncSessionRuntime`
//! real Tokio LAN networking, Noise XX encrypted DM delivery, TOFU pinning,
//! settings persistence, sanitized diagnostic export, and 7-phase shutdown.

use std::time::{Duration, SystemTime, UNIX_EPOCH};

use _bitchat_core::application::lifecycle::AppLifecycleState;
use _bitchat_core::application::session::SessionRuntimeOptions;
use _bitchat_core::connect::TransportKind;
use bitchat_tui::app::actions::handle_backend_event;
use bitchat_tui::app::state::AppState;
use bitchat_tui::backend::{BackendEvent, BackendRequest, TuiBackendClient};

fn temp_dir(label: &str) -> std::path::PathBuf {
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let dir = std::env::temp_dir().join(format!("bitchat-tui-it-{label}-{stamp}"));
    std::fs::create_dir_all(&dir).expect("create temp test dir");
    dir
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn live_two_node_encrypted_dm_settings_and_diagnostics_through_tui_client() {
    let dir_a = temp_dir("node-a");
    let dir_b = temp_dir("node-b");

    let opts_a = SessionRuntimeOptions {
        data_dir: Some(dir_a.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 60.0,
    };
    let opts_b = SessionRuntimeOptions {
        data_dir: Some(dir_b.clone()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: true,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 60.0,
    };

    let mut client_a = TuiBackendClient::spawn(opts_a).expect("spawn client A");
    let mut client_b = TuiBackendClient::spawn(opts_b).expect("spawn client B");

    let snap_a = client_a.initial_snapshot().await.expect("initial snap A");
    let snap_b = client_b.initial_snapshot().await.expect("initial snap B");
    let mut state_a = AppState::from_snapshot(snap_a, _bitchat_core::core_version());
    let mut state_b = AppState::from_snapshot(snap_b, _bitchat_core::core_version());

    // 1. Update nicknames & Platinum Black theme via real Settings persistence
    let mut cfg_a = state_a.settings.clone();
    cfg_a.nickname = "AliceTui".to_string();
    cfg_a.base_theme = "platinum_black".to_string();
    cfg_a.accent = "emerald".to_string();
    client_a.dispatch(BackendRequest::SaveSettings(Box::new(cfg_a)));

    let mut cfg_b = state_b.settings.clone();
    cfg_b.nickname = "BobTui".to_string();
    client_b.dispatch(BackendRequest::SaveSettings(Box::new(cfg_b)));

    // Wait for both SettingsSaved events
    tokio::time::timeout(Duration::from_secs(5), async {
        while state_a.nickname != "AliceTui" {
            if let Some(ev) = client_a.recv_event().await {
                handle_backend_event(&mut state_a, ev);
            }
        }
        while state_b.nickname != "BobTui" {
            if let Some(ev) = client_b.recv_event().await {
                handle_backend_event(&mut state_b, ev);
            }
        }
    })
    .await
    .expect("settings saved on both nodes");

    assert_eq!(state_a.settings.base_theme, "platinum_black");
    assert_eq!(state_a.settings.accent, "emerald");
    assert!(dir_a.join("config.json").is_file());

    // 2. Start real Tokio LAN transport on both nodes
    client_a.dispatch(BackendRequest::StartTransport {
        kind: TransportKind::Lan,
        navigate_to_chat: true,
    });
    client_b.dispatch(BackendRequest::StartTransport {
        kind: TransportKind::Lan,
        navigate_to_chat: true,
    });

    tokio::time::timeout(Duration::from_secs(5), async {
        while !state_a.lan_started || state_a.lan_telemetry.listening_port == 0 {
            if let Some(ev) = client_a.recv_event().await {
                handle_backend_event(&mut state_a, ev);
            }
        }
        while !state_b.lan_started || state_b.lan_telemetry.listening_port == 0 {
            if let Some(ev) = client_b.recv_event().await {
                handle_backend_event(&mut state_b, ev);
            }
        }
    })
    .await
    .expect("LAN listeners started on both nodes");

    // 3. Connect Node A -> Node B and wait for peer discovery/announce
    let target_b = format!("127.0.0.1:{}", state_b.lan_telemetry.listening_port);
    client_a.dispatch(BackendRequest::ConnectPeer(target_b));

    let peer_b_id = state_b.peer_id.clone();
    tokio::time::timeout(Duration::from_secs(6), async {
        loop {
            client_a.poll_tick();
            client_b.poll_tick();
            tokio::time::sleep(Duration::from_millis(80)).await;
            for ev in client_a.try_drain_events() {
                handle_backend_event(&mut state_a, ev);
            }
            for ev in client_b.try_drain_events() {
                handle_backend_event(&mut state_b, ev);
            }
            if state_a
                .peers
                .iter()
                .any(|p| p.peer_id.as_deref() == Some(peer_b_id.as_str()))
            {
                break;
            }
        }
    })
    .await
    .expect("Node A learned Node B peer identity over TCP");

    // 4. Send real Noise XX encrypted DM from Node A -> Node B via `/dm`
    let dm_text = "Confidential Noise XX payload from Rust TUI";
    client_a.dispatch(BackendRequest::ExecuteCommand(format!(
        "/dm {peer_b_id} {dm_text}"
    )));

    // Switch Node B active conversation to Node A so snapshot carries DM history
    let peer_a_id = state_a.peer_id.clone();
    client_b.dispatch(BackendRequest::SetConversation(peer_a_id.clone()));

    tokio::time::timeout(Duration::from_secs(8), async {
        loop {
            client_a.poll_tick();
            client_b.poll_tick();
            tokio::time::sleep(Duration::from_millis(80)).await;
            for ev in client_a.try_drain_events() {
                handle_backend_event(&mut state_a, ev);
            }
            for ev in client_b.try_drain_events() {
                handle_backend_event(&mut state_b, ev);
            }
            if state_b
                .messages
                .iter()
                .any(|m| m.is_encrypted && m.content == dm_text)
            {
                break;
            }
        }
    })
    .await
    .expect("Node B received and decrypted Noise XX DM from Node A");

    // Verify TOFU peer authenticated on Node B
    assert!(state_b
        .peers
        .iter()
        .any(|p| p.peer_id.as_deref() == Some(peer_a_id.as_str()) && p.authenticated));

    // 5. Export sanitized diagnostics JSON and confirm valid JSON with zero secrets
    client_a.dispatch(BackendRequest::ExportDiagnostics);
    let export_path = tokio::time::timeout(Duration::from_secs(5), async {
        loop {
            if let Some(ev) = client_a.recv_event().await {
                if let BackendEvent::DiagnosticsExported(Ok(path)) = ev {
                    break path;
                }
                handle_backend_event(&mut state_a, ev);
            }
        }
    })
    .await
    .expect("sanitized diagnostics exported");

    let exported = std::fs::read_to_string(&export_path).expect("read exported diagnostics");
    let parsed: serde_json::Value = serde_json::from_str(&exported).expect("valid JSON");
    assert_eq!(parsed["report_schema"], "bitchat-sanitized-diagnostics-v1");
    assert!(!exported.contains(dm_text));

    // 6. Clean 7-phase shutdown on both nodes
    let sum_a = client_a.shutdown("test_done").await.expect("shutdown A");
    let sum_b = client_b.shutdown("test_done").await.expect("shutdown B");
    assert_eq!(sum_a.final_state, AppLifecycleState::ShutdownComplete);
    assert_eq!(sum_b.final_state, AppLifecycleState::ShutdownComplete);
    assert_eq!(sum_a.phases.len(), 7);

    let _ = std::fs::remove_dir_all(&dir_a);
    let _ = std::fs::remove_dir_all(&dir_b);
}
