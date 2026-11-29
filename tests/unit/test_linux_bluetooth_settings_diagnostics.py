"""Regression tests for Linux Bluetooth Settings diagnostics and visible rendering.

Reproduces and guards against the Ubuntu Settings → Bluetooth blank-field defect
caused by ``.safe-ident-display`` collapsing to ``content_region.height == 0``
when ``height: 1`` combined with a 2-row solid border, and verifies truthful
Linux Rust BlueZ telemetry mapping across all BLE operating states.
"""

from __future__ import annotations

import time
from typing import Any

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
from bitchat.storage.config import AppConfig, InMemoryStorage
from bitchat.transport.bluetooth import BluetoothTransport
from bitchat.tui.app import BitChatApp
from bitchat.tui.screens.settings import SettingsScreen

ALL_BLUETOOTH_FIELD_SELECTORS: tuple[str, ...] = (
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


class LinuxSpyNativeBleManager:
    """Controllable Linux BlueZ Rust NativeBleTransportManager test double."""

    def __init__(
        self,
        *,
        adapter_present: bool = True,
        radio_state: str = "On",
        central_supported: bool = True,
        peripheral_supported: bool = True,
        scanning_active: bool = True,
        gatt_active: bool = True,
        companion_active: bool = True,
        gatt_service_created: bool = True,
        gatt_characteristic_created: bool = True,
        peripheral_error: str | None = None,
        central_error: str | None = None,
        failed_stage: str | None = None,
        error_code: int | None = None,
        discovered_count: int = 2,
        connected_central_count: int = 1,
        server_clients_count: int = 1,
        active_mtu: int | None = 247,
        adapter_name: str = "HP-Envy",
        adapter_address: str = "74:13:EA:F6:32:7B",
        device_id: str = "/org/bluez/hci0",
    ) -> None:
        self.adapter_present = adapter_present
        self.radio_state = radio_state
        self.central_supported = central_supported
        self.peripheral_supported = peripheral_supported
        self.scanning_active = scanning_active
        self.gatt_active = gatt_active
        self.companion_active = companion_active
        self.gatt_service_created = gatt_service_created
        self.gatt_characteristic_created = gatt_characteristic_created
        self.peripheral_error = peripheral_error
        self.central_error = central_error
        self.failed_stage = failed_stage
        self.error_code = error_code
        self.discovered_count = discovered_count
        self.connected_central_count = connected_central_count
        self.server_clients_count = server_clients_count
        self.active_mtu = active_mtu
        self.adapter_name = adapter_name
        self.adapter_address = adapter_address
        self.device_id = device_id
        self.probe_count = 0
        self._last_refresh_ts = time.time()

    def backend_name(self) -> str:
        return "Linux BlueZ D-Bus (Rust native zbus)"

    def supports_native_runtime(self) -> bool:
        return True

    def set_identity(self, peer_id_hex: str, nickname: str) -> None:
        _ = (peer_id_hex, nickname)

    def probe_adapter(self) -> dict[str, Any]:
        self.probe_count += 1
        self._last_refresh_ts = time.time()
        return {
            "platform_backend": self.backend_name(),
            "adapter_present": self.adapter_present,
            "adapter_name": self.adapter_name
            if self.adapter_present
            else "None Detected",
            "adapter_address": self.adapter_address
            if self.adapter_present
            else "Unavailable",
            "device_id": self.device_id if self.adapter_present else "Unavailable",
            "radio_state": self.radio_state if self.adapter_present else "Unavailable",
            "ble_supported": self.adapter_present,
            "central_supported": self.adapter_present and self.central_supported,
            "peripheral_supported": self.adapter_present and self.peripheral_supported,
            "advertisement_offload_supported": self.adapter_present
            and self.peripheral_supported,
            "diagnostic_detail": "BlueZ adapter probe",
            "error_message": None
            if self.adapter_present
            else "No Bluetooth adapter found in BlueZ",
        }

    def start_scan(self) -> None:
        if self.central_error:
            raise ValueError(self.central_error)
        self.scanning_active = True

    def stop_scan(self) -> None:
        self.scanning_active = False

    def is_scanning(self) -> bool:
        return self.scanning_active

    def start_peripheral(self) -> tuple[bool, bool, str, str]:
        if self.peripheral_error:
            self.gatt_active = False
            raise ValueError(self.peripheral_error)
        self.gatt_active = True
        self.gatt_service_created = True
        self.gatt_characteristic_created = True
        return (
            self.gatt_active,
            self.companion_active,
            f"Active (registered on {self.device_id})",
            "Active (ServiceUUID + ManufacturerData)",
        )

    def stop_peripheral(self) -> None:
        self.gatt_active = False
        self.companion_active = False

    def drain_events(self) -> list[tuple[str, str, str, bytes | None]]:
        return []

    def discovered_peers(self) -> list[Any]:
        return []

    def connected_peers(self) -> list[str]:
        return []

    def connected_central_peers(self) -> list[str]:
        return []

    def server_clients(self) -> list[str]:
        return []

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
        self.companion_active = False

    def get_telemetry(self) -> dict[str, Any]:
        radio_off = self.radio_state.lower() in ("off", "disabled")
        if not self.adapter_present:
            central_status = "Unavailable"
            peripheral_status = "Unavailable"
            overall = "Unavailable"
            gatt_status = "Unavailable"
            adv_status = "Inactive"
        elif radio_off:
            central_status = "Bluetooth disabled"
            peripheral_status = "Bluetooth disabled"
            overall = "Adapter Disabled"
            gatt_status = "Not initialized"
            adv_status = "Inactive"
        else:
            if self.scanning_active:
                central_status = "Active (Scanning)"
            elif self.central_error:
                central_status = f"Failed — {self.central_error}"
            elif self.central_supported:
                central_status = "Idle (Supported)"
            else:
                central_status = "Not supported"

            if self.gatt_active:
                peripheral_status = "Active (GATT Ready)"
                gatt_status = f"Active (registered on {self.device_id})"
            elif self.peripheral_error:
                peripheral_status = f"Failed — {self.peripheral_error}"
                gatt_status = f"Failed — {self.peripheral_error}"
            elif self.peripheral_supported:
                peripheral_status = "Idle (Supported)"
                gatt_status = "Not initialized"
            else:
                peripheral_status = "Not supported"
                gatt_status = "Not supported"

            adv_status = (
                "Active (ServiceUUID + ManufacturerData)"
                if self.companion_active
                else "Inactive"
            )
            if self.scanning_active and self.gatt_active:
                overall = "Operational (Central + Peripheral)"
            elif self.scanning_active:
                overall = "Operational (Central-only)"
            elif self.gatt_active:
                overall = "Operational (Peripheral-only)"
            elif self.central_error or self.peripheral_error:
                overall = "Failed"
            else:
                overall = "Idle (Adapter ready)"

        runtime_active = (
            self.adapter_present
            and not radio_off
            and (self.scanning_active or self.gatt_active)
        )
        return {
            "backend_name": self.backend_name(),
            "rust_ble_active": True,
            "native_core_available": True,
            "native_manager_constructed": True,
            "native_runtime_supported": True,
            "native_adapter_probed": True,
            "native_scanner_running": self.scanning_active,
            "native_peripheral_running": self.gatt_active,
            "native_runtime_active": runtime_active,
            "overall_ble_status": overall,
            "adapter_present": self.adapter_present,
            "adapter_available": self.adapter_present,
            "adapter_name": self.adapter_name
            if self.adapter_present
            else "None Detected",
            "adapter_address": self.adapter_address
            if self.adapter_present
            else "Unavailable",
            "adapter_id": self.device_id if self.adapter_present else "Unavailable",
            "device_id": self.device_id if self.adapter_present else "Unavailable",
            "adapter_state": self.radio_state
            if self.adapter_present
            else "Unavailable",
            "radio_state": (
                self.radio_state.lower() if self.adapter_present else "unavailable"
            ),
            "ble_supported": self.adapter_present,
            "central_supported": self.adapter_present and self.central_supported,
            "peripheral_supported": self.adapter_present and self.peripheral_supported,
            "central_status": central_status,
            "peripheral_status": peripheral_status,
            "scanning_active": self.scanning_active,
            "advertising_active": self.gatt_active,
            "companion_advertising_active": self.companion_active,
            "gatt_service_created": self.gatt_service_created,
            "gatt_characteristic_created": self.gatt_characteristic_created,
            "gatt_server_status": gatt_status,
            "discovery_advertisement_status": adv_status,
            "service_uuid": BITCHAT_SERVICE_UUID.upper(),
            "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
            "discovered_peers_count": self.discovered_count,
            "connected_central_count": self.connected_central_count,
            "connected_server_clients_count": self.server_clients_count,
            "active_mtu": self.active_mtu,
            "peripheral_error": self.peripheral_error,
            "central_error": self.central_error,
            "failed_stage": self.failed_stage,
            "error_code": self.error_code,
            "hresult": None,
            "last_refresh_timestamp": self._last_refresh_ts,
        }


def _make_linux_ble_app(
    spy: LinuxSpyNativeBleManager,
) -> tuple[BitChatApp, SessionCoordinator, BluetoothTransport]:
    identity = LocalIdentity.generate()
    storage = InMemoryStorage()
    config = AppConfig(nickname="UbuntuTester", transport="bluetooth")
    storage.save_config(config)
    ble_manager = BLEManager(sender_id=identity.peer_id)
    ble_server = BLEServer()
    bt = BluetoothTransport(
        ble_manager=ble_manager,
        ble_server=ble_server,
        local_peer_id=identity.peer_id_hex,
        local_nickname="UbuntuTester",
        native_ble=spy,
    )
    coord = SessionCoordinator(
        local_identity=identity,
        transport=bt,
        storage=storage,
        nickname="UbuntuTester",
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
    return app, coord, bt


@pytest.mark.asyncio
async def test_active_bluetooth_settings_fields_have_nonzero_visible_content_height() -> (
    None
):
    """Exact reproduction guard: active Linux BLE must never render blank Settings boxes.

    Every ``.safe-ident-display`` box in Settings → Bluetooth (and Identity /
    Network) must have ``content_region.height >= 1`` in addition to populated
    text, and rendered SVG output must contain the live Linux BlueZ telemetry.
    """
    spy = LinuxSpyNativeBleManager()
    app, _coord, bt = _make_linux_ble_app(spy)

    async with app.run_test(size=(130, 50)) as pilot:
        await pilot.pause(0.1)
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)

        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.25)

        assert bt.uses_native_runtime is True
        assert bt.get_telemetry()["python_fallback_active"] is False

        for selector in ALL_BLUETOOTH_FIELD_SELECTORS:
            widget = screen.query_one(selector, Static)
            rendered = str(widget.render()).strip()
            assert rendered, f"{selector} text must not be empty"
            assert widget.content_region.height >= 1, (
                f"{selector} collapsed to 0 content rows (region={widget.region}, "
                f"content_region={widget.content_region}); text would appear blank!"
            )

        # Verify actual rendered compositor output contains live Linux values
        svg_top = app.export_screenshot()
        assert "Linux" in svg_top and "HP-Envy" in svg_top
        assert "74:13:EA:F6:32:7B" in svg_top

        screen.query_one("#settings-static-ble-gatt-status").scroll_visible(
            animate=False
        )
        await pilot.pause(0.1)
        svg_mid = app.export_screenshot()
        assert BITCHAT_SERVICE_UUID.upper() in svg_mid
        assert BITCHAT_CHARACTERISTIC_UUID.upper() in svg_mid
        assert "Registered" in svg_mid

        # Verify all Rust telemetry keys mapped cleanly into the UI
        assert "Linux BlueZ D-Bus (Rust native zbus)" in str(
            screen.query_one("#settings-static-ble-backend", Static).render()
        )
        assert "Operational (Central + Peripheral)" in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "HP-Envy | Addr: 74:13:EA:F6:32:7B | ID: /org/bluez/hci0" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        radio_text = str(
            screen.query_one("#settings-static-ble-radio", Static).render()
        )
        assert "Radio: On" in radio_text
        assert "BLE Available: Yes" in radio_text
        assert "Central: Supported" in radio_text
        assert "Peripheral: Supported" in radio_text

        assert "Active (GATT Ready)" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        gatt_text = str(
            screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )
        assert "Active (registered on /org/bluez/hci0)" in gatt_text
        assert "Service: Registered" in gatt_text
        assert "Characteristic: Registered" in gatt_text

        adv_text = str(
            screen.query_one("#settings-static-ble-adv-status", Static).render()
        )
        assert "Advertising: Active" in adv_text
        assert "ServiceUUID + ManufacturerData" in adv_text

        assert "Active (Scanning)" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )
        peers_text = str(
            screen.query_one("#settings-static-ble-peers", Static).render()
        )
        assert "Discovered: 2" in peers_text
        assert "Connected Central: 1" in peers_text
        assert "Server Clients: 1" in peers_text
        assert "ATT MTU: 247B" in peers_text

        refresh_text = str(
            screen.query_one("#settings-static-ble-refresh", Static).render()
        )
        assert "Refreshed " in refresh_text
        assert "Active (Production Native Runtime)" in refresh_text


@pytest.mark.asyncio
async def test_bluetooth_settings_adapter_missing_and_radio_disabled_states() -> None:
    """Missing adapter and disabled radio must render truthful unavailable/disabled text."""
    # Case 1: Adapter missing
    spy_missing = LinuxSpyNativeBleManager(
        adapter_present=False,
        scanning_active=False,
        gatt_active=False,
        companion_active=False,
        gatt_service_created=False,
        gatt_characteristic_created=False,
    )
    app_missing, _, _ = _make_linux_ble_app(spy_missing)
    async with app_missing.run_test(size=(130, 50)) as pilot:
        app_missing.action_open_settings()
        await pilot.pause(0.1)
        screen = app_missing.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert "None Detected" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        assert "BLE Available: No" in str(
            screen.query_one("#settings-static-ble-radio", Static).render()
        )
        assert "Unavailable" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )
        assert "Unavailable" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        assert "Service: Not registered" in str(
            screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )

    # Case 2: Adapter present, radio powered off
    spy_off = LinuxSpyNativeBleManager(
        adapter_present=True,
        radio_state="Off",
        scanning_active=False,
        gatt_active=False,
        companion_active=False,
        gatt_service_created=False,
        gatt_characteristic_created=False,
    )
    app_off, _, _ = _make_linux_ble_app(spy_off)
    async with app_off.run_test(size=(130, 50)) as pilot:
        app_off.action_open_settings()
        await pilot.pause(0.1)
        screen = app_off.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert "Radio: Off" in str(
            screen.query_one("#settings-static-ble-radio", Static).render()
        )
        assert "Bluetooth disabled" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )
        assert "Bluetooth disabled" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )


@pytest.mark.asyncio
async def test_bluetooth_settings_central_only_peripheral_only_and_gatt_failure() -> (
    None
):
    """Verify truthful role distinctions for Central-only, Peripheral-only, and GATT failure."""
    # Central-only operation
    spy_central = LinuxSpyNativeBleManager(
        peripheral_supported=False,
        scanning_active=True,
        gatt_active=False,
        companion_active=False,
        gatt_service_created=False,
        gatt_characteristic_created=False,
    )
    app_c, _, _ = _make_linux_ble_app(spy_central)
    async with app_c.run_test(size=(130, 50)) as pilot:
        app_c.action_open_settings()
        await pilot.pause(0.1)
        screen = app_c.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert "Operational (Central-only)" in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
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

    # Peripheral-only operation
    spy_periph = LinuxSpyNativeBleManager(
        central_supported=True,
        peripheral_supported=True,
        scanning_active=False,
        gatt_active=True,
        companion_active=True,
        central_error="StartDiscovery blocked",
    )
    app_p, _, _ = _make_linux_ble_app(spy_periph)
    async with app_p.run_test(size=(130, 50)) as pilot:
        app_p.action_open_settings()
        await pilot.pause(0.1)
        screen = app_p.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert "Operational (Peripheral-only)" in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "Active (GATT Ready)" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        assert "StartDiscovery blocked" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )

    # GATT startup failure even though hardware supports Peripheral
    spy_fail = LinuxSpyNativeBleManager(
        peripheral_supported=True,
        scanning_active=True,
        gatt_active=False,
        companion_active=False,
        gatt_service_created=False,
        gatt_characteristic_created=False,
        peripheral_error="org.bluez.Error.Failed: GATT registration denied",
        failed_stage="gatt_register_application",
        error_code=5,
    )
    app_f, _, _ = _make_linux_ble_app(spy_fail)
    async with app_f.run_test(size=(130, 50)) as pilot:
        app_f.action_open_settings()
        await pilot.pause(0.1)
        screen = app_f.screen
        assert isinstance(screen, SettingsScreen)
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert "Peripheral: Supported" in str(
            screen.query_one("#settings-static-ble-radio", Static).render()
        )
        gatt_text = str(
            screen.query_one("#settings-static-ble-gatt-status", Static).render()
        )
        assert "GATT registration denied" in gatt_text
        assert "Service: Not registered" in gatt_text
        assert "Advertising: Inactive" in str(
            screen.query_one("#settings-static-ble-adv-status", Static).render()
        )
        err_text = str(screen.query_one("#settings-static-ble-error", Static).render())
        assert "gatt_register_application" in err_text
        assert "Code: 5" in err_text


@pytest.mark.asyncio
async def test_bluetooth_settings_missing_optional_fields_refresh_and_category_switching() -> (
    None
):
    """Missing optional fields show explicit fallbacks; refresh & category switching stay accurate."""
    spy = LinuxSpyNativeBleManager(
        active_mtu=None,
        adapter_address="",
        device_id="",
        discovered_count=0,
    )
    app, _, _ = _make_linux_ble_app(spy)

    async with app.run_test(size=(130, 50)) as pilot:
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)

        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        adapter_text = str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        assert "Addr: Unavailable" in adapter_text
        assert "ID: Unavailable" in adapter_text
        # Missing optional MTU falls back explicitly rather than blank
        peers_text = str(
            screen.query_one("#settings-static-ble-peers", Static).render()
        )
        assert "Discovered: 0" in peers_text

        # Mutate live telemetry and trigger Refresh -> UI updates immediately
        spy.discovered_count = 4
        spy.adapter_address = "AA:BB:CC:DD:EE:FF"
        spy.device_id = "/org/bluez/hci1"
        spy.active_mtu = 512
        probes_before = spy.probe_count

        refresh_btn = screen.query_one("#btn-settings-bluetooth-refresh")
        refresh_btn.scroll_visible(animate=False)
        await pilot.pause(0.05)
        await pilot.click("#btn-settings-bluetooth-refresh")
        await pilot.pause(0.2)

        assert spy.probe_count == probes_before + 1
        assert "AA:BB:CC:DD:EE:FF" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        assert "/org/bluez/hci1" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        updated_peers = str(
            screen.query_one("#settings-static-ble-peers", Static).render()
        )
        assert "Discovered: 4" in updated_peers
        assert "ATT MTU: 512B" in updated_peers

        # Switch to Network & Connectivity -> remains intact and visibly sized
        await pilot.click("#btn-cat-network")
        await pilot.pause(0.2)
        assert screen.active_category == "network"
        net_widget = screen.query_one("#settings-network-connection", Static)
        assert str(net_widget.render()).strip()
        assert net_widget.content_region.height >= 1

        # Switch back to Bluetooth -> values preserved and visibly sized
        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)
        assert screen.active_category == "bluetooth"
        assert "AA:BB:CC:DD:EE:FF" in str(
            screen.query_one("#settings-static-ble-adapter", Static).render()
        )
        for selector in ALL_BLUETOOTH_FIELD_SELECTORS:
            w = screen.query_one(selector, Static)
            assert w.content_region.height >= 1
            assert str(w.render()).strip()


@pytest.mark.asyncio
async def test_bluetooth_settings_prefers_native_runtime_over_inactive_python_fallback() -> (
    None
):
    """Native Rust telemetry must be shown even while Python BLEManager/BLEServer stay idle."""
    spy = LinuxSpyNativeBleManager(
        adapter_name="HP-Envy",
        adapter_address="74:13:EA:F6:32:7B",
        device_id="/org/bluez/hci0",
        scanning_active=True,
        gatt_active=True,
    )
    app, _coord, bt = _make_linux_ble_app(spy)
    assert bt.ble_manager is not None
    assert bt.ble_server is not None
    assert bt.ble_manager.scanner.is_scanning is False
    assert bt.ble_server.is_advertising is False

    async with app.run_test(size=(130, 50)) as pilot:
        app.action_open_settings()
        await pilot.pause(0.1)
        screen = app.screen
        assert isinstance(screen, SettingsScreen)

        await pilot.click("#btn-cat-bluetooth")
        await pilot.pause(0.2)

        assert bt.uses_native_runtime is True
        assert bt.get_telemetry()["python_fallback_active"] is False
        assert "Active (Production Native Runtime)" in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "Python Fallback" not in str(
            screen.query_one("#settings-static-ble-runtime", Static).render()
        )
        assert "Active (Scanning)" in str(
            screen.query_one("#settings-static-ble-central", Static).render()
        )
        assert "Active (GATT Ready)" in str(
            screen.query_one("#settings-static-ble-peripheral", Static).render()
        )
        # Python fallback stack remained untouched
        assert bt.ble_manager.scanner.is_scanning is False
        assert bt.ble_server.is_advertising is False

        # Verify explicit 'Unavailable' fallback when active_mtu is absent in partial telemetry
        screen._bluetooth_info = {
            "backend_name": "Linux BlueZ D-Bus (Rust native zbus)",
            "adapter_available": True,
            "adapter_name": "HP-Envy",
            "adapter_state": "On",
            "active_mtu": None,
        }
        orig_get_bt = screen._get_bluetooth_transport
        screen._get_bluetooth_transport = lambda: None  # type: ignore[method-assign]
        try:
            screen._render_bluetooth_information()
        finally:
            screen._get_bluetooth_transport = orig_get_bt  # type: ignore[method-assign]
        assert "ATT MTU: Unavailable" in str(
            screen.query_one("#settings-static-ble-peers", Static).render()
        )
