"""Regression tests for BitChat v0.6.0 transition & residual v0.5.1 edge-case fixes."""

from __future__ import annotations

from typing import TYPE_CHECKING
from unittest.mock import MagicMock

import pytest

from bitchat.app.session_coordinator import (
    MAX_PENDING_MESSAGES_PER_PEER,
    SessionCoordinator,
)
from bitchat.crypto.identity import LocalIdentity
from bitchat.crypto.noise import NoiseSessionState
from bitchat.storage.config import FileConfigStorage
from bitchat.transport.base import OfflineTransport

if TYPE_CHECKING:
    from pathlib import Path

    from bitchat.protocol.packet import BitchatPacket


@pytest.mark.asyncio
async def test_v060_tofu_storage_load_error_fails_closed(tmp_path: Path) -> None:
    """If storage.load_config() fails during TOFU verification, session must fail closed."""
    local_id = LocalIdentity.generate()
    remote_id = LocalIdentity.generate()

    broken_storage = MagicMock()
    broken_storage.load_config.side_effect = OSError("disk read denied")

    coord = SessionCoordinator(
        local_identity=local_id,
        transport=OfflineTransport(),
        storage=broken_storage,
    )
    coord.offline_mode = False
    coord._is_running = True

    session = coord.get_or_create_session(remote_id.peer_id_hex)
    session._state = NoiseSessionState.ESTABLISHED
    session._remote_fingerprint = "a" * 64

    completed: list[str] = []
    coord.on_handshake_completed = lambda pid, _fp: completed.append(pid)

    coord._on_handshake_established(remote_id.peer_id_hex, session)

    assert completed == []
    assert session.state == NoiseSessionState.FAILED
    assert coord.get_session(remote_id.peer_id_hex) is None
    await coord.stop()


@pytest.mark.asyncio
async def test_v060_flush_pending_stops_on_non_offline_stop_and_requeues_tail(
    tmp_path: Path,
) -> None:
    """_flush_pending_messages halts on non-offline stop and re-queues unsent tail on error."""
    local_id = LocalIdentity.generate()
    remote_id = LocalIdentity.generate()
    storage = FileConfigStorage(
        config_path=tmp_path / "cfg.json", identity_path=tmp_path / "id.json"
    )

    class _FlakyTransport(OfflineTransport):
        def __init__(self) -> None:
            super().__init__()
            self.calls = 0

        async def send_to_peer(self, address: str, packet: BitchatPacket) -> None:
            self.calls += 1
            if self.calls >= 2:
                raise OSError("transient disconnect")

        async def broadcast_packet(
            self, packet: BitchatPacket, exclude_address: str | None = None
        ) -> None:
            await self.send_to_peer("broadcast", packet)

    coord = SessionCoordinator(
        local_identity=local_id,
        transport=_FlakyTransport(),
        storage=storage,
    )
    coord.offline_mode = False
    coord.active_transport_name = "lan"

    # 1. Explicit stop() on non-offline coordinator must halt flush immediately (0 sends)
    await coord.stop()
    await coord._flush_pending_messages(remote_id.peer_id_hex, ["m1", "m2"])
    assert coord.active_transport.calls == 0  # type: ignore[attr-defined]

    # 2. Mid-flush error must re-queue unsent tail & emit status notice
    coord._stopped = False
    coord._is_running = True
    statuses: list[str] = []
    coord.on_peer_status_changed = lambda _p, st: statuses.append(st)

    session = coord.get_or_create_session(remote_id.peer_id_hex)
    session._state = NoiseSessionState.ESTABLISHED
    session.encrypt = lambda data: data  # type: ignore[method-assign]

    await coord._flush_pending_messages(remote_id.peer_id_hex, ["m1", "m2", "m3"])
    assert coord._pending_messages.get(remote_id.peer_id_hex) == ["m2", "m3"]
    assert any("paused" in s.lower() for s in statuses)
    await coord.stop()


@pytest.mark.asyncio
async def test_v060_pending_queue_overflow_notifies_status_callback(
    tmp_path: Path,
) -> None:
    """Exceeding MAX_PENDING_MESSAGES_PER_PEER surfaces a status notice to callers."""
    local_id = LocalIdentity.generate()
    remote_id = LocalIdentity.generate()
    storage = FileConfigStorage(
        config_path=tmp_path / "cfg.json", identity_path=tmp_path / "id.json"
    )
    coord = SessionCoordinator(
        local_identity=local_id,
        transport=OfflineTransport(),
        storage=storage,
    )
    coord.offline_mode = False
    coord._is_running = True
    coord.active_transport_name = "lan"

    notices: list[str] = []
    coord.on_peer_status_changed = lambda _p, st: notices.append(st)

    for i in range(MAX_PENDING_MESSAGES_PER_PEER + 2):
        await coord.send_direct_message(remote_id.peer_id_hex, f"msg-{i}")

    assert (
        len(coord._pending_messages[remote_id.peer_id_hex])
        == MAX_PENDING_MESSAGES_PER_PEER
    )
    assert any("queue full" in n.lower() for n in notices)
    await coord.stop()
