//! Authoritative Native Rust/Tokio LAN Transport & Discovery Engine (Phase 4.1).

pub mod interfaces;
pub mod manager;
pub mod protocol;

#[cfg(feature = "python")]
pub use interfaces::enumerate_lan_interfaces_raw;
pub use interfaces::{
    build_host_network_snapshot, collect_host_network_snapshot, compute_broadcast_targets,
    compute_subnet_broadcast, compute_subnet_broadcast_ip, enumerate_lan_interfaces_native,
    is_virtual_or_vpn_interface, is_virtual_or_vpn_label, parse_windows_netsh_wlan_output,
    score_lan_interface_detailed, score_lan_interface_with_virtual_hint, select_best_lan_ip,
    HostNetworkInterface, HostNetworkSnapshot, NativeLanInterface,
};
pub use manager::{
    lan_runtime, tokio_read_single_frame, LanRuntimeEvent, LanTelemetrySnapshot, NativeLanPeer,
    NativeLanTransportManager, DEFAULT_BROADCAST_INTERVAL_SECS, DEFAULT_MAX_CONNECTIONS,
    DEFAULT_PEER_TTL_SECS, MAX_DISCOVERED_PEERS, MAX_LAN_EVENTS,
};
#[cfg(feature = "python")]
pub use manager::{tokio_send_framed_packet, tokio_udp_broadcast_beacon};
#[cfg(feature = "python")]
pub use protocol::encode_discovery_packet_raw;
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
}
