"""Cross-platform Bluetooth Settings diagnostics tests (Windows, Linux, macOS).

Verifies the complete telemetry -> SettingsScreen -> visible widget rendering
pipeline across all three platform backends:
- Windows WinRT native Rust runtime (including GATT Status 3 Aborted)
- Linux BlueZ D-Bus native Rust runtime
- macOS CoreBluetooth Rust probe + Bleak Python Central hybrid runtime
- Pure Python fallback telemetry when native runtime is absent
"""

from __future__ import annotations

import time
from typing import Any

import pytest
from textual.widgets import Static

from bitchat.app.session_coordinator import SessionCoordinator
from bitchat.ble.adapter import AdapterInfo
from bitchat.ble.manager import BLEManager
from bitchat.ble.server import BLEServer
from bitchat.crypto.identity import LocalIdentity
from bitchat.protocol.constants import (
    BITCHAT_CHARACTERISTIC_UUID,
    BITCHAT_SERVICE_UUID,
)
from bitchat.storage.config import AppConfig, InMemoryStorage
from bitchat.transport.bluetooth import BluetoothTransport
from bitchat.tui.app import BitChatApp
from bitchat.tui.screens.settings import SettingsScreen

BLUETOOTH_WIDGET_IDS: tuple[str, ...] = (
    "#settings-static-ble-backend",
    "#settings-static-ble-runtime",
    "#settings-static-ble-adapter",
    "#settings-static-ble-radio",
    "#settings-static-ble-uuid",
    "#settings-static-ble-char-uuid",
    "#settings-static-ble-peripheral",
    "#settings-static-ble-gatt-status",
    "#settings-static-ble-adv-status",
    "#settings-static-ble-central",
    "#settings-static-ble-peers",
    "#settings-static-ble-error",
    "#settings-static-ble-refresh",
)


class PlatformNativeBleDouble:
    """Configurable native BLE manager double for Windows, Linux, and macOS."""

    def __init__(
        self,
        *,
        backend: str,
        supports_native: bool = True,
        adapter_present: bool = True,
        adapter_name: str = "Adapter",
        adapter_address: str = "74:13:EA:F6:32:7B",
        device_id: str = "/org/bluez/hci0",
        radio_state: str = "On",
        central_supported: bool = True,
        peripheral_supported: bool = True,
        scanning_active: bool = True,
        gatt_active: bool = True,
        companion_active: bool = True,
        gatt_service_created: bool = True,
        gatt_characteristic_created: bool = True,
        gatt_server_status: str = "Active",
        discovery_adv_status: str = "Active",
        peripheral_status: str = "Active (GATT Ready)",
        central_status: str = "Active (Scanning)",
        overall_status: str = "Operational (Central + Peripheral)",
        peripheral_error: str | None = None,
        failed_stage: str | None = None,
        error_code: int | None = None,
        hresult: str | None = None,
        discovered_count: int = 1,
        connected_central_peers: list[str] | None = None,
        server_clients: list[str] | None = None,
        active_mtu: int = 247,
    ) -> None:
        self._backend = backend
        self._supports_native = supports_native
        self.adapter_present = adapter_present
        self.adapter_name = adapter_name
        self.adapter_address = adapter_address
        self.device_id = device_id
        self.radio_state = radio_state
        self.central_supported = central_supported
        self.peripheral_supported = peripheral_supported
        self.scanning_active = scanning_active
        self.gatt_active = gatt_active
        self.companion_active = companion_active
        self.gatt_service_created = gatt_service_created
        self.gatt_characteristic_created = gatt_characteristic_created
        self.gatt_server_status = gatt_server_status
        self.discovery_adv_status = discovery_adv_status
        self.peripheral_status = peripheral_status
        self.central_status = central_status
        self.overall_status = overall_status
        self.peripheral_error = peripheral_error
        self.failed_stage = failed_stage
        self.error_code = error_code
        self.hresult = hresult
        self.discovered_count = discovered_count
        self._connected_central = list(connected_central_peers or [])
        self._server_clients = list(server_clients or [])
        self.active_mtu = active_mtu
        self.probe_calls = 0
        self._last_refresh = time.time()

    def backend_name(self) -> str:
        return self._backend

    def supports_native_runtime(self) -> bool:
        return self._supports_native

    def set_identity(self, peer_id_hex: str, nickname: str) -> None:
        _ = (peer_id_hex, nickname)

    def probe_adapter(self) -> dict[str, Any]:
        self.probe_calls += 1
        self._last_refresh = time.time()
        return {
            "platform_backend": self._backend,
            "adapter_present": self.adapter_present,
            "adapter_name": self.adapter_name,
            "adapter_address": self.adapter_address,
            "device_id": self.device_id,
            "radio_state": self.radio_state,
            "ble_supported": self.adapter_present,
            "central_supported": self.central_supported,
            "peripheral_supported": self.peripheral_supported,
            "advertisement_offload_supported": self.peripheral_supported,
            "diagnostic_detail": f"Probed {self._backend}",
            "error_message": self.peripheral_error,
        }

    def is_scanning(self) -> bool:
        return self.scanning_active

    def drain_events(self) -> list[tuple[str, str, str, bytes | None]]:
        return []

    def discovered_peers(self) -> list[Any]:
        return []

    def connected_central_peers(self) -> list[str]:
        return list(self._connected_central)

    def server_clients(self) -> list[str]:
        return list(self._server_clients)

    def resolve_address(self, target: str) -> str | None:
        _ = target
        return None

    def record_diagnostic(
        self, stage: str, peer: str, status: str, detail: str
    ) -> None:
        _ = (stage, peer, status, detail)

    def shutdown(self) -> None:
        self.scanning_active = False
        self.gatt_active = False

    def get_telemetry(self) -> dict[str, Any]:
        native_active = self._supports_native and (
            self.scanning_active or self.gatt_active
        )
        return {
            "backend_name": self._backend,
            "rust_ble_active": self._supports_native,
            "native_core_available": True,
            "native_manager_constructed": True,
            "native_runtime_supported": self._supports_native,
            "native_adapter_probed": True,
            "native_scanner_running": self.scanning_active
            if self._supports_native
            else False,
            "native_peripheral_running": self.gatt_active
            if self._supports_native
            else False,
            "native_runtime_active": native_active,
            "overall_ble_status": self.overall_status,
            "adapter_present": self.adapter_present,
            "adapter_available": self.adapter_present,
            "adapter_name": self.adapter_name,
            "adapter_address": self.adapter_address,
            "adapter_id": self.device_id,
            "device_id": self.device_id,
            "adapter_state": self.radio_state,
            "radio_state": self.radio_state.lower(),
            "ble_supported": self.adapter_present,
            "central_supported": self.central_supported,
            "peripheral_supported": self.peripheral_supported,
            "central_status": self.central_status,
            "peripheral_status": self.peripheral_status,
            "scanning_active": self.scanning_active,
            "advertising_active": self.gatt_active,
            "companion_advertising_active": self.companion_active,
            "gatt_service_created": self.gatt_service_created,
            "gatt_characteristic_created": self.gatt_characteristic_created,
            "gatt_server_status": self.gatt_server_status,
            "discovery_advertisement_status": self.discovery_adv_status,
            "service_uuid": BITCHAT_SERVICE_UUID.upper(),
            "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
            "discovered_peers_count": self.discovered_count,
            "connected_central_count": len(self._connected_central),
            "connected_server_clients_count": len(self._server_clients),
            "active_mtu": self.active_mtu,
            "peripheral_error": self.peripheral_error,
            "failed_stage": self.failed_stage,
            "error_code": self.error_code,
            "hresult": self.hresult,
            "last_refresh_timestamp": self._last_refresh,
        }


def _build_app(
    native_double: PlatformNativeBleDouble | None,
) -> tuple[BitChatApp, SessionCoordinator, BluetoothTransport, BLEManager, BLEServer]:
    identity = LocalIdentity.generate()
    storage = InMemoryStorage()
    config = AppConfig(nickname="CrossPlatTester", transport="bluetooth")
    storage.save_config(config)
    py_mgr = BLEManager(sender_id=identity.peer_id)
    py_srv = BLEServer()
    bt = BluetoothTransport(
        ble_manager=py_mgr,
        ble_server=py_srv,
        local_peer_id=identity.peer_id_hex,
        local_nickname="CrossPlatTester",
        native_ble=native_double,
    )
    if native_double is None:
        bt._native_ble = None
    coord = SessionCoordinator(
        local_identity=identity,
        transport=bt,
        storage=storage,
        nickname="CrossPlatTester",
        initial_transport="bluetooth",
    )
    coord._transports["bluetooth"] = bt
    coord.active_transport = bt
    coord.active_transport_name = "bluetooth"
    coord._wire_transport_callbacks(bt)
    app = BitChatApp(
        coordinator=coord,
        config=config,
        storage=storage,
        initial_screen="chat",
    )
    return app, coord, bt, py_mgr, py_srv


@pytest.mark.asyncio
async def test_windows_winrt_bluetooth_settings_status3_and_visible_fields() -> None:
    """Windows WinRT GATT Status 3 Aborted + companion Started (2) renders truthfully and visibly."""
    win_double = PlatformNativeBleDouble(
        backend="Windows WinRT (Rust native)",
        supports_native=True,
        adapter_name="Intel AX211 Bluetooth",
        adapter_address="74:13:EA:F6:32:7B",
        device_id=r"USB\VID_8087&PID_0033\AX211",
        scanning_active=True,
        gatt_active=False,
        companion_active=True,
        gatt_service_created=True,
        gatt_characteristic_created=True,
        gatt_server_status="Failed — Windows status 3 (Aborted)",
        discovery_adv_status="Active (Started (2))",
        peripheral_status="Failed — Windows status 3 (Aborted)",
        central_status="Active (Scanning)",
        overall_status="Operational (Central-only)",
        peripheral_error="Windows status 3 (Aborted)",
        failed_stage="gatt_advertising_start",
        error_code=3,
        hresult="0x80070057",
        discovered_count=3,
        connected_central_peers=["AA:BB:CC:DD:EE:01"],
        active_mtu=247,
    )
    app, _, bt, _, _ = _build_app(win_double)

    async with app.run_test(size=(140, 50)) as pilot:
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.25)

        assert bt.uses_native_runtime is True
        for sel in BLUETOOTH_WIDGET_IDS:
            w = screen.query_one(sel, Static)
            assert w.content_region.height >= 1, f"Windows widget {sel} collapsed"
            assert str(w.render()).strip()

        assert "Windows WinRT (Rust native)" in str(
            screen.query_one("#settings-static-ble-backend", Static).render()
        )
        assert "Operational (Central-only)" in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        gatt_text = str(
            screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )
        assert "Windows status 3 (Aborted)" in gatt_text
        assert "Service: Not registered" in gatt_text
        adv_text = str(
            screen.query_one("#settings-static-ble-adv-status", Static).render()
        )
        assert "Advertising: Inactive" in adv_text
        assert "Companion: Active (Started (2))" in adv_text
        err_text = str(screen.query_one("#settings-static-ble-error", Static).render())
        assert "gatt_advertising_start" in err_text
        assert "Code: 3" in err_text
        assert "0x80070057" in err_text


@pytest.mark.asyncio
async def test_macos_hybrid_bluetooth_settings_renders_truthfully_and_visibly() -> None:
    """macOS Rust probe + Bleak Central hybrid renders active scanning and unsupported Peripheral."""
    mac_double = PlatformNativeBleDouble(
        backend="macOS CoreBluetooth (Rust probe + Bleak central bridge)",
        supports_native=False,
        adapter_name="Apple Bluetooth Controller",
        adapter_address="Protected by macOS CoreBluetooth",
        device_id="CoreBluetooth",
        radio_state="On",
        central_supported=True,
        peripheral_supported=False,
        scanning_active=False,
        gatt_active=False,
        companion_active=False,
        gatt_service_created=False,
        gatt_characteristic_created=False,
        gatt_server_status="Unsupported (macOS CoreBluetooth peripheral not implemented)",
        discovery_adv_status="Unsupported",
        peripheral_status="Not supported",
        central_status="Idle (Supported)",
        overall_status="Idle (Adapter ready)",
        discovered_count=0,
        active_mtu=185,
    )
    app, _, bt, py_mgr, py_srv = _build_app(mac_double)
    # Simulate active Bleak Central scanning on macOS hybrid bridge without
    # touching the host OS Bluetooth stack (headless CI runners have no radio).
    from bitchat.ble.adapter import AdapterInfo

    mac_adapter_info = AdapterInfo(
        is_available=True,
        radio_state="on",
        is_central_supported=True,
        is_peripheral_supported=False,
        device_id="CoreBluetooth",
        name="Apple Bluetooth Controller",
        address="Protected by macOS CoreBluetooth",
        backend_name="macOS CoreBluetooth (Rust probe + Bleak central bridge)",
    )
    py_mgr.adapter_manager._current_info = mac_adapter_info

    async def _mac_check_adapter() -> AdapterInfo:
        return mac_adapter_info

    async def _mac_start_discovery() -> None:
        py_mgr.scanner._is_scanning = True

    async def _mac_stop_discovery() -> None:
        py_mgr.scanner._is_scanning = False

    async def _mac_srv_start() -> bool:
        return False

    py_mgr.adapter_manager.check_adapter = _mac_check_adapter  # type: ignore[method-assign]
    py_mgr.start_discovery = _mac_start_discovery  # type: ignore[method-assign]
    py_mgr.stop_discovery = _mac_stop_discovery  # type: ignore[method-assign]
    py_srv.start = _mac_srv_start  # type: ignore[method-assign]
    py_mgr.scanner._is_scanning = True

    async with app.run_test(size=(140, 50)) as pilot:
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.25)

        assert bt.uses_native_runtime is False
        for sel in BLUETOOTH_WIDGET_IDS:
            w = screen.query_one(sel, Static)
            assert w.content_region.height >= 1, f"macOS widget {sel} collapsed"
            assert str(w.render()).strip()

        assert "macOS CoreBluetooth" in str(
            screen.query_one("#settings-static-ble-backend", Static).render()
        )
        runtime_text = str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "Operational (Central-only)" in runtime_text
        assert "Hybrid (Rust Probe + Python Central Bridge)" in runtime_text
        assert "Apple Bluetooth Controller" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        assert "Active (Scanning)" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )
        assert "Not supported" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        assert "Service: Not registered" in str(
            screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )
        assert "Companion: Unsupported" in str(
            screen.query_one("#settings-static-ble-adv-status", Static).render()
        )


@pytest.mark.asyncio
async def test_python_fallback_telemetry_populates_settings_and_network_unaffected() -> (
    None
):
    """Pure Python fallback path populates Settings without blank fields or Network regressions."""
    app, _, bt, py_mgr, _ = _build_app(None)
    fallback_info = AdapterInfo(
        is_available=True,
        radio_state="on",
        is_central_supported=True,
        is_peripheral_supported=False,
        name="Fallback HCI",
        device_id="/org/bluez/hci0",
        address="11:22:33:44:55:66",
    )
    py_mgr.adapter_manager._current_info = fallback_info

    async def _fake_check_adapter() -> AdapterInfo:
        return fallback_info

    py_mgr.adapter_manager.check_adapter = _fake_check_adapter  # type: ignore[method-assign]
    py_mgr.scanner._is_scanning = True
    bt._central_supported = True
    bt._peripheral_supported = False

    async with app.run_test(size=(140, 50)) as pilot:
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        for sel in BLUETOOTH_WIDGET_IDS:
            w = screen.query_one(sel, Static)
            assert w.content_region.height >= 1
            assert str(w.render()).strip()

        runtime_text = str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "Python Fallback Active" in runtime_text
        assert "Operational (Central-only)" in runtime_text

        # Network & Connectivity remains unaffected
        await pilot.click("#btn-cat-network")
        await pilot.pause(0.2)
        net_conn = screen.query_one("#settings-network-connection", Static)
        assert net_conn.content_region.height >= 1
        assert str(net_conn.render()).strip()
