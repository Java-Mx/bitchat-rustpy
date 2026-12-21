//! Authoritative Native Rust/Tokio LAN Transport & Discovery Engine (Phase 4.1).

pub mod interfaces;
pub mod manager;
pub mod protocol;

pub use interfaces::{
    build_host_network_snapshot, collect_host_network_snapshot, compute_broadcast_targets,
    compute_subnet_broadcast, compute_subnet_broadcast_ip, enumerate_lan_interfaces_native,
    is_virtual_or_vpn_interface, is_virtual_or_vpn_label, parse_windows_netsh_wlan_output,
    score_lan_interface_detailed, score_lan_interface_with_virtual_hint, select_best_lan_ip,
    HostNetworkInterface, HostNetworkSnapshot, NativeLanInterface,
};
pub use manager::{
    lan_runtime, tokio_read_single_frame, LanRuntimeEvent, LanTelemetrySnapshot, LanTransportPhase,
    NativeLanPeer, NativeLanTransportManager, DEFAULT_BROADCAST_INTERVAL_SECS,
    DEFAULT_MAX_CONNECTIONS, DEFAULT_PEER_TTL_SECS, MAX_DISCOVERED_PEERS, MAX_LAN_EVENTS,
};
pub use protocol::{
    arbitrate_simultaneous_connection, decode_discovery_beacon_checked,
    decode_discovery_packet_full_raw, decode_discovery_packet_raw, encode_discovery_beacon,
    DecodedDiscoveryBeacon, DiscoveryPayload, DiscoveryRejectReason, NativeIpRateLimiter,
    DEFAULT_DISCOVERY_PORT, DEFAULT_TCP_PORT, DISCOVERY_MAGIC, DISCOVERY_PROTOCOL_VERSION,
    MAX_DISCOVERY_PACKET_SIZE, MAX_DISCOVERY_RATE_PER_IP,
};

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::Ipv4Addr;
    use std::time::Duration;
    use tokio::io::AsyncWriteExt;
    use tokio::net::{TcpListener, TcpStream};

    use crate::framing::{encode_frame_vec, FRAME_MAGIC, MAX_FRAME_SIZE};

    #[test]
    fn test_discovery_packet_roundtrip_and_strict_validation() {
        let peer_id = "0102030405060708";
        let inst_id = "aabbccddeeff0011";
        let raw = encode_discovery_beacon(
            peer_id, 41235, "alice", inst_id, 1, "MeshWiFi", "bitchat", "lan",
        )
        .unwrap();

        let decoded = decode_discovery_beacon_checked(&raw).unwrap();
        assert_eq!(decoded.peer_id, peer_id);
        assert_eq!(decoded.port, 41235);
        assert_eq!(decoded.nickname, "alice");
        assert_eq!(decoded.ssid, "MeshWiFi");
        assert_eq!(decoded.instance_id, inst_id);
        assert_eq!(decoded.protocol_version, 1);

        // Structured JSON handles quotes & unicode safely without broken escaping
        let tricky = encode_discovery_beacon(
            peer_id,
            41235,
            "Alice \"Mesh\" \\ Node",
            inst_id,
            1,
            "Cafe \"Wi-Fi\"",
            "bitchat",
            "lan",
        )
        .unwrap();
        let dec_tricky = decode_discovery_beacon_checked(&tricky).unwrap();
        assert_eq!(dec_tricky.nickname, "Alice \"Mesh\" \\ Node");
        assert_eq!(dec_tricky.ssid, "Cafe \"Wi-Fi\"");

        // Explicit rejection categories
        assert_eq!(
            decode_discovery_beacon_checked(b"").unwrap_err(),
            DiscoveryRejectReason::Empty
        );
        assert_eq!(
            decode_discovery_beacon_checked(&vec![b'a'; MAX_DISCOVERY_PACKET_SIZE + 1])
                .unwrap_err(),
            DiscoveryRejectReason::Oversized
        );
        assert_eq!(
            decode_discovery_beacon_checked(&[0xff, 0xfe]).unwrap_err(),
            DiscoveryRejectReason::InvalidUtf8
        );
        assert_eq!(
            decode_discovery_beacon_checked(b"not-json").unwrap_err(),
            DiscoveryRejectReason::InvalidJson
        );
        assert_eq!(
            decode_discovery_beacon_checked(
                br#"{"protocol":"bitchat","version":99,"transport":"lan","peer_id":"0102030405060708","port":41235}"#
            )
            .unwrap_err(),
            DiscoveryRejectReason::InvalidProtocolOrVersion
        );
        assert_eq!(
            decode_discovery_beacon_checked(
                br#"{"protocol":"other","version":1,"transport":"lan","peer_id":"0102030405060708","port":41235}"#
            )
            .unwrap_err(),
            DiscoveryRejectReason::InvalidProtocolOrVersion
        );
        assert_eq!(
            decode_discovery_beacon_checked(
                br#"{"protocol":"bitchat","version":1,"transport":"lan","peer_id":"not_hex!","port":41235}"#
            )
            .unwrap_err(),
            DiscoveryRejectReason::InvalidPeerId
        );
        assert_eq!(
            decode_discovery_beacon_checked(
                br#"{"protocol":"bitchat","version":1,"transport":"lan","peer_id":"0102030405060708","port":80}"#
            )
            .unwrap_err(),
            DiscoveryRejectReason::InvalidPort
        );
        assert!(encode_discovery_beacon("bad", 41235, "a", "", 1, "", "bitchat", "lan").is_err());
        assert!(encode_discovery_beacon(peer_id, 70000, "a", "", 1, "", "bitchat", "lan").is_err());
    }

    #[test]
    fn test_subnet_broadcast_exact_prefixes_no_silent_24_guess() {
        assert_eq!(
            compute_subnet_broadcast("10.20.30.40", 16).as_deref(),
            Some("10.20.255.255")
        );
        assert_eq!(
            compute_subnet_broadcast("172.16.20.5", 20).as_deref(),
            Some("172.16.31.255")
        );
        assert_eq!(
            compute_subnet_broadcast("192.168.10.20", 23).as_deref(),
            Some("192.168.11.255")
        );
        assert_eq!(
            compute_subnet_broadcast("192.168.1.38", 24).as_deref(),
            Some("192.168.1.255")
        );
        assert_eq!(
            compute_subnet_broadcast("192.168.1.10", 25).as_deref(),
            Some("192.168.1.127")
        );
        assert_eq!(
            compute_subnet_broadcast("192.168.1.130", 25).as_deref(),
            Some("192.168.1.255")
        );
        assert_eq!(
            compute_subnet_broadcast("10.0.0.1", 30).as_deref(),
            Some("10.0.0.3")
        );
        // Invalid/non-broadcastable prefixes & special addresses return None
        assert_eq!(compute_subnet_broadcast("192.168.1.1", 0), None);
        assert_eq!(compute_subnet_broadcast("192.168.1.1", 31), None);
        assert_eq!(compute_subnet_broadcast("192.168.1.1", 32), None);
        assert_eq!(compute_subnet_broadcast("127.0.0.1", 8), None);
        assert_eq!(compute_subnet_broadcast("169.254.10.5", 16), None);

        // compute_broadcast_targets MUST NOT inject a fabricated /24 broadcast for /23 or /25
        let targets_23 = compute_broadcast_targets(vec![(
            "Wi-Fi".to_string(),
            "192.168.10.20".to_string(),
            23,
            true,
        )]);
        assert_eq!(targets_23, vec!["192.168.11.255", "255.255.255.255"]);
        assert!(!targets_23.contains(&"192.168.10.255".to_string()));

        let targets_25 = compute_broadcast_targets(vec![(
            "eth0".to_string(),
            "192.168.1.10".to_string(),
            25,
            true,
        )]);
        assert_eq!(targets_25, vec!["192.168.1.127", "255.255.255.255"]);
        assert!(!targets_25.contains(&"192.168.1.255".to_string()));
    }

    #[test]
    fn test_interface_scoring_prefers_physical_wifi_over_virtualbox_ethernet2_and_vpn() {
        let (vbox_score, _) = score_lan_interface_detailed(
            "Ethernet 2",
            "VirtualBox Host-Only Ethernet Adapter",
            Ipv4Addr::new(192, 168, 56, 1),
            true,
            false,
            false,
        );
        let (wifi_score, _) = score_lan_interface_detailed(
            "Wi-Fi",
            "Intel(R) Wi-Fi 6E AX211 160MHz",
            Ipv4Addr::new(192, 168, 1, 38),
            true,
            true,
            true,
        );
        assert!(
            wifi_score > vbox_score + 200,
            "Physical Wi-Fi ({}) must strongly beat VirtualBox Host-Only Ethernet 2 ({})",
            wifi_score,
            vbox_score
        );

        // Verify fixed virtual keyword detection (including Proton without leading space)
        assert!(is_virtual_or_vpn_interface("ProtonVPN"));
        assert!(is_virtual_or_vpn_interface(
            "VirtualBox Host-Only Ethernet Adapter"
        ));
        assert!(is_virtual_or_vpn_interface("vEthernet (WSL)"));
        assert!(is_virtual_or_vpn_interface("utun0"));
        assert!(is_virtual_or_vpn_interface("wg0"));
        assert!(!is_virtual_or_vpn_interface(
            "Intel(R) Wi-Fi 6E AX211 160MHz"
        ));
        assert!(!is_virtual_or_vpn_interface(
            "Realtek PCIe GbE Family Controller"
        ));

        let interfaces = vec![
            (
                "vEthernet (WSL)".to_string(),
                "172.24.16.1".to_string(),
                20,
                true,
            ),
            ("utun0".to_string(), "10.8.0.2".to_string(), 24, true),
            ("Wi-Fi".to_string(), "192.168.1.42".to_string(), 24, true),
        ];
        assert_eq!(select_best_lan_ip(interfaces.clone()), "192.168.1.42");
        let bcasts = compute_broadcast_targets(interfaces);
        assert_eq!(bcasts[0], "192.168.1.255");
        assert!(bcasts.contains(&"255.255.255.255".to_string()));
    }

    #[test]
    fn test_connection_arbitration_and_rate_limiter() {
        assert_eq!(
            arbitrate_simultaneous_connection("0011223344556677", "ffeeddccbbaa9988"),
            "keep_outbound"
        );
        assert_eq!(
            arbitrate_simultaneous_connection("ffeeddccbbaa9988", "0011223344556677"),
            "keep_inbound"
        );
        assert_eq!(
            arbitrate_simultaneous_connection("aabbccddeeff0011", "AABBCCDDEEFF0011"),
            "same_peer"
        );

        let mut limiter = NativeIpRateLimiter::new(10, 1.0, 256);
        let t0 = 1000.0;
        for _ in 0..10 {
            assert!(!limiter.is_rate_limited("192.168.1.50", t0));
        }
        assert!(limiter.is_rate_limited("192.168.1.50", t0));
        assert!(!limiter.is_rate_limited("192.168.1.50", t0 + 1.05));
    }

    #[test]
    fn test_tokio_tcp_framed_roundtrip_and_malformed_rejection() {
        let frame = encode_frame_vec(b"hello tokio lan", MAX_FRAME_SIZE).unwrap();
        assert_eq!(&frame[0..4], &FRAME_MAGIC);
        assert_eq!(
            u32::from_be_bytes([frame[4], frame[5], frame[6], frame[7]]) as usize,
            b"hello tokio lan".len()
        );

        let rt = lan_runtime().unwrap();
        rt.block_on(async {
            let listener = match TcpListener::bind("127.0.0.1:0").await {
                Ok(l) => l,
                Err(e) if e.kind() == std::io::ErrorKind::PermissionDenied => return,
                Err(e) => panic!("TcpListener::bind failed: {}", e),
            };
            let addr = listener.local_addr().unwrap();

            // 1. Partial writes reassembled cleanly
            let server_task = tokio::spawn(async move {
                let (mut sock, _) = listener.accept().await.unwrap();
                tokio_read_single_frame(&mut sock, Duration::from_secs(2))
                    .await
                    .unwrap()
            });

            let mut client = match TcpStream::connect(addr).await {
                Ok(c) => c,
                Err(e) if e.kind() == std::io::ErrorKind::PermissionDenied => {
                    server_task.abort();
                    return;
                }
                Err(e) => panic!("TcpStream::connect failed: {}", e),
            };
            client.write_all(&frame[..3]).await.unwrap();
            tokio::time::sleep(Duration::from_millis(10)).await;
            client.write_all(&frame[3..8]).await.unwrap();
            tokio::time::sleep(Duration::from_millis(10)).await;
            client.write_all(&frame[8..]).await.unwrap();

            let received = server_task.await.unwrap();
            assert_eq!(received, b"hello tokio lan");

            // 2. Oversized length header rejected BEFORE allocation
            let listener2 = TcpListener::bind("127.0.0.1:0").await.unwrap();
            let addr2 = listener2.local_addr().unwrap();
            let server_oversized = tokio::spawn(async move {
                let (mut sock, _) = listener2.accept().await.unwrap();
                tokio_read_single_frame(&mut sock, Duration::from_secs(2)).await
            });
            let mut client2 = TcpStream::connect(addr2).await.unwrap();
            let mut bad_hdr = [0u8; 8];
            bad_hdr[0..4].copy_from_slice(&FRAME_MAGIC);
            bad_hdr[4..8].copy_from_slice(&(u32::MAX - 1).to_be_bytes());
            client2.write_all(&bad_hdr).await.unwrap();
            assert!(server_oversized.await.unwrap().is_err());

            // 3. Invalid magic rejected
            let listener3 = TcpListener::bind("127.0.0.1:0").await.unwrap();
            let addr3 = listener3.local_addr().unwrap();
            let server_bad_magic = tokio::spawn(async move {
                let (mut sock, _) = listener3.accept().await.unwrap();
                tokio_read_single_frame(&mut sock, Duration::from_secs(2)).await
            });
            let mut client3 = TcpStream::connect(addr3).await.unwrap();
            client3
                .write_all(b"BAD!\x00\x00\x00\x04test")
                .await
                .unwrap();
            assert!(server_bad_magic.await.unwrap().is_err());
        });
    }

    #[test]
    fn test_rate_limiter_allow_enforces_max_tracked_ips_under_spoofed_flood() {
        let mut limiter = NativeIpRateLimiter::new(10, 1.0, 32);
        let now = 5000.0;
        for i in 0..200 {
            let ip = format!("10.99.{}.{}", i / 250, (i % 250) + 1);
            assert!(limiter.allow(&ip, now + (i as f64) * 0.001));
            assert!(
                limiter.tracked_ip_count() <= 32,
                "tracked_ip_count {} exceeded max_tracked_ips 32",
                limiter.tracked_ip_count()
            );
        }
    }

    #[test]
    fn test_os_virtual_hint_overrides_generic_adapter_name() {
        let (tunnel_score, tunnel_reason) = score_lan_interface_with_virtual_hint(
            "Ethernet 9",
            "Custom VPN Link",
            Ipv4Addr::new(192, 168, 200, 5),
            true,
            true,
            true,
            true,
        );
        let (phys_score, phys_reason) = score_lan_interface_with_virtual_hint(
            "Wi-Fi",
            "Intel(R) Wi-Fi 6E AX211 160MHz",
            Ipv4Addr::new(192, 168, 1, 38),
            true,
            true,
            true,
            false,
        );
        assert!(tunnel_reason.contains("virtual_or_vpn"));
        assert!(!tunnel_reason.contains("lan_media"));
        assert!(phys_reason.contains("physical_adapter"));
        assert!(phys_score > tunnel_score + 300);
    }

    #[test]
    fn test_native_lan_manager_honest_status_bounds_and_deterministic_restart() {
        let mgr = NativeLanTransportManager::new(
            "0102030405060708",
            "LocalNode",
            41235,
            0,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0001",
        );
        assert_eq!(mgr.status_label_for_test(), "LAN: Stopped");

        let bound_udp = mgr.start_discovery_for_test().unwrap();
        assert!(bound_udp > 0);
        // Stop deterministically releases socket so immediate rebind on exact same port succeeds.
        mgr.stop_for_test();

        let mgr_fixed = NativeLanTransportManager::new(
            "0102030405060708",
            "LocalNode",
            41235,
            bound_udp,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0002",
        );
        for _ in 0..10 {
            let p = mgr_fixed.start_discovery_for_test().unwrap();
            assert_eq!(p, bound_udp);
            mgr_fixed.stop_for_test();
        }

        // Bind conflict detected truthfully while active.
        let p = mgr_fixed.start_discovery_for_test().unwrap();
        assert_eq!(p, bound_udp);
        let conflict = NativeLanTransportManager::new(
            "aabbccddeeff0011",
            "OtherNode",
            41235,
            bound_udp,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0003",
        );
        assert!(conflict.start_discovery_for_test().is_err());

        // All sends failed -> reports Send Failed honestly (not "No Incoming Packets").
        let fresh = NativeLanTransportManager::new(
            "aabbccddeeff0011",
            "SendFailNode",
            41235,
            0,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0004",
        );
        fresh.start_discovery_for_test().unwrap();
        // Reset telemetry via a fresh non-sending manager check:
        let no_send = NativeLanTransportManager::new(
            "aabbccddeeff0011",
            "SendFailNode2",
            41235,
            0,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0005",
        );
        // Inject 1,200 peers -> bounded to MAX_DISCOVERED_PEERS and MAX_LAN_EVENTS
        for i in 0..1200 {
            let pid = format!("{:016x}", i + 10);
            let raw =
                encode_discovery_beacon(&pid, 41235, "Peer", "", 1, "", "bitchat", "lan").unwrap();
            let ip = format!("10.20.{}.{}", (i / 200) + 1, (i % 200) + 1);
            no_send.inject_discovery_datagram(&raw, &ip);
        }
        let (peers_count, events_len, dropped) = no_send.snapshot_counts_for_test();
        assert!(peers_count <= MAX_DISCOVERED_PEERS);
        assert!(events_len <= MAX_LAN_EVENTS);
        assert!(dropped > 0);

        // Verify send-failure status path directly on a manager with failed sends and 0 ok sends.
        fresh.stop_for_test();
        mgr_fixed.stop_for_test();

        let fail_mgr = NativeLanTransportManager::new(
            "aabbccddeeff0022",
            "FailStatusNode",
            41235,
            0,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "inst0006",
        );
        fail_mgr.set_active_udp_without_peers_for_test();
        fail_mgr.record_failed_send_for_test();
        assert_eq!(
            fail_mgr.status_label_for_test(),
            "UDP Discovery: Send Failed"
        );
    }

    #[test]
    fn test_host_network_snapshot_parsing_and_missing_fields() {
        let sample = "\
Name                   : Wi-Fi
Description            : Intel(R) Wi-Fi 6E AX211 160MHz
State                  : connected
SSID                   : MeshNet_5G
Profile                : MeshNet_5G Profile
Signal                 : 94%

Name                   : Wi-Fi 2
State                  : disconnected
";
        let parsed = parse_windows_netsh_wlan_output(sample);
        let (ssid, profile, sig) = parsed.get("wi-fi").expect("connected Wi-Fi parsed");
        assert_eq!(ssid.as_deref(), Some("MeshNet_5G"));
        assert_eq!(profile.as_deref(), Some("MeshNet_5G Profile"));
        assert_eq!(*sig, Some(94));
        assert!(!parsed.contains_key("wi-fi 2"));

        // Empty interfaces -> honest Unavailable snapshot, never fabricated addresses
        let empty = build_host_network_snapshot(Vec::new(), "TestBackend", Vec::new());
        assert_eq!(empty.status, "Unavailable");
        assert!(empty.ipv4_addresses.is_empty());
        assert!(empty.default_gateway.is_none());
        assert!(empty.dns_servers.is_empty());

        // Live OS probe executes cleanly and returns genuine provider metadata
        let live = collect_host_network_snapshot();
        assert!(!live.provider_backend.is_empty());
        assert!(!live.status.is_empty());
    }

    #[allow(clippy::too_many_arguments)]
    fn make_test_iface(
        name: &str,
        description: &str,
        kind: &str,
        ip: [u8; 4],
        prefix_len: u8,
        is_up: bool,
        is_virtual: bool,
        is_default_route: bool,
        score: i32,
        index: u32,
    ) -> NativeLanInterface {
        let ipv4 = Ipv4Addr::from(ip);
        NativeLanInterface {
            name: name.to_string(),
            description: description.to_string(),
            kind: kind.to_string(),
            ipv4,
            prefix_len: Some(prefix_len),
            broadcast: compute_subnet_broadcast_ip(ipv4, prefix_len),
            gateway: if is_default_route {
                Some(Ipv4Addr::new(ip[0], ip[1], ip[2], 1))
            } else {
                None
            },
            interface_index: index,
            is_up,
            is_virtual,
            is_default_route,
            score,
            selection_reason: if is_virtual {
                "virtual_or_vpn".to_string()
            } else {
                "physical_adapter".to_string()
            },
        }
    }

    #[test]
    fn test_lan_lifecycle_restart_conflict_startup_failure_and_task_cleanup() {
        let mgr = NativeLanTransportManager::new(
            "1122334455667788",
            "LifecycleNode",
            0,
            0,
            "127.0.0.1",
            8,
            60.0,
            false,
            true,
            "life0001",
        );

        // Initial stopped state
        let snap0 = mgr.telemetry_snapshot();
        assert!(!snap0.is_running);
        assert_eq!(snap0.phase, LanTransportPhase::Stopped);
        assert!(!snap0.is_active_connection);
        assert_eq!(mgr.active_task_counts_for_test(), (0, 0, 0));

        // Start full TCP + UDP engine, record assigned ports, stop cleanly
        let (tcp_port, udp_port) = mgr.start_sync().expect("initial full start");
        assert!(tcp_port > 0 && udp_port > 0);
        let snap1 = mgr.telemetry_snapshot();
        assert!(snap1.is_running);
        assert!(snap1.tcp_listener_active);
        assert!(snap1.udp_listener_active);
        assert_eq!(snap1.phase, LanTransportPhase::DiscoveryOnly);
        assert!(!snap1.is_active_connection);
        mgr.stop_sync();
        assert_eq!(mgr.active_task_counts_for_test(), (0, 0, 0));

        // Deterministic fixed-port restart for BOTH TCP and UDP ports
        let fixed = NativeLanTransportManager::new(
            "1122334455667788",
            "FixedRestartNode",
            tcp_port,
            udp_port,
            "127.0.0.1",
            8,
            60.0,
            false,
            true,
            "life0002",
        );
        for round in 0..8 {
            let (tp, up) = fixed
                .start_sync()
                .unwrap_or_else(|e| panic!("round {round} restart failed: {e}"));
            assert_eq!(tp, tcp_port);
            assert_eq!(up, udp_port);
            fixed.stop_sync();
            let stopped = fixed.telemetry_snapshot();
            assert!(!stopped.is_running);
            assert!(!stopped.tcp_listener_active);
            assert!(!stopped.udp_listener_active);
            assert_eq!(stopped.phase, LanTransportPhase::Stopped);
            assert_eq!(fixed.active_task_counts_for_test(), (0, 0, 0));
        }

        // Active bind conflict fails honestly and leaves zero stale running state
        let (tp, up) = fixed.start_sync().expect("hold fixed ports");
        assert_eq!((tp, up), (tcp_port, udp_port));

        let conflict_full = NativeLanTransportManager::new(
            "9988776655443322",
            "ConflictFullNode",
            0,
            udp_port,
            "127.0.0.1",
            8,
            60.0,
            false,
            true,
            "life0003",
        );
        assert!(conflict_full.start_sync().is_err());
        let err_snap = conflict_full.telemetry_snapshot();
        assert!(!err_snap.is_running);
        assert!(!err_snap.tcp_listener_active);
        assert!(!err_snap.udp_listener_active);
        assert_eq!(err_snap.phase, LanTransportPhase::Error);
        assert!(err_snap.last_error.is_some());
        assert_eq!(conflict_full.active_task_counts_for_test(), (0, 0, 0));

        // Discovery-only bind conflict rolls back stale is_running state too
        let conflict_disc = NativeLanTransportManager::new(
            "9988776655443323",
            "ConflictDiscNode",
            41235,
            udp_port,
            "127.0.0.1",
            8,
            60.0,
            false,
            true,
            "life0004",
        );
        assert!(conflict_disc.start_discovery_for_test().is_err());
        let disc_err_snap = conflict_disc.telemetry_snapshot();
        assert!(!disc_err_snap.is_running);
        assert_eq!(disc_err_snap.phase, LanTransportPhase::Error);
        assert_eq!(conflict_disc.active_task_counts_for_test(), (0, 0, 0));

        fixed.stop_sync();
    }

    #[test]
    fn test_lan_network_interface_transitions_all_nine_scenarios() {
        let mgr = NativeLanTransportManager::new(
            "a1b2c3d4e5f60708",
            "IfaceNode",
            41235,
            41234,
            "0.0.0.0",
            8,
            60.0,
            true,
            false,
            "iface001",
        );

        let wifi_up = || {
            make_test_iface(
                "Wi-Fi",
                "Intel(R) Wi-Fi 6E AX211",
                "wifi",
                [192, 168, 1, 37],
                24,
                true,
                false,
                true,
                400,
                10,
            )
        };
        let wifi_down = || {
            make_test_iface(
                "Wi-Fi",
                "Intel(R) Wi-Fi 6E AX211",
                "wifi",
                [192, 168, 1, 37],
                24,
                false,
                false,
                false,
                -500,
                10,
            )
        };
        let wifi_new_ip = || {
            make_test_iface(
                "Wi-Fi",
                "Intel(R) Wi-Fi 6E AX211",
                "wifi",
                [192, 168, 1, 99],
                24,
                true,
                false,
                true,
                400,
                10,
            )
        };
        let eth_up = || {
            make_test_iface(
                "Ethernet",
                "Realtek PCIe GbE Family Controller",
                "ethernet",
                [192, 168, 2, 10],
                24,
                true,
                false,
                true,
                450,
                11,
            )
        };
        let eth_down = || {
            make_test_iface(
                "Ethernet",
                "Realtek PCIe GbE Family Controller",
                "ethernet",
                [192, 168, 2, 10],
                24,
                false,
                false,
                false,
                -500,
                11,
            )
        };
        let vbox_virtual = || {
            make_test_iface(
                "Ethernet 2",
                "VirtualBox Host-Only Ethernet Adapter",
                "virtual",
                [192, 168, 56, 1],
                24,
                true,
                true,
                false,
                -100,
                20,
            )
        };
        let wsl_virtual = || {
            make_test_iface(
                "vEthernet (WSL)",
                "Hyper-V Virtual Ethernet Adapter",
                "virtual",
                [172, 25, 0, 1],
                20,
                true,
                true,
                false,
                -150,
                21,
            )
        };
        let tailscale_vpn = || {
            make_test_iface(
                "Tailscale",
                "Tailscale Tunnel",
                "vpn",
                [100, 64, 0, 5],
                32,
                true,
                true,
                false,
                -200,
                22,
            )
        };

        // Scenario 1: Wi-Fi active, no Ethernet
        let recovered1 = mgr.apply_interface_snapshot(vec![wifi_up()]);
        assert!(recovered1);
        let s1 = mgr.telemetry_snapshot();
        assert!(s1.has_usable_physical_interface);
        assert_eq!(s1.selected_interface, "Wi-Fi");
        assert_eq!(s1.selected_ip, "192.168.1.37");
        assert!(s1.broadcast_targets.contains(&"192.168.1.255".to_string()));
        assert!(s1
            .broadcast_targets
            .contains(&"255.255.255.255".to_string()));
        let _ = mgr.drain_events_rust(64);

        // Scenario 2: Wi-Fi becomes inactive (no other physical interface)
        let recovered2 = mgr.apply_interface_snapshot(vec![wifi_down()]);
        assert!(!recovered2);
        let s2 = mgr.telemetry_snapshot();
        assert!(!s2.has_usable_physical_interface);
        assert_eq!(s2.selected_interface, "Unavailable");
        assert!(s2.selected_ip.is_empty());
        assert!(s2.broadcast_targets.is_empty());
        let evs2 = mgr.drain_events_rust(64);
        assert!(evs2
            .iter()
            .any(|e| e.event_type == "network_interface_changed"));

        // Scenario 3: Wi-Fi recovers
        let recovered3 = mgr.apply_interface_snapshot(vec![wifi_up()]);
        assert!(recovered3);
        let s3 = mgr.telemetry_snapshot();
        assert!(s3.has_usable_physical_interface);
        assert_eq!(s3.selected_interface, "Wi-Fi");
        assert_eq!(s3.selected_ip, "192.168.1.37");
        let _ = mgr.drain_events_rust(64);

        // Scenario 4: Wi-Fi inactive while Ethernet remains active -> LAN stays usable on Ethernet!
        let recovered4 = mgr.apply_interface_snapshot(vec![wifi_down(), eth_up()]);
        assert!(!recovered4); // was already physical-up, switched seamlessly
        let s4 = mgr.telemetry_snapshot();
        assert!(s4.has_usable_physical_interface);
        assert_eq!(s4.selected_interface, "Ethernet");
        assert_eq!(s4.selected_ip, "192.168.2.10");
        assert!(s4.broadcast_targets.contains(&"192.168.2.255".to_string()));
        let _ = mgr.drain_events_rust(64);

        // Scenario 5: Ethernet becomes inactive too
        let recovered5 = mgr.apply_interface_snapshot(vec![wifi_down(), eth_down()]);
        assert!(!recovered5);
        let s5 = mgr.telemetry_snapshot();
        assert!(!s5.has_usable_physical_interface);
        assert_eq!(s5.selected_interface, "Unavailable");
        assert!(s5.broadcast_targets.is_empty());

        // Scenario 6: All usable interfaces disappear completely (empty list)
        mgr.apply_interface_snapshot(vec![wifi_up()]);
        let recovered6 = mgr.apply_interface_snapshot(Vec::new());
        assert!(!recovered6);
        let s6 = mgr.telemetry_snapshot();
        assert!(!s6.has_usable_physical_interface);
        assert_eq!(s6.selected_interface, "Unavailable");
        assert!(s6.broadcast_targets.is_empty());

        // Scenario 7: Interface changes IP address (DHCP renewal / roam)
        mgr.apply_interface_snapshot(vec![wifi_up()]);
        let _ = mgr.drain_events_rust(64);
        let (old_cancel_rx, _old_writer_rx) = mgr.insert_test_connection_with_local_ip(
            "192.168.1.88:41235",
            Some(Ipv4Addr::new(192, 168, 1, 37)),
            Some("deadbeef00000001"),
        );
        mgr.apply_interface_snapshot(vec![wifi_new_ip()]);
        let s7 = mgr.telemetry_snapshot();
        assert!(s7.has_usable_physical_interface);
        assert_eq!(s7.selected_ip, "192.168.1.99");
        assert!(
            *old_cancel_rx.borrow(),
            "connection on old IP must be cancelled"
        );
        assert_eq!(s7.connected_peers_count, 0);
        let _ = mgr.drain_events_rust(64);

        // Scenario 8: Different interface becomes preferred (Ethernet plugged in alongside Wi-Fi)
        mgr.apply_interface_snapshot(vec![wifi_up()]);
        let (wifi_stay_cancel_rx, _w_rx) = mgr.insert_test_connection_with_local_ip(
            "192.168.1.89:41235",
            Some(Ipv4Addr::new(192, 168, 1, 37)),
            Some("deadbeef00000002"),
        );
        mgr.apply_interface_snapshot(vec![wifi_up(), eth_up()]);
        let s8 = mgr.telemetry_snapshot();
        assert_eq!(s8.selected_interface, "Ethernet");
        assert_eq!(s8.selected_ip, "192.168.2.10");
        assert!(
            !*wifi_stay_cancel_rx.borrow(),
            "connection on still-active Wi-Fi must remain alive when Ethernet becomes preferred"
        );
        assert_eq!(s8.connected_peers_count, 1);

        // Scenario 9: Virtual/VPN adapters (VirtualBox, WSL, Tailscale) do NOT keep LAN alive when physical disappears
        mgr.apply_interface_snapshot(vec![
            wifi_down(),
            eth_down(),
            vbox_virtual(),
            wsl_virtual(),
            tailscale_vpn(),
        ]);
        let s9 = mgr.telemetry_snapshot();
        assert!(!s9.has_usable_physical_interface);
        assert_eq!(s9.selected_interface, "Unavailable");
        assert!(s9.selected_ip.is_empty());
        assert!(s9.broadcast_targets.is_empty());
        assert!(
            *wifi_stay_cancel_rx.borrow(),
            "Wi-Fi connection must be cancelled when only virtual/VPN adapters remain"
        );
        assert_eq!(s9.connected_peers_count, 0);
        assert!(!s9.is_active_connection);
        assert_ne!(s9.phase, LanTransportPhase::Connected);
        assert_eq!(s9.status_summary, "LAN: No Active Network Interface");
    }

    #[test]
    fn test_lan_connection_invalidation_on_interface_loss_ethernet_preservation_and_recovery() {
        let mgr = NativeLanTransportManager::new(
            "0102030405060708",
            "ConnLossNode",
            41235,
            41234,
            "0.0.0.0",
            8,
            60.0,
            true,
            true,
            "connloss1",
        );

        let wifi_up = make_test_iface(
            "Wi-Fi",
            "Intel Wi-Fi 6E",
            "wifi",
            [192, 168, 1, 37],
            24,
            true,
            false,
            true,
            400,
            10,
        );
        let eth_up = make_test_iface(
            "Ethernet",
            "Realtek GbE",
            "ethernet",
            [192, 168, 2, 10],
            24,
            true,
            false,
            false,
            450,
            11,
        );
        let vbox_only = make_test_iface(
            "Ethernet 2",
            "VirtualBox Host-Only Ethernet Adapter",
            "virtual",
            [192, 168, 56, 1],
            24,
            true,
            true,
            false,
            -100,
            20,
        );

        mgr.set_active_udp_without_peers_for_test();
        mgr.apply_interface_snapshot(vec![wifi_up.clone(), eth_up.clone(), vbox_only.clone()]);
        let _ = mgr.drain_events_rust(64);

        // Inject discovered peers on Wi-Fi subnet and Ethernet subnet
        let wifi_beacon = encode_discovery_beacon(
            "aaaaaaaaaaaaaaaa",
            41235,
            "WifiPeer",
            "",
            1,
            "",
            "bitchat",
            "lan",
        )
        .unwrap();
        let eth_beacon = encode_discovery_beacon(
            "bbbbbbbbbbbbbbbb",
            41235,
            "EthPeer",
            "",
            1,
            "",
            "bitchat",
            "lan",
        )
        .unwrap();
        mgr.inject_discovery_datagram(&wifi_beacon, "192.168.1.50");
        mgr.inject_discovery_datagram(&eth_beacon, "192.168.2.60");
        assert_eq!(mgr.discovered_peers_list().len(), 2);

        // Attach active connections on Wi-Fi and Ethernet
        let (wifi_cancel_rx, _wifi_w) = mgr.insert_test_connection_with_local_ip(
            "192.168.1.50:41235",
            Some(Ipv4Addr::new(192, 168, 1, 37)),
            Some("aaaaaaaaaaaaaaaa"),
        );
        let (eth_cancel_rx, _eth_w) = mgr.insert_test_connection_with_local_ip(
            "192.168.2.60:41235",
            Some(Ipv4Addr::new(192, 168, 2, 10)),
            Some("bbbbbbbbbbbbbbbb"),
        );
        let _ = mgr.drain_events_rust(64);

        let before = mgr.telemetry_snapshot();
        assert_eq!(before.phase, LanTransportPhase::Connected);
        assert_eq!(before.connected_peers_count, 2);
        assert!(before.is_active_connection);

        // Turn Wi-Fi OFF while Ethernet stays UP
        mgr.apply_interface_snapshot(vec![eth_up.clone(), vbox_only.clone()]);
        assert!(
            *wifi_cancel_rx.borrow(),
            "Wi-Fi connection must be cancelled"
        );
        assert!(
            !*eth_cancel_rx.borrow(),
            "Ethernet connection must survive Wi-Fi loss"
        );
        let after_wifi_off = mgr.telemetry_snapshot();
        assert_eq!(after_wifi_off.connected_peers_count, 1);
        assert_eq!(after_wifi_off.phase, LanTransportPhase::Connected);
        assert!(after_wifi_off.has_usable_physical_interface);
        assert_eq!(after_wifi_off.selected_interface, "Ethernet");
        assert_eq!(
            mgr.connected_peers(),
            vec!["192.168.2.60:41235".to_string()]
        );
        // Wi-Fi discovered peer pruned, Ethernet discovered peer preserved
        let remaining_disc = mgr.discovered_peers_list();
        assert_eq!(remaining_disc.len(), 1);
        assert_eq!(remaining_disc[0].ip, "192.168.2.60");

        let evs_wifi_off = mgr.drain_events_rust(64);
        assert!(evs_wifi_off.iter().any(|e| {
            e.event_type == "peer_disconnected"
                && e.peer_address == "192.168.1.50:41235"
                && e.detail_json.contains("network_interface_lost")
        }));
        assert!(evs_wifi_off
            .iter()
            .any(|e| e.event_type == "peer_lost" && e.peer_address == "192.168.1.50:41235"));

        // Now turn Ethernet OFF too -> only VirtualBox Host-Only remains
        mgr.apply_interface_snapshot(vec![vbox_only.clone()]);
        assert!(
            *eth_cancel_rx.borrow(),
            "Ethernet connection must be cancelled when Ethernet goes down"
        );
        let after_all_off = mgr.telemetry_snapshot();
        assert_eq!(after_all_off.connected_peers_count, 0);
        assert!(!after_all_off.has_connected_peers);
        assert!(!after_all_off.is_active_connection);
        assert!(!after_all_off.has_usable_physical_interface);
        assert_eq!(after_all_off.phase, LanTransportPhase::DiscoveryOnly);
        assert_eq!(
            after_all_off.status_summary,
            "LAN: No Active Network Interface"
        );
        assert!(mgr.discovered_peers_list().is_empty());

        let evs_all_off = mgr.drain_events_rust(64);
        assert!(evs_all_off.iter().any(|e| {
            e.event_type == "peer_disconnected"
                && e.peer_address == "192.168.2.60:41235"
                && e.detail_json.contains("network_interface_lost")
        }));

        // Recovery when Wi-Fi comes back without restarting manager
        let recovered = mgr.apply_interface_snapshot(vec![wifi_up, vbox_only]);
        assert!(recovered);
        let after_recovery = mgr.telemetry_snapshot();
        assert!(after_recovery.has_usable_physical_interface);
        assert_eq!(after_recovery.selected_interface, "Wi-Fi");
        assert_eq!(after_recovery.selected_ip, "192.168.1.37");
        assert_eq!(after_recovery.phase, LanTransportPhase::DiscoveryOnly);
        assert!(!after_recovery.is_active_connection);

        // Sending a broadcast while physical interfaces are absent must NOT fake success
        mgr.apply_interface_snapshot(Vec::new());
        let sent = mgr.send_broadcast_now_sync().unwrap();
        assert_eq!(sent, 0);
        let after_no_net_bcast = mgr.telemetry_snapshot();
        assert_eq!(after_no_net_bcast.outbound_sends_succeeded, 0);
        assert!(after_no_net_bcast.outbound_sends_failed >= 1);
    }

    #[test]
    fn test_lan_status_invariants_all_six_phases_and_discovered_never_connected() {
        let mgr = NativeLanTransportManager::new(
            "f0e1d2c3b4a59687",
            "PhaseNode",
            0,
            0,
            "127.0.0.1",
            4,
            60.0,
            true,
            true,
            "phase001",
        );

        // 1. Stopped
        assert_eq!(mgr.telemetry_snapshot().phase, LanTransportPhase::Stopped);
        assert!(!mgr.telemetry_snapshot().is_active_connection);

        // 2. Disabled
        mgr.set_disabled(true);
        let dis = mgr.telemetry_snapshot();
        assert_eq!(dis.phase, LanTransportPhase::Disabled);
        assert!(!dis.is_active_connection);
        assert_eq!(dis.status_summary, "LAN: Disabled");
        mgr.set_disabled(false);

        // 3. DiscoveryOnly (even when peers are discovered, MUST NOT report Connected!)
        let (_tcp_p, udp_p) = mgr.start_sync().unwrap();
        let beacon = encode_discovery_beacon(
            "1234567890abcdef",
            41235,
            "NearbyPeer",
            "",
            1,
            "",
            "bitchat",
            "lan",
        )
        .unwrap();
        mgr.inject_discovery_datagram(&beacon, "10.0.0.42");
        let disc = mgr.telemetry_snapshot();
        assert_eq!(disc.discovered_peers_count, 1);
        assert_eq!(disc.connected_peers_count, 0);
        assert_eq!(disc.phase, LanTransportPhase::DiscoveryOnly);
        assert!(!disc.is_active_connection);
        assert!(!disc.has_connected_peers);

        // 4. Listening (discovery stopped, TCP listener still bound)
        mgr.stop_discovery_sync();
        let list = mgr.telemetry_snapshot();
        assert_eq!(list.phase, LanTransportPhase::Listening);
        assert!(!list.is_active_connection);
        assert!(list.tcp_listener_active);
        assert!(!list.udp_listener_active);

        // 5. Connected (only when >= 1 real connection entry exists)
        let (_cancel_rx, _writer_rx) = mgr.insert_test_connection_with_local_ip(
            "127.0.0.1:41999",
            Some(Ipv4Addr::LOCALHOST),
            Some("1234567890abcdef"),
        );
        let conn = mgr.telemetry_snapshot();
        assert_eq!(conn.phase, LanTransportPhase::Connected);
        assert!(conn.is_active_connection);
        assert!(conn.has_connected_peers);
        assert_eq!(conn.connected_peers_count, 1);

        // Disconnect returns immediately to Listening (discovery was stopped)
        assert!(mgr.disconnect_peer_sync("127.0.0.1:41999"));
        let post_disc = mgr.telemetry_snapshot();
        assert_eq!(post_disc.phase, LanTransportPhase::Listening);
        assert!(!post_disc.is_active_connection);

        // 6. Error (bind conflict on occupied UDP port)
        let holder = NativeLanTransportManager::new(
            "f0e1d2c3b4a59688",
            "Holder",
            0,
            udp_p,
            "127.0.0.1",
            4,
            60.0,
            false,
            true,
            "phase002",
        );
        let (_ht, hu) = holder.start_sync().unwrap();
        let conflicting = NativeLanTransportManager::new(
            "f0e1d2c3b4a59689",
            "Conflicting",
            0,
            hu,
            "127.0.0.1",
            4,
            60.0,
            false,
            true,
            "phase003",
        );
        assert!(conflicting.start_sync().is_err());
        let err = conflicting.telemetry_snapshot();
        assert_eq!(err.phase, LanTransportPhase::Error);
        assert!(!err.is_active_connection);
        assert!(!err.is_running);

        holder.stop_sync();
        mgr.stop_sync();
    }
}
