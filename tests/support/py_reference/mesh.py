"""Test-only pure-Python mesh deduplication, routing, and store-and-forward references."""

from __future__ import annotations

import hashlib
import logging
import random
import time
from collections import OrderedDict, defaultdict, deque

from bitchat.mesh.dedup import (
    DEFAULT_ENTRY_TTL_SECONDS,
    DEFAULT_MAX_ENTRIES,
    PacketDeduplicator,
)
from bitchat.mesh.router import (
    BROADCAST_RECIPIENT,
    DEFAULT_MAX_RELAY_TTL,
    DEFAULT_MAX_ROUTES,
    DEFAULT_PEER_RATE_LIMIT,
    DEFAULT_RELAY_JITTER_MAX,
    DEFAULT_RELAY_JITTER_MIN,
    DEFAULT_ROUTE_TTL_SECONDS,
    RouteEntry,
    RoutingDecision,
    _normalize_route_key,
)
from bitchat.mesh.store_forward import (
    DEFAULT_MAX_PER_PEER,
    DEFAULT_MAX_TOTAL_BYTES,
    DEFAULT_MAX_TOTAL_PACKETS,
    DEFAULT_PACKET_TTL_SECONDS,
    QueuedPacket,
    StoreAndForwardQueue,
    _normalize_peer_id,
)
from bitchat.protocol.packet import BitchatPacket

logger = logging.getLogger(__name__)


def py_compute_packet_id(packet: BitchatPacket) -> str:
    """Pure-Python reference implementation of compute_packet_id."""
    hasher = hashlib.sha256()
    hasher.update(packet.sender_id)
    hasher.update(packet.timestamp.to_bytes(8, byteorder="big"))
    hasher.update(bytes([int(packet.message_type)]))
    if packet.recipient_id is not None:
        hasher.update(packet.recipient_id)
    hasher.update(packet.payload)
    return hasher.digest()[:16].hex()


class PyPacketDeduplicator:
    """Pure-Python reference implementation of PacketDeduplicator."""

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
        self.entry_ttl_seconds = entry_ttl_seconds
        self._entries: OrderedDict[str, float] = OrderedDict()

    def is_duplicate(self, packet: BitchatPacket, now: float | None = None) -> bool:
        packet_id = py_compute_packet_id(packet)
        return self.is_id_duplicate(packet_id, now=now)

    def is_id_duplicate(self, packet_id: str, now: float | None = None) -> bool:
        current_time = time.time() if now is None else now
        if packet_id not in self._entries:
            return False

        recorded_time = self._entries[packet_id]
        if current_time - recorded_time > self.entry_ttl_seconds:
            del self._entries[packet_id]
            return False

        return True

    def record(self, packet: BitchatPacket, now: float | None = None) -> None:
        packet_id = py_compute_packet_id(packet)
        self.record_id(packet_id, now=now)

    def record_id(self, packet_id: str, now: float | None = None) -> None:
        current_time = time.time() if now is None else now
        if packet_id in self._entries:
            del self._entries[packet_id]
        elif len(self._entries) >= self.max_entries:
            self._entries.popitem(last=False)
        self._entries[packet_id] = current_time

    def check_and_record(self, packet: BitchatPacket, now: float | None = None) -> bool:
        packet_id = py_compute_packet_id(packet)
        if self.is_id_duplicate(packet_id, now=now):
            return True
        self.record_id(packet_id, now=now)
        return False

    def prune_expired(self, now: float | None = None) -> int:
        current_time = time.time() if now is None else now
        pruned_count = 0
        for key in list(self._entries.keys()):
            if current_time - self._entries[key] > self.entry_ttl_seconds:
                del self._entries[key]
                pruned_count += 1
            else:
                break
        return pruned_count

    def clear(self) -> None:
        self._entries.clear()

    def __len__(self) -> int:
        return len(self._entries)


class PyMeshRouter:
    """Pure-Python reference mesh router retained for differential tests."""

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
        self.local_peer_id = bytes(local_peer_id)
        self.deduplicator = deduplicator or PacketDeduplicator()
        self.store_forward_queue = store_forward_queue or StoreAndForwardQueue()
        self.max_relay_ttl = max_relay_ttl
        self.relay_jitter_min = relay_jitter_min
        self.relay_jitter_max = relay_jitter_max
        self.rate_limit_per_peer = rate_limit_per_peer
        self.max_routes = DEFAULT_MAX_ROUTES
        self.route_ttl_seconds = DEFAULT_ROUTE_TTL_SECONDS

        self._routes: dict[str, RouteEntry] = {}
        self._rate_limiter: dict[str, list[float]] = defaultdict(list)

    def prune_rate_limiter(self, max_age: float = 1.0, now: float | None = None) -> int:
        current_time = time.time() if now is None else now
        cutoff = current_time - max_age
        to_delete = [
            peer
            for peer, timestamps in self._rate_limiter.items()
            if not timestamps or timestamps[-1] < cutoff
        ]
        for peer in to_delete:
            self._rate_limiter.pop(peer, None)
        return len(to_delete)

    def is_rate_limited(self, sender_hex: str, now: float | None = None) -> bool:
        current_time = time.time() if now is None else now
        if len(self._rate_limiter) > 1000:
            self.prune_rate_limiter(now=current_time)

        timestamps = self._rate_limiter.get(sender_hex)
        if not timestamps:
            self._rate_limiter[sender_hex] = [current_time]
            return False

        cutoff = current_time - 1.0
        if timestamps[-1] < cutoff:
            timestamps.clear()
            timestamps.append(current_time)
            return False

        if timestamps[0] < cutoff:
            idx = 0
            n = len(timestamps)
            while idx < n and timestamps[idx] < cutoff:
                idx += 1
            del timestamps[:idx]

        if len(timestamps) >= self.rate_limit_per_peer:
            return True

        timestamps.append(current_time)
        return False

    @property
    def routes(self) -> dict[str, RouteEntry]:
        return self._routes.copy()

    def add_route(
        self,
        destination: str | bytes,
        next_hop: str | bytes,
        hop_count: int = 1,
        now: float | None = None,
    ) -> None:
        dest_key = _normalize_route_key(destination)
        next_hop_str = _normalize_route_key(next_hop)
        current_time = time.time() if now is None else now

        existing = self._routes.get(dest_key)
        if existing is not None:
            if (
                current_time - existing.updated_at <= self.route_ttl_seconds
                and existing.hop_count < hop_count
            ):
                return
            existing.next_hop = next_hop_str
            existing.hop_count = hop_count
            existing.updated_at = current_time
            return

        if len(self._routes) >= self.max_routes:
            self.prune_routes(now=current_time)
            if len(self._routes) >= self.max_routes:
                oldest_dest = min(
                    self._routes.keys(), key=lambda k: self._routes[k].updated_at
                )
                self._routes.pop(oldest_dest, None)

        self._routes[dest_key] = RouteEntry(
            next_hop=next_hop_str,
            hop_count=hop_count,
            updated_at=current_time,
        )

    def get_next_hop(
        self, destination: str | bytes, now: float | None = None
    ) -> str | None:
        dest_key = _normalize_route_key(destination)
        current_time = time.time() if now is None else now
        entry = self._routes.get(dest_key)
        if entry is None:
            return None
        if current_time - entry.updated_at > self.route_ttl_seconds:
            self._routes.pop(dest_key, None)
            return None
        return entry.next_hop

    def remove_route(self, destination: str | bytes) -> None:
        dest_key = _normalize_route_key(destination)
        self._routes.pop(dest_key, None)

    def prune_routes(
        self, max_age: float | None = None, now: float | None = None
    ) -> int:
        current_time = time.time() if now is None else now
        ttl = self.route_ttl_seconds if max_age is None else max_age
        expired = [
            k
            for k, entry in self._routes.items()
            if current_time - entry.updated_at > ttl
        ]
        for k in expired:
            self._routes.pop(k, None)
        return len(expired)

    def get_relay_jitter(self) -> float:
        return random.uniform(self.relay_jitter_min, self.relay_jitter_max)

    def evaluate_incoming(
        self,
        packet: BitchatPacket,
        ingress_source: str | None = None,
        now: float | None = None,
    ) -> RoutingDecision:
        current_time = time.time() if now is None else now

        if packet.sender_id == self.local_peer_id:
            return RoutingDecision(
                should_process_locally=False,
                drop_reason="Packet originated from local peer",
            )

        sender_hex = packet.sender_id.hex()

        if self.is_rate_limited(sender_hex, now=current_time):
            logger.warning(
                "Packet dropped: rate limit exceeded for peer %s", sender_hex
            )
            return RoutingDecision(
                should_process_locally=False,
                drop_reason=f"Rate limit exceeded for {sender_hex}",
            )

        if packet.ttl <= 0:
            return RoutingDecision(
                should_process_locally=False,
                drop_reason="Invalid or expired TTL (<= 0)",
            )

        if self.deduplicator.check_and_record(packet, now=current_time):
            return RoutingDecision(
                should_process_locally=False,
                drop_reason="Duplicate packet suppressed",
            )

        if ingress_source:
            hop_count = max(1, 7 - packet.ttl + 1) if packet.ttl <= 7 else 1
            self.add_route(
                destination=sender_hex,
                next_hop=ingress_source,
                hop_count=hop_count,
                now=current_time,
            )

        rcpt = packet.recipient_id
        is_broadcast = rcpt is None or rcpt == BROADCAST_RECIPIENT
        is_for_us = is_broadcast or (rcpt == self.local_peer_id)

        packet_to_relay: BitchatPacket | None = None
        target_peer_id_hex: str | None = None

        if not is_for_us and rcpt is not None:
            target_peer_id_hex = rcpt.hex()

        if packet.ttl > 1 and (is_broadcast or not is_for_us):
            clamped_ttl = (
                packet.ttl if packet.ttl <= self.max_relay_ttl else self.max_relay_ttl
            )
            decremented_ttl = clamped_ttl - 1
            if decremented_ttl >= 1:
                packet_to_relay = BitchatPacket._from_trusted(
                    version=packet.version,
                    message_type=packet.message_type,
                    ttl=decremented_ttl,
                    timestamp=packet.timestamp,
                    flags=packet.flags,
                    sender_id=packet.sender_id,
                    recipient_id=rcpt,
                    payload=packet.payload,
                    signature=packet.signature,
                )

        return RoutingDecision(
            should_process_locally=is_for_us,
            packet_to_relay=packet_to_relay,
            target_peer_id_hex=target_peer_id_hex,
            exclude_ingress=ingress_source,
        )


class PyStoreAndForwardQueue:
    """Pure-Python reference bounded, memory-capped Store-and-Forward buffer."""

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

        self._queues: dict[str, deque[QueuedPacket]] = {}
        self._current_total_packets: int = 0
        self._current_total_bytes: int = 0

    @property
    def total_packets(self) -> int:
        return self._current_total_packets

    @property
    def total_bytes(self) -> int:
        return self._current_total_bytes

    @property
    def peer_count(self) -> int:
        return len(self._queues)

    def enqueue(
        self,
        target_peer_id: str | bytes,
        packet: BitchatPacket,
        now: float | None = None,
    ) -> bool:
        current_time = time.time() if now is None else now
        self.prune_expired(now=current_time)

        pkt_size = len(packet.payload) + 32
        if pkt_size > self.max_total_bytes:
            return False

        peer_key = _normalize_peer_id(target_peer_id)
        peer_queue = self._queues.setdefault(peer_key, deque())

        if len(peer_queue) >= self.max_per_peer:
            evicted = peer_queue.popleft()
            self._current_total_packets -= 1
            self._current_total_bytes -= evicted.byte_size

        while self._current_total_packets >= self.max_total_packets:
            self._evict_oldest()

        while (
            self._current_total_bytes + pkt_size > self.max_total_bytes
            and self._current_total_packets > 0
        ):
            self._evict_oldest()

        if self._current_total_bytes + pkt_size > self.max_total_bytes:
            return False

        queued = QueuedPacket(
            packet=packet,
            enqueued_at=current_time,
            byte_size=pkt_size,
        )
        peer_queue.append(queued)
        self._current_total_packets += 1
        self._current_total_bytes += pkt_size
        return True

    def _evict_oldest(self) -> None:
        oldest_peer: str | None = None
        oldest_time: float = float("inf")

        for peer_id, queue in self._queues.items():
            if queue and queue[0].enqueued_at < oldest_time:
                oldest_time = queue[0].enqueued_at
                oldest_peer = peer_id

        if oldest_peer is not None:
            queue = self._queues[oldest_peer]
            evicted = queue.popleft()
            self._current_total_packets -= 1
            self._current_total_bytes -= evicted.byte_size
            if not queue:
                del self._queues[oldest_peer]

    def dequeue_for_peer(
        self,
        target_peer_id: str | bytes,
        now: float | None = None,
    ) -> list[BitchatPacket]:
        current_time = time.time() if now is None else now
        peer_key = _normalize_peer_id(target_peer_id)
        queue = self._queues.pop(peer_key, None)
        if not queue:
            return []

        packets: list[BitchatPacket] = []
        for item in queue:
            self._current_total_packets -= 1
            self._current_total_bytes -= item.byte_size
            if current_time - item.enqueued_at <= self.packet_ttl_seconds:
                packets.append(item.packet)

        return packets

    def has_pending(self, target_peer_id: str | bytes) -> bool:
        peer_key = _normalize_peer_id(target_peer_id)
        return bool(self._queues.get(peer_key))

    def prune_expired(self, now: float | None = None) -> int:
        current_time = time.time() if now is None else now
        pruned_count = 0

        for peer_key in list(self._queues.keys()):
            queue = self._queues[peer_key]
            while queue and (
                current_time - queue[0].enqueued_at > self.packet_ttl_seconds
            ):
                expired = queue.popleft()
                self._current_total_packets -= 1
                self._current_total_bytes -= expired.byte_size
                pruned_count += 1
            if not queue:
                del self._queues[peer_key]

        return pruned_count

    def clear(self) -> None:
        self._queues.clear()
        self._current_total_packets = 0
        self._current_total_bytes = 0
