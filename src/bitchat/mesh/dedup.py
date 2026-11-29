"""Bounded LRU packet deduplication backed authoritatively by Rust ``_bitchat_core``."""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from bitchat._native import require_native_core

if TYPE_CHECKING:
    from bitchat.protocol.packet import BitchatPacket

DEFAULT_MAX_ENTRIES: int = 2000
DEFAULT_ENTRY_TTL_SECONDS: float = 300.0  # 5 minutes


def compute_packet_id(packet: BitchatPacket) -> str:
    """Compute a deterministic, collision-resistant identifier for a packet.

    Uses sender_id, timestamp, message_type, recipient_id, and payload.
    Excludes TTL so relayed copies of the same packet match the same ID.
    """
    core = require_native_core("compute_packet_id_raw")
    return str(
        core.compute_packet_id_raw(
            packet.sender_id,
            packet.timestamp,
            int(packet.message_type),
            packet.recipient_id,
            packet.payload,
        )
    )


class _NativeEntriesView:
    """Compatibility view exposing `len(dedup._entries)` over Rust core."""

    def __init__(self, native: Any) -> None:
        self._native = native

    def __len__(self) -> int:
        return int(self._native.size())


class PacketDeduplicator:
    """Bounded, time-aware LRU cache for packet deduplication backed by Rust."""

    def __init__(
        self,
        max_entries: int = DEFAULT_MAX_ENTRIES,
        entry_ttl_seconds: float = DEFAULT_ENTRY_TTL_SECONDS,
    ) -> None:
        if max_entries <= 0:
            raise ValueError("max_entries must be greater than zero")
        if entry_ttl_seconds <= 0:
            raise ValueError("entry_ttl_seconds must be greater than zero")

        self.max_entries = max_entries
        self.entry_ttl_seconds = float(entry_ttl_seconds)
        core = require_native_core("NativePacketDeduplicator")
        self._native: Any = core.NativePacketDeduplicator(
            max_entries=max_entries,
            entry_ttl_seconds=float(entry_ttl_seconds),
        )

    def is_duplicate(self, packet: BitchatPacket, now: float | None = None) -> bool:
        """Check whether packet has already been observed within the TTL window."""
        packet_id = compute_packet_id(packet)
        return self.is_id_duplicate(packet_id, now=now)

    def is_id_duplicate(self, packet_id: str, now: float | None = None) -> bool:
        """Check if packet identifier is currently in the deduplication cache."""
        current_time = time.time() if now is None else float(now)
        return bool(self._native.is_id_duplicate(packet_id, current_time))

    def record(self, packet: BitchatPacket, now: float | None = None) -> None:
        """Record packet identifier in the deduplication cache."""
        packet_id = compute_packet_id(packet)
        self.record_id(packet_id, now=now)

    def record_id(self, packet_id: str, now: float | None = None) -> None:
        """Record packet ID with the current timestamp and maintain capacity bound."""
        current_time = time.time() if now is None else float(now)
        self._native.record_id(packet_id, current_time)

    def check_and_record(self, packet: BitchatPacket, now: float | None = None) -> bool:
        """Check if duplicate, recording it if new.

        Returns True if the packet is a duplicate (already seen and valid).
        Returns False if the packet is new and was recorded.
        """
        current_time = time.time() if now is None else float(now)
        return bool(
            self._native.check_and_record_raw(
                packet.sender_id,
                packet.timestamp,
                int(packet.message_type),
                packet.recipient_id,
                packet.payload,
                current_time,
            )
        )

    def prune_expired(self, now: float | None = None) -> int:
        """Evict all entries that have exceeded entry_ttl_seconds."""
        current_time = time.time() if now is None else float(now)
        return int(self._native.prune_expired(current_time))

    def clear(self) -> None:
        """Clear all recorded entries."""
        self._native.clear()

    def __len__(self) -> int:
        """Return number of recorded packet IDs currently tracked."""
        return int(self._native.size())

    @property
    def _entries(self) -> _NativeEntriesView:
        return _NativeEntriesView(self._native)
