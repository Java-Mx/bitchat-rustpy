"""Store-and-Forward queue backed authoritatively by Rust core."""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from bitchat._native import require_native_core

if TYPE_CHECKING:
    from bitchat.protocol.packet import BitchatPacket

DEFAULT_MAX_TOTAL_PACKETS: int = 100
DEFAULT_MAX_PER_PEER: int = 20
DEFAULT_MAX_TOTAL_BYTES: int = 256 * 1024  # 256 KB
DEFAULT_PACKET_TTL_SECONDS: float = 300.0


def _normalize_peer_id(peer: str | bytes) -> str:
    """Normalize binary or hex peer ID into lowercase hex string."""
    if isinstance(peer, (bytes, bytearray)):
        return bytes(peer).hex().lower()
    return peer.strip().lower()


@dataclass(frozen=True)
class QueuedPacket:
    """Packet envelope within the Store-and-Forward queue."""

    packet: BitchatPacket
    enqueued_at: float
    byte_size: int


class StoreAndForwardQueue:
    """Authoritative Store-and-Forward buffer backed by Rust ``_bitchat_core``."""

    def __init__(
        self,
        max_total_packets: int = DEFAULT_MAX_TOTAL_PACKETS,
        max_per_peer: int = DEFAULT_MAX_PER_PEER,
        max_total_bytes: int = DEFAULT_MAX_TOTAL_BYTES,
        packet_ttl_seconds: float = DEFAULT_PACKET_TTL_SECONDS,
    ) -> None:
        self.max_total_packets = max_total_packets
        self.max_per_peer = max_per_peer
        self.max_total_bytes = max_total_bytes
        self.packet_ttl_seconds = packet_ttl_seconds
        core = require_native_core("NativeStoreAndForwardQueue")
        self._native: Any = core.NativeStoreAndForwardQueue(
            max_total_packets,
            max_per_peer,
            max_total_bytes,
            packet_ttl_seconds,
        )

    @property
    def _queues(self) -> dict[str, Any]:
        """Read-only per-peer queue size snapshot (single authoritative Rust state)."""
        return {
            peer: [None] * count
            for peer, count in self._native.peer_queue_sizes().items()
        }

    @property
    def total_packets(self) -> int:
        """Return total number of currently stored packets."""
        return int(self._native.total_packets)

    @property
    def total_bytes(self) -> int:
        """Return current memory footprint in bytes."""
        return int(self._native.total_bytes)

    @property
    def peer_count(self) -> int:
        """Return number of distinct peers with queued packets."""
        return int(self._native.peer_count)

    def enqueue(
        self,
        target_peer_id: str | bytes,
        packet: BitchatPacket,
        now: float | None = None,
    ) -> bool:
        """Enqueue packet for delivery to target peer once connected."""
        current_time = time.time() if now is None else now
        peer_key = _normalize_peer_id(target_peer_id)
        return bool(
            self._native.enqueue(peer_key, packet, len(packet.payload), current_time)
        )

    def dequeue_for_peer(
        self,
        target_peer_id: str | bytes,
        now: float | None = None,
    ) -> list[BitchatPacket]:
        """Retrieve and remove all valid queued packets for target peer."""
        current_time = time.time() if now is None else now
        peer_key = _normalize_peer_id(target_peer_id)
        return list(self._native.dequeue_for_peer(peer_key, current_time))

    def has_pending(self, target_peer_id: str | bytes) -> bool:
        """Return True if there are pending packets queued for peer."""
        peer_key = _normalize_peer_id(target_peer_id)
        return bool(self._native.has_pending(peer_key))

    def prune_expired(self, now: float | None = None) -> int:
        """Remove packets that have exceeded packet_ttl_seconds."""
        current_time = time.time() if now is None else now
        return int(self._native.prune_expired(current_time))

    def clear(self) -> None:
        """Clear all stored packets and reset counters."""
        self._native.clear()
