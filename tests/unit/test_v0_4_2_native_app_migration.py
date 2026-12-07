"""Comprehensive automated tests for BitChat v0.4.2 Rust backend migration,
Settings redesign, Platinum Black theme, Telemetry improvements, and Quit lifecycle.
"""

from __future__ import annotations

import json
from typing import TYPE_CHECKING

import pytest
from textual.widgets import DataTable, RadioButton

from bitchat._native import _core, require_native_core
from bitchat.commands.parser import CommandParser, CommandType, get_command_suggestions
from bitchat.crypto.identity import LocalIdentity
from bitchat.storage.config import AppConfig, FileConfigStorage, InMemoryStorage
from bitchat.tui.app import BitChatApp
from bitchat.tui.screens.commands import CommandsScreen
from bitchat.tui.screens.edit_theme import EditThemeModal
from bitchat.tui.screens.home import HomeScreen
from bitchat.tui.screens.settings import SettingsScreen
from bitchat.tui.screens.telemetry import TelemetryScreen
from bitchat.tui.theme import ACCENT_CHOICES, get_theme_tokens

if TYPE_CHECKING:
    from pathlib import Path


# ---------------------------------------------------------------------------
# 1. Connect — Rust NativeConnectManager
# ---------------------------------------------------------------------------


def test_native_connect_lifecycle_and_security_invariants() -> None:
    core = require_native_core("NativeConnectManager")
    mgr = core.NativeConnectManager("bluetooth", 5.0, 2)
    mgr.set_local_identity_context("1122334455667788", ["192.168.1.10"])

    # Discovery never implies connected or trusted
    disc = mgr.record_peer_discovered(
        "AA:BB:CC:DD:EE:FF", "bluetooth", "aabbccddeeff0011"
    )
    assert disc["state"] == "peer_discovered"
    assert disc["trusted"] is False
    assert disc["authenticated"] is False

    # Jumping directly to connected without authentication MUST fail
    with pytest.raises(ValueError, match="AuthenticationError"):
        mgr.transition_peer_state("AA:BB:CC:DD:EE:FF", "connected")

    # Proper handshake progression succeeds
    mgr.request_connection("AA:BB:CC:DD:EE:FF", "bluetooth", 5.0)
    mgr.transition_peer_state("AA:BB:CC:DD:EE:FF", "connecting")
    mgr.transition_peer_state("AA:BB:CC:DD:EE:FF", "handshaking")
    mgr.transition_peer_state(
        "AA:BB:CC:DD:EE:FF", "authenticated", peer_id="aabbccddeeff0011"
    )
    conn = mgr.transition_peer_state("AA:BB:CC:DD:EE:FF", "connected")
    assert conn["state"] == "connected"
    assert conn["authenticated"] is True

    # Self-peer & loopback must be rejected
    with pytest.raises(ValueError):
        mgr.validate_connection_request("127.0.0.1:41235", "lan")
    with pytest.raises(ValueError):
        mgr.validate_connection_request("1122334455667788", "bluetooth")

    events = mgr.drain_events()
    assert len(events) >= 5
    assert mgr.drain_events() == []


def test_native_connect_ble_lan_isolation_timeout_retry_cancel() -> None:
    core = require_native_core("NativeConnectManager")
    mgr = core.NativeConnectManager("bluetooth", 5.0, 2)

    # BLE failure must NOT mark LAN unavailable
    mgr.update_transport_state("bluetooth", "failed", error="No Bluetooth adapter")
    ble_st = mgr.get_transport_status("bluetooth")
    lan_st = mgr.get_transport_status("lan")
    assert ble_st["available"] is False
    assert lan_st["available"] is True

    # Switch to LAN and test timeout -> retry -> cancel
    mgr.select_transport("lan")
    req = mgr.request_connection("192.168.1.42:41235", "lan", 5.0)
    timed_out = mgr.check_timeouts(req["requested_at"] + 6.0)
    assert timed_out == ["192.168.1.42:41235"]
    can_retry, delay_ms = mgr.should_retry("192.168.1.42:41235")
    assert can_retry is True
    assert delay_ms >= 500

    assert mgr.cancel_connection("192.168.1.42:41235") is True
    can_retry_after, _ = mgr.should_retry("192.168.1.42:41235")
    assert can_retry_after is False


# ---------------------------------------------------------------------------
# 2. Settings — Rust NativeSettingsManager & v0.4.1 Migration
# ---------------------------------------------------------------------------


def test_v041_settings_migration_preserves_preferences_and_contacts(
    tmp_path: Path,
) -> None:
    cfg_path = tmp_path / "config.json"
    v041_payload = {
        "nickname": "LegacyAlice",
        "debug": True,
        "density": "compact",
        "show_timestamps": False,
        "accent": "emerald",
        "transport": "lan",
        "security_mode": "normal",
        "max_hops": 6,
        "inter_fragment_delay_ms": 50,
        "lan_discovery_port": 42000,
        "lan_tcp_port": 42001,
        "contacts": {"aabbccddeeff0011": "f" * 64},
    }
    cfg_path.write_text(json.dumps(v041_payload), encoding="utf-8")

    storage = FileConfigStorage(config_path=cfg_path)
    cfg = storage.load_config()
    assert cfg.nickname == "LegacyAlice"
    assert cfg.accent == "emerald"
    assert cfg.base_theme == "midnight"  # preserved without resetting accent
    assert cfg.schema_version == 2
    assert cfg.density == "compact"
    assert cfg.transport == "lan"
    assert cfg.contacts == {"aabbccddeeff0011": "f" * 64}


def test_native_settings_manager_dirty_cancel_reset_and_validation(
    tmp_path: Path,
) -> None:
    core = require_native_core("NativeSettingsManager")
    cfg_path = tmp_path / "native_config.json"
    mgr = core.NativeSettingsManager(str(cfg_path))
    mgr.load_from_json(
        json.dumps(
            {
                "nickname": "NodeOne",
                "contacts": {"peer1234": "abc123"},
                "base_theme": "midnight",
                "accent": "cyan",
            }
        )
    )
    assert mgr.is_dirty is False

    # Edit draft -> dirty
    assert (
        mgr.update_draft_from_json(
            json.dumps({"base_theme": "platinum_black", "accent": "platinum"})
        )
        is True
    )
    assert mgr.is_dirty is True
    assert "base_theme" in mgr.changed_fields()

    # Cancel restores committed
    mgr.cancel()
    assert mgr.is_dirty is False
    assert mgr.get_draft()["base_theme"] == "midnight"

    # Cross-field validation rejects equal UDP/TCP ports
    mgr.update_draft_from_json(
        json.dumps({"lan_discovery_port": 44000, "lan_tcp_port": 44000})
    )
    issues = mgr.validate_draft()
    assert any("different" in i["message"].lower() for i in issues)

    # Reset preserves contacts and persists atomically on save
    mgr.reset_to_defaults()
    assert mgr.get_draft()["contacts"] == {"peer1234": "abc123"}
    mgr.update_draft_from_json(
        json.dumps({"base_theme": "platinum_black", "accent": "platinum"})
    )
    saved = mgr.save(True)
    assert saved["base_theme"] == "platinum_black"
    assert saved["accent"] == "platinum"
    assert cfg_path.is_file()


# ---------------------------------------------------------------------------
# 3. Themes — Platinum Black + All 5 Accents (Zero Hardcoded Blue)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("base_theme", ["midnight", "platinum_black"])
@pytest.mark.parametrize("accent", list(ACCENT_CHOICES))
def test_theme_tokens_all_combinations_and_semantic_invariants(
    base_theme: str, accent: str
) -> None:
    tokens = get_theme_tokens(accent=accent, base_theme=base_theme)
    if base_theme == "platinum_black":
        assert tokens["app_bg"] == "#000000"
        assert tokens["base_theme_name"] == "Platinum Black"
    else:
        assert tokens["app_bg"] == "#080a0f"

    if accent != "blue":
        assert tokens["accent"] != "#58a6ff"
        assert tokens["logo_primary"] != "#58a6ff"
    assert tokens["logo_primary"] == tokens["accent"]
    # Semantic status colors remain consistent
    assert tokens["success"] == "#3fb950"
    assert tokens["warning"] == "#d29922"
    assert tokens["error"] == "#f85149"


@pytest.mark.asyncio
async def test_platinum_black_and_accents_apply_to_home_and_settings(
    tmp_path: Path,
) -> None:
    storage = FileConfigStorage(
        config_path=tmp_path / "theme_cfg.json",
        identity_path=tmp_path / "theme_id.json",
    )
    storage.save_identity(LocalIdentity.generate())
    storage.save_config(
        AppConfig(
            nickname="ThemeTester",
            base_theme="platinum_black",
            accent="emerald",
        )
    )

    app = BitChatApp(storage=storage, initial_screen="home")
    async with app.run_test(size=(120, 40)) as pilot:
        await pilot.pause()
        assert "theme-platinum-black" in app.classes
        assert "accent-emerald" in app.classes
        assert isinstance(app.screen, HomeScreen)

        # Open Settings -> Appearance and verify controls & centered Save/Cancel/Reset footer
        app.action_open_settings(category="appearance")
        await pilot.pause()
        assert isinstance(app.screen, SettingsScreen)
        settings = app.screen
        assert (
            settings.query_one("#radio-theme-platinum-black", RadioButton).value is True
        )
        assert settings.query_one("#radio-accent-emerald", RadioButton).value is True

        # Switch to Platinum accent and save
        settings.query_one("#radio-accent-platinum", RadioButton).value = True
        await pilot.pause()
        assert settings.has_unsaved_changes is True
        await pilot.click("#btn-settings-save")
        await pilot.pause()

        assert "accent-platinum" in app.classes
        assert storage.load_config().accent == "platinum"
        assert storage.load_config().base_theme == "platinum_black"


@pytest.mark.asyncio
async def test_edit_theme_modal_supports_platinum_black_and_reverts_on_cancel(
    tmp_path: Path,
) -> None:
    storage = InMemoryStorage(
        initial_config=AppConfig(base_theme="midnight", accent="blue")
    )
    app = BitChatApp(storage=storage, initial_screen="chat")
    async with app.run_test(size=(110, 38)) as pilot:
        app.action_open_edit_theme()
        await pilot.pause()
        assert isinstance(app.screen, EditThemeModal)
        modal = app.screen

        modal.query_one("#rb-base-platinum-black", RadioButton).value = True
        modal.query_one("#rb-accent-platinum", RadioButton).value = True
        await pilot.pause()
        assert "theme-platinum-black" in app.classes

        # Cancel must revert live preview back to midnight + blue
        await pilot.click("#btn-theme-close")
        await pilot.pause()
        assert "theme-midnight" in app.classes
        assert "accent-blue" in app.classes


# ---------------------------------------------------------------------------
# 4. Peers — Rust NativePeerRegistry
# ---------------------------------------------------------------------------


def test_native_peer_registry_lifecycle_migration_expiration_and_blocking() -> None:
    core = require_native_core("NativePeerRegistry")
    reg = core.NativePeerRegistry()
    reg.set_local_identity("0000111122223333", "MeLocal", ["192.168.1.5"])

    # Self-filtering
    assert reg.upsert_discovered("127.0.0.1:41235", "lan") is None
    assert reg.upsert_discovered("192.168.1.5", "lan") is None
    assert (
        reg.upsert_discovered(
            "AA:BB:CC:00:00:01", "bluetooth", peer_id="0000111122223333"
        )
        is None
    )

    # Discovery is unauthenticated and unverified
    rec = reg.upsert_discovered(
        "192.168.1.20:41235",
        "lan",
        peer_id="aaaa1111bbbb2222",
        nickname="Bob",
        now_ts=100.0,
    )
    assert rec is not None
    assert rec["state"] == "discovered_unauthenticated"
    assert rec["trust_state"] == "unverified"

    # Stale & expiration
    stale, expired = reg.expire_stale(160.0, 45.0, 180.0)
    assert (stale, expired) == (1, 0)
    assert reg.list_peers("lan")[0]["state"] == "stale"

    # Authenticate & migrate endpoint
    auth = reg.mark_authenticated_and_connected(
        "192.168.1.20:41235", "lan", "aaaa1111bbbb2222", "fp_bob", nickname="Bob"
    )
    assert auth["state"] == "connected"
    assert auth["authenticated"] is True

    migrated = reg.update_endpoint("aaaa1111bbbb2222", "lan", "192.168.1.99:41235")
    assert migrated["address"] == "192.168.1.99:41235"

    # Block enforcement
    reg.block_peer("aaaa1111bbbb2222", "Abuse")
    assert reg.list_peers("lan")[0]["state"] == "blocked"
    with pytest.raises(ValueError):
        reg.mark_connecting("192.168.1.99:41235", "lan")


# ---------------------------------------------------------------------------
# 5. Commands — Rust NativeCommandEngine
# ---------------------------------------------------------------------------


def test_native_command_engine_parse_dispatch_and_permissions() -> None:
    parser = CommandParser(slash_only=True)
    cmd = parser.parse("/dm Bob hello mesh world")
    assert cmd.command_type == CommandType.DM
    assert cmd.args == ["Bob", "hello mesh world"]

    # Offline mode blocks network commands
    res = parser.dispatch("/scan", offline_mode=True, has_coordinator=True)
    assert res["ok"] is False
    assert res["error_category"] == "permission_denied"

    # Invalid transport rejected cleanly
    bad_t = parser.dispatch(
        "/transport pigeons", offline_mode=False, has_coordinator=True
    )
    assert bad_t["ok"] is False
    assert bad_t["error_category"] == "validation_error"

    # Suggestions from Rust
    suggs = get_command_suggestions("/conf")
    assert any(s.name == "/configure" for s in suggs)


@pytest.mark.asyncio
async def test_commands_screen_populates_from_rust_engine() -> None:
    app = BitChatApp(initial_screen="home")
    async with app.run_test(size=(120, 40)) as pilot:
        app.push_screen(CommandsScreen())
        await pilot.pause()
        assert isinstance(app.screen, CommandsScreen)
        cmd_table = app.screen.query_one("#commands-table", DataTable)
        kb_table = app.screen.query_one("#shortcuts-table", DataTable)
        assert cmd_table.row_count >= 15
        assert kb_table.row_count >= 8


# ---------------------------------------------------------------------------
# 6. Telemetry — Rust NativeTelemetryEngine (Degraded BLE, Dedup, Sanitized Export)
# ---------------------------------------------------------------------------


def test_native_telemetry_ble_degraded_dedup_and_sanitized_export() -> None:
    core = require_native_core("NativeTelemetryEngine")
    telem = core.NativeTelemetryEngine()

    ble = telem.update_ble_status(
        adapter_available=True,
        adapter_state="On",
        central_active=True,
        central_supported=True,
        peripheral_active=False,
        peripheral_failed=True,
        backend_name="Windows WinRT GATT",
        failed_stage="gatt_advertising",
        native_error_code=3,
        hresult="0x80070005",
        raw_error="Windows GATT Service Provider advertising error code 3",
    )
    assert ble["overall_state"] == "partially_available"
    assert ble["headline"] == "BLE: Partially Available"
    assert ble["roles_line"] == "Central: Active  |  Peripheral: Unavailable"
    assert ble["degraded"] is True
    assert "Central mode" in (ble["warning_message"] or "")

    # Deduplication suppresses repeated notifications while incrementing count
    r1 = telem.record_diagnostic(
        "ble",
        "Windows GATT Service Provider advertising error code 3",
        stage="gatt_advertising",
        native_error_code=3,
        central_active=True,
        now_ts=2000.0,
    )
    assert r1["is_duplicate"] is True
    assert r1["should_notify"] is False
    assert r1["entry"]["occurrence_count"] == 2

    # Sanitized report redacts secrets & 64-hex keys
    leaked_hex = "ab" * 32
    telem.record_diagnostic(
        "lan",
        f"x25519_private={leaked_hex} leaked token {leaked_hex}",
        now_ts=2005.0,
    )
    report_str = telem.export_sanitized_report()
    assert leaked_hex not in report_str
    parsed = json.loads(report_str)
    assert parsed["health"] == "degraded"
    assert parsed["version"] == _core.native_core_version()


@pytest.mark.asyncio
async def test_telemetry_screen_export_action() -> None:
    app = BitChatApp(initial_screen="home")
    async with app.run_test(size=(120, 42)) as pilot:
        app.push_screen(TelemetryScreen())
        await pilot.pause()
        assert isinstance(app.screen, TelemetryScreen)
        report = app.screen.export_sanitized_diagnostics()
        parsed = json.loads(report)
        assert parsed["report_schema"] == "bitchat-sanitized-diagnostics-v1"


# ---------------------------------------------------------------------------
# 7. Quit & Shutdown — Rust NativeShutdownCoordinator
# ---------------------------------------------------------------------------


def test_native_shutdown_coordinator_idempotent_partial_and_zeroize() -> None:
    core = require_native_core("NativeShutdownCoordinator")
    lc = core.NativeShutdownCoordinator()
    lc.mark_running()
    lc.register_sensitive_material(b"\xde\xad\xbe\xef" * 8)

    assert lc.begin_shutdown("user_quit") is True
    assert lc.begin_shutdown("duplicate_quit") is False
    assert lc.shutdown_requests == 2

    # Only run partial phases; finalize marks remaining as skipped & zeroizes
    lc.start_phase("cancel_background_tasks")
    lc.complete_phase("cancel_background_tasks", "completed")
    report = lc.finalize_shutdown()
    assert report["clean"] is True
    assert report["state"] == "shutdown_complete"
    assert any(
        p["phase"] == "zeroize_sensitive_material" and p["status"] == "completed"
        for p in report["phases"]
    )


@pytest.mark.asyncio
async def test_app_shutdown_runs_rust_lifecycle_idempotently() -> None:
    app = BitChatApp(initial_screen="home")
    async with app.run_test(size=(100, 32)) as pilot:
        await pilot.pause()
        report1 = await app._shutdown_resources(reason="test_exit")
        report2 = await app._shutdown_resources(reason="repeat_exit")
        assert report1 is not None
        assert report1["clean"] is True
        assert report2 == report1
        assert app.backend is not None
        assert app.backend.lifecycle.shutdown_requests == 2


# ---------------------------------------------------------------------------
# 8. v0.4.2 UI Performance, Theme Atomicity, Chat Focus Border & Alignment
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "base_theme,accent,expected_frame_hex,expected_bg_hex",
    [
        ("midnight", "blue", "#22283a", "#080a0f"),
        ("midnight", "cyan", "#22283a", "#080a0f"),
        ("midnight", "emerald", "#22283a", "#080a0f"),
        ("midnight", "purple", "#22283a", "#080a0f"),
        ("platinum_black", "platinum", "#242730", "#000000"),
    ],
)
async def test_chat_composer_no_blue_focus_border_and_exact_alignment_all_themes(
    tmp_path: Path,
    base_theme: str,
    accent: str,
    expected_frame_hex: str,
    expected_bg_hex: str,
) -> None:
    from bitchat.tui.widgets.chat_view import ChatView
    from bitchat.tui.widgets.message_input import MessageInput
    from bitchat.tui.widgets.sidebar import PeerSidebar
    from bitchat.tui.widgets.status_bar import StatusBar

    storage = FileConfigStorage(config_path=tmp_path / "config.json")
    cfg = AppConfig(base_theme=base_theme, accent=accent)
    app = BitChatApp(storage=storage, config=cfg, initial_screen="chat")
    async with app.run_test(size=(120, 36)) as pilot:
        await pilot.pause()
        sidebar = app.query_one(PeerSidebar)
        chat = app.query_one(ChatView)
        mi = app.query_one(MessageInput)
        sb = app.query_one(StatusBar)

        # Focused input must NOT have a blue/accent focus border
        assert mi.has_focus
        for edge in (
            mi.styles.border.top,
            mi.styles.border.right,
            mi.styles.border.bottom,
            mi.styles.border.left,
        ):
            style, color = edge
            assert style == "round"
            assert color.hex.lower() == expected_frame_hex
            assert color.hex.lower() not in ("#58a6ff", "#388bfd")

        # Composer background matches workspace; frame matches PeerSidebar & ChatView
        assert mi.styles.background.hex.lower() == expected_bg_hex
        assert (
            mi.styles.border.top == chat.styles.border.top == sidebar.styles.border.top
        )
        assert mi.styles.margin.bottom == 0

        # Exact grid alignment with ChatView & PeerSidebar
        assert mi.region.x == chat.region.x == sidebar.region.right
        assert mi.region.width == chat.region.width
        assert mi.region.right == chat.region.right == 120
        assert mi.region.y == chat.region.bottom
        assert mi.region.bottom == sidebar.region.bottom == sb.region.y

        # Unfocused input retains identical non-blue frame & alignment
        sidebar.focus()
        await pilot.pause()
        assert not mi.has_focus
        assert mi.styles.border.top[1].hex.lower() == expected_frame_hex

        # Re-focus, type long message text, verify cursor position & submission
        mi.focus()
        await pilot.pause()
        long_text = "A" * 160 + " end-of-message"
        mi.value = long_text
        mi.cursor_position = len(long_text)
        assert mi.value == long_text
        assert mi.cursor_position == len(long_text)
        await pilot.press("enter")
        await pilot.pause()
        assert mi.value == ""


@pytest.mark.asyncio
async def test_chat_composer_alignment_with_resize_long_peers_scroll_and_live_theme_switch(
    tmp_path: Path,
) -> None:
    from bitchat.tui.widgets.chat_view import ChatView
    from bitchat.tui.widgets.message_input import MessageInput
    from bitchat.tui.widgets.sidebar import PeerSidebar
    from bitchat.tui.widgets.status_bar import StatusBar

    storage = FileConfigStorage(config_path=tmp_path / "config.json")
    cfg = AppConfig(base_theme="midnight", accent="blue")
    app = BitChatApp(storage=storage, config=cfg, initial_screen="chat")
    async with app.run_test(size=(120, 36)) as pilot:
        await pilot.pause()
        sidebar = app.query_one(PeerSidebar)
        chat = app.query_one(ChatView)
        mi = app.query_one(MessageInput)
        sb = app.query_one(StatusBar)

        # Populate long peer list and long scrollable conversation history
        sidebar.set_connected_peers(
            {f"10.0.0.{i}:41235": f"Peer{i:02d} 🔒 authenticated" for i in range(1, 25)}
        )
        for idx in range(30):
            chat.add_chat_message(
                f"Peer{idx % 5}", f"Message line {idx}\nSecond line {idx}", False
            )
        await pilot.pause()
        chat.page_up()
        chat.page_down()

        # Verify alignment across multiple terminal dimensions & live theme switches
        configs = [
            ((80, 24), "midnight", "cyan"),
            ((100, 30), "midnight", "emerald"),
            ((140, 42), "midnight", "purple"),
            ((160, 48), "platinum_black", "platinum"),
            ((96, 28), "platinum_black", "blue"),
        ]
        for (w, h), bt, acc in configs:
            await pilot.resize_terminal(w, h)
            app.apply_theme_state(bt, acc, "comfortable")
            await pilot.pause()

            assert mi.region.x == chat.region.x == sidebar.region.right
            assert mi.region.width == chat.region.width
            assert mi.region.right == chat.region.right == w
            assert mi.region.y == chat.region.bottom
            assert mi.region.bottom == sidebar.region.bottom == sb.region.y
            assert mi.styles.border.top[1].hex.lower() not in ("#58a6ff", "#388bfd")

        # Confirm atomic theme switch leaves zero stale accent/theme classes & fast no-op
        assert app.has_class("theme-platinum-black")
        assert not app.has_class("theme-midnight")
        assert app.has_class("accent-blue")
        assert not any(
            app.has_class(f"accent-{other}")
            for other in ("cyan", "emerald", "purple", "platinum")
        )
        assert app.apply_theme_state("platinum_black", "blue", "comfortable") is False
