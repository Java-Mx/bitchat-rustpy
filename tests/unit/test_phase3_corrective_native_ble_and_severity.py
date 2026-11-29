"""Phase 3 Corrective Engineering Tests:
- Authoritative Native Rust BLE runtime wiring & zero Python BLE duplication (Section 9.1)
- Nonfatal role warnings vs fatal BLE recovery dialogs, Cases A-F (Section 9.2)
- Settings Bluetooth live telemetry lifecycle & authoritative manager binding (Section 9.3)
- End-to-end Noise XX & bidirectional encrypted/fragmented DM over native BLE event path (Section 8)
"""

from __future__ import annotations

import asyncio
import time
from typing import Any
from unittest.mock import AsyncMock

import pytest
from textual.widgets import Static

from bitchat.app.session_coordinator import SessionCoordinator
from bitchat.ble.manager import BLEManager
from bitchat.ble.server import BLEServer
from bitchat.crypto.identity import LocalIdentity
from bitchat.protocol.constants import (
    BITCHAT_CHARACTERISTIC_UUID,
    BITCHAT_SERVICE_UUID,
)
from bitchat.storage.config import InMemoryStorage
from bitchat.transport.base import TransportState, TransportType, TransportWarning
from bitchat.transport.bluetooth import BluetoothTransport
from bitchat.tui.app import BitChatApp, BleWarningReported
from bitchat.tui.screens.ble_error import BLEErrorModal
from bitchat.tui.screens.connection import ConnectionModal
from bitchat.tui.screens.settings import SettingsScreen
from bitchat.tui.widgets.chat_view import ChatView
from bitchat.tui.widgets.status_bar import StatusBar


class SpyNativeBleManager:
    """Controllable spy double implementing NativeBleTransportManager's exact API."""

    def __init__(
        self,
        *,
        adapter_present: bool = True,
        radio_state: str = "On",
        central_supported: bool = True,
        peripheral_supported: bool = True,
        peripheral_status_3: bool = False,
        companion_adv_ok: bool = True,
        central_scan_fail: bool = False,
        scanner_lies_inactive: bool = False,
        probe_error: str | None = None,
        probe_delay: float = 0.0,
    ) -> None:
        self.adapter_present = adapter_present
        self.radio_state = radio_state
        self.central_supported = central_supported
        self.peripheral_supported = peripheral_supported
        self.peripheral_status_3 = peripheral_status_3
        self.companion_adv_ok = companion_adv_ok
        self.central_scan_fail = central_scan_fail
        self.scanner_lies_inactive = scanner_lies_inactive
        self.probe_error = probe_error
        self.probe_delay = probe_delay

        self.calls: list[str] = []
        self.identity_updates: list[tuple[str, str]] = []
        self.written_frames: list[tuple[str, bytes]] = []
        self.notified_frames: list[bytes] = []
        self._events: list[tuple[str, str, str, bytes | None]] = []
        self._discovered: dict[
            str, tuple[str, str, str | None, int, list[str], float, str]
        ] = {}
        self._connected_central: set[str] = set()
        self._server_clients: set[str] = set()

        self._probed = False
        self._scanning = False
        self._gatt_active = False
        self._companion_active = False
        self._peripheral_init_state = "NotInitialized"
        self._gatt_status = "Not initialized"
        self._adv_status = "Inactive"
        self._peripheral_error: str | None = None
        self._central_error: str | None = None
        self._failed_stage: str | None = None
        self._error_code: int | None = None
        self._hresult: str | None = None
        self._error_source: str | None = None
        self._last_refresh_ts = 0.0
        self._remote_link: SpyNativeBleManager | None = None
        self._local_address = "74:13:EA:F6:32:7B"

    def backend_name(self) -> str:
        return "Windows WinRT (Rust native)"

    def supports_native_runtime(self) -> bool:
        return True

    def set_identity(self, peer_id_hex: str, nickname: str) -> None:
        self.calls.append("set_identity")
        self.identity_updates.append((peer_id_hex, nickname))

    def probe_adapter(self) -> dict[str, Any]:
        self.calls.append("probe_adapter")
        if self.probe_delay > 0:
            time.sleep(self.probe_delay)
        if self.probe_error:
            raise RuntimeError(self.probe_error)
        self._probed = True
        self._last_refresh_ts = time.time()
        return {
            "platform_backend": self.backend_name(),
            "adapter_present": self.adapter_present,
            "adapter_name": "Intel AX211 Bluetooth"
            if self.adapter_present
            else "None Detected",
            "adapter_address": self._local_address
            if self.adapter_present
            else "Unavailable",
            "device_id": "USB\\VID_8087&PID_0033\\AX211"
            if self.adapter_present
            else "Unavailable",
            "radio_state": self.radio_state if self.adapter_present else "Unavailable",
            "ble_supported": self.adapter_present,
            "central_supported": self.central_supported
            if self.adapter_present
            else False,
            "peripheral_supported": self.peripheral_supported
            if self.adapter_present
            else False,
            "advertisement_offload_supported": self.adapter_present,
            "secure_connections_supported": self.adapter_present,
            "max_advertisement_data_length": 160 if self.adapter_present else 0,
            "diagnostic_detail": "Probed via SpyNativeBleManager",
            "error_message": None
            if (self.adapter_present and self.radio_state == "On")
            else "Adapter unavailable or off",
        }

    def start_scan(self) -> None:
        self.calls.append("start_scan")
        if self.central_scan_fail:
            self._scanning = False
            self._central_error = "WinRT watcher failed to start"
            raise RuntimeError(self._central_error)
        self._central_error = None
        self._scanning = not self.scanner_lies_inactive

    def stop_scan(self) -> None:
        self.calls.append("stop_scan")
        self._scanning = False

    def is_scanning(self) -> bool:
        return self._scanning

    def start_peripheral(self) -> tuple[bool, bool, str, str]:
        self.calls.append("start_peripheral")
        if self.peripheral_status_3:
            self._gatt_active = False
            self._peripheral_init_state = "Failed"
            self._gatt_status = "Failed — Windows status 3 (Aborted)"
            self._companion_active = self.companion_adv_ok
            self._adv_status = (
                "Active (Started (2))" if self.companion_adv_ok else "Inactive"
            )
            self._peripheral_error = "Windows GATT Service Provider failed to advertise: Aborted (3 — Windows Bluetooth radio/driver rejected GATT advertising)"
            self._failed_stage = "gatt_advertising_start"
            self._error_code = 3
            self._hresult = None
            self._error_source = "winrt.GattServiceProviderAdvertisementStatus"
            raise RuntimeError(f"__BITCHAT_ERR__:BLEError::{self._peripheral_error}")
        self._gatt_active = True
        self._companion_active = self.companion_adv_ok
        self._peripheral_init_state = "Active"
        self._gatt_status = "Started (2)"
        self._adv_status = (
            "Active (Started (2))" if self.companion_adv_ok else "Inactive"
        )
        self._peripheral_error = None
        self._failed_stage = None
        self._error_code = None
        self._hresult = None
        self._error_source = None
        return (True, self._companion_active, self._gatt_status, self._adv_status)

    def stop_peripheral(self) -> None:
        self.calls.append("stop_peripheral")
        self._gatt_active = False
        self._companion_active = False
        self._adv_status = "Inactive"
        if self._peripheral_init_state != "Failed":
            self._peripheral_init_state = "Stopped"
            self._gatt_status = "Stopped"

    def connect_peer(self, address: str) -> tuple[int, str]:
        self.calls.append("connect_peer")
        norm = address.upper()
        self._connected_central.add(norm)
        self._events.append(
            ("peer_connected", norm, "185|write-without-response", None)
        )
        if self._remote_link is not None:
            self._remote_link._server_clients.add(self._local_address)
            self._remote_link._events.append(
                ("server_subscribed", self._local_address, "", None)
            )
        return (185, "write-without-response")

    def disconnect_peer(self, address: str) -> None:
        self.calls.append("disconnect_peer")
        norm = address.upper()
        self._connected_central.discard(norm)
        self._events.append(("peer_disconnected", norm, "disconnected", None))
        if self._remote_link is not None:
            self._remote_link._server_clients.discard(self._local_address)
            self._remote_link._events.append(
                ("server_unsubscribed", self._local_address, "", None)
            )

    def write_peer(self, address: str, data: bytes) -> None:
        self.calls.append("write_peer")
        norm = address.upper()
        if norm not in self._connected_central:
            raise RuntimeError(f"Peer {norm} not connected")
        self.written_frames.append((norm, data))
        if self._remote_link is not None:
            self._remote_link._server_clients.add(self._local_address)
            self._remote_link._events.append(
                ("server_write", self._local_address, "", data)
            )

    def notify_clients(self, data: bytes) -> int:
        self.calls.append("notify_clients")
        self.notified_frames.append(data)
        if self._remote_link is not None:
            self._remote_link._events.append(
                ("notification", self._local_address, "", data)
            )
            return 1
        return len(self._server_clients)

    def drain_events(self) -> list[tuple[str, str, str, bytes | None]]:
        self.calls.append("drain_events")
        out = list(self._events)
        self._events.clear()
        return out

    def push_discovered(
        self, address: str, name: str, peer_id: str | None = None, rssi: int = -55
    ) -> None:
        norm = address.upper()
        self._discovered[norm] = (
            norm,
            name,
            peer_id,
            rssi,
            [BITCHAT_SERVICE_UUID],
            time.time(),
            "service_uuid",
        )
        self._events.append(
            (
                "peer_discovered",
                norm,
                f"{name}|{peer_id or ''}|{rssi}|service_uuid",
                None,
            )
        )

    def discovered_peers(
        self,
    ) -> list[tuple[str, str, str | None, int, list[str], float, str]]:
        return list(self._discovered.values())

    def connected_central_peers(self) -> list[str]:
        return sorted(self._connected_central)

    def server_clients(self) -> list[str]:
        return sorted(self._server_clients)

    def resolve_address(self, target: str) -> str | None:
        clean = target.strip().lower()
        for addr, _name, pid, *_ in self._discovered.values():
            if addr.lower() == clean or (pid and pid.lower().startswith(clean)):
                return addr
        return None

    def record_diagnostic(
        self, stage: str, peer: str, status: str, detail: str
    ) -> None:
        self.calls.append("record_diagnostic")

    def get_telemetry(self) -> dict[str, Any]:
        self.calls.append("get_telemetry")
        radio_lower = (
            self.radio_state.lower() if self.adapter_present else "unavailable"
        )
        if self._scanning:
            central_status = "Active (Scanning)"
        elif self._central_error:
            central_status = f"Failed — {self._central_error}"
        elif not self._probed:
            central_status = "Not initialized"
        elif not self.adapter_present:
            central_status = "Unavailable"
        elif radio_lower in ("off", "disabled"):
            central_status = "Bluetooth disabled"
        elif self.central_supported:
            central_status = "Idle (Supported)"
        else:
            central_status = "Not supported"

        if self._gatt_active:
            peripheral_status = "Active (GATT Ready)"
        elif self._peripheral_init_state == "Failed":
            peripheral_status = self._gatt_status
        elif not self._probed:
            peripheral_status = "Not initialized"
        elif not self.adapter_present:
            peripheral_status = "Unavailable"
        elif radio_lower in ("off", "disabled"):
            peripheral_status = "Bluetooth disabled"
        elif self.peripheral_supported:
            peripheral_status = "Idle (Supported)"
        else:
            peripheral_status = "Not supported"

        if not self._probed and not self._scanning and not self._gatt_active:
            overall = "Not initialized"
        elif self._probed and not self.adapter_present:
            overall = "Unavailable (No Bluetooth adapter)"
        elif radio_lower in ("off", "disabled"):
            overall = "Bluetooth disabled"
        elif self._scanning and self._gatt_active:
            overall = "Operational (Central + Peripheral)"
        elif self._scanning:
            overall = "Operational (Central-only)"
        elif self._gatt_active:
            overall = "Operational (Peripheral-only)"
        elif self._peripheral_init_state == "Failed" and self._central_error:
            overall = "Failed (No usable BLE role)"
        else:
            overall = "Idle (Adapter ready)"

        native_active = (
            self._scanning
            or self._gatt_active
            or bool(self._connected_central)
            or bool(self._server_clients)
        )
        return {
            "backend_name": self.backend_name(),
            "rust_ble_active": self._probed or native_active,
            "native_core_available": True,
            "native_manager_constructed": True,
            "native_runtime_supported": True,
            "native_adapter_probed": self._probed,
            "native_scanner_running": self._scanning,
            "native_peripheral_running": self._gatt_active,
            "native_runtime_active": native_active,
            "overall_ble_status": overall,
            "adapter_present": self.adapter_present,
            "adapter_available": self.adapter_present,
            "adapter_name": "Intel AX211 Bluetooth"
            if self.adapter_present
            else "None Detected",
            "adapter_address": self._local_address
            if self.adapter_present
            else "Unavailable",
            "adapter_id": "USB\\VID_8087&PID_0033\\AX211"
            if self.adapter_present
            else "Unavailable",
            "adapter_state": self.radio_state if self._probed else "Not initialized",
            "radio_state": radio_lower if self._probed else "not_initialized",
            "ble_supported": self.adapter_present,
            "central_supported": self.central_supported
            if self.adapter_present
            else False,
            "peripheral_supported": self.peripheral_supported
            if self.adapter_present
            else False,
            "scanning_active": self._scanning,
            "scanner_status": "Active" if self._scanning else "Stopped",
            "central_status": central_status,
            "central_error": self._central_error,
            "peripheral_status": peripheral_status,
            "peripheral_init_state": self._peripheral_init_state,
            "gatt_service_created": self._gatt_active or self.peripheral_status_3,
            "gatt_characteristic_created": self._gatt_active
            or self.peripheral_status_3,
            "gatt_server_status": self._gatt_status,
            "discovery_advertisement_status": self._adv_status,
            "advertising_active": self._gatt_active,
            "companion_advertising_active": self._companion_active,
            "peripheral_error": self._peripheral_error,
            "failed_stage": self._failed_stage,
            "error_code": self._error_code,
            "hresult": self._hresult,
            "error_source": self._error_source,
            "service_uuid": BITCHAT_SERVICE_UUID.upper(),
            "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
            "discovered_peers_count": len(self._discovered),
            "connected_central_count": len(self._connected_central),
            "connected_server_clients_count": len(self._server_clients),
            "active_mtu": 185,
            "last_error": self._peripheral_error or self._central_error,
            "last_refresh_timestamp": self._last_refresh_ts,
        }

    def shutdown(self) -> None:
        self.calls.append("shutdown")
        self._scanning = False
        self._gatt_active = False
        self._companion_active = False
        self._connected_central.clear()
        self._server_clients.clear()


def _make_native_coordinator(
    spy: SpyNativeBleManager,
    *,
    nickname: str = "RustNode",
    initial_transport: str = "bluetooth",
) -> tuple[SessionCoordinator, BluetoothTransport, BLEManager, BLEServer]:
    ident = LocalIdentity.generate()
    py_mgr = BLEManager(sender_id=ident.peer_id)
    py_srv = BLEServer()
    py_mgr.start_discovery = AsyncMock(
        side_effect=AssertionError(
            "Python BLEManager.start_discovery must NOT run in native mode!"
        )
    )  # type: ignore[method-assign]
    py_mgr.connect_peer = AsyncMock(
        side_effect=AssertionError(
            "Python BLEManager.connect_peer must NOT run in native mode!"
        )
    )  # type: ignore[method-assign]
    py_srv.start = AsyncMock(
        side_effect=AssertionError(
            "Python BLEServer.start must NOT run in native mode!"
        )
    )  # type: ignore[method-assign]

    bt = BluetoothTransport(
        ble_manager=py_mgr,
        ble_server=py_srv,
        local_peer_id=ident.peer_id_hex,
        local_nickname=nickname,
        native_ble=spy,
    )
    coord = SessionCoordinator(
        local_identity=ident,
        transport=bt if initial_transport == "bluetooth" else None,
        storage=InMemoryStorage(),
        nickname=nickname,
        initial_transport=initial_transport,
    )
    coord._transports["bluetooth"] = bt
    if initial_transport == "bluetooth":
        coord.active_transport = bt
        coord.active_transport_name = "bluetooth"
        coord._wire_transport_callbacks(bt)
    return coord, bt, py_mgr, py_srv


# ===========================================================================
# 9.1 Native Runtime Wiring & Zero Python Duplication Tests
# ===========================================================================


@pytest.mark.asyncio
async def test_native_runtime_wiring_calls_all_rust_ops_and_never_starts_python_stack() -> (
    None
):
    """BluetoothTransport delegates every BLE operation to NativeBleTransportManager
    and never starts Python BLEManager or BLEServer alongside Rust.
    """
    spy = SpyNativeBleManager()
    coord, bt, py_mgr, py_srv = _make_native_coordinator(spy, nickname="AliceRust")

    assert bt.uses_native_runtime is True
    assert spy.identity_updates[-1] == (coord.local_identity.peer_id_hex, "AliceRust")

    await coord.start()
    assert "probe_adapter" in spy.calls
    assert "start_peripheral" in spy.calls
    assert "start_scan" in spy.calls
    assert bt.is_scanning is True

    # Connect, write, drain events, telemetry, and shutdown all go through native Rust manager
    spy.push_discovered("AA:BB:CC:DD:EE:01", "Bob", "1122334455667788", -52)
    await asyncio.sleep(0.05)
    assert "drain_events" in spy.calls
    assert "AA:BB:CC:DD:EE:01" in bt.discovered_peers

    await bt.connect_peer("AA:BB:CC:DD:EE:01")
    assert "connect_peer" in spy.calls
    assert "AA:BB:CC:DD:EE:01" in bt.connected_peers

    await coord.send_broadcast_message("hello native rust ble")
    assert "write_peer" in spy.calls
    assert len(spy.written_frames) >= 1

    telem = bt.get_telemetry()
    assert "get_telemetry" in spy.calls
    assert telem["rust_ble_active"] is True
    assert telem["native_runtime_active"] is True
    assert telem["python_fallback_active"] is False

    await coord.stop()
    assert "shutdown" in spy.calls

    # Python BLE scanner and GATT server must NEVER have been started
    py_mgr.start_discovery.assert_not_awaited()  # type: ignore[attr-defined]
    py_mgr.connect_peer.assert_not_awaited()  # type: ignore[attr-defined]
    py_srv.start.assert_not_awaited()  # type: ignore[attr-defined]


@pytest.mark.asyncio
async def test_false_central_only_success_prevented_when_scanner_not_running() -> None:
    """Section 3.4: If peripheral fails and start_scan returns without is_scanning()==True,
    startup MUST fail fatally rather than claiming Central-only operation.
    """
    spy = SpyNativeBleManager(peripheral_status_3=True, scanner_lies_inactive=True)
    coord, bt, _, _ = _make_native_coordinator(spy)
    errors = []
    coord.on_ble_error = errors.append

    await coord.start()
    assert coord.is_running is False
    assert bt.state == TransportState.ERROR
    assert len(errors) == 1
    await coord.stop()


# ===========================================================================
# 9.2 Warning vs Fatal Dialog Tests (Cases A-F + Dedup + Stale Generation)
# ===========================================================================


@pytest.mark.asyncio
async def test_case_a_windows_central_active_gatt_status_3_nonblocking_warning() -> (
    None
):
    """Case A: Central active + GATT Peripheral status 3 -> usable Central-only,
    NO blocking BLEErrorModal, nonblocking warning visible, Settings shows status 3.
    """
    spy = SpyNativeBleManager(peripheral_status_3=True, companion_adv_ok=True)
    coord, bt, _, _ = _make_native_coordinator(spy)
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        await pilot.pause(0.15)

        assert coord.is_running is True
        assert bt.is_scanning is True
        # MUST NOT push blocking BLEErrorModal!
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)

        status_bar = app.query_one(StatusBar)
        assert "Bluetooth Active" in status_bar.mesh_status
        assert "BLE Central Scanning" in status_bar.mesh_status
        assert "BLE Peripheral Failed" in status_bar.mesh_status

        chat_history = " ".join(
            m.text for m in app.query_one(ChatView)._message_history
        )
        assert "Central-only mode active" in chat_history

        # Repeated identical warning in same generation must NOT duplicate or open modal
        count_before = len(app.query_one(ChatView)._message_history)
        app.post_message(
            BleWarningReported(
                bt._peripheral_error_message or "status 3",
                coord.transport_generation,
            )
        )
        await pilot.pause(0.1)
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)
        assert len(app.query_one(ChatView)._message_history) == count_before

        # Stale generation warning must be ignored
        app.post_message(
            BleWarningReported("stale warning", coord.transport_generation - 1)
        )
        await pilot.pause(0.1)
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)

        # Open Settings -> Bluetooth: GATT status 3 must persist and be visible!
        app.action_open_settings()
        await pilot.pause(0.1)
        assert isinstance(app.screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        gatt_text = str(
            app.screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )
        periph_text = str(
            app.screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        central_text = str(
            app.screen.query_one("#settings-static-ble-central", Static).render()
        )
        adv_text = str(
            app.screen.query_one("#settings-static-ble-adv-status", Static).render()
        )
        err_text = str(
            app.screen.query_one("#settings-static-ble-error", Static).render()
        )
        assert "status 3 (Aborted)" in gatt_text
        assert "status 3 (Aborted)" in periph_text
        assert "Active (Scanning)" in central_text
        assert "Started (2)" in adv_text
        assert "Code: 3" in err_text
        assert "gatt_advertising_start" in err_text

    await coord.stop()


@pytest.mark.asyncio
async def test_case_a_connection_modal_enters_chat_cleanly_in_central_only_mode() -> (
    None
):
    """Selecting BLE from ConnectionModal with AX211 GATT status 3 enters Chat
    cleanly without pushing a blocking BLEErrorModal.
    """
    spy = SpyNativeBleManager(peripheral_status_3=True)
    coord, bt, _, _ = _make_native_coordinator(spy)
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="home"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        await pilot.pause()
        app.screen.action_open_connect()  # type: ignore[attr-defined]
        await pilot.pause()
        assert isinstance(app.screen, ConnectionModal)

        app.screen.action_select_ble()
        await pilot.pause(0.2)

        assert coord.is_running is True
        assert bt.is_scanning is True
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)
        assert not isinstance(app.screen, ConnectionModal)

    await coord.stop()


@pytest.mark.asyncio
async def test_case_b_central_fails_peripheral_active_nonblocking_warning() -> None:
    """Case B: Central scanner fails while GATT Peripheral succeeds ->
    transport stays usable in Peripheral-only mode with nonblocking warning.
    """
    spy = SpyNativeBleManager(central_scan_fail=True, peripheral_status_3=False)
    coord, bt, _, _ = _make_native_coordinator(spy)
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        await pilot.pause(0.15)

        assert coord.is_running is True
        assert bt.state == TransportState.READY
        assert bt.get_telemetry()["advertising_active"] is True
        assert bt.is_scanning is False
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)

        status_bar = app.query_one(StatusBar)
        assert "Bluetooth Active" in status_bar.mesh_status
        assert "BLE Central Failed" in status_bar.mesh_status
        assert "BLE Peripheral Advertising Active" in status_bar.mesh_status

        chat_history = " ".join(
            m.text for m in app.query_one(ChatView)._message_history
        )
        assert "Peripheral-only mode active" in chat_history

    await coord.stop()


@pytest.mark.asyncio
async def test_case_c_both_central_and_peripheral_fail_shows_fatal_modal() -> None:
    """Case C: Both Central and Peripheral fail -> fatal BLEErrorModal presented."""
    spy = SpyNativeBleManager(central_scan_fail=True, peripheral_status_3=True)
    coord, bt, _, _ = _make_native_coordinator(spy)
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        for _ in range(40):
            if (
                not coord.is_running
                and bt.state == TransportState.ERROR
                and isinstance(app.screen, BLEErrorModal)
            ):
                break
            await pilot.pause(0.05)

        assert coord.is_running is False
        assert bt.state == TransportState.ERROR
        assert isinstance(app.screen, BLEErrorModal)

    await coord.stop()


@pytest.mark.asyncio
async def test_case_d_adapter_disabled_shows_recovery_modal() -> None:
    """Case D: Bluetooth radio Off -> TransportState.DISABLED and recovery dialog."""
    spy = SpyNativeBleManager(adapter_present=True, radio_state="Off")
    coord, bt, _, _ = _make_native_coordinator(spy)
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        for _ in range(40):
            if (
                not coord.is_running
                and bt.state == TransportState.DISABLED
                and isinstance(app.screen, BLEErrorModal)
            ):
                break
            await pilot.pause(0.05)

        assert coord.is_running is False
        assert bt.state == TransportState.DISABLED
        assert isinstance(app.screen, BLEErrorModal)

    await coord.stop()


@pytest.mark.asyncio
async def test_case_e_and_f_lan_and_offline_ignore_stale_ble_warnings() -> None:
    """Case E (LAN) and Case F (Offline): stale BLE warnings never interrupt or restart BLE."""
    spy = SpyNativeBleManager(peripheral_status_3=True)
    coord, _bt, _, _ = _make_native_coordinator(spy, initial_transport="offline")
    coord.offline_mode = True
    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )

    async with app.run_test(size=(140, 45)) as pilot:
        await pilot.pause(0.1)
        probes_before = spy.calls.count("probe_adapter")
        app.post_message(
            BleWarningReported(
                TransportWarning(TransportType.BLUETOOTH, "peripheral_start", "stale"),
                coord.transport_generation,
            )
        )
        await pilot.pause(0.1)
        assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)
        assert spy.calls.count("probe_adapter") == probes_before
        assert coord.offline_mode is True


# ===========================================================================
# 9.3 Settings Telemetry Lifecycle & Authoritative Manager Tests
# ===========================================================================


@pytest.mark.asyncio
async def test_settings_bluetooth_lifecycle_uses_authoritative_manager_and_surfaces_errors() -> (
    None
):
    """Verify full Settings -> Bluetooth lifecycle:
    1. Opens Settings and selects Bluetooth -> triggers live probe on SAME manager.
    2. Renders adapter name/address, GATT status, Central status, Rust active indicator.
    3. Clicking Refresh triggers a second controlled probe.
    4. Probe error is displayed visibly rather than swallowed.
    5. Switching away and back refreshes again.
    6. Closing Settings while a refresh is in progress cancels worker cleanly.
    """
    spy = SpyNativeBleManager(peripheral_status_3=True, companion_adv_ok=True)
    coord, _bt, _, _ = _make_native_coordinator(spy)
    await coord.start()
    probes_after_start = spy.calls.count("probe_adapter")

    app = BitChatApp(
        coordinator=coord, storage=InMemoryStorage(), initial_screen="chat"
    )
    async with app.run_test(size=(140, 48)) as pilot:
        await pilot.pause(0.1)
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)

        # Select Bluetooth -> triggers probe on authoritative spy manager
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)
        assert spy.calls.count("probe_adapter") == probes_after_start + 1

        adapter_text = str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        runtime_text = str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        refresh_text = str(
            screen.query_one("#settings-static-ble-refresh", Static).render()
        )
        assert "Intel AX211 Bluetooth" in adapter_text
        assert "74:13:EA:F6:32:7B" in adapter_text
        assert "Operational (Central-only)" in runtime_text
        assert "Active (Production Native Runtime)" in refresh_text

        # Click Refresh -> triggers controlled second probe
        refresh_btn = screen.query_one("#btn-settings-bluetooth-refresh")
        refresh_btn.scroll_visible(animate=False)
        await pilot.pause(0.05)
        await pilot.click("#btn-settings-bluetooth-refresh")
        await pilot.pause(0.2)
        assert spy.calls.count("probe_adapter") == probes_after_start + 2

        # Inject probe failure -> must be visibly shown in error widget
        spy.probe_error = "Simulated WinRT adapter probe timeout"
        await pilot.click("#btn-settings-bluetooth-refresh")
        await pilot.pause(0.2)
        err_text = str(screen.query_one("#settings-static-ble-error", Static).render())
        assert "Simulated WinRT adapter probe timeout" in err_text
        spy.probe_error = None

        # Switch away and back -> refreshes cleanly
        await pilot.click("#btn-cat-general")
        await pilot.pause(0.05)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)
        assert spy.calls.count("probe_adapter") >= probes_after_start + 4

        # Slow probe + immediate Settings close must cancel worker cleanly
        spy.probe_delay = 1.5
        refresh_btn = screen.query_one("#btn-settings-bluetooth-refresh")
        refresh_btn.scroll_visible(animate=False)
        await pilot.pause(0.05)
        await pilot.click("#btn-settings-bluetooth-refresh")
        await pilot.pause(0.05)
        await pilot.click("#btn-settings-cancel")
        await pilot.pause(0.1)
        assert not isinstance(app.screen, SettingsScreen)

    await coord.stop()


# ===========================================================================
# 8. End-to-End Noise XX & Bidirectional Encrypted DM Over Native BLE Path
# ===========================================================================


@pytest.mark.asyncio
async def test_full_noise_xx_and_bidirectional_fragmented_dm_over_native_ble_transport() -> (
    None
):
    """Verify Discovery -> GATT Connect -> Noise M1/M2/M3 -> Authenticated ->
    Bidirectional Encrypted DM + >500B Fragmented Encrypted DM -> Disconnect ->
    Reconnect with fresh handshake keys over real BluetoothTransport native path!
    """
    spy_a = SpyNativeBleManager()
    spy_b = SpyNativeBleManager()
    spy_a._local_address = "11:22:33:44:55:AA"
    spy_b._local_address = "11:22:33:44:55:BB"
    spy_a._remote_link = spy_b
    spy_b._remote_link = spy_a

    coord_a, bt_a, _, _ = _make_native_coordinator(spy_a, nickname="AliceNode")
    coord_b, _bt_b, _, _ = _make_native_coordinator(spy_b, nickname="BobNode")

    recv_a: list[tuple[str, str, bool]] = []
    recv_b: list[tuple[str, str, bool]] = []
    coord_a.on_message_received = lambda s, t, enc: recv_a.append((s, t, enc))
    coord_b.on_message_received = lambda s, t, enc: recv_b.append((s, t, enc))

    await coord_a.start()
    await coord_b.start()

    # Discovery -> Connect
    spy_a.push_discovered(
        spy_b._local_address, "BobNode", coord_b.local_identity.peer_id_hex, -48
    )
    await asyncio.sleep(0.06)
    assert spy_b._local_address in bt_a.discovered_peers

    await coord_a.connect_peer(coord_b.local_identity.peer_id_hex)
    await asyncio.sleep(0.06)

    # Bidirectional encrypted DM (triggers Noise XX M1 -> M2 -> M3 -> Encrypted DM)
    await coord_a.send_direct_message(
        coord_b.local_identity.peer_id_hex, "Hello Bob over Native Rust BLE!"
    )
    for _ in range(30):
        await asyncio.sleep(0.04)
        if any(t == "Hello Bob over Native Rust BLE!" and enc for _, t, enc in recv_b):
            break

    sess_a = coord_a.get_session(coord_b.local_identity.peer_id_hex)
    sess_b = coord_b.get_session(coord_a.local_identity.peer_id_hex)
    assert sess_a is not None and sess_a.is_established
    assert sess_b is not None and sess_b.is_established
    assert sess_a.handshake_hash == sess_b.handshake_hash
    assert any(t == "Hello Bob over Native Rust BLE!" and enc for _, t, enc in recv_b)

    # Reply from responder (Peripheral GATT notify -> Central notification)
    await coord_b.send_direct_message(
        coord_a.local_identity.peer_id_hex, "Reply from Bob via GATT Notify!"
    )
    for _ in range(30):
        await asyncio.sleep(0.04)
        if any(t == "Reply from Bob via GATT Notify!" and enc for _, t, enc in recv_a):
            break
    assert any(t == "Reply from Bob via GATT Notify!" and enc for _, t, enc in recv_a)

    # Fragmented (>500B) encrypted message over native BLE transport
    large_msg = "NATIVE-BLE-FRAG-" + ("Z" * 900)
    await coord_a.send_direct_message(coord_b.local_identity.peer_id_hex, large_msg)
    for _ in range(40):
        await asyncio.sleep(0.05)
        if any(t == large_msg and enc for _, t, enc in recv_b):
            break
    assert any(t == large_msg and enc for _, t, enc in recv_b)

    # Disconnect & reconnect -> fresh ephemeral handshake hash
    first_hash = sess_a.handshake_hash
    await coord_a.disconnect_peer(coord_b.local_identity.peer_id_hex)
    await asyncio.sleep(0.08)

    await coord_a.connect_peer(coord_b.local_identity.peer_id_hex)
    await asyncio.sleep(0.06)
    await coord_a.send_direct_message(
        coord_b.local_identity.peer_id_hex, "Post-reconnect DM!"
    )
    for _ in range(30):
        await asyncio.sleep(0.04)
        if any(t == "Post-reconnect DM!" and enc for _, t, enc in recv_b):
            break

    sess_a_2 = coord_a.get_session(coord_b.local_identity.peer_id_hex)
    assert sess_a_2 is not None and sess_a_2.is_established
    assert sess_a_2.handshake_hash != first_hash
    assert any(t == "Post-reconnect DM!" and enc for _, t, enc in recv_b)

    await coord_a.stop()
    await coord_b.stop()


@pytest.mark.asyncio
async def test_connection_modal_switching_from_offline_or_lan_to_disabled_ble_shows_error_modal() -> (
    None
):
    """User-initiated Bluetooth selection from Offline or LAN MUST display BLEErrorModal
    when Bluetooth is disabled/unavailable, even though rollback keeps active transport
    as offline/lan. Stale background BLE errors while on LAN/Offline remain suppressed.
    """
    from bitchat.tui.app import BleErrorReported

    for initial in ("offline", "lan"):
        spy = SpyNativeBleManager(adapter_present=True, radio_state="Off")
        coord, _bt, _py_mgr, _py_srv = _make_native_coordinator(
            spy, initial_transport=initial
        )
        if initial == "lan":
            lan_t = coord._transports["lan"]

            async def _fake_lan_start(t: Any = lan_t) -> None:
                t._is_running = True
                t._state = TransportState.READY

            async def _fake_lan_stop(t: Any = lan_t) -> None:
                t._is_running = False
                t._state = TransportState.OFFLINE

            lan_t.start = _fake_lan_start  # type: ignore[method-assign]
            lan_t.stop = _fake_lan_stop  # type: ignore[method-assign]
            lan_t.get_telemetry = lambda: {  # type: ignore[method-assign]
                "status": "Connected",
                "discovery": "Active",
                "listening": "Active",
            }
        app = BitChatApp(coordinator=coord, storage=InMemoryStorage())
        async with app.run_test(size=(120, 45)) as pilot:
            await pilot.pause(0.05)
            # 1. Stale background BLE error while on offline/lan MUST be ignored.
            app.post_message(
                BleErrorReported(
                    "Stale background BLE error",
                    generation=coord.transport_generation,
                )
            )
            await pilot.pause()
            assert not any(isinstance(s, BLEErrorModal) for s in app._screen_stack)

            # 2. Explicit user selection of Bluetooth in ConnectionModal MUST present BLEErrorModal.
            app.push_screen(ConnectionModal())
            await pilot.pause()
            assert isinstance(app.screen, ConnectionModal)
            app.screen.action_select_ble()
            for _ in range(15):
                await pilot.pause(0.05)
                if any(isinstance(s, BLEErrorModal) for s in app._screen_stack):
                    break
            assert any(isinstance(s, BLEErrorModal) for s in app._screen_stack), (
                f"Expected BLEErrorModal when switching from {initial} to disabled BLE"
            )
        await coord.stop()

    # 3. Retry Adapter succeeding in Central-only mode (GATT status 3) MUST NOT re-open BLEErrorModal.
    spy_retry = SpyNativeBleManager(peripheral_status_3=True)
    coord_r, _bt_r, _, _ = _make_native_coordinator(spy_retry)
    app_r = BitChatApp(
        coordinator=coord_r, storage=InMemoryStorage(), initial_screen="chat"
    )
    async with app_r.run_test(size=(120, 45)) as pilot:
        await pilot.pause(0.1)
        await app_r._handle_ble_retry()
        await pilot.pause(0.1)
        assert not any(isinstance(s, BLEErrorModal) for s in app_r._screen_stack)
    await coord_r.stop()


@pytest.mark.asyncio
async def test_macos_hybrid_telemetry_reflects_active_bleak_central_scanning_and_connections() -> (
    None
):
    """On macOS (Rust adapter probe + Bleak Central runtime), get_telemetry() must
    combine native hardware probe fields with live Bleak scanner/connection state
    rather than reporting Central as Idle/Stopped with 0 peers.
    """

    class _MacosProbeSpy(SpyNativeBleManager):
        def backend_name(self) -> str:
            return "macOS CoreBluetooth (Rust probe)"

        def supports_native_runtime(self) -> bool:
            return False

        def get_telemetry(self) -> dict[str, Any]:
            base = super().get_telemetry()
            base["backend_name"] = self.backend_name()
            base["native_runtime_supported"] = False
            base["rust_ble_active"] = False
            base["native_runtime_active"] = False
            base["peripheral_supported"] = False
            base["peripheral_status"] = "Not supported"
            base["gatt_server_status"] = (
                "Unsupported (macOS CoreBluetooth peripheral not implemented)"
            )
            base["scanning_active"] = False
            base["central_status"] = "Idle (Supported)"
            base["overall_ble_status"] = "Idle (Adapter ready)"
            return base

    ident = LocalIdentity.generate()
    py_mgr = BLEManager(sender_id=ident.peer_id)
    py_srv = BLEServer()
    spy = _MacosProbeSpy(peripheral_supported=False)
    bt = BluetoothTransport(
        ble_manager=py_mgr,
        ble_server=py_srv,
        local_peer_id=ident.peer_id_hex,
        local_nickname="MacUser",
        native_ble=spy,
    )
    # Simulate macOS where native probe matches OS, but native runtime is unsupported
    bt._native_ble_injected = False
    bt._native_matches_current_platform = lambda: True  # type: ignore[method-assign]
    assert bt.uses_native_runtime is False
    assert bt._uses_native_telemetry() is True

    await bt.refresh_diagnostics()
    # Simulate active Python Bleak Central scanner + 1 connected peer with MTU 247
    py_mgr.scanner._is_scanning = True
    fake_conn = type("_FakeConn", (), {"mtu": 247, "is_ready": True})()
    fake_peer_transport = type("_FakePeerTransport", (), {"connection": fake_conn})()
    py_mgr._transports["AA:BB:CC:DD:EE:99"] = fake_peer_transport  # type: ignore[assignment]

    telem = bt.get_telemetry()
    assert telem["python_fallback_active"] is True
    assert telem["rust_ble_active"] is False
    assert telem["scanner_status"] == "Active"
    assert telem["central_status"] == "Active (Scanning)"
    assert telem["overall_ble_status"] == "Operational (Central-only)"
    assert telem["peripheral_status"] == "Not supported"
    assert telem["connected_central_count"] == 1
    assert telem["active_mtu"] == 247


@pytest.mark.asyncio
async def test_unexpected_central_scanner_stop_event_escalates_when_peripheral_inactive() -> (
    None
):
    """When Central-only scanner stops unexpectedly at runtime, drain_native_events_once
    must escalate to fatal TransportError instead of silently staying operational.
    """
    spy = SpyNativeBleManager(peripheral_status_3=True)
    coord, bt, _py_mgr, _py_srv = _make_native_coordinator(spy)

    await coord.start()
    assert bt.is_scanning is True
    assert bt.state == TransportState.SCANNING

    errors: list[Any] = []
    bt.on_error = lambda err: errors.append(err)

    # Simulate WinRT watcher stopping unexpectedly
    spy._scanning = False
    spy._events.append(
        (
            "error",
            "central_scan",
            "Windows BLE scanner stopped unexpectedly (BluetoothError=3)",
            None,
        )
    )
    bt.drain_native_events_once()

    assert bt.state == TransportState.ERROR
    assert bt.is_running is False
    assert len(errors) == 1
    assert "stopped unexpectedly" in errors[0].message

    await coord.stop()
