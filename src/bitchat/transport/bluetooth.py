"""Bluetooth Low Energy transport adapter implementing BaseTransport."""

from __future__ import annotations

import asyncio
import contextlib
import logging
import os
import sys
import time
from typing import TYPE_CHECKING, Any

from bitchat._native import HAS_NATIVE_CORE, _core
from bitchat.ble.models import BLEState, DiscoveredPeer
from bitchat.exceptions import FragmentationError, PacketDecodingError
from bitchat.logging import log_transport_diagnostic
from bitchat.platform.detection import PlatformKind, detect_platform
from bitchat.protocol.constants import (
    BITCHAT_CHARACTERISTIC_UUID,
    BITCHAT_SERVICE_UUID,
    MessageType,
)
from bitchat.protocol.decoder import decode_packet
from bitchat.protocol.encoder import encode_packet
from bitchat.protocol.fragmentation import fragment_encoded_packet, should_fragment
from bitchat.protocol.reassembly import FragmentReassembler
from bitchat.transport.base import (
    BaseTransport,
    TransportState,
    TransportType,
    format_connection_failure,
)

if TYPE_CHECKING:
    from bitchat.ble.adapter import AdapterInfo
    from bitchat.ble.manager import BLEManager
    from bitchat.ble.server import BLEServer
    from bitchat.protocol.packet import BitchatPacket

logger = logging.getLogger(__name__)

_BLE_STATE_MAP: dict[BLEState, TransportState] = {
    BLEState.OFFLINE: TransportState.OFFLINE,
    BLEState.CHECKING: TransportState.CHECKING,
    BLEState.READY: TransportState.READY,
    BLEState.SCANNING: TransportState.SCANNING,
    BLEState.PEER_FOUND: TransportState.PEER_FOUND,
    BLEState.CONNECTING: TransportState.CONNECTING,
    BLEState.CONNECTED: TransportState.CONNECTED,
    BLEState.ERROR: TransportState.ERROR,
    BLEState.BLUETOOTH_UNAVAILABLE: TransportState.UNAVAILABLE,
    BLEState.BLUETOOTH_DISABLED: TransportState.DISABLED,
}

_NATIVE_EVENT_IDLE_INTERVAL_SECONDS = 0.025
_NATIVE_RADIO_MONITOR_INTERVAL_SECONDS = 5.0


def _clean_native_error(exc: BaseException) -> str:
    """Strip internal PyO3 ``__BITCHAT_ERR__:<Type>::`` prefix for clean UI text."""
    text = str(exc)
    if text.startswith("__BITCHAT_ERR__:") and "::" in text:
        return text.split("::", 1)[1].strip()
    return text.strip()


def _has_fake_platform_ble_modules() -> bool:
    """Return True when unit tests installed in-memory fake WinRT/BlueZ modules."""
    for mod_name in (
        "winrt.windows.devices.bluetooth",
        "dbus_fast.aio",
    ):
        mod = sys.modules.get(mod_name)
        if mod is not None and not getattr(mod, "__file__", None):
            return True
    return False


class BluetoothTransport(BaseTransport):
    """Authoritative Bluetooth Low Energy transport.

    On platforms where BitChat's native Rust BLE backend is implemented
    (Windows WinRT and Linux BlueZ D-Bus), all BLE lifecycle operations
    (adapter probing, central scanning, GATT peripheral hosting, outbound
    connections, reads/writes, notifications, event draining, telemetry, and
    shutdown) delegate directly to the single authoritative
    ``NativeBleTransportManager`` instance without starting a competing Python
    BLE stack.

    Legacy Python ``BLEManager`` / ``BLEServer`` paths are retained only for
    platforms without a native Rust runtime (e.g. macOS Bleak Central bridge)
    and explicit test-double injections.
    """

    def __init__(
        self,
        ble_manager: BLEManager,
        ble_server: BLEServer,
        inter_fragment_delay: float = 0.02,
        *,
        local_peer_id: str = "",
        local_nickname: str = "",
        native_ble: Any | None = None,
    ) -> None:
        super().__init__()
        self.ble_manager = ble_manager
        self.ble_server = ble_server
        self.inter_fragment_delay = inter_fragment_delay
        self._local_peer_id: str = local_peer_id
        self._local_nickname: str = local_nickname
        self._is_running: bool = False
        self._state: TransportState = TransportState.OFFLINE
        self._error_message: str | None = None
        self._peripheral_error_message: str | None = None
        self._central_error_message: str | None = None
        self._failed_stage: str | None = None
        self._error_code: int | None = None
        self._hresult: str | None = None
        self._error_source: str | None = None
        self._central_supported: bool = False
        self._peripheral_supported: bool = False
        self._advertisement_offload_supported: bool = False
        if self._uses_injected_test_backend():
            self._central_supported = True
            self._peripheral_supported = True
        elif self.ble_manager is not None and hasattr(
            self.ble_manager, "adapter_manager"
        ):
            mgr = self.ble_manager.adapter_manager
            adapter_info = getattr(mgr, "current_info", None)
            if adapter_info is not None:
                self._central_supported = bool(adapter_info.is_central_supported)
                self._peripheral_supported = bool(adapter_info.is_peripheral_supported)
                self._advertisement_offload_supported = bool(
                    adapter_info.is_advertisement_offload_supported
                )
        self._start_lock = asyncio.Lock()
        self._refresh_lock = asyncio.Lock()
        self._halt_task: asyncio.Task[Any] | None = None
        self._native_event_task: asyncio.Task[Any] | None = None
        self._native_monitor_task: asyncio.Task[Any] | None = None

        self.server_reassembler = FragmentReassembler()
        self._central_reassembler = FragmentReassembler()
        self._server_clients: set[str] = set()
        self._native_discovered_cache: dict[str, DiscoveredPeer] = {}
        self._native_scan_started_at: float | None = None
        self._native_last_successful_scan_at: float | None = None
        self._native_runtime_used: bool = False
        self.offline_mode: bool = False
        self._last_refresh_timestamp: float = 0.0

        self._native_ble_injected: bool = native_ble is not None
        if native_ble is not None:
            self._native_ble: Any | None = native_ble
            if (local_peer_id or local_nickname) and hasattr(
                native_ble, "set_identity"
            ):
                with contextlib.suppress(Exception):
                    native_ble.set_identity(local_peer_id, local_nickname)
        elif (
            HAS_NATIVE_CORE
            and hasattr(_core, "NativeBleTransportManager")
            and not self._uses_injected_test_backend()
        ):
            self._native_ble = _core.NativeBleTransportManager(
                local_peer_id, local_nickname
            )
        else:
            self._native_ble = None

        # Wire up legacy fallback callbacks only if Python managers were supplied
        if self.ble_manager is not None:
            self.ble_manager.on_packet_received = self._handle_manager_packet
            self.ble_manager.on_peer_discovered = self._handle_peer_discovered
            self.ble_manager.on_peer_connected = self._handle_peer_connected
            self.ble_manager.on_peer_disconnected = self._handle_peer_disconnected
            self.ble_manager.on_adapter_state_changed = (
                self._handle_adapter_state_changed
            )

        if self.ble_server is not None:
            self.ble_server.on_data_received = self._handle_server_data
            self.ble_server.on_client_subscribed = self._handle_server_client_subscribed
            self.ble_server.on_client_unsubscribed = (
                self._handle_server_client_unsubscribed
            )

    def _native_matches_current_platform(self) -> bool:
        """Verify compiled native BLE backend matches the active OS platform."""
        if self._native_ble_injected:
            return True
        if self._native_ble is None or _has_fake_platform_ble_modules():
            return False
        backend = str(self._native_ble.backend_name()).lower()
        if sys.platform == "win32" and os.name == "nt":
            return "windows" in backend
        if sys.platform.startswith("linux") and os.name == "posix":
            return "linux" in backend or "bluez" in backend
        if sys.platform == "darwin" and os.name == "posix":
            return "macos" in backend or "corebluetooth" in backend
        return False

    @property
    def uses_native_runtime(self) -> bool:
        """Return True when the native Rust BLE runtime controls transport ops."""
        if self._native_ble is None or self._uses_injected_test_backend():
            return False
        if self._native_ble_injected:
            supports_fn = getattr(self._native_ble, "supports_native_runtime", None)
            if callable(supports_fn):
                return bool(supports_fn())
            return True
        if not self._native_matches_current_platform():
            return False
        supports_fn = getattr(self._native_ble, "supports_native_runtime", None)
        if callable(supports_fn):
            return bool(supports_fn())
        return sys.platform == "win32" or sys.platform.startswith("linux")

    def _uses_native_telemetry(self) -> bool:
        """Return True when diagnostics & telemetry should come from _native_ble."""
        if self._native_ble is None or self._uses_injected_test_backend():
            return False
        return self._native_ble_injected or self._native_matches_current_platform()

    def set_offline(self, offline: bool) -> None:
        """Enforce strict offline mode invariant."""
        self.offline_mode = offline
        if offline:
            self._is_running = False
            self._set_state(TransportState.OFFLINE)

    @property
    def transport_type(self) -> TransportType:
        return TransportType.BLUETOOTH

    @property
    def state(self) -> TransportState:
        return self._state

    @property
    def is_running(self) -> bool:
        return self._is_running

    @property
    def connected_peers(self) -> list[str]:
        if self.uses_native_runtime and self._native_ble is not None:
            peers: list[str] = list(self._native_ble.connected_central_peers())
            for client_addr in self._native_ble.server_clients():
                if client_addr and client_addr not in peers:
                    peers.append(client_addr)
            for client_addr in sorted(self._server_clients):
                if client_addr and client_addr not in peers:
                    peers.append(client_addr)
            return peers

        peers = list(self.ble_manager.connected_peers) if self.ble_manager else []
        if self.ble_server and self.ble_server.is_advertising:
            for client_addr in sorted(self._server_clients):
                if client_addr and client_addr not in peers:
                    peers.append(client_addr)
        return peers

    @property
    def discovered_peers(self) -> dict[str, Any]:
        if self.uses_native_runtime and self._native_ble is not None:
            result: dict[str, DiscoveredPeer] = {}
            for entry in self._native_ble.discovered_peers():
                addr, name, peer_id, rssi, uuids, last_seen, _matched = entry
                result[addr] = DiscoveredPeer(
                    address=addr,
                    name=name or None,
                    rssi=int(rssi),
                    service_uuids=tuple(uuids or ()),
                    last_seen=float(last_seen),
                    peer_id=peer_id,
                )
            for addr, cached in self._native_discovered_cache.items():
                result.setdefault(addr, cached)
            return result
        return self.ble_manager.discovered_peers if self.ble_manager else {}

    @property
    def is_scanning(self) -> bool:
        if self.uses_native_runtime and self._native_ble is not None:
            return bool(self._native_ble.is_scanning())
        if not self.ble_manager:
            return False
        return bool(self.ble_manager.scanner.is_scanning)

    def is_available(self) -> bool:
        """Return True if Bluetooth hardware is available on the system."""
        if self._uses_native_telemetry() and self._native_ble is not None:
            telem = self._native_ble.get_telemetry()
            if telem.get("native_adapter_probed", False):
                return bool(telem.get("adapter_present", False))
            if self.ble_manager is not None and hasattr(
                self.ble_manager, "adapter_manager"
            ):
                adapter = self.ble_manager.adapter_manager.current_info
                if adapter.is_available:
                    return True
            return bool(telem.get("adapter_present", False))

        if not self.ble_manager or not self.ble_server:
            return False
        adapter = self.ble_manager.adapter_manager.current_info
        if adapter.is_available:
            return True
        if self._uses_injected_test_backend():
            if (
                getattr(self.ble_manager.adapter_manager, "_custom_backend", None)
                is not None
            ):
                return adapter.is_available
            return True
        return False

    def _set_state(self, new_state: TransportState) -> None:
        if self._state != new_state:
            self._state = new_state
            if self.on_state_changed:
                with contextlib.suppress(Exception):
                    self.on_state_changed(new_state)

    def _handle_manager_packet(self, packet: BitchatPacket, peer_address: str) -> None:
        if self.on_packet_received:
            self.on_packet_received(packet, peer_address)

    def _handle_native_central_data(self, data: bytes, peer_address: str) -> None:
        """Decode and reassemble inbound GATT notification bytes from native Central."""
        try:
            packet = decode_packet(data)
        except PacketDecodingError as e:
            logger.warning(
                "Discarding malformed native BLE notification from %s: %s",
                peer_address,
                e,
            )
            return

        if packet.message_type in (
            MessageType.FragmentStart,
            MessageType.FragmentContinue,
            MessageType.FragmentEnd,
        ):
            try:
                reassembled_wire = self._central_reassembler.add_fragment_packet(packet)
            except (FragmentationError, PacketDecodingError) as e:
                logger.warning(
                    "Error reassembling native BLE fragment from %s: %s",
                    peer_address,
                    e,
                )
                return
            if reassembled_wire is not None:
                try:
                    full_packet = decode_packet(reassembled_wire)
                    if self.on_packet_received:
                        self.on_packet_received(full_packet, peer_address)
                except PacketDecodingError as e:
                    logger.warning(
                        "Failed to decode reassembled native BLE packet from %s: %s",
                        peer_address,
                        e,
                    )
        else:
            if self.on_packet_received:
                self.on_packet_received(packet, peer_address)

    def _handle_server_client_subscribed(self, client_id: str) -> None:
        if client_id:
            is_new = client_id not in self._server_clients
            self._server_clients.add(client_id)
            if is_new:
                self._set_state(TransportState.CONNECTED)
                if self.on_peer_connected:
                    with contextlib.suppress(Exception):
                        self.on_peer_connected(client_id)

    def _handle_server_client_unsubscribed(self, client_id: str) -> None:
        if (
            client_id in ("bluez_client", "winrt_client", "client")
            and self._server_clients
        ):
            disconnected = sorted(self._server_clients)
            self._server_clients.clear()
            for addr in disconnected:
                if self.on_peer_disconnected:
                    with contextlib.suppress(Exception):
                        self.on_peer_disconnected(addr)
            return
        was_present = client_id in self._server_clients
        self._server_clients.discard(client_id)
        if was_present and self.on_peer_disconnected:
            with contextlib.suppress(Exception):
                self.on_peer_disconnected(client_id)

    def _handle_server_data(self, data: bytes, client_address: str = "") -> None:
        if client_address:
            if client_address not in ("bluez_client", "winrt_client", "client"):
                for placeholder in ("bluez_client", "winrt_client", "client"):
                    self._server_clients.discard(placeholder)
            is_new = client_address not in self._server_clients
            self._server_clients.add(client_address)
            if is_new:
                self._set_state(TransportState.CONNECTED)
                if self.on_peer_connected:
                    with contextlib.suppress(Exception):
                        self.on_peer_connected(client_address)

        try:
            packet = decode_packet(data)
        except PacketDecodingError as e:
            logger.warning(
                "Discarding malformed packet from server client %s: %s",
                client_address,
                e,
            )
            return

        if packet.message_type in (
            MessageType.FragmentStart,
            MessageType.FragmentContinue,
            MessageType.FragmentEnd,
        ):
            try:
                reassembled_wire = self.server_reassembler.add_fragment_packet(packet)
            except (FragmentationError, PacketDecodingError) as e:
                logger.warning(
                    "Error reassembling fragment from server client %s: %s",
                    client_address,
                    e,
                )
                return

            if reassembled_wire is not None:
                try:
                    full_packet = decode_packet(reassembled_wire)
                    if self.on_packet_received:
                        self.on_packet_received(full_packet, client_address)
                except PacketDecodingError as e:
                    logger.warning(
                        "Failed to decode reassembled packet from server client %s: %s",
                        client_address,
                        e,
                    )
        else:
            if self.on_packet_received:
                self.on_packet_received(packet, client_address)

    def _handle_peer_discovered(self, peer: Any) -> None:
        if self._state == TransportState.SCANNING:
            self._set_state(TransportState.PEER_FOUND)
        if self.on_peer_discovered:
            self.on_peer_discovered(peer)

    def _handle_peer_connected(self, address: str) -> None:
        self._set_state(TransportState.CONNECTED)
        if self.on_peer_connected:
            self.on_peer_connected(address)

    def _handle_peer_disconnected(self, address: str) -> None:
        if not self.connected_peers:
            self._set_state(
                TransportState.SCANNING if self.is_scanning else TransportState.READY
            )
        if self.on_peer_disconnected:
            self.on_peer_disconnected(address)

    def _handle_adapter_state_changed(self, info: AdapterInfo) -> None:
        if self.offline_mode:
            return
        if not info.is_enabled:
            st = (
                TransportState.DISABLED
                if info.radio_state in ("off", "disabled")
                else TransportState.UNAVAILABLE
            )
            self._set_state(st)
            if info.radio_state in ("off", "disabled"):
                self._error_message = "Bluetooth disabled"
            else:
                self._error_message = "Bluetooth unavailable"
            self._is_running = False
            self.report_error("adapter_state_change", self._error_message)
            self._schedule_halt()

    def _schedule_halt(self) -> None:
        """Stop BLE workers after adapter loss without composing UI widgets."""
        try:
            loop = asyncio.get_running_loop()
        except RuntimeError:
            return
        if self._halt_task is not None and not self._halt_task.done():
            return
        self._halt_task = loop.create_task(self._halt_ble_workers())

    async def _halt_ble_workers(self) -> None:
        """Stop scanner, server, and peer links after Bluetooth failure."""
        if self.uses_native_runtime and self._native_ble is not None:
            connected = list(self.connected_peers)
            await self._cancel_native_tasks()
            with contextlib.suppress(Exception):
                await asyncio.to_thread(self._native_ble.shutdown)
            for addr in connected:
                if self.on_peer_disconnected:
                    with contextlib.suppress(Exception):
                        self.on_peer_disconnected(addr)
            self._server_clients.clear()
            self._native_discovered_cache.clear()
            return

        if self.ble_manager is not None:
            with contextlib.suppress(Exception):
                await self.ble_manager.scanner.stop()
            if hasattr(self.ble_manager.scanner, "clear"):
                self.ble_manager.scanner.clear()
            transports = list(getattr(self.ble_manager, "_transports", {}).items())
            self.ble_manager._transports.clear()
            for addr, transport in transports:
                with contextlib.suppress(Exception):
                    await transport.stop()
                if self.on_peer_disconnected:
                    with contextlib.suppress(Exception):
                        self.on_peer_disconnected(addr)
        if self.ble_server is not None:
            with contextlib.suppress(Exception):
                await self.ble_server.stop()

    def _uses_injected_test_backend(self) -> bool:
        """True only when tests explicitly inject Python BLE backends."""
        server_injected = getattr(self.ble_server, "_custom_backend", None) is not None
        adapter_mgr = getattr(self.ble_manager, "adapter_manager", None)
        adapter_injected = (
            getattr(adapter_mgr, "_custom_backend", None) is not None
            if adapter_mgr is not None
            else False
        )
        return server_injected or adapter_injected

    def _skip_host_adapter_probe(self) -> bool:
        """Keep legacy server-only test doubles independent from host hardware."""
        server_injected = getattr(self.ble_server, "_custom_backend", None) is not None
        adapter_mgr = getattr(self.ble_manager, "adapter_manager", None)
        adapter_injected = (
            getattr(adapter_mgr, "_custom_backend", None) is not None
            if adapter_mgr is not None
            else False
        )
        return server_injected and not adapter_injected

    def _native_gatt_active(self) -> bool:
        if self._native_ble is None:
            return False
        with contextlib.suppress(Exception):
            telem = self._native_ble.get_telemetry()
            return bool(telem.get("advertising_active", False))
        return False

    def drain_native_events_once(self) -> int:
        """Drain and dispatch one bounded batch of native Rust BLE events."""
        if self._native_ble is None or self.offline_mode:
            return 0
        try:
            events = self._native_ble.drain_events()
        except Exception as e:
            logger.warning("Native BLE drain_events failed: %s", e)
            return 0

        for ev_type, target, meta, payload in events:
            try:
                self._dispatch_single_native_event(ev_type, target, meta, payload)
            except Exception as exc:
                logger.error(
                    "Unhandled error dispatching native BLE event %s (%s): %s",
                    ev_type,
                    target,
                    exc,
                    exc_info=True,
                )
        return len(events)

    def _dispatch_single_native_event(
        self, ev_type: str, target: str, meta: str, payload: Any
    ) -> None:
        """Dispatch one drained native Rust BLE event safely."""
        if ev_type == "peer_discovered":
            name, peer_id, rssi_val = "", None, -100
            if meta:
                parts = meta.rsplit("|", 3)
                if len(parts) == 4:
                    name, pid_str, rssi_str, _matched = parts
                    peer_id = pid_str or None
                    with contextlib.suppress(ValueError):
                        rssi_val = int(rssi_str)
                else:
                    name = meta
            peer = DiscoveredPeer(
                address=target,
                name=name or None,
                rssi=rssi_val,
                peer_id=peer_id,
                last_seen=time.time(),
            )
            self._native_discovered_cache[target] = peer
            self._native_last_successful_scan_at = time.time()
            self._handle_peer_discovered(peer)
        elif ev_type == "peer_connected":
            self._handle_peer_connected(target)
        elif ev_type == "peer_disconnected":
            self._handle_peer_disconnected(target)
        elif ev_type == "notification":
            if payload:
                self._handle_native_central_data(bytes(payload), target)
        elif ev_type == "server_write":
            if payload:
                self._handle_server_data(bytes(payload), target)
        elif ev_type == "server_subscribed":
            self._handle_server_client_subscribed(target)
        elif ev_type == "server_unsubscribed":
            self._handle_server_client_unsubscribed(target)
        elif ev_type == "advertising_state":
            gatt_part = target.split(":", 1)[0].lower() if ":" in target else ""
            if (
                gatt_part == "false"
                and meta
                and ("abort" in meta.lower() or "fail" in meta.lower())
            ):
                self._peripheral_error_message = meta
        elif ev_type == "error":
            logger.warning("Native BLE runtime error (%s): %s", target, meta)
            if target == "central_scan" and not self.is_scanning:
                self._central_error_message = meta
                if not self._native_gatt_active():
                    self._is_running = False
                    self._error_message = meta
                    self._failed_stage = target
                    self._set_state(TransportState.ERROR)
                    self.report_error(target, meta, stage=target)
                else:
                    self._set_state(TransportState.READY)
                    self.report_warning(target, meta, stage=target)
            elif "peripheral" in target or "gatt" in target:
                self._peripheral_error_message = meta
                self._failed_stage = target
                if self.is_scanning:
                    self.report_warning(target, meta, stage=target)
                else:
                    self._is_running = False
                    self._error_message = meta
                    self._set_state(TransportState.ERROR)
                    self.report_error(target, meta, stage=target)

    def _start_native_tasks(self) -> None:
        """Start bounded native event drain and radio state monitor tasks."""
        try:
            loop = asyncio.get_running_loop()
        except RuntimeError:
            return
        if self._native_event_task is None or self._native_event_task.done():
            self._native_event_task = loop.create_task(
                self._native_event_loop(), name="bitchat-native-ble-events"
            )
        if not self._native_ble_injected and (
            self._native_monitor_task is None or self._native_monitor_task.done()
        ):
            self._native_monitor_task = loop.create_task(
                self._native_radio_monitor_loop(), name="bitchat-native-ble-monitor"
            )

    async def _cancel_native_tasks(self) -> None:
        """Cancel and cleanly await native event and monitor tasks."""
        current = asyncio.current_task()
        for attr in ("_native_event_task", "_native_monitor_task"):
            task = getattr(self, attr, None)
            setattr(self, attr, None)
            if task is not None and not task.done() and task is not current:
                task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await task

    async def _native_event_loop(self) -> None:
        """Consume native Rust BLE events reliably without busy spinning."""
        try:
            while self._is_running and not self.offline_mode:
                try:
                    drained = self.drain_native_events_once()
                except Exception as exc:
                    logger.error(
                        "Native BLE event loop error (continuing): %s",
                        exc,
                        exc_info=True,
                    )
                    drained = 0
                if drained >= 32:
                    await asyncio.sleep(0)
                else:
                    await asyncio.sleep(_NATIVE_EVENT_IDLE_INTERVAL_SECONDS)
        except asyncio.CancelledError:
            pass

    async def _native_radio_monitor_loop(self) -> None:
        """Periodically check native adapter radio state for hardware loss/disable."""
        try:
            while self._is_running and not self.offline_mode:
                await asyncio.sleep(_NATIVE_RADIO_MONITOR_INTERVAL_SECONDS)
                if (
                    not self._is_running
                    or self.offline_mode
                    or self._native_ble is None
                ):
                    break
                try:
                    async with self._refresh_lock:
                        snap = await asyncio.to_thread(self._native_ble.probe_adapter)
                        self._last_refresh_timestamp = time.time()
                except Exception as exc:
                    logger.warning(
                        "Transient native BLE radio probe error (retrying): %s",
                        exc,
                    )
                    continue
                present = bool(snap.get("adapter_present", False))
                radio = str(snap.get("radio_state", "unavailable")).lower()
                if not present or radio != "on":
                    self._is_running = False
                    if radio in ("off", "disabled"):
                        error_msg = "Bluetooth disabled"
                        self._set_state(TransportState.DISABLED)
                    else:
                        error_msg = str(
                            snap.get("error_message") or "Bluetooth unavailable"
                        )
                        self._set_state(TransportState.UNAVAILABLE)
                    self._error_message = error_msg
                    self._failed_stage = "adapter_monitor"
                    self.report_error(
                        "adapter_state_change",
                        error_msg,
                        stage="adapter_monitor",
                    )
                    self._schedule_halt()
                    break
        except asyncio.CancelledError:
            pass

    async def _start_native(self) -> None:
        """Authoritative native Rust BLE startup (zero Python BLE duplication)."""
        assert self._native_ble is not None
        peripheral_start_error: BaseException | None = None
        central_start_error: BaseException | None = None

        if self._local_peer_id or self._local_nickname:
            self._native_ble.set_identity(self._local_peer_id, self._local_nickname)

        log_transport_diagnostic(
            operation="ble_transport_start",
            stage="adapter_check",
            result="STARTING",
            requested_transport="bluetooth",
            source=str(self._native_ble.backend_name()),
            details="Probing Bluetooth host adapter via native Rust BLE backend",
        )
        async with self._refresh_lock:
            snap = await asyncio.to_thread(self._native_ble.probe_adapter)
            self._last_refresh_timestamp = time.time()

        adapter_present = bool(snap.get("adapter_present", False))
        radio_state = str(snap.get("radio_state", "unavailable")).strip().lower()
        backend_label = str(
            snap.get("platform_backend") or self._native_ble.backend_name()
        )

        if not adapter_present:
            self._set_state(TransportState.UNAVAILABLE)
            self._error_message = "Bluetooth unavailable"
            self._failed_stage = "adapter_probe"
            self._error_source = backend_label
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="adapter_probe",
                result="FAILED",
                requested_transport="bluetooth",
                source=backend_label,
                details=str(snap.get("error_message") or self._error_message),
            )
            self.report_error(
                "adapter_check", self._error_message, stage="adapter_probe"
            )
            raise RuntimeError(self._error_message)

        if radio_state != "on":
            if radio_state in ("off", "disabled"):
                self._set_state(TransportState.DISABLED)
                self._error_message = "Bluetooth disabled"
            else:
                self._set_state(TransportState.UNAVAILABLE)
                self._error_message = "Bluetooth unavailable"
            self._failed_stage = "adapter_probe"
            self._error_source = backend_label
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="adapter_probe",
                result="DISABLED" if radio_state in ("off", "disabled") else "FAILED",
                requested_transport="bluetooth",
                source=backend_label,
                details=self._error_message,
            )
            self.report_error(
                "adapter_check", self._error_message, stage="adapter_probe"
            )
            raise RuntimeError(self._error_message)

        self._central_supported = bool(snap.get("central_supported", False))
        self._peripheral_supported = bool(snap.get("peripheral_supported", False))
        self._advertisement_offload_supported = bool(
            snap.get("advertisement_offload_supported", False)
        )

        if not self._central_supported and not self._peripheral_supported:
            self._set_state(TransportState.ERROR)
            self._error_message = (
                "Bluetooth adapter supports neither BLE central nor "
                "peripheral operation"
            )
            self._failed_stage = "capabilities_check"
            self._error_source = backend_label
            self.report_error(
                "capabilities_check", self._error_message, stage="capabilities_check"
            )
            raise RuntimeError(self._error_message)

        # 1. Attempt Peripheral GATT role independently
        gatt_active = False
        if self._peripheral_supported:
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="peripheral_start",
                result="STARTING",
                requested_transport="bluetooth",
                source=backend_label,
                details="Starting native Rust BLE peripheral GATT server",
            )
            try:
                gatt_ok, _adv_ok, gatt_msg, _adv_msg = await asyncio.to_thread(
                    self._native_ble.start_peripheral
                )
                gatt_active = bool(gatt_ok)
                if not gatt_active:
                    native_telem = self._native_ble.get_telemetry()
                    self._peripheral_error_message = str(
                        native_telem.get("peripheral_error")
                        or gatt_msg
                        or "BLE peripheral GATT advertising did not become active"
                    )
                    self._failed_stage = (
                        native_telem.get("failed_stage") or "gatt_advertising_start"
                    )
                    self._error_code = native_telem.get("error_code")
                    self._hresult = native_telem.get("hresult")
                    self._error_source = (
                        native_telem.get("error_source") or backend_label
                    )
                    logger.warning(
                        "Native BLE peripheral inactive: %s",
                        self._peripheral_error_message,
                    )
                else:
                    log_transport_diagnostic(
                        operation="ble_transport_start",
                        stage="peripheral_start",
                        result="SUCCESS",
                        requested_transport="bluetooth",
                        source=backend_label,
                        details=f"Native GATT server active: {gatt_msg}",
                    )
            except Exception as e:
                peripheral_start_error = e
                clean_msg = _clean_native_error(e)
                native_telem = self._native_ble.get_telemetry()
                self._peripheral_error_message = (
                    f"BLE peripheral advertising failed: {clean_msg}"
                )
                self._failed_stage = (
                    native_telem.get("failed_stage") or "peripheral_start"
                )
                self._error_code = native_telem.get("error_code")
                self._hresult = native_telem.get("hresult")
                self._error_source = native_telem.get("error_source") or backend_label
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="peripheral_start",
                    result="ABORTED" if self._error_code == 3 else "FAILED",
                    requested_transport="bluetooth",
                    error_code=self._error_code,
                    hresult=self._hresult,
                    source=self._error_source,
                    details=self._peripheral_error_message,
                )
                logger.warning("%s", self._peripheral_error_message)

        # 2. Attempt Central Scanner role independently
        scanner_active = False
        if self._central_supported:
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="central_scan_start",
                result="STARTING",
                requested_transport="bluetooth",
                source=backend_label,
                details="Starting native Rust BLE central scanner",
            )
            try:
                await asyncio.to_thread(self._native_ble.start_scan)
                scanner_active = bool(self._native_ble.is_scanning())
                if not scanner_active:
                    raise RuntimeError(
                        "Native BLE scanner did not report an active scanning state"
                    )
                self._native_scan_started_at = time.time()
                self._native_last_successful_scan_at = self._native_scan_started_at
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="central_scan_start",
                    result="SUCCESS",
                    requested_transport="bluetooth",
                    source=backend_label,
                    details="Native Rust BLE central scanner active",
                )
            except Exception as e:
                central_start_error = e
                clean_msg = _clean_native_error(e)
                self._central_error_message = f"Bluetooth scan failed: {clean_msg}"
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="central_scan_start",
                    result="FAILED",
                    requested_transport="bluetooth",
                    source=backend_label,
                    details=self._central_error_message,
                )
                logger.warning("%s", self._central_error_message)

        # 3. Evaluate overall state (Central-only, Peripheral-only, or Fatal)
        if not scanner_active and not gatt_active:
            self._set_state(TransportState.ERROR)
            self._error_message = (
                self._central_error_message
                or self._peripheral_error_message
                or "No supported BLE role could be started"
            )
            if not self._failed_stage:
                self._failed_stage = (
                    "central_scan_start"
                    if self._central_error_message
                    else "role_start"
                )
            if not self._error_source:
                self._error_source = backend_label
            self.report_error(
                self._failed_stage,
                self._error_message,
                stage=self._failed_stage,
                original_error=central_start_error or peripheral_start_error,
                native_error_code=self._error_code,
                hresult=self._hresult,
            )
            raise RuntimeError(self._error_message)

        self._native_runtime_used = True
        self._set_state(
            TransportState.SCANNING if scanner_active else TransportState.READY
        )
        self._start_native_tasks()

        # Emit nonfatal role warning when one role failed while the other works
        if scanner_active and self._peripheral_error_message:
            self.report_warning(
                "peripheral_start",
                self._peripheral_error_message,
                stage=self._failed_stage or "peripheral_start",
                original_error=peripheral_start_error,
                native_error_code=self._error_code,
                hresult=self._hresult,
            )
        elif gatt_active and self._central_error_message:
            self._failed_stage = "central_scan_start"
            self._error_source = backend_label
            self.report_warning(
                "central_scan_start",
                self._central_error_message,
                stage="central_scan_start",
                original_error=central_start_error,
            )

        log_transport_diagnostic(
            operation="ble_transport_start",
            stage="start_complete",
            result="SUCCESS",
            requested_transport="bluetooth",
            active_transport="bluetooth",
            source=backend_label,
            details=(
                f"Native Rust BLE active (central={scanner_active}, "
                f"peripheral={gatt_active}, state={self._state.value})"
            ),
        )

    async def start(self) -> None:
        """Start only the BLE roles supported by the current adapter."""
        async with self._start_lock:
            if self.offline_mode:
                raise RuntimeError(
                    "Cannot start Bluetooth transport: offline mode is active"
                )
            if self._is_running:
                return

            self._is_running = True
            self._set_state(TransportState.CHECKING)
            self._error_message = None
            self._peripheral_error_message = None
            self._central_error_message = None
            self._failed_stage = None
            self._error_code = None
            self._hresult = None
            self._error_source = None

            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="init",
                result="STARTING",
                requested_transport="bluetooth",
                details="Starting BLE transport initialization",
            )

            try:
                if self.uses_native_runtime:
                    await self._start_native()
                    return

                await self._start_python_fallback()
            except BaseException:
                self._is_running = False
                await self._cancel_native_tasks()
                if self.uses_native_runtime and self._native_ble is not None:
                    with contextlib.suppress(Exception):
                        await asyncio.to_thread(self._native_ble.stop_scan)
                    with contextlib.suppress(Exception):
                        await asyncio.to_thread(self._native_ble.stop_peripheral)
                else:
                    if self.ble_manager is not None:
                        with contextlib.suppress(Exception):
                            await self.ble_manager.adapter_manager.stop_monitoring()
                        with contextlib.suppress(Exception):
                            await self.ble_manager.scanner.stop()
                    if self.ble_server is not None:
                        with contextlib.suppress(Exception):
                            await self.ble_server.stop()
                raise

    async def _start_python_fallback(self) -> None:
        """Legacy Python BLE startup (macOS Bleak bridge & injected test doubles)."""
        if self.ble_manager is None or self.ble_server is None:
            self._set_state(TransportState.UNAVAILABLE)
            self._error_message = "Bluetooth unavailable"
            self.report_error("adapter_check", self._error_message)
            raise RuntimeError(self._error_message)

        adapter_info: AdapterInfo | None = None
        peripheral_start_error: BaseException | None = None
        central_start_error: BaseException | None = None

        if not self._skip_host_adapter_probe():
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="adapter_check",
                result="STARTING",
                requested_transport="bluetooth",
                details="Probing Bluetooth host adapter",
            )
            adapter_info = await self.ble_manager.adapter_manager.check_adapter()
            if not adapter_info.is_available:
                self._set_state(TransportState.UNAVAILABLE)
                self._error_message = "Bluetooth unavailable"
                self._failed_stage = "adapter_check"
                self._error_source = "adapter_manager"
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="adapter_check",
                    result="FAILED",
                    requested_transport="bluetooth",
                    source="adapter_manager",
                    details=self._error_message,
                )
                self.report_error("adapter_check", self._error_message)
                raise RuntimeError(self._error_message)

            if not adapter_info.is_enabled:
                self._set_state(TransportState.DISABLED)
                self._error_message = "Bluetooth disabled"
                self._failed_stage = "adapter_check"
                self._error_source = "adapter_manager"
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="adapter_check",
                    result="DISABLED",
                    requested_transport="bluetooth",
                    source="adapter_manager",
                    details=self._error_message,
                )
                self.report_error("adapter_check", self._error_message)
                raise RuntimeError(self._error_message)

            await self.ble_manager.adapter_manager.start_monitoring(
                self._handle_adapter_state_changed,
                refresh=False,
            )

        self._central_supported = (
            adapter_info.is_central_supported if adapter_info is not None else True
        )
        self._peripheral_supported = (
            adapter_info.is_peripheral_supported if adapter_info is not None else True
        )
        backend_hosts_peripheral = bool(
            getattr(self.ble_server, "supports_peripheral", True)
        )
        platform_limits_peripheral = (
            self._peripheral_supported and not backend_hosts_peripheral
        )
        if platform_limits_peripheral:
            self._peripheral_supported = False
            logger.info(
                "BLE peripheral role is not implemented for this "
                "platform backend; running central-only"
            )
        self._advertisement_offload_supported = (
            adapter_info.is_advertisement_offload_supported
            if adapter_info is not None
            else False
        )

        if not self._central_supported and not self._peripheral_supported:
            self._set_state(TransportState.ERROR)
            self._error_message = (
                "Bluetooth adapter supports neither BLE central nor "
                "peripheral operation"
            )
            self._failed_stage = "capabilities_check"
            self._error_source = "adapter_capabilities"
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="capabilities_check",
                result="FAILED",
                requested_transport="bluetooth",
                source="adapter_capabilities",
                details=self._error_message,
            )
            self.report_error("capabilities_check", self._error_message)
            raise RuntimeError(self._error_message)

        if self._peripheral_supported:
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="peripheral_start",
                result="STARTING",
                requested_transport="bluetooth",
                details="Starting BLE peripheral GATT server",
            )
            try:
                await self.ble_server.start()
            except Exception as e:
                peripheral_start_error = e
                self._peripheral_error_message = (
                    f"BLE peripheral advertising failed: {e}"
                )
                self._error_message = self._peripheral_error_message
                server_telem = (
                    self.ble_server.get_telemetry()
                    if hasattr(self.ble_server, "get_telemetry")
                    else {}
                )
                self._failed_stage = (
                    server_telem.get("failed_stage") or "peripheral_start"
                )
                self._error_code = server_telem.get("error_code")
                self._hresult = server_telem.get("hresult")
                self._error_source = (
                    server_telem.get("error_source") or type(e).__name__
                )
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="peripheral_start",
                    result="FAILED",
                    requested_transport="bluetooth",
                    error_code=self._error_code,
                    hresult=self._hresult,
                    source=self._error_source,
                    cleanup_result="windows_resources_released",
                    details=self._peripheral_error_message,
                )
                logger.warning("%s", self._peripheral_error_message)
            else:
                if not self.ble_server.is_advertising:
                    server_telem = (
                        self.ble_server.get_telemetry()
                        if hasattr(self.ble_server, "get_telemetry")
                        else {}
                    )
                    server_err = server_telem.get("last_error")
                    if isinstance(server_err, str) and server_err:
                        self._peripheral_error_message = (
                            f"BLE peripheral advertising failed: {server_err}"
                        )
                        self._error_message = self._peripheral_error_message
                        self._failed_stage = (
                            server_telem.get("failed_stage") or "advertising_start"
                        )
                        self._error_code = server_telem.get("error_code")
                        self._hresult = server_telem.get("hresult")
                        self._error_source = (
                            server_telem.get("error_source") or "ble_server"
                        )
                        log_transport_diagnostic(
                            operation="ble_transport_start",
                            stage="peripheral_start",
                            result="ABORTED",
                            requested_transport="bluetooth",
                            error_code=self._error_code,
                            hresult=self._hresult,
                            source=self._error_source,
                            cleanup_result="windows_resources_released",
                            details=self._peripheral_error_message,
                        )
                        logger.warning("%s", self._peripheral_error_message)
                else:
                    log_transport_diagnostic(
                        operation="ble_transport_start",
                        stage="peripheral_start",
                        result="SUCCESS",
                        requested_transport="bluetooth",
                        details="GATT server advertising active",
                    )
        elif not platform_limits_peripheral:
            logger.info("BLE peripheral role is not supported by the adapter")

        if self._central_supported:
            log_transport_diagnostic(
                operation="ble_transport_start",
                stage="central_scan_start",
                result="STARTING",
                requested_transport="bluetooth",
                details="Starting BLE central scanner discovery",
            )
            try:
                await self.ble_manager.start_discovery()
                self._set_state(TransportState.SCANNING)
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="central_scan_start",
                    result="SUCCESS",
                    requested_transport="bluetooth",
                    details="BLE central scanner active",
                )
            except Exception as e:
                central_start_error = e
                logger.warning("Could not start BLE discovery: %s", e)
                scan_error = f"Bluetooth scan failed: {e}"
                self._central_error_message = scan_error
                self._failed_stage = "central_scan_start"
                self._error_source = "ble_manager.start_discovery"
                log_transport_diagnostic(
                    operation="ble_transport_start",
                    stage="central_scan_start",
                    result="FAILED",
                    requested_transport="bluetooth",
                    source="ble_manager.start_discovery",
                    details=scan_error,
                )

        scanner_active = bool(self.ble_manager.scanner.is_scanning)
        server_active = bool(self.ble_server.is_advertising)

        if not scanner_active and not server_active:
            self._set_state(TransportState.ERROR)
            self._error_message = (
                self._central_error_message
                or self._peripheral_error_message
                or "No supported BLE role could be started"
            )
            self.report_error(
                self._failed_stage or "role_start",
                self._error_message,
                stage=self._failed_stage or "role_start",
                original_error=central_start_error or peripheral_start_error,
            )
            raise RuntimeError(self._error_message)

        if scanner_active and self._peripheral_error_message:
            self.report_warning(
                "peripheral_start",
                self._peripheral_error_message,
                stage=self._failed_stage or "peripheral_start",
                original_error=peripheral_start_error,
                native_error_code=self._error_code,
                hresult=self._hresult,
            )
        elif server_active and self._central_error_message:
            self._set_state(TransportState.READY)
            self.report_warning(
                "central_scan_start",
                self._central_error_message,
                stage="central_scan_start",
                original_error=central_start_error,
            )

        if not scanner_active and server_active:
            self._set_state(TransportState.READY)

        log_transport_diagnostic(
            operation="ble_transport_start",
            stage="start_complete",
            result="SUCCESS",
            requested_transport="bluetooth",
            active_transport="bluetooth",
            details=f"Transport state: {self._state.value}",
        )

    async def stop(self) -> None:
        """Stop BLE server, discovery scanner, and disconnect all peers."""
        async with self._start_lock:
            self._is_running = False
            if self._halt_task is not None and not self._halt_task.done():
                self._halt_task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await self._halt_task
            self._halt_task = None
            await self._cancel_native_tasks()
            self._set_state(TransportState.OFFLINE)
            self._error_message = None
            self._native_scan_started_at = None

            if self.uses_native_runtime and self._native_ble is not None:
                with contextlib.suppress(Exception):
                    await asyncio.to_thread(self._native_ble.shutdown)
            else:
                if self.ble_manager is not None:
                    with contextlib.suppress(Exception):
                        await self.ble_manager.shutdown()
                if self.ble_server is not None:
                    with contextlib.suppress(Exception):
                        await self.ble_server.stop()

            self.server_reassembler.clear()
            self._central_reassembler.clear()
            self._server_clients.clear()
            self._native_discovered_cache.clear()

    async def start_discovery(self) -> None:
        if self.offline_mode:
            raise RuntimeError("Cannot start BLE discovery: offline mode is active")
        if not self._central_supported:
            raise RuntimeError(
                "BLE discovery is unavailable because the adapter does not "
                "support the central role"
            )
        if self.uses_native_runtime and self._native_ble is not None:
            await asyncio.to_thread(self._native_ble.start_scan)
            if not self._native_ble.is_scanning():
                raise RuntimeError(
                    "Native BLE scanner did not report an active scanning state"
                )
            self._native_scan_started_at = time.time()
            self._native_last_successful_scan_at = self._native_scan_started_at
            self._set_state(TransportState.SCANNING)
            return
        if self.ble_manager is not None:
            await self.ble_manager.start_discovery()
            self._set_state(TransportState.SCANNING)

    async def stop_discovery(self) -> None:
        if self.uses_native_runtime and self._native_ble is not None:
            await asyncio.to_thread(self._native_ble.stop_scan)
            self._native_scan_started_at = None
            if self._state in (TransportState.SCANNING, TransportState.PEER_FOUND):
                self._set_state(TransportState.READY)
            return
        if self.ble_manager is not None:
            await self.ble_manager.stop_discovery()
            if self._state in (TransportState.SCANNING, TransportState.PEER_FOUND):
                self._set_state(TransportState.READY)

    async def connect_peer(self, address: str, timeout: float = 10.0) -> Any:
        if self.offline_mode or self._state in (
            TransportState.UNAVAILABLE,
            TransportState.DISABLED,
            TransportState.OFFLINE,
            TransportState.ERROR,
        ):
            raise RuntimeError("Connection failed: transport unavailable")
        self._set_state(TransportState.CONNECTING)
        try:
            if self.uses_native_runtime and self._native_ble is not None:
                result = await asyncio.wait_for(
                    asyncio.to_thread(self._native_ble.connect_peer, address),
                    timeout=timeout,
                )
                self._set_state(TransportState.CONNECTED)
                self.drain_native_events_once()
                return result
            if self.ble_manager is None:
                raise RuntimeError("BLE manager unavailable")
            transport = await self.ble_manager.connect_peer(address, timeout=timeout)
            self._set_state(TransportState.CONNECTED)
            return transport
        except Exception as e:
            self._set_state(
                TransportState.SCANNING if self.is_scanning else TransportState.READY
            )
            raise RuntimeError(format_connection_failure(e)) from e

    async def disconnect_peer(self, address: str) -> None:
        if self.uses_native_runtime and self._native_ble is not None:
            await asyncio.to_thread(self._native_ble.disconnect_peer, address)
            self.drain_native_events_once()
            return
        if self.ble_manager is not None:
            await self.ble_manager.disconnect_peer(address)

    def _is_server_client(self, address: str) -> bool:
        if address in self._server_clients:
            return True
        if self.uses_native_runtime and self._native_ble is not None:
            with contextlib.suppress(Exception):
                return address in self._native_ble.server_clients()
        if self.ble_server is not None:
            custom_backend = getattr(self.ble_server, "_custom_backend", None)
            if custom_backend is not None and hasattr(custom_backend, "clients"):
                for client in custom_backend.clients:
                    if getattr(client, "address", None) == address:
                        return True
            server_clients = getattr(self.ble_server, "connected_clients", None)
            if server_clients and address in server_clients:
                return True
        return False

    def _encode_packet_frames(self, packet: BitchatPacket) -> list[bytes]:
        encoded = encode_packet(packet, add_padding=True)
        if should_fragment(encoded):
            fragments = fragment_encoded_packet(
                encoded,
                sender_id=packet.sender_id,
                original_message_type=packet.message_type,
            )
            return [encode_packet(frag, add_padding=False) for frag in fragments]
        return [encoded]

    async def _send_server_notification(self, data: bytes, client_id: str) -> None:
        if self.uses_native_runtime and self._native_ble is not None:
            await asyncio.to_thread(self._native_ble.notify_clients, data)
            return
        if not self.ble_server:
            return
        try:
            await self.ble_server.send_notification(data, client_id=client_id)
        except TypeError:
            send_fn: Any = self.ble_server.send_notification
            try:
                await send_fn(client_id, data)
            except TypeError:
                await self.ble_server.send_notification(data)

    async def send_to_peer(self, address: str, packet: BitchatPacket) -> None:
        if self.offline_mode:
            raise RuntimeError("Cannot transmit packet: offline mode is active")

        if self.uses_native_runtime and self._native_ble is not None:
            frames = self._encode_packet_frames(packet)
            if self._is_server_client(address) and self._native_gatt_active():
                for i, frame in enumerate(frames):
                    await asyncio.to_thread(self._native_ble.notify_clients, frame)
                    if i < len(frames) - 1:
                        await asyncio.sleep(self.inter_fragment_delay)
                return

            try:
                for i, frame in enumerate(frames):
                    await asyncio.to_thread(self._native_ble.write_peer, address, frame)
                    if i < len(frames) - 1:
                        await asyncio.sleep(self.inter_fragment_delay)
            except Exception:
                if address in self.discovered_peers:
                    await self.connect_peer(address)
                    for i, frame in enumerate(frames):
                        await asyncio.to_thread(
                            self._native_ble.write_peer, address, frame
                        )
                        if i < len(frames) - 1:
                            await asyncio.sleep(self.inter_fragment_delay)
                else:
                    raise
            return

        if (
            self._is_server_client(address)
            and self.ble_server
            and self.ble_server.is_advertising
        ):
            frames = self._encode_packet_frames(packet)
            for i, frame in enumerate(frames):
                await self._send_server_notification(frame, address)
                if i < len(frames) - 1:
                    await asyncio.sleep(self.inter_fragment_delay)
            return

        if self.ble_manager:
            try:
                await self.ble_manager.send_to_peer(address, packet)
            except Exception:
                if address in self.discovered_peers:
                    await self.connect_peer(address)
                    await self.ble_manager.send_to_peer(address, packet)
                else:
                    raise

    async def broadcast_packet(
        self, packet: BitchatPacket, exclude_address: str | None = None
    ) -> None:
        if self.offline_mode:
            return

        if self.uses_native_runtime and self._native_ble is not None:
            frames = self._encode_packet_frames(packet)
            for addr in self._native_ble.connected_central_peers():
                if exclude_address and addr.lower() == exclude_address.lower():
                    continue
                with contextlib.suppress(Exception):
                    for i, frame in enumerate(frames):
                        await asyncio.to_thread(
                            self._native_ble.write_peer, addr, frame
                        )
                        if i < len(frames) - 1:
                            await asyncio.sleep(self.inter_fragment_delay)
            if self._native_gatt_active() and (
                self._native_ble.server_clients() or self._server_clients
            ):
                with contextlib.suppress(Exception):
                    for i, frame in enumerate(frames):
                        await asyncio.to_thread(self._native_ble.notify_clients, frame)
                        if i < len(frames) - 1:
                            await asyncio.sleep(self.inter_fragment_delay)
            return

        if self.ble_manager and self.ble_manager.connected_peers:
            await self.ble_manager.broadcast_packet(
                packet, exclude_address=exclude_address
            )

        if self.ble_server and self.ble_server.is_advertising:
            frames = self._encode_packet_frames(packet)
            for i, frame in enumerate(frames):
                await self.ble_server.send_notification(frame)
                if i < len(frames) - 1:
                    await asyncio.sleep(self.inter_fragment_delay)

    def update_identity(self, peer_id_hex: str, nickname: str) -> None:
        self._local_peer_id = peer_id_hex
        self._local_nickname = nickname
        if self._native_ble is not None:
            self._native_ble.set_identity(peer_id_hex, nickname)
        if self.ble_server:
            self.ble_server.update_identity(peer_id_hex, nickname)
        if self.ble_manager:
            self.ble_manager.update_sender_id(bytes.fromhex(peer_id_hex))

    def record_diagnostic_step(
        self, stage: str, peer: str, status: str, detail: str
    ) -> None:
        """Record a secret-redacted BLE-to-Noise progression trace step in Rust."""
        if self._native_ble is not None:
            with contextlib.suppress(Exception):
                self._native_ble.record_diagnostic(stage, peer, status, detail)

    async def refresh_diagnostics(self) -> dict[str, Any]:
        """Refresh live Bluetooth adapter & transport diagnostics asynchronously.

        Always uses the authoritative ``NativeBleTransportManager`` when native
        telemetry is available and serializes concurrent refreshes so Settings
        clicks never spawn parallel overlapping hardware probes.
        """
        async with self._refresh_lock:
            if self._uses_native_telemetry() and self._native_ble is not None:
                snap = await asyncio.to_thread(self._native_ble.probe_adapter)
                self._central_supported = bool(snap.get("central_supported", False))
                self._peripheral_supported = bool(
                    snap.get("peripheral_supported", False)
                )
                self._advertisement_offload_supported = bool(
                    snap.get("advertisement_offload_supported", False)
                )
            elif self.ble_manager is not None and hasattr(
                self.ble_manager, "adapter_manager"
            ):
                info = await self.ble_manager.adapter_manager.check_adapter()
                self._central_supported = bool(info.is_central_supported)
                self._peripheral_supported = bool(info.is_peripheral_supported)
                self._advertisement_offload_supported = bool(
                    info.is_advertisement_offload_supported
                )
            self._last_refresh_timestamp = time.time()
        return self.get_telemetry()

    def resolve_peer_id_to_address(self, target: str) -> str | None:
        if self.uses_native_runtime and self._native_ble is not None:
            resolved = self._native_ble.resolve_address(target)
            if resolved:
                return str(resolved)
        if self.ble_manager:
            return self.ble_manager.resolve_peer_id_to_address(target)
        return None

    def get_telemetry(self) -> dict[str, Any]:
        if self._uses_native_telemetry() and self._native_ble is not None:
            return self._get_native_telemetry()
        return self._get_python_fallback_telemetry()

    def _get_python_active_mtu(self, default: int = 185) -> int:
        """Read minimum active ATT MTU across Python BLEManager peer transports."""
        if self.ble_manager is None:
            return default
        transports_map = getattr(self.ble_manager, "_transports", None)
        if not isinstance(transports_map, dict) or not transports_map:
            return default
        mtus: list[int] = []
        for peer_transport in transports_map.values():
            conn = getattr(peer_transport, "connection", None)
            mtu_val = getattr(conn, "mtu", None) if conn is not None else None
            if isinstance(mtu_val, int) and mtu_val >= 23:
                mtus.append(mtu_val)
        return min(mtus) if mtus else default

    def _get_native_telemetry(self) -> dict[str, Any]:
        """Build authoritative telemetry directly from NativeBleTransportManager."""
        assert self._native_ble is not None
        raw = dict(self._native_ble.get_telemetry())
        platform = detect_platform()
        probed = bool(raw.get("native_adapter_probed", False))
        adapter_present = bool(raw.get("adapter_present", False))
        raw_adapter_state = str(raw.get("adapter_state") or "Not initialized")
        radio_lower = str(raw.get("radio_state") or "not_initialized").lower()
        scanning = bool(raw.get("scanning_active", False))
        gatt_active = bool(raw.get("advertising_active", False))
        companion_active = bool(raw.get("companion_advertising_active", False))
        central_sup = bool(raw.get("central_supported", self._central_supported))
        periph_sup = bool(raw.get("peripheral_supported", self._peripheral_supported))
        periph_err = raw.get("peripheral_error") or self._peripheral_error_message
        central_err = raw.get("central_error") or self._central_error_message
        failed_stage = raw.get("failed_stage") or self._failed_stage
        error_code = (
            raw.get("error_code")
            if raw.get("error_code") is not None
            else self._error_code
        )
        hresult = raw.get("hresult") or self._hresult
        error_source = raw.get("error_source") or self._error_source

        adapter_init = (
            "Initialized"
            if adapter_present
            else "Unavailable"
            if probed
            else "Not initialized"
        )
        if not probed and not adapter_present:
            adapter_name = "Not initialized"
            adapter_state = "Not initialized"
        else:
            adapter_name = str(
                raw.get("adapter_name")
                or ("None Detected" if probed else "Not initialized")
            )
            adapter_state = (
                "On"
                if radio_lower == "on"
                else "Off"
                if radio_lower in ("off", "disabled")
                else raw_adapter_state
            )

        native_runtime_supported = bool(
            raw.get("native_runtime_supported", self.uses_native_runtime)
        )
        hybrid_python_central = (
            not self.uses_native_runtime and self.ble_manager is not None
        )
        effective_scanning = (
            bool(self.ble_manager.scanner.is_scanning)
            if hybrid_python_central and self.ble_manager is not None
            else scanning
        )
        native_runtime_active = bool(
            raw.get(
                "native_runtime_active",
                native_runtime_supported
                and (scanning or gatt_active or self._native_runtime_used),
            )
        )
        rust_ble_active = bool(
            raw.get("rust_ble_active", False)
            and native_runtime_supported
            and (probed or native_runtime_active or self._native_runtime_used)
        )

        if hybrid_python_central and self.ble_manager is not None:
            scan_started_at = self.ble_manager.scanner.scan_started_at
            scan_duration = self.ble_manager.scanner.scan_duration_seconds
            last_successful_scan_at = self.ble_manager.scanner.last_successful_scan_at
            central_count = len(self.ble_manager.connected_peers)
            active_mtu = self._get_python_active_mtu(
                int(raw.get("active_mtu", 185) or 185)
            )
            if effective_scanning:
                central_status = "Active (Scanning)"
            elif central_err:
                central_status = f"Failed — {central_err}"
            else:
                central_status = str(raw.get("central_status") or "Not initialized")
            if effective_scanning and gatt_active:
                overall_status = "Operational (Central + Peripheral)"
            elif effective_scanning:
                overall_status = "Operational (Central-only)"
            elif gatt_active:
                overall_status = "Operational (Peripheral-only)"
            else:
                overall_status = str(raw.get("overall_ble_status") or "Not initialized")
        else:
            scan_started_at = self._native_scan_started_at
            scan_duration = (
                max(0.0, time.time() - self._native_scan_started_at)
                if scanning and self._native_scan_started_at is not None
                else None
            )
            last_successful_scan_at = self._native_last_successful_scan_at
            central_count = int(raw.get("connected_central_count", 0) or 0)
            active_mtu = int(raw.get("active_mtu", 185) or 185)
            central_status = str(raw.get("central_status") or "Not initialized")
            overall_status = str(raw.get("overall_ble_status") or "Not initialized")

        conn_peers = self.connected_peers
        disc_peers = self.discovered_peers
        server_clients_count = int(
            raw.get("connected_server_clients_count", len(self._server_clients)) or 0
        )
        refresh_ts = float(
            raw.get("last_refresh_timestamp") or self._last_refresh_timestamp or 0.0
        )
        gatt_sub = {
            "service_registered": gatt_active,
            "characteristic_registered": bool(
                raw.get("gatt_characteristic_created", gatt_active)
            ),
            "notifications_supported": gatt_active,
            "subscribed_client_count": server_clients_count,
            "advertisement_registered": gatt_active or companion_active,
            "is_advertising": gatt_active,
            "last_error": periph_err,
            "failed_stage": failed_stage,
            "error_code": error_code,
            "hresult": hresult,
            "error_source": error_source,
            "gatt_server_status": raw.get("gatt_server_status", "Not initialized"),
            "discovery_advertisement_status": raw.get(
                "discovery_advertisement_status", "Inactive"
            ),
        }

        return {
            "transport": "bluetooth",
            "state": self._state.value,
            "adapter_available": adapter_present,
            "adapter_present": adapter_present,
            "adapter_name": adapter_name,
            "adapter_address": str(raw.get("adapter_address") or "Unavailable"),
            "adapter_id": str(
                raw.get("adapter_id") or raw.get("device_id") or "Unavailable"
            ),
            "adapter_initialization": adapter_init,
            "backend_name": str(
                raw.get("backend_name") or self._native_ble.backend_name()
            ),
            "rust_ble_active": rust_ble_active,
            "native_core_available": bool(raw.get("native_core_available", True)),
            "native_manager_constructed": bool(
                raw.get("native_manager_constructed", True)
            ),
            "native_runtime_supported": native_runtime_supported,
            "native_adapter_probed": probed,
            "native_scanner_running": scanning,
            "native_peripheral_running": gatt_active,
            "native_runtime_active": native_runtime_active,
            "python_fallback_active": not self.uses_native_runtime,
            "overall_ble_status": overall_status,
            "platform": platform.value,
            "permission_status": "Managed by OS Bluetooth stack",
            "adapter_state": adapter_state,
            "radio_state": radio_lower,
            "ble_supported": bool(raw.get("ble_supported", False)),
            "central_supported": central_sup,
            "peripheral_supported": periph_sup,
            "central_status": central_status,
            "peripheral_status": str(raw.get("peripheral_status") or "Not initialized"),
            "peripheral_init_state": str(
                raw.get("peripheral_init_state") or "NotInitialized"
            ),
            "gatt_service_created": bool(raw.get("gatt_service_created", False)),
            "gatt_characteristic_created": bool(
                raw.get("gatt_characteristic_created", False)
            ),
            "advertisement_offload_supported": bool(
                raw.get(
                    "advertisement_offload_supported",
                    self._advertisement_offload_supported,
                )
            ),
            "advertising_active": gatt_active,
            "companion_advertising_active": companion_active,
            "peripheral_error": periph_err,
            "central_error": central_err,
            "gatt_server_status": str(
                raw.get("gatt_server_status") or "Not initialized"
            ),
            "discovery_advertisement_status": str(
                raw.get("discovery_advertisement_status") or "Inactive"
            ),
            "scanner_status": "Active" if effective_scanning else "Stopped",
            "service_uuid": str(
                raw.get("service_uuid") or BITCHAT_SERVICE_UUID.upper()
            ),
            "characteristic_uuid": str(
                raw.get("characteristic_uuid") or BITCHAT_CHARACTERISTIC_UUID.upper()
            ),
            "scan_started_at": scan_started_at,
            "scan_duration_seconds": scan_duration,
            "last_successful_scan_at": last_successful_scan_at,
            "gatt": gatt_sub,
            "discovered_peers_count": max(
                int(raw.get("discovered_peers_count", 0) or 0), len(disc_peers)
            ),
            "connected_peers_count": len(conn_peers),
            "connected_central_count": central_count,
            "connected_server_clients_count": server_clients_count,
            "active_mtu": active_mtu,
            "connected_peers": conn_peers,
            "discovered_peers": disc_peers,
            "diagnostic_detail": str(raw.get("diagnostic_detail") or ""),
            "error_message": self._error_message or raw.get("last_error"),
            "failed_stage": failed_stage,
            "error_code": error_code,
            "hresult": hresult,
            "error_source": error_source,
            "last_diagnostic_timestamp": float(
                raw.get("last_diagnostic_timestamp") or 0.0
            ),
            "last_refresh_timestamp": refresh_ts,
        }

    def _get_python_fallback_telemetry(self) -> dict[str, Any]:
        if not self.ble_manager or not self.ble_server:
            return {
                "transport": "bluetooth",
                "state": self._state.value,
                "adapter_available": False,
                "adapter_name": "None Detected",
                "adapter_address": "Unavailable",
                "adapter_id": "Unavailable",
                "adapter_state": "Unavailable",
                "radio_state": "unavailable",
                "adapter_initialization": "Not initialized",
                "backend_name": "Unavailable",
                "rust_ble_active": False,
                "native_core_available": HAS_NATIVE_CORE,
                "native_manager_constructed": self._native_ble is not None,
                "native_runtime_supported": False,
                "native_adapter_probed": False,
                "native_scanner_running": False,
                "native_peripheral_running": False,
                "native_runtime_active": False,
                "python_fallback_active": True,
                "overall_ble_status": "Unavailable",
                "ble_supported": False,
                "central_supported": self._central_supported,
                "peripheral_supported": self._peripheral_supported,
                "central_status": "Unavailable",
                "peripheral_status": "Unavailable",
                "advertisement_offload_supported": (
                    self._advertisement_offload_supported
                ),
                "advertising_active": False,
                "companion_advertising_active": False,
                "peripheral_error": self._peripheral_error_message,
                "central_error": self._central_error_message,
                "gatt_server_status": "Stopped",
                "discovery_advertisement_status": "Inactive",
                "scanner_status": "Stopped",
                "service_uuid": BITCHAT_SERVICE_UUID.upper(),
                "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
                "discovered_peers_count": 0,
                "connected_peers_count": 0,
                "connected_central_count": 0,
                "connected_server_clients_count": 0,
                "active_mtu": 185,
                "connected_peers": [],
                "discovered_peers": {},
                "error_message": self._error_message,
                "failed_stage": self._failed_stage,
                "error_code": self._error_code,
                "hresult": self._hresult,
                "error_source": self._error_source,
                "last_refresh_timestamp": self._last_refresh_timestamp,
            }

        adapter = self.ble_manager.adapter_manager.current_info
        adapter_checked = bool(
            adapter.name or adapter.device_id or adapter.radio_state != "unavailable"
        )
        server_telem = self.ble_server.get_telemetry()
        platform = detect_platform()
        if self.ble_server._custom_backend is not None:
            backend_name = type(self.ble_server._custom_backend).__name__
        elif getattr(adapter, "backend_name", ""):
            backend_name = adapter.backend_name
        else:
            backend_name = {
                PlatformKind.WINDOWS: "Windows WinRT GATT (Python fallback)",
                PlatformKind.LINUX: "Linux BlueZ D-Bus (Python fallback)",
                PlatformKind.OTHER: "macOS CoreBluetooth / Bleak central only",
            }[platform]

        scanner_active = bool(self.ble_manager.scanner.is_scanning)
        if scanner_active:
            central_status = "Active (Scanning)"
        elif self._central_error_message:
            central_status = f"Failed — {self._central_error_message}"
        elif self._central_supported:
            central_status = (
                "Idle (Supported)" if adapter.is_enabled else "Bluetooth disabled"
            )
        elif adapter_checked:
            central_status = "Not supported"
        else:
            central_status = "Not initialized"

        if self.ble_server.is_advertising:
            peripheral_status = "Active (GATT Ready)"
        elif self._peripheral_error_message:
            peripheral_status = f"Failed — {self._peripheral_error_message}"
        elif not self._peripheral_supported and adapter_checked:
            peripheral_status = "Not supported"
        elif self._peripheral_supported:
            peripheral_status = (
                "Idle (Supported)" if adapter.is_enabled else "Bluetooth disabled"
            )
        else:
            peripheral_status = "Not initialized"

        gatt_status_detail = server_telem.get("gatt_server_status")
        gatt_status = self._gatt_server_status(server_telem)
        if gatt_status == "Stopped" and gatt_status_detail not in (None, "", "Stopped"):
            gatt_status = str(gatt_status_detail)

        disc_adv_status = str(
            server_telem.get("discovery_advertisement_status")
            or (
                "Active" if server_telem.get("advertisement_registered") else "Inactive"
            )
        )

        if scanner_active and self.ble_server.is_advertising:
            overall_status = "Operational (Central + Peripheral)"
        elif scanner_active:
            overall_status = "Operational (Central-only)"
        elif self.ble_server.is_advertising:
            overall_status = "Operational (Peripheral-only)"
        elif adapter.radio_state in ("off", "disabled"):
            overall_status = "Bluetooth disabled"
        elif not adapter.is_available and adapter_checked:
            overall_status = "Unavailable"
        else:
            overall_status = "Idle"

        central_conns = list(self.ble_manager.connected_peers)
        active_mtu = self._get_python_active_mtu(185)

        return {
            "transport": "bluetooth",
            "state": self._state.value,
            "adapter_available": adapter.is_available,
            "adapter_present": adapter.is_available,
            "adapter_name": adapter.name
            or ("None Detected" if adapter_checked else "Not initialized"),
            "adapter_address": getattr(adapter, "address", "") or "Unavailable",
            "adapter_id": adapter.device_id or "Unavailable",
            "adapter_initialization": (
                "Initialized"
                if adapter.is_available
                else "Unavailable"
                if adapter_checked
                else "Not checked"
            ),
            "backend_name": backend_name,
            "rust_ble_active": False,
            "native_core_available": HAS_NATIVE_CORE,
            "native_manager_constructed": self._native_ble is not None,
            "native_runtime_supported": False,
            "native_adapter_probed": False,
            "native_scanner_running": False,
            "native_peripheral_running": False,
            "native_runtime_active": False,
            "python_fallback_active": True,
            "overall_ble_status": overall_status,
            "platform": platform.value,
            "permission_status": "Not exposed by this platform backend",
            "adapter_state": "On"
            if adapter.is_enabled
            else (
                "Off"
                if adapter.radio_state in ("off", "disabled")
                else "Unavailable"
                if adapter_checked
                else "Not checked"
            ),
            "radio_state": adapter.radio_state,
            "ble_supported": adapter.is_available,
            "central_supported": self._central_supported,
            "peripheral_supported": self._peripheral_supported,
            "central_status": central_status,
            "peripheral_status": peripheral_status,
            "advertisement_offload_supported": (self._advertisement_offload_supported),
            "advertising_active": self.ble_server.is_advertising,
            "companion_advertising_active": bool(
                server_telem.get("has_publisher", False)
            ),
            "gatt_service_created": bool(server_telem.get("service_registered", False)),
            "gatt_characteristic_created": bool(
                server_telem.get("characteristic_registered", False)
            ),
            "peripheral_error": self._peripheral_error_message,
            "central_error": self._central_error_message,
            "gatt_server_status": gatt_status,
            "discovery_advertisement_status": disc_adv_status,
            "scanner_status": "Active" if scanner_active else "Stopped",
            "service_uuid": BITCHAT_SERVICE_UUID.upper(),
            "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
            "scan_started_at": self.ble_manager.scanner.scan_started_at,
            "scan_duration_seconds": self.ble_manager.scanner.scan_duration_seconds,
            "last_successful_scan_at": self.ble_manager.scanner.last_successful_scan_at,
            "gatt": server_telem,
            "discovered_peers_count": len(self.discovered_peers),
            "connected_peers_count": len(self.connected_peers),
            "connected_central_count": len(central_conns),
            "connected_server_clients_count": len(self._server_clients),
            "active_mtu": active_mtu,
            "connected_peers": self.connected_peers,
            "discovered_peers": self.discovered_peers,
            "diagnostic_detail": getattr(adapter, "diagnostic_detail", "") or "",
            "error_message": self._error_message,
            "failed_stage": self._failed_stage or server_telem.get("failed_stage"),
            "error_code": self._error_code
            if self._error_code is not None
            else server_telem.get("error_code"),
            "hresult": self._hresult or server_telem.get("hresult"),
            "error_source": self._error_source or server_telem.get("error_source"),
            "last_refresh_timestamp": self._last_refresh_timestamp,
        }

    def _gatt_server_status(self, telemetry: dict[str, Any]) -> str:
        if telemetry.get("is_advertising"):
            return "Advertising"
        if not self._peripheral_supported:
            return "Unsupported"
        if self._peripheral_error_message:
            return "Failed"
        return "Stopped"
