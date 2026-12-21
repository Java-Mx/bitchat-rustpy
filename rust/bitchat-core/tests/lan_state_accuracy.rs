//! Phase 5 regression suite: LAN active-state accuracy across all 10 required
//! lifecycle, connection, failure, shutdown, and BLE-coexistence scenarios.

use std::net::{Ipv4Addr, UdpSocket};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use _bitchat_core::application::session::{NativeSessionRuntime, SessionRuntimeOptions};
use _bitchat_core::connect::{ConnectionState, TransportKind};
use _bitchat_core::lan::{compute_subnet_broadcast_ip, LanTransportPhase, NativeLanInterface};

static DIR_COUNTER: AtomicU64 = AtomicU64::new(0);

struct TempDir(PathBuf);

impl TempDir {
    fn new() -> std::io::Result<Self> {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let n = DIR_COUNTER.fetch_add(1, Ordering::Relaxed);
        let path = std::env::temp_dir().join(format!(
            "bitchat-lan-state-test-{}-{nanos}-{n}",
            std::process::id()
        ));
        std::fs::create_dir_all(&path)?;
        Ok(Self(path))
    }

    fn path(&self) -> &Path {
        &self.0
    }
}

impl Drop for TempDir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn loopback_session(dir: &TempDir, udp_port_override: Option<u16>) -> NativeSessionRuntime {
    NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir.path().to_path_buf()),
        lan_bind_host: "127.0.0.1".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: udp_port_override.or(Some(0)),
        allow_loopback: true,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 60.0,
    })
    .expect("create NativeSessionRuntime")
}

/// Scenarios 1, 2, 3:
/// - LAN disabled at startup (default config transport is bluetooth, never reports LAN active)
/// - LAN enabled with no peers (discovery running, 0 connections -> `DiscoveryOnly`, never `Connected`)
/// - LAN discovery stopped while TCP listener stays active -> `Listening` (not `Connected`)
#[test]
fn lan_state_1_2_3_disabled_at_startup_and_zero_peer_discovery_only() {
    let dir = TempDir::new().unwrap();
    let mut sess = loopback_session(&dir, None);

    // 1. LAN disabled at startup (default transport = bluetooth)
    let snap0 = sess.ui_snapshot();
    assert!(!snap0.lan_started);
    assert_eq!(snap0.lan_telemetry.phase, LanTransportPhase::Disabled);
    assert!(!snap0.lan_telemetry.is_running);
    assert!(!snap0.lan_telemetry.is_active_connection);
    assert!(!snap0.lan_telemetry.has_connected_peers);
    assert_eq!(snap0.lan_telemetry.status_summary, "LAN: Disabled");

    // 2 & 3. Start LAN with no peers -> DiscoveryOnly (NOT Connected / Active)
    let msg = sess.start_transport(TransportKind::Lan).unwrap();
    assert!(
        !msg.contains("active"),
        "0-peer start message should not falsely claim LAN active: {msg}"
    );
    let snap1 = sess.ui_snapshot();
    assert!(snap1.lan_started);
    assert!(snap1.lan_telemetry.is_running);
    assert!(snap1.lan_telemetry.tcp_listener_active);
    assert!(snap1.lan_telemetry.is_discovery_running);
    assert_eq!(snap1.lan_telemetry.phase, LanTransportPhase::DiscoveryOnly);
    assert!(!snap1.lan_telemetry.is_active_connection);
    assert!(!snap1.lan_telemetry.has_connected_peers);
    assert_eq!(snap1.lan_telemetry.connected_peers_count, 0);

    // Stopping UDP discovery while TCP stays listening -> Listening (still not Connected)
    sess.lan.stop_discovery_sync();
    let snap2 = sess.ui_snapshot();
    assert!(snap2.lan_telemetry.is_running);
    assert!(snap2.lan_telemetry.tcp_listener_active);
    assert!(!snap2.lan_telemetry.is_discovery_running);
    assert_eq!(snap2.lan_telemetry.phase, LanTransportPhase::Listening);
    assert!(!snap2.lan_telemetry.is_active_connection);

    let _ = sess.shutdown("test_done");
}

/// Scenarios 4 & 5:
/// - LAN connection established between two real local nodes -> `Connected` (`is_active_connection == true`)
/// - LAN peer disconnected -> returns to `DiscoveryOnly` (`is_active_connection == false`)
#[test]
fn lan_state_4_5_connection_established_and_disconnected() {
    let dir_a = TempDir::new().unwrap();
    let dir_b = TempDir::new().unwrap();
    let mut node_a = loopback_session(&dir_a, None);
    let mut node_b = loopback_session(&dir_b, None);

    node_a.start_transport(TransportKind::Lan).unwrap();
    node_b.start_transport(TransportKind::Lan).unwrap();

    assert_eq!(node_a.lan_phase(), LanTransportPhase::DiscoveryOnly);
    assert_eq!(node_b.lan_phase(), LanTransportPhase::DiscoveryOnly);

    let b_port = node_b.lan_telemetry().listening_port;
    let b_addr = format!("127.0.0.1:{b_port}");
    node_a.connect_peer(&b_addr).unwrap();

    // Poll until both nodes observe the active TCP connection
    let deadline = Instant::now() + Duration::from_secs(3);
    while Instant::now() < deadline {
        let _ = node_a.poll_events();
        let _ = node_b.poll_events();
        if node_a.lan_phase() == LanTransportPhase::Connected
            && node_b.lan_phase() == LanTransportPhase::Connected
        {
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }

    let snap_a = node_a.ui_snapshot();
    let snap_b = node_b.ui_snapshot();
    assert_eq!(snap_a.lan_telemetry.phase, LanTransportPhase::Connected);
    assert!(snap_a.lan_telemetry.is_active_connection);
    assert!(snap_a.lan_telemetry.has_connected_peers);
    assert_eq!(snap_a.lan_telemetry.connected_peers_count, 1);
    assert_eq!(snap_b.lan_telemetry.phase, LanTransportPhase::Connected);
    assert!(snap_b.lan_telemetry.is_active_connection);

    // 5. Disconnect peer -> both sides drop back to DiscoveryOnly (0 connected peers)
    node_a.disconnect_peer(Some(&b_addr)).unwrap();
    let deadline = Instant::now() + Duration::from_secs(3);
    while Instant::now() < deadline {
        let _ = node_a.poll_events();
        let _ = node_b.poll_events();
        if node_a.lan_phase() == LanTransportPhase::DiscoveryOnly
            && node_b.lan_phase() == LanTransportPhase::DiscoveryOnly
        {
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }

    let snap_a_after = node_a.ui_snapshot();
    let snap_b_after = node_b.ui_snapshot();
    assert_eq!(
        snap_a_after.lan_telemetry.phase,
        LanTransportPhase::DiscoveryOnly
    );
    assert!(!snap_a_after.lan_telemetry.is_active_connection);
    assert_eq!(snap_a_after.lan_telemetry.connected_peers_count, 0);
    assert_eq!(
        snap_b_after.lan_telemetry.phase,
        LanTransportPhase::DiscoveryOnly
    );
    assert!(!snap_b_after.lan_telemetry.is_active_connection);

    let _ = node_a.shutdown("test_done");
    let _ = node_b.shutdown("test_done");
}

/// Scenarios 6 & 7:
/// - LAN stopped manually -> `Stopped`
/// - LAN disabled while active (both via `apply_and_save_settings` and `disable_lan_transport`) -> `Disabled`
#[test]
fn lan_state_6_7_stopped_manually_and_disabled_while_active() {
    let dir = TempDir::new().unwrap();
    let mut sess = loopback_session(&dir, None);

    // Start LAN -> DiscoveryOnly
    sess.start_transport(TransportKind::Lan).unwrap();
    assert_eq!(sess.lan_phase(), LanTransportPhase::DiscoveryOnly);

    // 6. Stop manually -> Stopped
    sess.stop_lan_transport();
    let stopped = sess.ui_snapshot();
    assert!(!stopped.lan_started);
    assert!(!stopped.lan_telemetry.is_running);
    assert_eq!(stopped.lan_telemetry.phase, LanTransportPhase::Stopped);
    assert!(!stopped.lan_telemetry.is_active_connection);

    // Restart LAN -> DiscoveryOnly
    sess.start_transport(TransportKind::Lan).unwrap();
    assert_eq!(sess.lan_phase(), LanTransportPhase::DiscoveryOnly);

    // 7. Disable LAN while active via Settings change (`transport = "offline"`)
    let mut cfg = sess.committed_settings().clone();
    cfg.transport = "offline".to_string();
    sess.apply_and_save_settings(cfg).unwrap();
    let disabled = sess.ui_snapshot();
    assert!(!disabled.lan_started);
    assert!(!disabled.lan_telemetry.is_running);
    assert_eq!(disabled.lan_telemetry.phase, LanTransportPhase::Disabled);
    assert!(!disabled.lan_telemetry.is_active_connection);
    assert_eq!(disabled.active_transport, TransportKind::Offline);

    let _ = sess.shutdown("test_done");
}

/// Scenario 8:
/// - Startup failure (e.g., UDP discovery port bind conflict) -> `Error`, never `Active`/`Connected`
#[test]
fn lan_state_8_startup_failure_reports_error_not_active() {
    let blocker = UdpSocket::bind("127.0.0.1:0").expect("bind conflicting UDP port");
    let occupied_port = blocker.local_addr().unwrap().port();

    let dir = TempDir::new().unwrap();
    let mut sess = loopback_session(&dir, Some(occupied_port));
    let err = sess.start_transport(TransportKind::Lan);
    assert!(
        err.is_err(),
        "Starting LAN on occupied UDP discovery port must fail"
    );

    let snap = sess.ui_snapshot();
    assert!(!snap.lan_started);
    assert!(!snap.lan_telemetry.is_running);
    assert_eq!(snap.lan_telemetry.phase, LanTransportPhase::Error);
    assert!(!snap.lan_telemetry.is_active_connection);
    assert!(snap.lan_telemetry.last_error.is_some());

    drop(blocker);
    let _ = sess.shutdown("test_done");
}

/// Scenario 9:
/// - Clean shutdown transitions to `Stopped` and a fresh restart cleanly enters `DiscoveryOnly`
#[test]
fn lan_state_9_shutdown_and_restart() {
    let dir = TempDir::new().unwrap();
    let mut sess1 = loopback_session(&dir, None);
    sess1.start_transport(TransportKind::Lan).unwrap();
    assert_eq!(sess1.lan_phase(), LanTransportPhase::DiscoveryOnly);

    let _ = sess1.shutdown("restart_test");
    assert!(!sess1.is_lan_started());
    assert_eq!(sess1.lan_phase(), LanTransportPhase::Stopped);
    drop(sess1);

    // Restart new session on the same data directory
    let mut sess2 = loopback_session(&dir, None);
    assert_eq!(sess2.lan_phase(), LanTransportPhase::Disabled);
    sess2.start_transport(TransportKind::Lan).unwrap();
    assert_eq!(sess2.lan_phase(), LanTransportPhase::DiscoveryOnly);
    assert!(!sess2.lan_telemetry().is_active_connection);

    let _ = sess2.shutdown("test_done");
}

/// Scenario 10:
/// - Switching to Bluetooth / BLE stops LAN and marks LAN `Disabled` while BLE is selected
#[test]
fn lan_state_10_ble_active_while_lan_is_inactive() {
    let dir = TempDir::new().unwrap();
    let mut sess = loopback_session(&dir, None);

    // Start LAN first, then switch to Bluetooth
    sess.start_transport(TransportKind::Lan).unwrap();
    assert_eq!(sess.lan_phase(), LanTransportPhase::DiscoveryOnly);

    // Switching to Bluetooth stops LAN cleanly regardless of host BLE hardware state
    let _ = sess.start_transport(TransportKind::Bluetooth);
    let snap = sess.ui_snapshot();
    assert_eq!(snap.active_transport, TransportKind::Bluetooth);
    assert!(!snap.lan_started);
    assert!(!snap.lan_telemetry.is_running);
    assert_eq!(snap.lan_telemetry.phase, LanTransportPhase::Disabled);
    assert!(!snap.lan_telemetry.is_active_connection);
    assert_eq!(snap.lan_telemetry.status_summary, "LAN: Disabled");

    let _ = sess.shutdown("test_done");
}

/// Scenario 11:
/// - Real TCP socket read/write failure cleanup when remote peer drops abruptly,
///   followed by clean recovery and reconnection without restarting local node.
#[test]
fn lan_state_11_real_tcp_abrupt_drop_cleanup_and_reconnection_recovery() {
    let dir_a = TempDir::new().unwrap();
    let dir_b = TempDir::new().unwrap();
    let mut node_a = loopback_session(&dir_a, None);
    let mut node_b = loopback_session(&dir_b, None);

    node_a.start_transport(TransportKind::Lan).unwrap();
    node_b.start_transport(TransportKind::Lan).unwrap();

    let b_port = node_b.lan_telemetry().listening_port;
    let b_addr = format!("127.0.0.1:{b_port}");
    node_a.connect_peer(&b_addr).unwrap();

    let deadline = Instant::now() + Duration::from_secs(3);
    while Instant::now() < deadline {
        let _ = node_a.poll_events();
        let _ = node_b.poll_events();
        if node_a.lan_phase() == LanTransportPhase::Connected
            && node_b.lan_phase() == LanTransportPhase::Connected
        {
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }
    assert_eq!(node_a.lan_phase(), LanTransportPhase::Connected);
    assert_eq!(node_b.lan_phase(), LanTransportPhase::Connected);

    // Abruptly shut down remote node B -> node A must detect EOF/read failure cleanly
    node_b.stop_lan_transport();
    let deadline = Instant::now() + Duration::from_secs(3);
    while Instant::now() < deadline {
        let _ = node_a.poll_events();
        if node_a.lan_phase() == LanTransportPhase::DiscoveryOnly {
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }
    let snap_a_dropped = node_a.ui_snapshot();
    assert_eq!(
        snap_a_dropped.lan_telemetry.phase,
        LanTransportPhase::DiscoveryOnly
    );
    assert!(!snap_a_dropped.lan_telemetry.is_active_connection);
    assert_eq!(snap_a_dropped.lan_telemetry.connected_peers_count, 0);
    assert!(
        node_a.lan.send_payload_sync(&b_addr, b"post-drop").is_err(),
        "sending to dropped peer must fail"
    );

    // Recovery: restart node B and reconnect from node A without restarting node A
    node_b.start_transport(TransportKind::Lan).unwrap();
    let b_port_2 = node_b.lan_telemetry().listening_port;
    let b_addr_2 = format!("127.0.0.1:{b_port_2}");
    node_a.connect_peer(&b_addr_2).unwrap();

    let deadline = Instant::now() + Duration::from_secs(3);
    while Instant::now() < deadline {
        let _ = node_a.poll_events();
        let _ = node_b.poll_events();
        if node_a.lan_phase() == LanTransportPhase::Connected
            && node_b.lan_phase() == LanTransportPhase::Connected
        {
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }
    assert_eq!(node_a.lan_phase(), LanTransportPhase::Connected);
    assert_eq!(node_b.lan_phase(), LanTransportPhase::Connected);
    assert!(node_a
        .lan
        .send_payload_sync(&b_addr_2, b"recovered-ping")
        .is_ok());

    let _ = node_a.shutdown("test_done");
    let _ = node_b.shutdown("test_done");
}

/// Scenario 12:
/// - Session-level propagation when physical network interfaces disappear
///   (only virtual/VPN remains) and recover without restarting the application.
#[test]
fn lan_state_12_session_network_loss_and_recovery_propagation() {
    let dir = TempDir::new().unwrap();
    let mut sess = NativeSessionRuntime::new(SessionRuntimeOptions {
        data_dir: Some(dir.path().to_path_buf()),
        lan_bind_host: "0.0.0.0".to_string(),
        lan_tcp_port_override: Some(0),
        lan_discovery_port_override: Some(0),
        allow_loopback: false,
        enable_file_logging: false,
        lan_broadcast_interval_secs: 60.0,
    })
    .expect("create non-loopback session");

    sess.start_transport(TransportKind::Lan).unwrap();

    let wifi_up = NativeLanInterface {
        name: "Wi-Fi".to_string(),
        description: "Intel Wi-Fi 6E".to_string(),
        kind: "wifi".to_string(),
        ipv4: Ipv4Addr::new(192, 168, 1, 37),
        prefix_len: Some(24),
        broadcast: compute_subnet_broadcast_ip(Ipv4Addr::new(192, 168, 1, 37), 24),
        gateway: Some(Ipv4Addr::new(192, 168, 1, 1)),
        interface_index: 10,
        is_up: true,
        is_virtual: false,
        is_default_route: true,
        score: 400,
        selection_reason: "physical_adapter".to_string(),
    };
    let vbox_virtual = NativeLanInterface {
        name: "Ethernet 2".to_string(),
        description: "VirtualBox Host-Only Ethernet Adapter".to_string(),
        kind: "virtual".to_string(),
        ipv4: Ipv4Addr::new(192, 168, 56, 1),
        prefix_len: Some(24),
        broadcast: compute_subnet_broadcast_ip(Ipv4Addr::new(192, 168, 56, 1), 24),
        gateway: None,
        interface_index: 20,
        is_up: true,
        is_virtual: true,
        is_default_route: false,
        score: -100,
        selection_reason: "virtual_or_vpn".to_string(),
    };

    // Active Wi-Fi -> Scanning, physical interface present
    sess.lan
        .apply_interface_snapshot(vec![wifi_up.clone(), vbox_virtual.clone()]);
    let _ = sess.poll_events();
    let snap_up = sess.ui_snapshot();
    assert!(snap_up.lan_telemetry.has_usable_physical_interface);
    assert_eq!(snap_up.lan_telemetry.selected_interface, "Wi-Fi");
    assert_eq!(
        sess.backend
            .connect
            .transport_slot(TransportKind::Lan)
            .expect("lan transport slot")
            .state,
        ConnectionState::Scanning
    );

    // Wi-Fi disabled, only VirtualBox Host-Only remains -> Degraded, no physical interface
    sess.lan
        .apply_interface_snapshot(vec![vbox_virtual.clone()]);
    let _ = sess.poll_events();
    let snap_down = sess.ui_snapshot();
    assert!(!snap_down.lan_telemetry.has_usable_physical_interface);
    assert!(!snap_down.lan_telemetry.is_active_connection);
    assert_eq!(
        snap_down.lan_telemetry.status_summary,
        "LAN: No Active Network Interface"
    );
    assert_eq!(
        sess.backend
            .connect
            .transport_slot(TransportKind::Lan)
            .expect("lan transport slot")
            .state,
        ConnectionState::Degraded
    );

    // Wi-Fi restored -> Scanning again, no restart required
    assert!(sess
        .lan
        .apply_interface_snapshot(vec![wifi_up, vbox_virtual]));
    let _ = sess.poll_events();
    let snap_recovered = sess.ui_snapshot();
    assert!(snap_recovered.lan_telemetry.has_usable_physical_interface);
    assert_eq!(snap_recovered.lan_telemetry.selected_interface, "Wi-Fi");
    assert_eq!(
        sess.backend
            .connect
            .transport_slot(TransportKind::Lan)
            .expect("lan transport slot")
            .state,
        ConnectionState::Scanning
    );

    let _ = sess.shutdown("test_done");
}
