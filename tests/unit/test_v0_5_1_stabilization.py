"""Regression tests for BitChat v0.5.1 critical & high-severity defect fixes."""

from __future__ import annotations

import asyncio
import os
import stat
from typing import TYPE_CHECKING, Any
from unittest.mock import MagicMock, patch

import pytest

from bitchat._native import _core
from bitchat.app.application import Application
from bitchat.app.session_coordinator import SessionCoordinator
from bitchat.crypto.identity import LocalIdentity
from bitchat.exceptions import ConfigurationError
from bitchat.network.transport import LANTransport
from bitchat.protocol.constants import MessageType
from bitchat.protocol.encoder import encode_packet
from bitchat.protocol.packet import BitchatPacket
from bitchat.storage.config import AppConfig, FileConfigStorage
from bitchat.transport.base import OfflineTransport
from bitchat.transport.bluetooth import BluetoothTransport
from bitchat.tui.app import BitChatApp
from bitchat.tui.screens.peers import PeersScreen

if TYPE_CHECKING:
    from pathlib import Path


@pytest.mark.asyncio
async def test_def_051_01_noise_session_peer_id_normalization_and_fifo_flush(
    tmp_path: Path,
) -> None:
    """Uppercase/untrimmed peer IDs must normalize cleanly and flush queued DMs FIFO."""
    # Ensure alice is deterministic initiator (lower peer_id)
    ids = sorted(
        [LocalIdentity.generate(), LocalIdentity.generate()],
        key=lambda i: i.peer_id_hex,
    )
    alice_id, bob_id = ids[0], ids[1]

    storage_a = FileConfigStorage(
        config_path=tmp_path / "a_cfg.json",
        identity_path=tmp_path / "a_id.json",
    )
    storage_b = FileConfigStorage(
        config_path=tmp_path / "b_cfg.json",
        identity_path=tmp_path / "b_id.json",
    )

    received_by_bob: list[str] = []

    class _LoopbackTransport(OfflineTransport):
        def __init__(
            self, peer_map: dict[str, _LoopbackTransport], own_addr: str
        ) -> None:
            super().__init__()
            self._peer_map = peer_map
            self._own_addr = own_addr
            self._is_running = True

        @property
        def is_running(self) -> bool:
            return self._is_running

        @property
        def connected_peers(self) -> list[str]:
            return [a for a in self._peer_map if a != self._own_addr]

        async def send_to_peer(self, address: str, packet: BitchatPacket) -> None:
            target = self._peer_map.get(address)
            if target is not None and target.on_packet_received is not None:
                target.on_packet_received(packet, self._own_addr)

        async def broadcast_packet(
            self, packet: BitchatPacket, exclude_address: str | None = None
        ) -> None:
            for addr, target in self._peer_map.items():
                if (
                    addr != self._own_addr
                    and addr != exclude_address
                    and target.on_packet_received is not None
                ):
                    target.on_packet_received(packet, self._own_addr)

    bus: dict[str, _LoopbackTransport] = {}
    t_a = _LoopbackTransport(bus, "10.0.0.1:41235")
    t_b = _LoopbackTransport(bus, "10.0.0.2:41235")
    bus["10.0.0.1:41235"] = t_a
    bus["10.0.0.2:41235"] = t_b

    coord_a = SessionCoordinator(
        local_identity=alice_id, transport=t_a, storage=storage_a, nickname="Alice"
    )
    coord_b = SessionCoordinator(
        local_identity=bob_id,
        transport=t_b,
        storage=storage_b,
        nickname="Bob",
        on_message_received=lambda _s, txt, enc: (
            received_by_bob.append(txt) if enc else None
        ),
    )
    coord_a.offline_mode = False
    coord_b.offline_mode = False
    coord_a._is_running = True
    coord_b._is_running = True
    coord_a.active_transport_name = "lan"
    coord_b.active_transport_name = "lan"
    coord_a.peer_addresses[bob_id.peer_id_hex] = "10.0.0.2:41235"
    coord_b.peer_addresses[alice_id.peer_id_hex] = "10.0.0.1:41235"

    # Use UPPERCASE + whitespace target peer ID (reproduces DEF-051-01)
    uppercase_bob = f"  {bob_id.peer_id_hex.upper()}  "
    expected_msgs = ["msg-1", "msg-2", "msg-3", "msg-4"]
    for msg in expected_msgs:
        await coord_a.send_direct_message(uppercase_bob, msg)

    # Allow async Noise XX handshake + FIFO flush to complete
    for _ in range(40):
        if len(received_by_bob) == len(expected_msgs):
            break
        await asyncio.sleep(0.02)

    session_a = coord_a.get_session(uppercase_bob)
    assert session_a is not None
    assert session_a.is_established
    assert received_by_bob == expected_msgs

    await coord_a.stop()
    await coord_b.stop()


@pytest.mark.asyncio
async def test_def_051_01_handshake_send_failure_discards_stuck_session(
    tmp_path: Path,
) -> None:
    """If sending NoiseHandshakeInit fails, session must not stay stuck in HANDSHAKING."""
    ids = sorted(
        [LocalIdentity.generate(), LocalIdentity.generate()],
        key=lambda i: i.peer_id_hex,
    )
    alice_id, bob_id = ids[0], ids[1]

    class _FailingTransport(OfflineTransport):
        async def send_to_peer(self, address: str, packet: BitchatPacket) -> None:
            raise OSError("network unreachable")

        async def broadcast_packet(
            self, packet: BitchatPacket, exclude_address: str | None = None
        ) -> None:
            raise OSError("network unreachable")

    coord = SessionCoordinator(
        local_identity=alice_id,
        transport=_FailingTransport(),
        storage=FileConfigStorage(
            config_path=tmp_path / "cfg.json", identity_path=tmp_path / "id.json"
        ),
    )
    coord.offline_mode = False
    coord._is_running = True
    coord.active_transport_name = "lan"

    with pytest.raises(OSError, match="network unreachable"):
        await coord.send_direct_message(bob_id.peer_id_hex, "hello")

    assert coord.get_session(bob_id.peer_id_hex) is None
    assert coord.pending_handshakes_count == 0
    await coord.stop()


@pytest.mark.asyncio
async def test_def_051_02_peers_screen_refresh_before_columns_mounted_does_not_crash(
    tmp_path: Path,
) -> None:
    """PeersScreen.refresh_peer_list() must survive firing before on_mount adds columns."""
    storage = FileConfigStorage(
        config_path=tmp_path / "cfg.json", identity_path=tmp_path / "id.json"
    )
    local_id = LocalIdentity.generate()
    remote_id = LocalIdentity.generate()

    mock_transport = MagicMock()
    mock_transport.transport_type = OfflineTransport().transport_type
    mock_transport.is_running = True
    mock_transport.connected_peers = ["192.168.1.50:41235"]
    mock_transport.discovered_peers = {}
    mock_transport.get_telemetry.return_value = {"transport": "lan"}

    coord = SessionCoordinator(
        local_identity=local_id,
        transport=mock_transport,
        storage=storage,
        initial_transport="lan",
    )
    coord._transports["lan"] = mock_transport
    coord.active_transport_name = "lan"
    coord.offline_mode = False
    coord._is_running = True
    coord.address_to_peer_id["192.168.1.50:41235"] = remote_id.peer_id_hex
    coord.peer_nicknames[remote_id.peer_id_hex] = "PeerBeforeMount"
    coord.is_lan_available = lambda: True  # type: ignore[method-assign]

    app = BitChatApp(coordinator=coord, storage=storage, initial_screen="chat")
    async with app.run_test(size=(120, 34)) as pilot:
        screen = PeersScreen()
        await app.push_screen(screen)
        # Simulate table having 0 columns (timer race before on_mount)
        table = screen.query_one("#peers-table")
        table.clear(columns=True)  # type: ignore[attr-defined]
        assert len(table.ordered_columns) == 0  # type: ignore[attr-defined]

        # Must auto-initialize columns and populate without ValueError!
        screen.refresh_peer_list()
        await pilot.pause()
        assert len(table.ordered_columns) == 6  # type: ignore[attr-defined]
        assert table.row_count >= 1  # type: ignore[attr-defined]


@pytest.mark.asyncio
async def test_def_051_03_lan_event_pump_survives_callback_exception() -> None:
    """A single failing callback must never permanently kill LANTransport._native_event_pump."""
    batches = [
        [
            (
                "peer_discovered",
                "192.168.1.10:41235",
                '{"address":"192.168.1.10:41235","ip":"192.168.1.10","port":41235,"peer_id":"aaaaaaaaaaaaaaaa","nickname":"Bad"}',
                None,
            )
        ],
        [
            (
                "peer_discovered",
                "192.168.1.11:41235",
                '{"address":"192.168.1.11:41235","ip":"192.168.1.11","port":41235,"peer_id":"bbbbbbbbbbbbbbbb","nickname":"Good"}',
                None,
            )
        ],
    ]
    fake_native = MagicMock()
    fake_native.drain_events.side_effect = lambda _n=128: (
        batches.pop(0) if batches else []
    )
    fake_native.connected_peers.return_value = []
    fake_native.discovered_peers.return_value = []
    fake_native.is_tcp_listening.return_value = True
    fake_native.is_udp_listening.return_value = True
    fake_native.is_udp_broadcasting.return_value = True
    fake_native.bound_tcp_port.return_value = 41235
    fake_native.bound_discovery_port.return_value = 41234
    fake_native.get_telemetry.return_value = {}

    transport = LANTransport(local_peer_id="0123456789abcdef", native_lan=fake_native)
    seen: list[str] = []

    def flaky_cb(peer: Any) -> None:
        if peer.nickname == "Bad":
            raise RuntimeError("boom in UI callback")
        seen.append(peer.nickname)

    transport.on_peer_discovered = flaky_cb
    transport._is_running = True
    transport._start_event_pump()
    try:
        for _ in range(30):
            if "Good" in seen:
                break
            await asyncio.sleep(0.01)
        assert seen == ["Good"]
        assert transport._event_pump_task is not None
        assert not transport._event_pump_task.done()
    finally:
        transport._is_running = False
        await transport._stop_event_pump()


@pytest.mark.asyncio
async def test_def_051_03_ble_event_loop_survives_callback_exception() -> None:
    """A single failing callback must never permanently kill BluetoothTransport._native_event_loop."""
    batches = [
        [
            (
                "peer_discovered",
                "AA:BB:CC:DD:EE:01",
                "BadPeer|aaaaaaaaaaaaaaaa|-60|1",
                None,
            )
        ],
        [
            (
                "peer_discovered",
                "AA:BB:CC:DD:EE:02",
                "GoodPeer|bbbbbbbbbbbbbbbb|-55|1",
                None,
            )
        ],
    ]
    fake_native = MagicMock()
    fake_native.supports_native_runtime.return_value = True
    fake_native.backend_name.return_value = "fake"
    fake_native.drain_events.side_effect = lambda: batches.pop(0) if batches else []

    transport = BluetoothTransport(
        ble_manager=None,  # type: ignore[arg-type]
        ble_server=None,  # type: ignore[arg-type]
        native_ble=fake_native,
    )
    seen: list[str] = []

    def flaky_cb(peer: Any) -> None:
        if peer.name == "BadPeer":
            raise RuntimeError("boom in BLE callback")
        seen.append(peer.name)

    transport.on_peer_discovered = flaky_cb
    transport._is_running = True
    transport._start_native_tasks()
    try:
        for _ in range(30):
            if "GoodPeer" in seen:
                break
            await asyncio.sleep(0.01)
        assert seen == ["GoodPeer"]
        assert transport._native_event_task is not None
        assert not transport._native_event_task.done()
    finally:
        transport._is_running = False
        await transport._cancel_native_tasks()


def test_def_051_04_corrupt_identity_backup_restricted_and_oserror_not_corrupt(
    tmp_path: Path,
) -> None:
    """Corrupt backups must enforce restrictive permissions and OSError must not imply corruption."""
    id_path = tmp_path / "identity.json"
    id_path.write_text(
        '{"x25519_private": "not-valid-hex", "ed25519_private": "zz"}', encoding="utf-8"
    )
    storage = FileConfigStorage(
        config_path=tmp_path / "config.json",
        identity_path=id_path,
    )
    assert storage._is_identity_corrupted() is True
    backup = storage._create_corrupt_identity_backup()
    assert backup is not None
    assert backup.is_file()
    if os.name == "posix":
        mode = stat.S_IMODE(backup.stat().st_mode)
        assert mode == 0o600

    # Transient OSError during read must NOT classify a valid identity as corrupted
    valid_id = LocalIdentity.generate()
    storage.save_identity(valid_id)
    with patch("builtins.open", side_effect=PermissionError("transient lock")):
        assert storage._is_identity_corrupted() is False


@pytest.mark.asyncio
async def test_def_051_05_cli_lan_routing_and_coordinator_stop_cleanup(
    tmp_path: Path,
) -> None:
    """CLI Application must honor configured LAN transport/ports and route commands to LAN."""
    storage = FileConfigStorage(
        config_path=tmp_path / "config.json",
        identity_path=tmp_path / "identity.json",
    )
    cfg = AppConfig(
        nickname="CliLanUser",
        transport="lan",
        lan_discovery_port=43210,
        lan_tcp_port=43211,
        max_hops=5,
        inter_fragment_delay_ms=35,
    )
    storage.save_config(cfg)

    app = Application(storage=storage, enable_ble=True)
    app.config = cfg
    coord = app._ensure_coordinator()
    assert coord.active_transport_name == "lan"
    assert coord._lan_tcp_port == 43211
    assert coord._lan_discovery_port == 43210
    assert coord.mesh_router.max_relay_ttl == 5
    assert coord.inter_fragment_delay == pytest.approx(0.035)
    assert app._uses_legacy_python_ble(coord) is False

    # Verify stop() clears lan_status and wakes pending session established waiters
    coord.lan_status = "connected"
    waiter = asyncio.Event()
    coord._session_established_events["deadbeefdeadbeef"] = waiter
    await coord.stop()
    assert coord.lan_status == "offline"
    assert waiter.is_set()
    assert not coord._session_established_events


def test_def_051_05_main_handles_startup_configuration_error_cleanly(
    capsys: pytest.CaptureFixture[str],
) -> None:
    """__main__.main() must print an actionable message and exit(1) on ConfigurationError."""
    import bitchat.__main__ as main_mod

    fake_guard = MagicMock()
    fake_guard.__enter__.return_value = fake_guard
    fake_guard.__exit__.return_value = False
    fake_guard.already_running = False

    with (
        patch("sys.argv", ["bitchat", "--tui"]),
        patch("bitchat.platform.startup.SingleInstanceGuard", return_value=fake_guard),
        patch(
            "bitchat.storage.config.FileConfigStorage.load_config",
            side_effect=ConfigurationError("Simulated corrupt config"),
        ),
        pytest.raises(SystemExit) as exc_info,
    ):
        main_mod.main()

    assert exc_info.value.code == 1
    captured = capsys.readouterr()
    assert "BitChat startup error: Simulated corrupt config" in captured.err


@pytest.mark.asyncio
async def test_def_051_06_native_lan_try_send_fast_path_and_deterministic_restart() -> (
    None
):
    """NativeLanTransportManager.try_send_payload & broadcast_payload deliver frames and stop cleanly."""
    assert _core is not None
    id_a = LocalIdentity.generate()
    id_b = LocalIdentity.generate()

    m_a = _core.NativeLanTransportManager(
        id_a.peer_id_hex,
        "AliceFast",
        tcp_port=0,
        discovery_port=0,
        bind_host="127.0.0.1",
        allow_loopback_discovery=True,
    )
    m_b = _core.NativeLanTransportManager(
        id_b.peer_id_hex,
        "BobFast",
        tcp_port=0,
        discovery_port=0,
        bind_host="127.0.0.1",
        allow_loopback_discovery=True,
    )
    try:
        _tcp_a, _udp_a = m_a.start()
        tcp_b, _udp_b = m_b.start()
        addr_b = m_a.connect_peer(f"127.0.0.1:{tcp_b}", 5000)

        pkt = BitchatPacket.create(
            MessageType.Message, id_a.peer_id, b"fast-path-payload"
        )
        raw = encode_packet(pkt, add_padding=False)
        assert m_a.try_send_payload(addr_b, raw) is True
        sent_bcast = m_a.broadcast_payload(raw, None)
        assert sent_bcast == 1

        received: list[bytes] = []
        for _ in range(100):
            for ev_type, _peer, _detail, payload in m_b.drain_events(64):
                if ev_type == "message_received" and payload is not None:
                    received.append(bytes(payload))
            if len(received) >= 2:
                break
            await asyncio.sleep(0.01)

        assert len(received) == 2
        assert all(p == raw for p in received)
    finally:
        m_a.stop()
        m_b.stop()

    # Deterministic restart after stop() must succeed immediately
    tcp_a2, _ = m_a.start()
    assert tcp_a2 > 0
    m_a.stop()
