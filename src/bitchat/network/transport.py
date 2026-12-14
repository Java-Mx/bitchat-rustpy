"""Authoritative LAN/Wi-Fi transport backed by the native Rust/Tokio runtime.

All active UDP peer discovery, per-interface broadcast transmission, TCP
listening, peer stream framing, connection arbitration, and telemetry are owned
by ``bitchat._bitchat_core.NativeLanTransportManager`` running on a single
shared Tokio runtime without holding the Python GIL.

Python orchestrates UI/coordinator callbacks by draining bounded native events
asynchronously so the Textual event loop is never blocked.
"""

from __future__ import annotations

import asyncio
import contextlib
import json
import logging
import time
from typing import TYPE_CHECKING, Any

from bitchat._native import HAS_NATIVE_CORE, _core, require_native_core
from bitchat.exceptions import PacketDecodingError
from bitchat.logging import log_transport_diagnostic
from bitchat.network.adapter import NetworkAdapterManager, is_local_ip
from bitchat.network.models import LANDiscoveredPeer
from bitchat.network.server import MAX_CONCURRENT_CONNECTIONS
from bitchat.protocol.decoder import decode_packet
from bitchat.protocol.encoder import encode_packet
from bitchat.transport.base import (
    BaseTransport,
    TransportState,
    TransportType,
    format_connection_failure,
)

if TYPE_CHECKING:
    from bitchat.network.connection import LANConnection
    from bitchat.network.models import NetworkInfo
    from bitchat.protocol.packet import BitchatPacket

logger = logging.getLogger(__name__)

_NATIVE_EVENT_POLL_INTERVAL_SECONDS: float = 0.015


def _clean_native_error(exc: BaseException) -> str:
    """Strip internal PyO3 ``__BITCHAT_ERR__:<Type>::`` tags for readable messages."""
    text = str(exc)
    if text.startswith("__BITCHAT_ERR__:") and "::" in text:
        return text.split("::", 1)[1].strip()
    return text.strip()


class _NativeLANConnectionHandle:
    """Lightweight handle representing an active native Rust/Tokio TCP peer link."""

    def __init__(
        self,
        peer_address: str,
        native: Any,
        *,
        is_inbound: bool = False,
        peer_id: str | None = None,
    ) -> None:
        self.peer_address = peer_address
        self._native = native
        self.is_inbound = is_inbound
        self.peer_id = peer_id

    @property
    def is_connected(self) -> bool:
        return self.peer_address in set(self._native.connected_peers())

    @property
    def is_ready(self) -> bool:
        return self.is_connected

    async def send_packet(self, packet: BitchatPacket) -> None:
        encoded = encode_packet(packet, add_padding=False)
        try_send = getattr(self._native, "try_send_payload", None)
        if callable(try_send) and try_send(self.peer_address, encoded):
            return
        await asyncio.to_thread(self._native.send_payload, self.peer_address, encoded)

    async def close(self) -> None:
        await asyncio.to_thread(self._native.disconnect_peer, self.peer_address)


class _NativeLanServerView:
    """Single-source-of-truth view of the native Rust/Tokio TCP listener.

    Never opens a competing Python ``asyncio.Server`` socket (``_server`` is
    always ``None``).
    """

    def __init__(self, native: Any, port: int = 41235, host: str = "0.0.0.0") -> None:
        self._native = native
        self.host = host
        self.port = port
        self._server: Any = None
        self._is_listening: bool = False
        self._bound_port: int = 0

    @property
    def is_listening(self) -> bool:
        return bool(self._native.is_tcp_listening() or self._is_listening)

    @property
    def bound_port(self) -> int:
        native_port = int(self._native.bound_tcp_port())
        return native_port if native_port > 0 else self._bound_port

    async def start(self) -> None:
        if not self._native.is_running():
            await asyncio.to_thread(self._native.start)
        self._is_listening = bool(self._native.is_tcp_listening())
        self._bound_port = int(self._native.bound_tcp_port())

    async def stop(self) -> None:
        self._is_listening = False
        self._bound_port = 0
        if self._native.is_running():
            await asyncio.to_thread(self._native.stop)


class _NativeLanDiscoveryView:
    """Single-source-of-truth view of the native Rust/Tokio UDP discovery engine.

    Never opens competing Python UDP sockets (``_listen_sock`` and ``_send_sock``
    are always ``None`` in production).
    """

    def __init__(
        self,
        native: Any,
        *,
        local_peer_id: str,
        local_nickname: str,
        listening_port: int,
        discovery_port: int = 41234,
        broadcast_interval: float = 3.0,
    ) -> None:
        self._native = native
        self.local_peer_id = local_peer_id
        self.local_nickname = local_nickname
        self.listening_port = listening_port
        self._configured_port = discovery_port
        self._broadcast_interval = broadcast_interval
        self._ssid: str = ""
        self._is_running: bool = False
        self._listen_task: Any = None
        self._broadcast_task: Any = None
        self._listen_sock: Any = None
        self._send_sock: Any = None
        self._discovered_peers: dict[str, LANDiscoveredPeer] = {}

    @property
    def discovery_port(self) -> int:
        native_port = int(self._native.bound_discovery_port())
        return native_port if native_port > 0 else self._configured_port

    @discovery_port.setter
    def discovery_port(self, value: int) -> None:
        self._configured_port = int(value)

    @property
    def broadcast_interval(self) -> float:
        return self._broadcast_interval

    @broadcast_interval.setter
    def broadcast_interval(self, value: float) -> None:
        self._broadcast_interval = float(value)
        self._native.set_broadcast_interval(float(value))

    @property
    def ssid(self) -> str:
        return self._ssid

    @ssid.setter
    def ssid(self, value: str) -> None:
        clean = "" if (not value or value.lower() == "unavailable") else value
        self._ssid = clean
        self._native.update_identity(self.local_peer_id, self.local_nickname, clean)

    @property
    def is_running(self) -> bool:
        return bool(self._native.is_udp_listening() or self._is_running)

    @property
    def is_listening(self) -> bool:
        return bool(
            self._native.is_udp_listening()
            or (self._is_running and self._listen_sock is not None)
        )

    @property
    def is_broadcasting(self) -> bool:
        return bool(
            self._native.is_udp_broadcasting()
            or (self._is_running and self._send_sock is not None)
        )

    @property
    def last_broadcast_at(self) -> float | None:
        val = self._native.get_telemetry().get("last_successful_beacon_at")
        return float(val) if isinstance(val, (int, float)) else None

    @property
    def last_error(self) -> str | None:
        telem = self._native.get_telemetry()
        err = telem.get("last_send_error") or telem.get("last_error")
        return str(err) if err else None

    @property
    def discovered_peers(self) -> dict[str, LANDiscoveredPeer]:
        merged: dict[str, LANDiscoveredPeer] = dict(self._discovered_peers)
        for item in self._native.discovered_peers():
            addr = str(item["address"])
            merged[addr] = LANDiscoveredPeer(
                address=addr,
                ip=str(item["ip"]),
                port=int(item["port"]),
                peer_id=str(item["peer_id"]),
                nickname=str(item["nickname"]),
                ssid=str(item.get("ssid") or ""),
                instance_id=str(item.get("instance_id") or ""),
                last_seen=float(item.get("last_seen") or time.time()),
            )
        return merged

    def update_identity(self, peer_id: str, nickname: str, ssid: str = "") -> None:
        self.local_peer_id = peer_id
        self.local_nickname = nickname
        clean_ssid = "" if (not ssid or ssid.lower() == "unavailable") else ssid
        if ssid:
            self._ssid = clean_ssid
        self._discovered_peers.clear()
        self._native.update_identity(peer_id, nickname, self._ssid)

    def update_listening_port(self, port: int) -> None:
        self.listening_port = int(port)

    def clear(self) -> None:
        self._discovered_peers.clear()
        self._native.clear_discovered_peers()

    async def start(self) -> None:
        if not self._native.is_udp_listening():
            await asyncio.to_thread(self._native.start_discovery)
        self._is_running = bool(self._native.is_udp_listening())

    async def stop(self) -> None:
        self._is_running = False
        self._discovered_peers.clear()
        await asyncio.to_thread(self._native.stop_discovery)

    async def send_broadcast_now(self) -> int:
        return int(await asyncio.to_thread(self._native.send_broadcast_now))

    async def send_beacon_to(self, target_ip: str, target_port: int) -> bool:
        return bool(
            await asyncio.to_thread(self._native.send_beacon_to, target_ip, target_port)
        )


class LANTransport(BaseTransport):
    """Orchestrates local network discovery, TCP listening, and framed messaging
    using the single authoritative native Rust/Tokio LAN manager.
    """

    def __init__(
        self,
        local_peer_id: str,
        local_nickname: str = "Anonymous",
        tcp_port: int = 41235,
        discovery_port: int = 41234,
        adapter_manager: NetworkAdapterManager | None = None,
        max_connections: int = MAX_CONCURRENT_CONNECTIONS,
        *,
        native_lan: Any | None = None,
        allow_loopback_discovery: bool = False,
    ) -> None:
        super().__init__()
        self.local_peer_id = local_peer_id
        self.local_nickname = local_nickname
        self.tcp_port = tcp_port
        self.discovery_port = discovery_port
        self.max_connections = max_connections
        self._native_injected = native_lan is not None
        self._allow_loopback_discovery = allow_loopback_discovery
        self._native_tcp_port = tcp_port
        self._native_discovery_port = discovery_port

        core = require_native_core("NativeLanTransportManager")
        self._native: Any = (
            native_lan
            if native_lan is not None
            else core.NativeLanTransportManager(
                local_peer_id=local_peer_id,
                local_nickname=local_nickname,
                tcp_port=tcp_port,
                discovery_port=discovery_port,
                max_connections=max_connections,
                allow_loopback_discovery=allow_loopback_discovery,
            )
        )

        self.adapter_manager = adapter_manager or NetworkAdapterManager(
            on_network_changed=self._handle_network_changed
        )
        self.server = _NativeLanServerView(self._native, port=tcp_port)
        self.discovery = _NativeLanDiscoveryView(
            self._native,
            local_peer_id=local_peer_id,
            local_nickname=local_nickname,
            listening_port=tcp_port,
            discovery_port=discovery_port,
        )
        self._default_server_start = self.server.start
        self._default_discovery_start = self.discovery.start

        # Connection registries kept for test-double injections & uniform peer views.
        self._connections: dict[str, Any] = {}
        self._peer_connections: dict[str, Any] = {}
        self._address_to_peer_key: dict[str, str] = {}
        self._is_running: bool = False
        self._state: TransportState = TransportState.OFFLINE
        self._error_message: str | None = None
        self._failed_stage: str | None = None
        self._error_code: int | None = None
        self._error_source: str | None = None
        self._lock = asyncio.Lock()
        self._background_tasks: set[asyncio.Task[Any]] = set()
        self._event_pump_task: asyncio.Task[Any] | None = None
        self.last_discovery_at: float | None = None
        self.offline_mode: bool = False

    def set_offline(self, offline: bool) -> None:
        """Enforce strict offline mode invariant."""
        self.offline_mode = offline
        if offline:
            self._is_running = False
            self._set_state(TransportState.OFFLINE)

    @property
    def transport_type(self) -> TransportType:
        return TransportType.LAN

    @property
    def state(self) -> TransportState:
        return self._state

    @property
    def is_running(self) -> bool:
        return self._is_running

    @property
    def connected_peers(self) -> list[str]:
        peers: list[str] = []
        seen_addrs: set[str] = set()
        seen_conns: set[Any] = set()
        for addr in self._native.connected_peers():
            if addr not in seen_addrs:
                seen_addrs.add(addr)
                peers.append(addr)
        for addr, conn in self._connections.items():
            if conn.is_ready and conn not in seen_conns and addr not in seen_addrs:
                seen_conns.add(conn)
                seen_addrs.add(addr)
                peers.append(addr)
        return peers

    @property
    def discovered_peers(self) -> dict[str, LANDiscoveredPeer]:
        return self.discovery.discovered_peers

    @property
    def is_scanning(self) -> bool:
        return self.discovery.is_running and self.discovery.is_listening

    def _set_state(self, new_state: TransportState) -> None:
        if self._state != new_state:
            self._state = new_state
            if self.on_state_changed:
                with contextlib.suppress(Exception):
                    self.on_state_changed(new_state)

    def _handle_peer_discovered(self, peer: LANDiscoveredPeer) -> None:
        self.last_discovery_at = time.time()
        if self._state == TransportState.SCANNING:
            self._set_state(TransportState.PEER_FOUND)
        if self.on_peer_discovered:
            self.on_peer_discovered(peer)

    def _spawn_task(self, coro: Any) -> asyncio.Task[Any]:
        task = asyncio.create_task(coro)
        self._background_tasks.add(task)

        def _task_done(completed: asyncio.Task[Any]) -> None:
            self._background_tasks.discard(completed)
            if completed.cancelled():
                return
            error = completed.exception()
            if error is not None:
                logger.error(
                    "LAN transport background task failed",
                    exc_info=(type(error), error, error.__traceback__),
                )

        task.add_done_callback(_task_done)
        return task

    def _uses_unpatched_native_lifecycle(self) -> bool:
        return (
            self.server.start == self._default_server_start
            and self.discovery.start == self._default_discovery_start
        )

    def _start_event_pump(self) -> None:
        if self._event_pump_task is None or self._event_pump_task.done():
            self._event_pump_task = asyncio.create_task(
                self._native_event_pump(), name="native-lan-event-pump"
            )

    async def _stop_event_pump(self) -> None:
        task = self._event_pump_task
        self._event_pump_task = None
        if task is not None:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task

    async def _native_event_pump(self) -> None:
        """Drain bounded native Rust/Tokio LAN events without blocking the UI loop.

        Exceptions during individual event dispatch or transient drain calls are
        isolated per iteration so the LAN event pump never silently dies.
        """
        try:
            while self._is_running:
                try:
                    events = self._native.drain_events(128)
                except Exception as exc:
                    logger.error(
                        "Native LAN drain_events error (continuing pump): %s",
                        exc,
                        exc_info=True,
                    )
                    await asyncio.sleep(_NATIVE_EVENT_POLL_INTERVAL_SECONDS)
                    continue
                for event_type, peer_address, detail_json, payload in events:
                    try:
                        self._dispatch_native_event(
                            event_type, peer_address, detail_json, payload
                        )
                    except Exception as exc:
                        logger.error(
                            "Unhandled error dispatching native LAN event %s (%s): %s",
                            event_type,
                            peer_address,
                            exc,
                            exc_info=True,
                        )
                if not events:
                    await asyncio.sleep(_NATIVE_EVENT_POLL_INTERVAL_SECONDS)
        except asyncio.CancelledError:
            pass

    def _drain_native_events_now(self) -> None:
        """Synchronously drain currently queued native events."""
        events = self._native.drain_events(128)
        for event_type, peer_address, detail_json, payload in events:
            try:
                self._dispatch_native_event(
                    event_type, peer_address, detail_json, payload
                )
            except Exception as exc:
                logger.error(
                    "Unhandled error dispatching native LAN event %s (%s): %s",
                    event_type,
                    peer_address,
                    exc,
                    exc_info=True,
                )

    def _dispatch_native_event(
        self,
        event_type: str,
        peer_address: str,
        detail_json: str,
        payload: bytes | None,
    ) -> None:
        detail: dict[str, Any] = {}
        if detail_json and detail_json != "{}":
            with contextlib.suppress(Exception):
                parsed = json.loads(detail_json)
                if isinstance(parsed, dict):
                    detail = parsed

        if event_type in ("peer_discovered", "peer_updated"):
            peer = LANDiscoveredPeer(
                address=str(detail.get("address") or peer_address),
                ip=str(detail.get("ip") or peer_address.split(":", 1)[0]),
                port=int(detail.get("port") or 0),
                peer_id=str(detail.get("peer_id") or ""),
                nickname=str(detail.get("nickname") or "Anonymous"),
                ssid=str(detail.get("ssid") or ""),
                instance_id=str(detail.get("instance_id") or ""),
                last_seen=float(detail.get("last_seen") or time.time()),
            )
            self._handle_peer_discovered(peer)

        elif event_type == "peer_lost":
            lost_addr = str(detail.get("address") or peer_address)
            self.discovery._discovered_peers.pop(lost_addr, None)
            if (
                self._state == TransportState.PEER_FOUND
                and not self.connected_peers
                and not self.discovered_peers
            ):
                self._set_state(
                    TransportState.SCANNING
                    if self.discovery.is_running
                    else TransportState.READY
                )

        elif event_type == "discovery_stopped":
            self.discovery._is_running = False
            self.discovery._discovered_peers.clear()
            if (
                self._is_running
                and not self.connected_peers
                and self._state in (TransportState.SCANNING, TransportState.PEER_FOUND)
            ):
                self._set_state(TransportState.READY)

        elif event_type == "connection_established":
            is_inbound = bool(detail.get("inbound", False))
            handle = self._get_or_create_native_handle(
                peer_address, is_inbound=is_inbound
            )
            peer_key = self._get_peer_key(peer_address)
            self._connections[peer_address] = handle
            self._peer_connections[peer_key] = handle
            self._address_to_peer_key[peer_address] = peer_key
            self._set_state(TransportState.CONNECTED)
            if self.on_peer_connected:
                with contextlib.suppress(Exception):
                    self.on_peer_connected(peer_address)

        elif event_type == "peer_disconnected":
            self._handle_peer_disconnected(peer_address)

        elif event_type == "message_received" and payload is not None:
            try:
                packet = decode_packet(bytes(payload))
                self._handle_packet_received(packet, peer_address)
            except PacketDecodingError as exc:
                logger.warning(
                    "Native LAN packet decode error from %s: %s", peer_address, exc
                )
            except Exception as exc:
                logger.error(
                    "Unhandled error dispatching LAN packet from %s: %s",
                    peer_address,
                    exc,
                    exc_info=True,
                )

        elif event_type == "transport_error":
            msg = str(detail.get("message") or "Native LAN transport error")
            stage = str(detail.get("stage") or "native_lan")
            self._error_message = msg
            self._failed_stage = stage
            logger.warning("Native LAN transport error (%s): %s", stage, msg)

        elif event_type == "rate_limit_triggered":
            logger.debug(
                "LAN discovery rate limit triggered for %s",
                detail.get("source_ip") or peer_address,
            )

        elif event_type == "network_interface_changed":
            logger.info(
                "Native LAN interface transition detected: iface=%s ip=%s targets=%s",
                detail.get("interface"),
                detail.get("ip"),
                detail.get("broadcast_targets"),
            )

    def _get_peer_key(self, address: str, peer_id: str | None = None) -> str:
        """Resolve a canonical peer key for deduplication."""
        if peer_id:
            return f"peer:{peer_id.lower()}"

        disc_peer = self.discovery.discovered_peers.get(address)
        if disc_peer and disc_peer.peer_id:
            return f"peer:{disc_peer.peer_id.lower()}"

        ip = address.split(":", 1)[0] if ":" in address else address
        if not ip.startswith("127."):
            for p in self.discovery.discovered_peers.values():
                if p.ip == ip and p.peer_id:
                    return f"peer:{p.peer_id.lower()}"
            return f"ip:{ip}"

        return f"addr:{address}"

    def _get_remote_id(self, peer_key: str, address: str) -> str:
        if peer_key.startswith("peer:"):
            return peer_key[5:]
        return address

    def _should_keep_outbound(self, remote_id: str, remote_addr: str) -> bool:
        """Deterministically determine whether local node keeps outbound connection."""
        local_id = self.local_peer_id.lower() if self.local_peer_id else ""
        if local_id and remote_id and local_id != remote_id:
            if HAS_NATIVE_CORE and hasattr(_core, "arbitrate_simultaneous_connection"):
                return (
                    _core.arbitrate_simultaneous_connection(local_id, remote_id)
                    == "keep_outbound"
                )
            return local_id < remote_id.lower()
        local_port = self.server.bound_port
        local_ip = self.adapter_manager.current_info.local_ip or "0.0.0.0"
        local_endpoint = f"{local_ip}:{local_port}"
        return local_endpoint < remote_addr

    def _get_or_create_native_handle(
        self, peer_address: str, *, is_inbound: bool
    ) -> _NativeLANConnectionHandle:
        """Return the canonical handle for a native peer address without duplicates."""
        existing = self._connections.get(peer_address)
        if isinstance(existing, _NativeLANConnectionHandle):
            existing.is_inbound = is_inbound
            return existing
        return _NativeLANConnectionHandle(
            peer_address=peer_address,
            native=self._native,
            is_inbound=is_inbound,
        )

    def _find_existing_connection(self, address: str) -> Any | None:
        """Find an existing active connection (native or test-injected)."""
        conn = self._connections.get(address)
        if conn and conn.is_ready:
            return conn

        peer_key = self._get_peer_key(address)
        conn = self._peer_connections.get(peer_key)
        if conn and conn.is_ready:
            return conn

        ip = address.split(":", 1)[0] if ":" in address else address
        if not ip.startswith("127."):
            for c in list(self._connections.values()):
                if not c.is_ready:
                    continue
                c_ip = (
                    c.peer_address.split(":", 1)[0]
                    if ":" in c.peer_address
                    else c.peer_address
                )
                if c_ip == ip:
                    return c

        # Check native Rust connection list directly
        for native_addr in self._native.connected_peers():
            if native_addr == address or (
                not ip.startswith("127.") and native_addr.split(":", 1)[0] == ip
            ):
                return self._get_or_create_native_handle(
                    native_addr,
                    is_inbound=bool(self._native.is_inbound_connection(native_addr)),
                )

        return None

    def _remove_connection_references(self, conn: Any) -> None:
        to_remove = [k for k, v in self._connections.items() if v is conn]
        for k in to_remove:
            self._connections.pop(k, None)
            self._address_to_peer_key.pop(k, None)
        peer_keys_to_remove = [
            k for k, v in self._peer_connections.items() if v is conn
        ]
        for k in peer_keys_to_remove:
            self._peer_connections.pop(k, None)

    def _handle_inbound_connection(self, connection: LANConnection) -> None:
        """Wire up callbacks for an injected/mock inbound TCP peer connection."""
        if len(self._connections) >= self.max_connections:
            self._spawn_task(connection.close())
            return

        peer_key = self._get_peer_key(connection.peer_address)
        existing = self._find_existing_connection(connection.peer_address)
        if (
            existing
            and existing.is_ready
            and existing is not connection
            and existing.peer_address != connection.peer_address
        ):
            if existing.is_inbound:
                self._spawn_task(connection.close())
                return
            remote_id = self._get_remote_id(peer_key, connection.peer_address)
            if self._should_keep_outbound(remote_id, connection.peer_address):
                self._spawn_task(connection.close())
                return
            self._spawn_task(existing.close())
            self._remove_connection_references(existing)

        connection.on_packet_received = self._handle_packet_received
        server_disconnected = connection.on_disconnected

        def handle_disconnected(peer_address: str) -> None:
            try:
                if server_disconnected:
                    server_disconnected(peer_address)
            finally:
                self._handle_peer_disconnected(peer_address)

        connection.on_disconnected = handle_disconnected
        self._connections[connection.peer_address] = connection
        self._peer_connections[peer_key] = connection
        self._address_to_peer_key[connection.peer_address] = peer_key

        self._set_state(TransportState.CONNECTED)
        if self.on_peer_connected:
            self.on_peer_connected(connection.peer_address)

    def is_inbound_connection(self, peer_address: str) -> bool:
        if self._native.is_inbound_connection(peer_address):
            return True
        connection = self._connections.get(peer_address)
        return connection is not None and bool(connection.is_inbound)

    def _handle_peer_disconnected(self, peer_address: str) -> None:
        conn = self._connections.get(peer_address)
        if conn:
            self._remove_connection_references(conn)
        else:
            self._connections.pop(peer_address, None)
            self._address_to_peer_key.pop(peer_address, None)

        if not self.connected_peers:
            self._set_state(
                TransportState.SCANNING
                if self.discovery.is_running
                else TransportState.READY
            )
        if self.on_peer_disconnected:
            self.on_peer_disconnected(peer_address)

    def _handle_packet_received(self, packet: BitchatPacket, peer_address: str) -> None:
        sender_id_hex = packet.sender_id.hex()
        conn = self._connections.get(peer_address)
        if conn:
            conn.peer_id = sender_id_hex
        peer_key = f"peer:{sender_id_hex.lower()}"
        self._address_to_peer_key[peer_address] = peer_key

        existing = self._peer_connections.get(peer_key)
        if (
            existing
            and existing is not conn
            and existing.is_ready
            and conn
            and conn.is_ready
            and existing.peer_address != conn.peer_address
        ):
            if self._should_keep_outbound(sender_id_hex, peer_address):
                to_keep = existing if not existing.is_inbound else conn
                to_drop = conn if not existing.is_inbound else existing
            else:
                to_keep = existing if existing.is_inbound else conn
                to_drop = conn if existing.is_inbound else existing

            if to_drop is not to_keep:
                self._spawn_task(to_drop.close())
                self._remove_connection_references(to_drop)
                self._peer_connections[peer_key] = to_keep
        elif conn and conn.is_ready:
            self._peer_connections[peer_key] = conn

        if self.on_packet_received:
            self.on_packet_received(packet, peer_address)

    def _handle_network_changed(self, info: NetworkInfo) -> None:
        if self.offline_mode or (
            not self._is_running and self._state == TransportState.OFFLINE
        ):
            return

        self.adapter_manager._current_info = info
        logger.info(
            "LANTransport network change: status=%s, interface=%s, ip=%s",
            info.status,
            info.interface,
            info.local_ip,
        )
        self.discovery.ssid = (
            info.ssid if info.ssid and info.ssid.lower() != "unavailable" else ""
        )
        if not info.is_connected:
            self._set_state(TransportState.UNAVAILABLE)
            self._error_message = "Local network is disconnected."
            self.report_error("network_change", self._error_message)
            self._spawn_task(self._pause_lan_services())
        else:
            if (
                not self.offline_mode
                and self._is_running
                and self._state in (TransportState.UNAVAILABLE, TransportState.ERROR)
            ):
                self._spawn_task(self._resume_lan_services())
            elif not self.offline_mode:
                self._spawn_task(asyncio.to_thread(self._native.refresh_interfaces))
                if self.on_state_changed:
                    with contextlib.suppress(Exception):
                        self.on_state_changed(self._state)

    def is_available(self) -> bool:
        if not self.adapter_manager.current_info.is_connected:
            return False
        return self._state not in (
            TransportState.UNAVAILABLE,
            TransportState.DISABLED,
            TransportState.ERROR,
            TransportState.OFFLINE,
        )

    async def _pause_lan_services(self) -> None:
        async with self._lock:
            if self.adapter_manager.current_info.is_connected:
                return
            await self._stop_event_pump()
            active_addrs = list(self.connected_peers)
            self._connections.clear()
            self._peer_connections.clear()
            self._address_to_peer_key.clear()

            for label, stop in (
                ("UDP discovery", self.discovery.stop),
                ("TCP server", self.server.stop),
            ):
                try:
                    await stop()
                except Exception as exc:
                    logger.warning(
                        "Failed to stop LAN %s after disconnect: %s", label, exc
                    )

            self.last_discovery_at = None
            for addr in active_addrs:
                if addr and self.on_peer_disconnected:
                    with contextlib.suppress(Exception):
                        self.on_peer_disconnected(addr)

    async def _resume_lan_services(self) -> None:
        async with self._lock:
            if (
                self.offline_mode
                or not self._is_running
                or self._state == TransportState.OFFLINE
            ):
                return
            if not self.adapter_manager.current_info.is_connected:
                return
            try:
                if self._uses_unpatched_native_lifecycle():
                    await asyncio.to_thread(self._native.start)
                else:
                    if not self.server.is_listening:
                        await self.server.start()
                        self.discovery.update_listening_port(self.server.bound_port)
                    if not self.discovery.is_running:
                        await self.discovery.start()
                self._start_event_pump()
                self._is_running = True
                self._error_message = None
                self._set_state(TransportState.SCANNING)
            except Exception as exc:
                self._set_state(TransportState.ERROR)
                self._error_message = f"LAN recovery failed: {_clean_native_error(exc)}"
                self.report_error(
                    "network_recovery",
                    self._error_message,
                    stage="network_recovery",
                    original_error=exc,
                    native_error_code=getattr(exc, "winerror", None)
                    or getattr(exc, "errno", None),
                )

    async def _release_partial_start(self) -> None:
        await self._stop_event_pump()
        for label, stop in (
            ("discovery", self.discovery.stop),
            ("TCP server", self.server.stop),
        ):
            try:
                await stop()
            except Exception as exc:
                logger.warning(
                    "Failed releasing LAN %s after failed start: %s", label, exc
                )

    async def start(self) -> None:
        """Start native Rust/Tokio LAN TCP listener, UDP discovery, and monitor."""
        async with self._lock:
            if self.offline_mode:
                raise RuntimeError("Cannot start LAN transport: offline mode is active")
            if self._is_running:
                return

            self._is_running = True
            self._set_state(TransportState.CHECKING)
            self._error_message = None
            self._failed_stage = None
            self._error_code = None
            self._error_source = None

            log_transport_diagnostic(
                operation="lan_transport_start",
                stage="init",
                result="STARTING",
                requested_transport="lan",
                details="Starting authoritative native Rust/Tokio LAN transport",
            )

            info = await self.adapter_manager.refresh_async()
            self.discovery.ssid = (
                info.ssid if info.ssid and info.ssid.lower() != "unavailable" else ""
            )

            if not info.is_connected:
                await self.adapter_manager.start_monitoring(
                    listening_port=0,
                    discovery_active=False,
                    refresh=False,
                )
                self._is_running = False
                self._set_state(TransportState.UNAVAILABLE)
                self._error_message = "Local network is disconnected."
                self._failed_stage = "network_interface_check"
                self._error_source = "NetworkAdapterManager"
                self.report_error(
                    "network_interface_check",
                    self._error_message,
                    stage=self._failed_stage,
                )
                raise RuntimeError(self._error_message)

            if not self._native_injected and (
                self.server.port != self._native_tcp_port
                or self.discovery.discovery_port != self._native_discovery_port
            ):
                core = require_native_core("NativeLanTransportManager")
                new_tcp_port = int(self.server.port)
                new_udp_port = int(self.discovery.discovery_port)
                self._native = core.NativeLanTransportManager(
                    local_peer_id=self.local_peer_id,
                    local_nickname=self.local_nickname,
                    tcp_port=new_tcp_port,
                    discovery_port=new_udp_port,
                    max_connections=self.max_connections,
                    allow_loopback_discovery=self._allow_loopback_discovery,
                )
                self._native_tcp_port = new_tcp_port
                self._native_discovery_port = new_udp_port
                self.server._native = self._native
                self.discovery._native = self._native
                self.discovery.ssid = self.discovery.ssid
                self.discovery.broadcast_interval = self.discovery.broadcast_interval

            if self._uses_unpatched_native_lifecycle():
                try:
                    bound_tcp, bound_udp = await asyncio.to_thread(self._native.start)
                    self.server._is_listening = True
                    self.server._bound_port = int(bound_tcp)
                    self.discovery._is_running = True
                    self.discovery.update_listening_port(int(bound_tcp))
                    log_transport_diagnostic(
                        operation="lan_transport_start",
                        stage="native_tokio_start",
                        result="SUCCESS",
                        requested_transport="lan",
                        details=(
                            f"Native Tokio LAN active: TCP {bound_tcp}, UDP {bound_udp}"
                        ),
                    )
                except Exception as exc:
                    self._is_running = False
                    cleaned = _clean_native_error(exc)
                    stage = (
                        "udp_discovery_start"
                        if "udp" in cleaned.lower()
                        else "tcp_server_listen"
                    )
                    self._failed_stage = stage
                    self._error_code = getattr(exc, "winerror", None) or getattr(
                        exc, "errno", None
                    )
                    self._error_source = "NativeLanTransportManager.start"
                    await self._release_partial_start()
                    self._set_state(TransportState.ERROR)
                    self._error_message = (
                        f"LAN discovery failed: {cleaned}"
                        if stage == "udp_discovery_start"
                        else f"LAN server failed: {cleaned}"
                    )
                    self.report_error(
                        stage,
                        self._error_message,
                        stage=stage,
                        original_error=exc,
                        native_error_code=self._error_code,
                    )
                    raise RuntimeError(self._error_message) from exc
            else:
                try:
                    await self.server.start()
                    self.discovery.update_listening_port(self.server.bound_port)
                except Exception as exc:
                    self._is_running = False
                    self._failed_stage = "tcp_server_listen"
                    self._error_code = getattr(exc, "winerror", None) or getattr(
                        exc, "errno", None
                    )
                    self._error_source = "LANServer.start"
                    await self._release_partial_start()
                    self._set_state(TransportState.ERROR)
                    self._error_message = f"LAN server failed: {exc}"
                    self.report_error(
                        "tcp_server_listen",
                        self._error_message,
                        stage=self._failed_stage,
                        original_error=exc,
                        native_error_code=self._error_code,
                    )
                    raise RuntimeError(self._error_message) from exc

                try:
                    await self.discovery.start()
                except Exception as exc:
                    self._is_running = False
                    self._failed_stage = "udp_discovery_start"
                    self._error_code = getattr(exc, "winerror", None) or getattr(
                        exc, "errno", None
                    )
                    self._error_source = "LANDiscovery.start"
                    await self._release_partial_start()
                    self._set_state(TransportState.ERROR)
                    self._error_message = f"LAN discovery failed: {exc}"
                    self.report_error(
                        "udp_discovery_start",
                        self._error_message,
                        stage=self._failed_stage,
                        original_error=exc,
                        native_error_code=self._error_code,
                    )
                    raise RuntimeError(self._error_message) from exc

            self._start_event_pump()
            await self.adapter_manager.start_monitoring(
                listening_port=self.server.bound_port,
                discovery_active=True,
                refresh=False,
            )
            self._set_state(TransportState.SCANNING)
            log_transport_diagnostic(
                operation="lan_transport_start",
                stage="start_complete",
                result="SUCCESS",
                requested_transport="lan",
                active_transport="lan",
                details=f"Native Tokio LAN bound on TCP {self.server.bound_port}",
            )

    async def stop(self) -> None:
        """Cleanly stop native Rust/Tokio LAN runtime, tasks, and connections."""
        async with self._lock:
            self._is_running = False
            self._set_state(TransportState.OFFLINE)
            self._error_message = None

            await self._stop_event_pump()

            bg_tasks = list(self._background_tasks)
            for task in bg_tasks:
                task.cancel()
            if bg_tasks:
                await asyncio.gather(*bg_tasks, return_exceptions=True)
            self._background_tasks.clear()

            await self.adapter_manager.stop_monitoring()
            await self.discovery.stop()
            await self.server.stop()

            conns = list(set(self._connections.values()))
            self._connections.clear()
            self._peer_connections.clear()
            self._address_to_peer_key.clear()

        for conn in conns:
            if not isinstance(conn, _NativeLANConnectionHandle):
                with contextlib.suppress(Exception):
                    await conn.close()

    async def start_discovery(self) -> None:
        if self.offline_mode:
            raise RuntimeError("Cannot start discovery: offline mode is active")
        await self.discovery.start()
        self._set_state(TransportState.SCANNING)

    async def stop_discovery(self) -> None:
        await self.discovery.stop()
        if self._state in (TransportState.SCANNING, TransportState.PEER_FOUND):
            self._set_state(TransportState.READY)

    async def connect_peer(self, address: str, timeout: float = 10.0) -> Any:
        """Connect to peer at 'ip:port' via native Rust/Tokio TCP or reuse link."""
        try:
            parts = address.split(":", 1)
            target_ip = parts[0].strip()
            target_port = int(parts[1]) if len(parts) > 1 else self.server.bound_port
            if (
                self.server.bound_port
                and target_port == self.server.bound_port
                and is_local_ip(target_ip)
            ):
                raise ValueError(
                    f"Cannot connect to local listening endpoint: {address}"
                )
        except ValueError:
            raise
        except Exception:
            pass

        if self.offline_mode or self._state in (
            TransportState.UNAVAILABLE,
            TransportState.DISABLED,
            TransportState.ERROR,
        ):
            raise RuntimeError("Connection failed: transport unavailable")

        # Reuse existing active connection (native or test-injected)
        existing = self._find_existing_connection(address)
        if existing and existing.is_ready:
            self._set_state(TransportState.CONNECTED)
            async with self._lock:
                self._connections[address] = existing
                peer_key = self._get_peer_key(address)
                self._peer_connections[peer_key] = existing
                self._address_to_peer_key[address] = peer_key
            return existing

        if len(self._connections) >= self.max_connections:
            self._set_state(
                TransportState.CONNECTED if self._connections else TransportState.READY
            )
            raise RuntimeError("Maximum LAN connection limit reached")

        if self._state == TransportState.OFFLINE and not self._native.is_running():
            raise RuntimeError("Connection failed: transport unavailable")

        self._set_state(TransportState.CONNECTING)
        try:
            resolved_addr = await asyncio.to_thread(
                self._native.connect_peer, address, int(max(0.1, timeout) * 1000)
            )
            resolved_str = str(resolved_addr)
            is_inbound = bool(self._native.is_inbound_connection(resolved_str))
            async with self._lock:
                handle = self._get_or_create_native_handle(
                    resolved_str, is_inbound=is_inbound
                )
                self._connections[resolved_str] = handle
                peer_key = self._address_to_peer_key.get(
                    resolved_str
                ) or self._get_peer_key(resolved_str)
                self._peer_connections[peer_key] = handle
                self._address_to_peer_key[resolved_str] = peer_key
            self._drain_native_events_now()
            self._set_state(TransportState.CONNECTED)
            return handle
        except Exception as exc:
            self._set_state(
                TransportState.SCANNING
                if self.discovery.is_running
                else TransportState.READY
            )
            cleaned = _clean_native_error(exc)
            raise RuntimeError(cleaned or format_connection_failure(exc)) from exc

    async def disconnect_peer(self, address: str) -> None:
        async with self._lock:
            conn = self._connections.get(address)
            if conn:
                self._remove_connection_references(conn)
        disconnected_native = await asyncio.to_thread(
            self._native.disconnect_peer, address
        )
        if conn and not isinstance(conn, _NativeLANConnectionHandle):
            await conn.close()
        if disconnected_native:
            self._drain_native_events_now()
        if not self.connected_peers:
            self._set_state(
                TransportState.SCANNING
                if self.discovery.is_running
                else TransportState.READY
            )

    async def send_to_peer(self, address: str, packet: BitchatPacket) -> None:
        if self.offline_mode:
            raise RuntimeError("Cannot transmit packet: offline mode is active")
        conn = self._connections.get(address) or self._find_existing_connection(address)
        if conn is None or not conn.is_ready:
            conn = await self.connect_peer(address)
        await conn.send_packet(packet)

    async def broadcast_packet(
        self, packet: BitchatPacket, exclude_address: str | None = None
    ) -> None:
        if self.offline_mode:
            return
        encoded = encode_packet(packet, add_padding=False)
        if self._native.connected_peers():
            # Native broadcast_payload uses non-blocking bounded try_send; call directly
            # without paying asyncio.to_thread dispatch latency per broadcast packet.
            self._native.broadcast_payload(encoded, exclude_address)

        # Also dispatch to any test-injected non-native mock connections
        tasks = []
        sent_connections: set[Any] = set()
        sent_peer_keys: set[str] = set()
        for addr, conn in list(self._connections.items()):
            if isinstance(conn, _NativeLANConnectionHandle):
                continue
            if not conn.is_ready or conn in sent_connections:
                continue
            if exclude_address is not None and (
                addr == exclude_address
                or getattr(conn, "peer_address", "") == exclude_address
            ):
                continue
            peer_key = self._address_to_peer_key.get(addr) or self._get_peer_key(
                conn.peer_address
            )
            if peer_key in sent_peer_keys:
                continue
            sent_peer_keys.add(peer_key)
            sent_connections.add(conn)
            tasks.append(conn.send_packet(packet))

        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

    def update_identity(self, peer_id_hex: str, nickname: str) -> None:
        self.local_peer_id = peer_id_hex
        self.local_nickname = nickname
        self.discovery.update_identity(peer_id_hex, nickname)

    def resolve_peer_id_to_address(self, target: str) -> str | None:
        clean = target.strip().lstrip("@").lower()
        if ":" in clean:
            parts = clean.split(":")
            if len(parts) == 2 and parts[1].isdigit():
                return clean
        for addr, peer in self.discovery.discovered_peers.items():
            if peer.peer_id and (
                peer.peer_id.lower() == clean or peer.peer_id.lower().startswith(clean)
            ):
                return addr
            if peer.nickname and (
                peer.nickname.lower() == clean or clean in peer.nickname.lower()
            ):
                return addr
        return None

    def get_telemetry(self) -> dict[str, Any]:
        """Return OS connectivity and live native Rust/Tokio LAN telemetry."""
        info = self.adapter_manager.current_info
        native_telem = dict(self._native.get_telemetry())

        listening = self.server.is_listening and self.server.bound_port > 0
        discovery_listening = self.discovery.is_listening
        discovery_broadcasting = self.discovery.is_broadcasting
        selected_ip = native_telem.get("selected_ip") or info.local_ip or ""
        local_address = (
            f"{selected_ip}:{self.server.bound_port}"
            if listening and selected_ip
            else None
        )
        broadcast_targets = list(native_telem.get("broadcast_targets") or [])
        primary_broadcast = (
            broadcast_targets[0] if broadcast_targets else "255.255.255.255"
        )
        last_disc = native_telem.get("last_peer_discovery_at") or self.last_discovery_at

        return {
            "transport": "lan",
            "runtime": native_telem.get("runtime", "rust_tokio"),
            "state": self._state.value,
            "engine_state": native_telem.get("engine_state", self._state.value),
            "status_summary": native_telem.get("status_summary", "LAN: Stopped"),
            "status": info.status,
            "interface": info.interface,
            "ssid": info.ssid or "Unavailable",
            "local_ip": selected_ip or "Unavailable",
            "selected_interface": native_telem.get(
                "selected_interface", info.interface_name
            ),
            "selected_interface_description": native_telem.get(
                "selected_interface_description", info.interface_description
            ),
            "selected_ip": selected_ip or "Unavailable",
            "selected_prefix_len": native_telem.get("selected_prefix_len"),
            "selected_reason": native_telem.get("selected_reason", ""),
            "interface_name": info.interface_name,
            "interface_state": info.interface_state,
            "ipv4_addresses": info.ipv4_addresses,
            "ipv6_addresses": info.ipv6_addresses,
            "subnet_prefixes": info.subnet_prefixes,
            "default_gateway": info.default_gateway,
            "dns_servers": info.dns_servers,
            "default_route_interface": info.default_route_interface,
            "interfaces": info.interfaces,
            "tcp_bind_address": native_telem.get("tcp_bind_address", ""),
            "udp_bind_address": native_telem.get("udp_bind_address", ""),
            "listening_address": local_address,
            "advertised_address": local_address,
            "listening_port": self.server.bound_port if listening else None,
            "discovery_port": self.discovery.discovery_port,
            "discovery": "Active" if discovery_listening else "Stopped",
            "udp_listener_active": discovery_listening,
            "tcp_listener_active": listening,
            "discovery_listening": discovery_listening,
            "discovery_broadcasting": discovery_broadcasting,
            "discovery_last_error": self.discovery.last_error,
            "last_broadcast_at": native_telem.get("last_successful_beacon_at"),
            "last_successful_beacon_at": native_telem.get("last_successful_beacon_at"),
            "listening": "Active" if listening else "Stopped",
            "broadcast_address": primary_broadcast,
            "broadcast_targets": broadcast_targets,
            "outbound_beacons_sent": int(native_telem.get("outbound_beacons_sent", 0)),
            "outbound_sends_succeeded": int(
                native_telem.get("outbound_sends_succeeded", 0)
            ),
            "outbound_sends_failed": int(native_telem.get("outbound_sends_failed", 0)),
            "last_send_error": native_telem.get("last_send_error"),
            "inbound_datagrams": int(native_telem.get("inbound_datagrams", 0)),
            "valid_discovery_packets": int(
                native_telem.get("valid_discovery_packets", 0)
            ),
            "invalid_or_rejected_packets": int(
                native_telem.get("invalid_or_rejected_packets", 0)
            ),
            "self_beacons_ignored": int(native_telem.get("self_beacons_ignored", 0)),
            "rejection_reasons": dict(native_telem.get("rejection_reasons") or {}),
            "rate_limit_events": int(native_telem.get("rate_limit_events", 0)),
            "dropped_events": int(native_telem.get("dropped_events", 0)),
            "tcp_connections_accepted": int(
                native_telem.get("tcp_connections_accepted", 0)
            ),
            "tcp_connections_initiated": int(
                native_telem.get("tcp_connections_initiated", 0)
            ),
            "tcp_frames_received": int(native_telem.get("tcp_frames_received", 0)),
            "tcp_frames_sent": int(native_telem.get("tcp_frames_sent", 0)),
            "tcp_framing_errors": int(native_telem.get("tcp_framing_errors", 0)),
            "discovered_peers_count": len(self.discovered_peers),
            "connected_peers_count": len(self.connected_peers),
            "connected_peers": self.connected_peers,
            "discovered_peers": self.discovered_peers,
            "last_discovery_at": last_disc,
            "last_peer_discovery_at": last_disc,
            "error_message": self._error_message or native_telem.get("last_error"),
            "failed_stage": self._failed_stage,
            "error_code": self._error_code,
            "error_source": self._error_source,
        }
