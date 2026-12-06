"""Comprehensive integration and security tests for the authoritative native
Rust/Tokio LAN runtime (NativeLanTransportManager), cross-platform interface
selection, subnet broadcast computation, and Windows installer least-privilege.
"""

from __future__ import annotations

import asyncio
import contextlib
import json
import socket
import struct
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

from bitchat._native import _core
from bitchat.app.session_coordinator import SessionCoordinator
from bitchat.crypto.identity import LocalIdentity
from bitchat.mesh.router import MeshRouter
from bitchat.network.adapter import (
    _publish_network_snapshot,
    clear_network_info_snapshot_cache,
    get_broadcast_targets,
    get_local_ip,
)
from bitchat.network.models import (
    DiscoveryPacket,
    NetworkInfo,
    NetworkInterfaceInfo,
)
from bitchat.network.provider import _discover_macos, _macos_hex_netmask_to_prefix
from bitchat.network.transport import LANTransport


def _free_udp_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.bind(("0.0.0.0", 0))
        return int(s.getsockname()[1])


async def _wait_until(predicate, timeout: float = 5.0) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while not predicate():
        if loop.time() >= deadline:
            raise AssertionError("Condition timed out")
        await asyncio.sleep(0.015)


# ---------------------------------------------------------------------------
# 1. Exact Subnet Broadcasts & Interface Selection (No Silent /24 Guess)
# ---------------------------------------------------------------------------


def test_exact_subnet_broadcasts_across_prefix_lengths() -> None:
    """Directed broadcast calculation handles /16, /20, /23, /24, /25, /30 without guessing /24."""
    assert _core.compute_subnet_broadcast("10.20.30.40", 16) == "10.20.255.255"
    assert _core.compute_subnet_broadcast("172.16.20.5", 20) == "172.16.31.255"
    assert _core.compute_subnet_broadcast("192.168.10.20", 23) == "192.168.11.255"
    assert _core.compute_subnet_broadcast("192.168.1.38", 24) == "192.168.1.255"
    assert _core.compute_subnet_broadcast("192.168.1.10", 25) == "192.168.1.127"
    assert _core.compute_subnet_broadcast("10.0.0.1", 30) == "10.0.0.3"
    assert _core.compute_subnet_broadcast("192.168.1.1", 31) is None
    assert _core.compute_subnet_broadcast("192.168.1.1", 32) is None

    # /23 network MUST NOT fabricate 192.168.10.255
    targets_23 = _core.compute_broadcast_targets(
        [("Wi-Fi Intel Wireless", "192.168.10.20", 23, True)]
    )
    assert targets_23 == ["192.168.11.255", "255.255.255.255"]
    assert "192.168.10.255" not in targets_23


def test_adapter_get_local_ip_and_broadcasts_reject_virtualbox_ethernet2_and_24_guess() -> (
    None
):
    """Physical Wi-Fi with gateway beats VirtualBox Host-Only 'Ethernet 2',
    and get_broadcast_targets respects actual /23 prefix without fabricating /24.
    """
    snapshot = NetworkInfo(
        status="Connected",
        interface="Wi-Fi",
        local_ip="192.168.10.20",
        interface_name="Wi-Fi",
        interface_description="Intel(R) Wi-Fi 6E AX211 160MHz",
        ipv4_addresses=("192.168.10.20",),
        subnet_prefixes=(23, 64),
        default_gateway="192.168.10.1",
        interfaces=(
            NetworkInterfaceInfo(
                name="Ethernet 2",
                description="VirtualBox Host-Only Ethernet Adapter",
                kind="Ethernet",
                operational_state="Up",
                ipv4_addresses=("192.168.56.1",),
                subnet_prefixes=(24, 64),
                default_route=False,
            ),
            NetworkInterfaceInfo(
                name="Wi-Fi",
                description="Intel(R) Wi-Fi 6E AX211 160MHz",
                kind="Wi-Fi",
                operational_state="Up",
                ipv4_addresses=("192.168.10.20",),
                subnet_prefixes=(23, 64),
                gateways=("192.168.10.1",),
                default_route=True,
            ),
        ),
    )
    _publish_network_snapshot(snapshot)
    try:
        assert get_local_ip() == "192.168.10.20"
        targets = get_broadcast_targets()
        assert targets[0] == "192.168.11.255"
        assert "192.168.10.255" not in targets
        assert "255.255.255.255" in targets
    finally:
        clear_network_info_snapshot_cache()


def test_native_os_interface_enumeration_returns_structured_metadata() -> None:
    """Rust native OS enumeration (Windows GetAdaptersAddresses / Unix getifaddrs) works."""
    ifaces = _core.enumerate_lan_interfaces_raw()
    assert isinstance(ifaces, list)
    for item in ifaces:
        assert "name" in item
        assert "ipv4" in item
        assert "prefix_len" in item
        assert "is_up" in item
        assert "is_virtual" in item
        assert "score" in item
        assert "selection_reason" in item


def test_macos_network_provider_parses_hex_netmask_and_default_route() -> None:
    """macOS provider accurately converts hex netmasks (/23, /25) and parses default route."""
    assert _macos_hex_netmask_to_prefix("0xffffff00") == 24
    assert _macos_hex_netmask_to_prefix("0xfffffe00") == 23
    assert _macos_hex_netmask_to_prefix("0xffffff80") == 25
    assert _macos_hex_netmask_to_prefix("0xffff0000") == 16

    route_out = "   route to: default\n    gateway: 192.168.10.1\n  interface: en0\n"
    ns_out = (
        "Hardware Port: Wi-Fi\nDevice: en0\nEthernet Address: aa:bb:cc:dd:ee:ff\n\n"
        "Hardware Port: Thunderbolt Bridge\nDevice: bridge0\n"
    )
    ifconfig_out = (
        "lo0: flags=8049<UP,LOOPBACK,RUNNING,MULTICAST> mtu 16384\n"
        "\tinet 127.0.0.1 netmask 0xff000000\n"
        "en0: flags=88e3<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500\n"
        "\tinet 192.168.10.20 netmask 0xfffffe00 broadcast 192.168.11.255\n"
        "\tstatus: active\n"
        "utun0: flags=80d1<UP,POINTOPOINT,RUNNING,MULTICAST> mtu 1380\n"
        "\tinet 10.8.0.2 netmask 0xffffff00\n"
    )
    scutil_out = "  nameserver[0] : 1.1.1.1\n"

    def fake_run(cmd, **_kwargs):
        exe = str(cmd[0])
        if "route" in exe:
            return MagicMock(returncode=0, stdout=route_out)
        if "networksetup" in exe:
            return MagicMock(returncode=0, stdout=ns_out)
        if "scutil" in exe:
            return MagicMock(returncode=0, stdout=scutil_out)
        return MagicMock(returncode=0, stdout=ifconfig_out)

    with (
        patch("shutil.which", side_effect=lambda name: f"/sbin/{name}"),
        patch("subprocess.run", side_effect=fake_run),
    ):
        interfaces, route_name = _discover_macos()

    assert route_name == "en0"
    en0 = next(i for i in interfaces if i.name == "en0")
    assert en0.kind == "Wi-Fi"
    assert en0.operational_state == "Up"
    assert en0.ipv4_addresses == ("192.168.10.20",)
    assert en0.subnet_prefixes == (23,)
    assert en0.gateways == ("192.168.10.1",)
    assert en0.default_route is True
    assert "1.1.1.1" in en0.dns_servers


# ---------------------------------------------------------------------------
# 2. Single Authoritative Rust/Tokio LAN Lifecycle, Discovery, Messaging & Relay
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_lan_transport_uses_single_authoritative_rust_tokio_runtime() -> None:
    """LANTransport owns zero Python UDP/TCP sockets and reports honest runtime telemetry."""
    transport = LANTransport(
        local_peer_id="1122334455667788",
        local_nickname="RustNode",
        tcp_port=0,
        discovery_port=0,
    )
    transport.discovery.broadcast_interval = 60.0
    await transport.start()
    try:
        # Prove NO competing Python sockets exist while active
        assert transport.server._server is None
        assert transport.discovery._listen_sock is None
        assert transport.discovery._send_sock is None

        assert transport.server.is_listening is True
        assert transport.server.bound_port > 0
        assert transport.discovery.is_listening is True
        assert transport.discovery.discovery_port > 0

        telem = transport.get_telemetry()
        assert telem["runtime"] == "rust_tokio"
        assert telem["udp_listener_active"] is True
        assert telem["tcp_listener_active"] is True
        # Must NOT claim "LAN: Operational" before any peer is discovered/connected!
        assert telem["status_summary"] != "LAN: Operational"
        assert telem["discovered_peers_count"] == 0
    finally:
        await transport.stop()

    assert transport.server.is_listening is False
    assert transport.discovery.is_listening is False
    assert transport.get_telemetry()["status_summary"] == "LAN: Stopped"


@pytest.mark.asyncio
async def test_two_native_tokio_nodes_bidirectional_discovery_encrypted_dm_and_reconnect() -> (
    None
):
    """Two independent Rust/Tokio LANTransport nodes discover each other bidirectionally,
    complete Noise XX handshake, exchange encrypted DMs both ways, disconnect, and reconnect.
    """
    alice_id = LocalIdentity.generate()
    bob_id = LocalIdentity.generate()
    alice_udp = _free_udp_port()
    bob_udp = _free_udp_port()

    alice_lan = LANTransport(
        local_peer_id=alice_id.peer_id_hex,
        local_nickname="Alice",
        tcp_port=0,
        discovery_port=alice_udp,
        allow_loopback_discovery=True,
    )
    bob_lan = LANTransport(
        local_peer_id=bob_id.peer_id_hex,
        local_nickname="Bob",
        tcp_port=0,
        discovery_port=bob_udp,
        allow_loopback_discovery=True,
    )
    alice_lan.discovery.broadcast_interval = 60.0
    bob_lan.discovery.broadcast_interval = 60.0

    alice_msgs: list[tuple[str, str, bool]] = []
    bob_msgs: list[tuple[str, str, bool]] = []

    alice_coord = SessionCoordinator(
        local_identity=alice_id,
        mesh_router=MeshRouter(alice_id.peer_id),
        nickname="Alice",
        transport=alice_lan,
        on_message_received=lambda s, m, e: alice_msgs.append((s, m, e)),
    )
    bob_coord = SessionCoordinator(
        local_identity=bob_id,
        mesh_router=MeshRouter(bob_id.peer_id),
        nickname="Bob",
        transport=bob_lan,
        on_message_received=lambda s, m, e: bob_msgs.append((s, m, e)),
    )

    await alice_coord.start()
    await bob_coord.start()
    try:
        # Bidirectional real UDP beacon exchange via native Rust Tokio senders
        assert await bob_lan.discovery.send_beacon_to("127.0.0.1", alice_udp)
        assert await alice_lan.discovery.send_beacon_to("127.0.0.1", bob_udp)

        await _wait_until(
            lambda: (
                bob_id.peer_id_hex in alice_coord.peer_addresses
                and alice_id.peer_id_hex in bob_coord.peer_addresses
            )
        )

        # Telemetry now truthfully reflects valid packets & operational state
        assert alice_lan.get_telemetry()["valid_discovery_packets"] >= 1
        assert bob_lan.get_telemetry()["valid_discovery_packets"] >= 1
        assert alice_lan.get_telemetry()["status_summary"] == "LAN: Operational"

        # Encrypted Noise XX direct messaging in BOTH directions
        await alice_coord.send_direct_message(
            bob_id.peer_id_hex, "Secret from Alice via Rust Tokio"
        )
        await _wait_until(
            lambda: any(
                m == "Secret from Alice via Rust Tokio" and enc
                for _, m, enc in bob_msgs
            )
        )

        await bob_coord.send_direct_message(
            alice_id.peer_id_hex, "Encrypted reply from Bob via Rust Tokio"
        )
        await _wait_until(
            lambda: any(
                m == "Encrypted reply from Bob via Rust Tokio" and enc
                for _, m, enc in alice_msgs
            )
        )

        # Disconnect and reconnect cleanly
        bob_addr = alice_coord.peer_addresses[bob_id.peer_id_hex]
        await alice_lan.disconnect_peer(bob_addr)
        await _wait_until(lambda: not alice_lan.connected_peers)

        await alice_lan.connect_peer(bob_addr)
        await _wait_until(
            lambda: bool(alice_lan.connected_peers) and bool(bob_lan.connected_peers)
        )
    finally:
        await alice_coord.stop()
        await bob_coord.stop()


@pytest.mark.asyncio
async def test_three_node_multihop_relay_over_native_tokio_lan() -> None:
    """Packet sent from Node A reaches Node C through intermediate relay Node B over real Tokio TCP."""
    id_a, id_b, id_c = (
        LocalIdentity.generate(),
        LocalIdentity.generate(),
        LocalIdentity.generate(),
    )
    t_a = LANTransport(id_a.peer_id_hex, "NodeA", tcp_port=0, discovery_port=0)
    t_b = LANTransport(id_b.peer_id_hex, "NodeB", tcp_port=0, discovery_port=0)
    t_c = LANTransport(id_c.peer_id_hex, "NodeC", tcp_port=0, discovery_port=0)
    for t in (t_a, t_b, t_c):
        t.discovery.broadcast_interval = 60.0

    c_received: list[tuple[str, str, bool]] = []
    coord_a = SessionCoordinator(
        id_a, mesh_router=MeshRouter(id_a.peer_id), nickname="NodeA", transport=t_a
    )
    coord_b = SessionCoordinator(
        id_b, mesh_router=MeshRouter(id_b.peer_id), nickname="NodeB", transport=t_b
    )
    coord_c = SessionCoordinator(
        id_c,
        mesh_router=MeshRouter(id_c.peer_id),
        nickname="NodeC",
        transport=t_c,
        on_message_received=lambda s, m, e: c_received.append((s, m, e)),
    )

    await coord_a.start()
    await coord_b.start()
    await coord_c.start()
    try:
        # Topology: A <-> B <-> C (A is NOT directly connected to C)
        await t_a.connect_peer(f"127.0.0.1:{t_b.server.bound_port}")
        await t_b.connect_peer(f"127.0.0.1:{t_c.server.bound_port}")
        await _wait_until(
            lambda: len(t_b.connected_peers) == 2 and len(t_c.connected_peers) == 1
        )

        await coord_a.send_broadcast_message("Multi-hop relay test A->B->C")
        await _wait_until(
            lambda: any("Multi-hop relay test A->B->C" in m for _, m, _ in c_received)
        )
    finally:
        await coord_a.stop()
        await coord_b.stop()
        await coord_c.stop()


# ---------------------------------------------------------------------------
# 3. Security, Bounds, Port Conflict & Error Recovery Tests
# ---------------------------------------------------------------------------


def test_native_discovery_security_malformed_flooding_and_event_queue_bounds() -> None:
    """Native Rust LAN manager categorizes malformed packets, enforces per-IP rate limit,
    and keeps event queues strictly bounded under flooding.
    """
    mgr = _core.NativeLanTransportManager(
        local_peer_id="1111222233334444",
        local_nickname="Local",
        tcp_port=41235,
        discovery_port=0,
    )

    # 1. Malformed packets -> categorized rejection reasons
    mgr.inject_discovery_datagram(b"", "192.168.1.51")
    mgr.inject_discovery_datagram(b"X" * 1500, "192.168.1.52")
    mgr.inject_discovery_datagram(b"\xff\xfe\xfd", "192.168.1.53")
    mgr.inject_discovery_datagram(b"not json", "192.168.1.54")
    mgr.inject_discovery_datagram(
        json.dumps(
            {
                "protocol": "bitchat",
                "version": 99,
                "transport": "lan",
                "peer_id": "aabbccddeeff0011",
                "port": 41235,
            }
        ).encode(),
        "192.168.1.55",
    )
    mgr.inject_discovery_datagram(
        json.dumps(
            {
                "protocol": "bitchat",
                "version": 1,
                "transport": "lan",
                "peer_id": "not_hex!",
                "port": 41235,
            }
        ).encode(),
        "192.168.1.56",
    )
    mgr.inject_discovery_datagram(
        json.dumps(
            {
                "protocol": "bitchat",
                "version": 1,
                "transport": "lan",
                "peer_id": "aabbccddeeff0011",
                "port": 80,
            }
        ).encode(),
        "192.168.1.57",
    )

    telem = mgr.get_telemetry()
    reasons = telem["rejection_reasons"]
    assert reasons["empty"] == 1
    assert reasons["oversized"] == 1
    assert reasons["invalid_utf8"] == 1
    assert reasons["invalid_json"] == 1
    assert reasons["invalid_protocol_or_version"] == 1
    assert reasons["invalid_peer_id"] == 1
    assert reasons["invalid_port"] == 1
    assert telem["discovered_peers_count"] == 0

    # 2. Flood from single IP -> rate limited after 10/sec
    valid_pkt = DiscoveryPacket(
        peer_id="aabbccddeeff0011", nickname="FloodPeer", port=41235
    ).to_bytes()
    for _ in range(15):
        mgr.inject_discovery_datagram(valid_pkt, "192.168.1.99")
    telem2 = mgr.get_telemetry()
    assert telem2["rate_limit_events"] >= 5
    assert telem2["rejection_reasons"]["rate_limited"] >= 5

    # 3. Event queue cap (MAX_LAN_EVENTS = 1024) never grows unboundedly
    for i in range(1200):
        ip = f"10.0.{(i // 200) + 1}.{(i % 200) + 1}"
        pkt = DiscoveryPacket(
            peer_id=f"{i + 1:016x}", nickname=f"P{i}", port=41235
        ).to_bytes()
        mgr.inject_discovery_datagram(pkt, ip)
    telem3 = mgr.get_telemetry()
    assert telem3["dropped_events"] > 0
    assert telem3["discovered_peers_count"] <= 256


async def _assert_stream_closed(
    reader: asyncio.StreamReader, writer: asyncio.StreamWriter
) -> None:
    """Assert the server closed the TCP stream (clean EOF or RST on macOS/BSD)
    and close the client writer cleanly without propagating peer RST on wait_closed().
    """
    try:
        data = await asyncio.wait_for(reader.read(16), timeout=2.0)
        assert data == b""
    except (ConnectionResetError, BrokenPipeError):
        pass
    finally:
        writer.close()
        with contextlib.suppress(ConnectionResetError, BrokenPipeError, OSError):
            await writer.wait_closed()


@pytest.mark.asyncio
async def test_native_tcp_oversized_frame_and_connection_cap_and_udp_bind_conflict() -> (
    None
):
    """Verify TCP rejects oversized frames & bad magic, enforces max_connections=2,
    and UDP bind conflict fails closed and releases TCP listener cleanly.
    """
    # 1. Oversized frame & bad magic rejected by native TCP reader
    mgr = _core.NativeLanTransportManager(
        local_peer_id="aaaabbbbccccdddd",
        local_nickname="Server",
        tcp_port=0,
        discovery_port=0,
        max_connections=2,
        broadcast_interval=60.0,
    )
    bound_tcp, bound_udp = mgr.start()
    try:
        # Send bad magic frame -> server closes connection and increments tcp_framing_errors
        r_bad, w_bad = await asyncio.open_connection("127.0.0.1", bound_tcp)
        w_bad.write(b"BAD!\x00\x00\x00\x04abcd")
        await w_bad.drain()
        await _assert_stream_closed(r_bad, w_bad)

        # Send oversized frame header (70,000 > 65,536) -> server rejects before allocating
        r_big, w_big = await asyncio.open_connection("127.0.0.1", bound_tcp)
        w_big.write(b"BC\x01\x00" + struct.pack(">I", 70_000))
        await w_big.drain()
        await _assert_stream_closed(r_big, w_big)

        await _wait_until(lambda: mgr.get_telemetry()["tcp_framing_errors"] >= 2)

        # 2. Enforce max_connections=2
        conns = []
        for _ in range(2):
            conns.append(await asyncio.open_connection("127.0.0.1", bound_tcp))
        await _wait_until(lambda: len(mgr.connected_peers()) == 2)

        # 3rd inbound connection must be rejected (EOF or RST)
        r3, w3 = await asyncio.open_connection("127.0.0.1", bound_tcp)
        await _assert_stream_closed(r3, w3)
        for _, w in conns:
            w.close()
            await w.wait_closed()

        # 3. UDP port conflict fails closed and releases TCP socket
        conflict_mgr = _core.NativeLanTransportManager(
            local_peer_id="1111222233334444",
            local_nickname="Conflict",
            tcp_port=0,
            discovery_port=bound_udp,
        )
        with pytest.raises(ValueError, match="UDP discovery listen socket"):
            conflict_mgr.start()
        assert conflict_mgr.is_running() is False
        assert conflict_mgr.is_tcp_listening() is False
        assert conflict_mgr.is_udp_listening() is False
    finally:
        mgr.stop()

    # 4. Restart cleanly after stop
    bound_tcp2, bound_udp2 = mgr.start()
    try:
        assert bound_tcp2 > 0
        assert bound_udp2 > 0
    finally:
        mgr.stop()


def test_windows_installer_firewall_task_unchecked_and_no_auto_uac() -> None:
    """Verify Windows Inno Setup script never triggers automatic UAC on install/uninstall."""
    iss_path = (
        Path(__file__).resolve().parent.parent.parent
        / "packaging"
        / "windows"
        / "bitchat.iss"
    )
    content = iss_path.read_text(encoding="utf-8")

    assert "PrivilegesRequired=lowest" in content
    assert "{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}" in content

    # The 'firewall' and 'firewallpublic' tasks MUST be unchecked AND must be
    # explicitly cleared on wpSelectTasks so upgrading from v0.4.0 via
    # UsePreviousTasks=yes never auto-re-checks firewall UAC!
    fw_task_lines = [
        line for line in content.splitlines() if 'Name: "firewall";' in line
    ]
    assert len(fw_task_lines) == 1
    assert "Flags: unchecked" in fw_task_lines[0], (
        "Windows installer 'firewall' task must have 'Flags: unchecked' "
        "so normal installation never unexpectedly triggers UAC"
    )
    fw_pub_lines = [
        line for line in content.splitlines() if 'Name: "firewallpublic";' in line
    ]
    assert len(fw_pub_lines) == 1
    assert "Flags: unchecked" in fw_pub_lines[0]
    assert "CurPageID = wpSelectTasks" in content
    assert "FirewallTasksResetDone := True;" in content

    # Silent install must not auto-configure firewall unless /CONFIGUREFIREWALL is passed
    assert "ShouldConfigure := HasCommandLineSwitch('CONFIGUREFIREWALL');" in content
    # Uninstall must not trigger UAC unless already elevated or /CLEANUPFIREWALL is passed
    assert (
        "if (not IsAdminInstallMode) and (not HasCommandLineSwitch('CLEANUPFIREWALL')) then"
        in content
    )


def test_detect_lan_capabilities_reports_active_when_native_lan_holds_ports() -> None:
    """On Windows, binding against an active SO_EXCLUSIVEADDRUSE listener must report
    'Active (Port ...)' rather than falsely claiming 'Permission denied'.
    """
    from bitchat.platform.capabilities import detect_lan_capabilities

    mgr = _core.NativeLanTransportManager(
        local_peer_id="0102030405060708",
        local_nickname="PortCheck",
        tcp_port=0,
        discovery_port=0,
        bind_host="0.0.0.0",
        broadcast_interval=60.0,
    )
    bound_tcp, bound_udp = mgr.start()
    try:
        caps = detect_lan_capabilities(udp_port=bound_udp, tcp_port=bound_tcp)
        assert caps.udp_discovery == f"Active (Port {bound_udp})"
        assert caps.tcp_transport == f"Active (Port {bound_tcp})"
    finally:
        mgr.stop()


def test_windows_firewall_inbound_blocked_overrides_allow_rules() -> None:
    """Windows 'Block all incoming connections' (inbound_blocked) overrides Allow rules."""
    from bitchat.platform.windows_firewall import (
        PROFILE_PRIVATE,
        PROTO_TCP,
        PROTO_UDP,
        FirewallRuleInfo,
        evaluate_windows_firewall_policy,
    )

    app = r"C:\Users\Alice\AppData\Local\Programs\BitChat\bitchat.exe"
    rules = [
        FirewallRuleInfo(
            name="BitChat LAN Discovery (UDP 41234)",
            application_name=app,
            direction="in",
            action="allow",
            protocol=PROTO_UDP,
            local_ports="41234",
            profiles=PROFILE_PRIVATE,
            enabled=True,
        ),
        FirewallRuleInfo(
            name="BitChat LAN Messaging (TCP 41235)",
            application_name=app,
            direction="in",
            action="allow",
            protocol=PROTO_TCP,
            local_ports="41235",
            profiles=PROFILE_PRIVATE,
            enabled=True,
        ),
    ]
    diag = evaluate_windows_firewall_policy(
        rules=rules,
        app_path=app,
        active_profile_mask=PROFILE_PRIVATE,
        local_policy_modify_state="inbound_blocked",
    )
    assert diag.status_code == "blocked_by_existing_rule"
    assert "Block all incoming connections" in diag.detail


def test_lan_transport_handles_peer_lost_and_discovery_stopped_events() -> None:
    """Native peer_lost and discovery_stopped events transition LANTransport state cleanly."""
    from bitchat.transport.base import TransportState

    transport = LANTransport(
        local_peer_id="1122334455667788",
        local_nickname="EventNode",
        tcp_port=0,
        discovery_port=0,
    )
    transport._is_running = True
    transport.discovery._is_running = True
    transport._set_state(TransportState.SCANNING)

    transport._dispatch_native_event(
        "peer_discovered",
        "192.168.1.50:41235",
        json.dumps(
            {
                "address": "192.168.1.50:41235",
                "ip": "192.168.1.50",
                "port": 41235,
                "peer_id": "aabbccddeeff0011",
                "nickname": "Peer1",
            }
        ),
        None,
    )
    assert transport.state == TransportState.PEER_FOUND

    transport._dispatch_native_event(
        "peer_lost",
        "192.168.1.50:41235",
        json.dumps({"address": "192.168.1.50:41235", "peer_id": "aabbccddeeff0011"}),
        None,
    )
    assert transport.state == TransportState.SCANNING

    transport._dispatch_native_event("discovery_stopped", "", "{}", None)
    assert transport.discovery._is_running is False
    assert transport.state == TransportState.READY


def test_lan_transport_reuses_canonical_native_handle_without_self_disconnect() -> None:
    """Concurrent connect_peer and event-pump connection_established must not disconnect the peer."""
    from bitchat.network.transport import _NativeLANConnectionHandle
    from bitchat.protocol.constants import MessageType
    from bitchat.protocol.packet import BitchatPacket

    disconnected: list[str] = []

    class _FakeNative:
        def connected_peers(self) -> list[str]:
            return ["127.0.0.1:41235"]

        def is_inbound_connection(self, _addr: str) -> bool:
            return False

        def disconnect_peer(self, addr: str) -> bool:
            disconnected.append(addr)
            return True

    transport = LANTransport(
        local_peer_id="1122334455667788",
        local_nickname="LocalNode",
        tcp_port=0,
        discovery_port=0,
    )
    transport._native = _FakeNative()

    # 1. Event pump establishes connection and packet binds canonical peer_id key
    transport._dispatch_native_event(
        "connection_established",
        "127.0.0.1:41235",
        json.dumps({"address": "127.0.0.1:41235", "inbound": False}),
        None,
    )
    h1 = transport._connections["127.0.0.1:41235"]
    pkt = BitchatPacket.create(
        message_type=MessageType.Announce,
        sender_id=bytes.fromhex("aabbccddeeff0011"),
        payload=b"RemoteNode",
    )
    transport._handle_packet_received(pkt, "127.0.0.1:41235")

    # 2. Canonical handle lookup must return the identical object
    h2 = transport._get_or_create_native_handle("127.0.0.1:41235", is_inbound=False)
    assert h2 is h1

    # 3. Even if two distinct wrapper instances share the same peer_address,
    # _handle_packet_received must NEVER close the underlying socket.
    transport._connections["127.0.0.1:41235"] = _NativeLANConnectionHandle(
        peer_address="127.0.0.1:41235",
        native=transport._native,
        is_inbound=False,
    )
    transport._handle_packet_received(pkt, "127.0.0.1:41235")
    assert disconnected == []
