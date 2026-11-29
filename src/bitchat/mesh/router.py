"""BitChat mesh routing engine backed authoritatively by Rust ``NativeMeshRouter``."""

from __future__ import annotations

import logging
import random
import time
from dataclasses import dataclass
from typing import Any

from bitchat._native import require_native_core
from bitchat.mesh.dedup import PacketDeduplicator
from bitchat.mesh.store_forward import StoreAndForwardQueue
from bitchat.protocol.constants import BROADCAST_RECIPIENT
from bitchat.protocol.packet import BitchatPacket

logger = logging.getLogger(__name__)

DEFAULT_MAX_RELAY_TTL: int = 10
DEFAULT_RELAY_JITTER_MIN: float = 0.010  # 10 ms
DEFAULT_RELAY_JITTER_MAX: float = 0.050  # 50 ms
DEFAULT_PEER_RATE_LIMIT: int = 50  # Max packets per second per peer
DEFAULT_MAX_ROUTES: int = 1000  # Max cached routing table entries
DEFAULT_ROUTE_TTL_SECONDS: float = 300.0  # 5 minutes


def _normalize_route_key(key: str | bytes) -> str:
    """Normalize binary or string peer ID/address into lowercase string."""
    if isinstance(key, (bytes, bytearray)):
        return bytes(key).hex().lower()
    return str(key).strip().lower()


@dataclass
class RouteEntry:
    """Mesh routing table entry mapping a destination to next hop and metric."""

    next_hop: str
    hop_count: int
    updated_at: float


@dataclass(frozen=True)
class RoutingDecision:
    """Actionable decision produced by MeshRouter for an incoming packet."""

    should_process_locally: bool
    packet_to_relay: BitchatPacket | None = None
    target_peer_id_hex: str | None = None
    exclude_ingress: str | None = None
    drop_reason: str | None = None


class _NativeRateLimiterView:
    """Dict-like view backed directly by Rust ``NativeMeshRouter`` rate limiter."""

    def __init__(self, native_router: Any) -> None:
        self._native = native_router

    def __len__(self) -> int:
        return int(self._native.rate_limiter_peer_count())

    def __contains__(self, peer: object) -> bool:
        if not isinstance(peer, str):
            return False
        return bool(self._native.rate_limiter_contains(peer))

    def __getitem__(self, peer: str) -> list[float]:
        val = self._native.rate_limiter_get_timestamps(peer)
        if val is None:
            raise KeyError(peer)
        return list(val)

    def __setitem__(self, peer: str, timestamps: list[float]) -> None:
        self._native.rate_limiter_set_timestamps(peer, [float(ts) for ts in timestamps])

    def __delitem__(self, peer: str) -> None:
        if not self._native.rate_limiter_remove_peer(peer):
            raise KeyError(peer)

    def clear(self) -> None:
        self._native.clear_rate_limiter()


class _NativeRouterDedupAdapter(PacketDeduplicator):
    """PacketDeduplicator view backed directly by ``NativeMeshRouter``'s Rust dedup."""

    def __init__(
        self,
        native_router: Any,
        *,
        max_entries: int = 2000,
        entry_ttl_seconds: float = 300.0,
    ) -> None:
        self.max_entries = max_entries
        self.entry_ttl_seconds = entry_ttl_seconds
        self._native_router = native_router
        self._native = None

    def is_duplicate(self, packet: BitchatPacket, now: float | None = None) -> bool:
        current_time = time.time() if now is None else now
        return bool(
            self._native_router.dedup_is_duplicate_raw(
                packet.sender_id,
                packet.timestamp,
                int(packet.message_type),
                packet.recipient_id,
                packet.payload,
                current_time,
            )
        )

    def record(self, packet: BitchatPacket, now: float | None = None) -> None:
        current_time = time.time() if now is None else now
        self._native_router.dedup_record_raw(
            packet.sender_id,
            packet.timestamp,
            int(packet.message_type),
            packet.recipient_id,
            packet.payload,
            current_time,
        )

    def check_and_record(self, packet: BitchatPacket, now: float | None = None) -> bool:
        current_time = time.time() if now is None else now
        if self.is_duplicate(packet, now=current_time):
            return True
        self.record(packet, now=current_time)
        return False

    def prune_expired(self, now: float | None = None) -> int:
        current_time = time.time() if now is None else now
        return int(self._native_router.dedup_prune_expired(current_time))

    def clear(self) -> None:
        self._native_router.dedup_clear()

    def __len__(self) -> int:
        return int(self._native_router.dedup_size())


class MeshRouter:
    """Authoritative mesh router backed by Rust ``NativeMeshRouter`` (single-pass)."""

    def __init__(
        self,
        local_peer_id: bytes,
        deduplicator: PacketDeduplicator | None = None,
        store_forward_queue: StoreAndForwardQueue | None = None,
        max_relay_ttl: int = DEFAULT_MAX_RELAY_TTL,
        relay_jitter_min: float = DEFAULT_RELAY_JITTER_MIN,
        relay_jitter_max: float = DEFAULT_RELAY_JITTER_MAX,
        rate_limit_per_peer: int = DEFAULT_PEER_RATE_LIMIT,
    ) -> None:
        self._local_peer_id = bytes(local_peer_id)
        self.store_forward_queue = store_forward_queue or StoreAndForwardQueue()
        self._max_relay_ttl = max_relay_ttl
        self.relay_jitter_min = relay_jitter_min
        self.relay_jitter_max = relay_jitter_max
        self._rate_limit_per_peer = rate_limit_per_peer
        self._max_routes = DEFAULT_MAX_ROUTES
        self._route_ttl_seconds = DEFAULT_ROUTE_TTL_SECONDS
        self._uses_external_deduplicator = deduplicator is not None

        core = require_native_core("NativeMeshRouter")
        dedup_max = deduplicator.max_entries if deduplicator is not None else 2000
        dedup_ttl = (
            deduplicator.entry_ttl_seconds if deduplicator is not None else 300.0
        )
        self._native: Any = core.NativeMeshRouter(
            self._local_peer_id,
            max_relay_ttl,
            rate_limit_per_peer,
            self._max_routes,
            self._route_ttl_seconds,
            dedup_max,
            dedup_ttl,
        )
        self._rate_limiter_view: Any = _NativeRateLimiterView(self._native)
        self.deduplicator: PacketDeduplicator = (
            deduplicator
            if deduplicator is not None
            else _NativeRouterDedupAdapter(
                self._native,
                max_entries=dedup_max,
                entry_ttl_seconds=dedup_ttl,
            )
        )

    @property
    def local_peer_id(self) -> bytes:
        return self._local_peer_id

    @local_peer_id.setter
    def local_peer_id(self, val: bytes) -> None:
        self._local_peer_id = bytes(val)
        self._native.local_peer_id = self._local_peer_id

    @property
    def max_relay_ttl(self) -> int:
        return self._max_relay_ttl

    @max_relay_ttl.setter
    def max_relay_ttl(self, val: int) -> None:
        self._max_relay_ttl = int(val)
        self._native.max_relay_ttl = int(val)

    @property
    def rate_limit_per_peer(self) -> int:
        return self._rate_limit_per_peer

    @rate_limit_per_peer.setter
    def rate_limit_per_peer(self, val: int) -> None:
        self._rate_limit_per_peer = int(val)
        self._native.rate_limit_per_peer = int(val)

    @property
    def max_routes(self) -> int:
        return self._max_routes

    @max_routes.setter
    def max_routes(self, val: int) -> None:
        self._max_routes = int(val)
        self._native.max_routes = int(val)

    @property
    def route_ttl_seconds(self) -> float:
        return self._route_ttl_seconds

    @route_ttl_seconds.setter
    def route_ttl_seconds(self, val: float) -> None:
        self._route_ttl_seconds = float(val)
        self._native.route_ttl_seconds = float(val)

    @property
    def _rate_limiter(self) -> Any:
        return self._rate_limiter_view

    def prune_rate_limiter(self, max_age: float = 1.0, now: float | None = None) -> int:
        """Prune empty or expired peer entries from rate limiter."""
        current_time = time.time() if now is None else now
        return int(self._native.prune_rate_limiter(max_age, current_time))

    def is_rate_limited(self, sender_hex: str, now: float | None = None) -> bool:
        """Check if sender has exceeded allowed packet rate within the last second."""
        current_time = time.time() if now is None else now
        return bool(self._native.is_rate_limited(sender_hex, current_time))

    @property
    def routes(self) -> dict[str, RouteEntry]:
        """Return shallow copy of current routing table."""
        return {
            dest: RouteEntry(
                next_hop=next_hop, hop_count=hop_count, updated_at=updated_at
            )
            for dest, next_hop, hop_count, updated_at in self._native.get_routes()
        }

    @property
    def _routes(self) -> dict[str, RouteEntry]:
        return self.routes

    def add_route(
        self,
        destination: str | bytes,
        next_hop: str | bytes,
        hop_count: int = 1,
        now: float | None = None,
    ) -> None:
        """Record or update a route to destination via next_hop."""
        current_time = time.time() if now is None else now
        dest_key = _normalize_route_key(destination)
        next_hop_str = _normalize_route_key(next_hop)
        self._native.add_route(dest_key, next_hop_str, hop_count, current_time)

    def get_next_hop(
        self, destination: str | bytes, now: float | None = None
    ) -> str | None:
        """Resolve the next hop address/peer_id for a given destination."""
        current_time = time.time() if now is None else now
        dest_key = _normalize_route_key(destination)
        return self._native.get_next_hop(dest_key, current_time)

    def remove_route(self, destination: str | bytes) -> None:
        """Remove a route from the routing table."""
        dest_key = _normalize_route_key(destination)
        self._native.remove_route(dest_key)

    def prune_routes(
        self, max_age: float | None = None, now: float | None = None
    ) -> int:
        """Prune expired routes older than max_age (defaults to route_ttl_seconds)."""
        current_time = time.time() if now is None else now
        return int(self._native.prune_routes(max_age, current_time))

    def get_relay_jitter(self) -> float:
        """Return random jitter delay in seconds to mitigate radio collision."""
        return random.uniform(self.relay_jitter_min, self.relay_jitter_max)

    def evaluate_incoming(
        self,
        packet: BitchatPacket,
        ingress_source: str | None = None,
        now: float | None = None,
    ) -> RoutingDecision:
        """Evaluate an incoming packet in a single native Rust pass."""
        current_time = time.time() if now is None else now
        is_dup_override: bool | None = None
        if self._uses_external_deduplicator:
            is_not_self = packet.sender_id != self._local_peer_id
            if is_not_self and packet.ttl > 0:
                is_dup_override = self.deduplicator.check_and_record(
                    packet, now=current_time
                )
        (
            should_process_locally,
            relay_ttl,
            target_peer_id_hex,
            exclude_ingress,
            drop_reason,
        ) = self._native.evaluate_incoming_raw(
            packet.sender_id,
            packet.recipient_id,
            int(packet.message_type),
            packet.ttl,
            packet.timestamp,
            packet.payload,
            ingress_source,
            current_time,
            is_dup_override,
            None,
        )
        if drop_reason is not None and drop_reason.startswith("Rate limit exceeded"):
            logger.warning(
                "Packet dropped: rate limit exceeded for peer %s",
                packet.sender_id.hex(),
            )
        packet_to_relay: BitchatPacket | None = None
        if relay_ttl is not None:
            packet_to_relay = BitchatPacket._from_trusted(
                version=packet.version,
                message_type=packet.message_type,
                ttl=int(relay_ttl),
                timestamp=packet.timestamp,
                flags=packet.flags,
                sender_id=packet.sender_id,
                recipient_id=packet.recipient_id,
                payload=packet.payload,
                signature=packet.signature,
            )
        return RoutingDecision(
            should_process_locally=bool(should_process_locally),
            packet_to_relay=packet_to_relay,
            target_peer_id_hex=target_peer_id_hex,
            exclude_ingress=exclude_ingress,
            drop_reason=drop_reason,
        )


__all__ = [
    "BROADCAST_RECIPIENT",
    "DEFAULT_MAX_RELAY_TTL",
    "DEFAULT_MAX_ROUTES",
    "DEFAULT_PEER_RATE_LIMIT",
    "DEFAULT_RELAY_JITTER_MAX",
    "DEFAULT_RELAY_JITTER_MIN",
    "DEFAULT_ROUTE_TTL_SECONDS",
    "MeshRouter",
    "RouteEntry",
    "RoutingDecision",
]
