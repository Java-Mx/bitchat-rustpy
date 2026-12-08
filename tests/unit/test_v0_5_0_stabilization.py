"""Regression tests for BitChat v0.5.0 stabilization, security, and isolation fixes."""

from __future__ import annotations

import sys
import tomllib
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

from bitchat.storage.config import (
    DEFAULT_LAN_DISCOVERY_PORT,
    DEFAULT_LAN_TCP_PORT,
    AppConfig,
    InMemoryStorage,
)
from bitchat.tui.app import BitChatApp
from bitchat.tui.screens.commands import CommandsScreen
from bitchat.tui.screens.peers import PeersScreen

REPO_ROOT = Path(__file__).resolve().parents[2]


def test_def_050_05_app_config_resolves_conflicting_lan_ports() -> None:
    """AppConfig must never silently persist identical UDP discovery and TCP ports."""
    cfg1 = AppConfig(lan_discovery_port=41235, lan_tcp_port=41235)
    assert cfg1.lan_discovery_port != cfg1.lan_tcp_port
    assert cfg1.lan_discovery_port == 41235
    assert cfg1.lan_tcp_port == DEFAULT_LAN_DISCOVERY_PORT

    cfg2 = AppConfig(lan_discovery_port=45000, lan_tcp_port=45000)
    assert cfg2.lan_discovery_port != cfg2.lan_tcp_port
    assert cfg2.lan_discovery_port == 45000
    assert cfg2.lan_tcp_port == DEFAULT_LAN_TCP_PORT


def test_prototype_isolated_from_production_cargo_workspace() -> None:
    """Experimental Rust TUI prototype must stay excluded from production Cargo workspace."""
    cargo = tomllib.loads((REPO_ROOT / "Cargo.toml").read_text(encoding="utf-8"))
    members = cargo["workspace"]["members"]
    exclude = cargo["workspace"].get("exclude", [])
    assert "rust/bitchat-core" in members
    assert "rust/bitchat-fw-helper" in members
    assert all("frontend" not in m for m in members)
    assert "prototypes/rust-frontend" in exclude
    assert (REPO_ROOT / "prototypes" / "rust-frontend" / "Cargo.toml").is_file()


@pytest.mark.asyncio
async def test_def_050_04_peers_screen_never_passes_literal_pending_fingerprint_and_propagates_trust() -> (
    None
):
    """PeersScreen must never pass 'pending' as a crypto fingerprint and must surface verified contacts."""
    verified_pid = "a1b2c3d4e5f60708"
    verified_fp = "9f" * 32
    mismatched_pid = "1122334455667788"
    expected_fp = "aa" * 32
    actual_fp = "bb" * 32
    unready_pid = "deadbeefcafebabe"

    cfg = AppConfig(
        contacts={
            verified_pid: verified_fp,
            mismatched_pid: expected_fp,
        }
    )
    storage = InMemoryStorage(initial_config=cfg)

    sessions = {
        verified_pid: SimpleNamespace(
            remote_fingerprint=verified_fp, is_established=True
        ),
        mismatched_pid: SimpleNamespace(
            remote_fingerprint=actual_fp, is_established=True
        ),
        unready_pid: SimpleNamespace(remote_fingerprint="", is_established=True),
    }

    coord = MagicMock()
    coord.nickname = "LocalNode"
    coord.local_identity = SimpleNamespace(
        peer_id_hex="0011223344556677", fingerprint="00" * 32
    )
    coord.effective_active_transport_name = "lan"
    coord.local_address = "192.168.1.10:41235"
    coord.active_transport = SimpleNamespace(
        connected_peers={
            "192.168.1.20:41235",
            "192.168.1.21:41235",
            "192.168.1.22:41235",
        },
        discovered_peers={},
        get_telemetry=lambda: {"status": "ready"},
    )
    coord.address_to_peer_id = {
        "192.168.1.20:41235": verified_pid,
        "192.168.1.21:41235": mismatched_pid,
        "192.168.1.22:41235": unready_pid,
    }
    coord.peer_nicknames = {
        verified_pid: "AliceVerified",
        mismatched_pid: "MalloryMismatch",
        unready_pid: "PendingPeer",
    }
    coord.get_session.side_effect = lambda pid: sessions.get(pid)

    app = BitChatApp(
        coordinator=coord,
        storage=storage,
        config=cfg,
        initial_screen="home",
    )
    async with app.run_test(size=(120, 34)) as pilot:
        screen = PeersScreen()
        app.push_screen(screen)
        await pilot.pause()
        screen.refresh_peer_list()
        await pilot.pause()

        assert app.backend is not None
        peers = {p["address"]: p for p in app.backend.peers.list_peers("lan")}
        assert peers["192.168.1.20:41235"]["trust_state"] == "verified"
        assert peers["192.168.1.20:41235"]["fingerprint"] == verified_fp
        assert peers["192.168.1.21:41235"]["trust_state"] == "fingerprint_mismatch"
        # Peer without real fingerprint must NOT be recorded with literal "pending" fingerprint
        assert peers["192.168.1.22:41235"]["fingerprint"] is None
        assert peers["192.168.1.22:41235"]["state"] == "connecting"


@pytest.mark.asyncio
async def test_def_050_06_theme_switch_refreshes_commands_screen() -> None:
    """Switching accent/base theme must immediately refresh CommandsScreen header markup."""
    cfg = AppConfig(base_theme="midnight", accent="blue")
    app = BitChatApp(
        storage=InMemoryStorage(initial_config=cfg),
        config=cfg,
        initial_screen="home",
    )
    async with app.run_test(size=(120, 34)) as pilot:
        cmd_screen = CommandsScreen()
        app.push_screen(cmd_screen)
        await pilot.pause()
        app.apply_theme_state(base_theme="platinum_black", accent="emerald")
        await pilot.pause()
        assert app.current_base_theme == "platinum_black"
        assert app.current_accent == "emerald"
        assert app.has_class("theme-platinum-black")
        assert app.has_class("accent-emerald")


@pytest.mark.skipif(sys.platform != "win32", reason="Windows NTFS ACL regression test")
def test_def_050_08_windows_legacy_rw_identity_acl_upgrades_without_access_denied(
    tmp_path: Path,
) -> None:
    """DEF-050-08: Loading a legacy (R,W)-only identity.json on Windows must NOT fail with WinError 5."""
    import os
    import subprocess

    from bitchat.storage.config import FileConfigStorage

    storage = FileConfigStorage(
        config_path=tmp_path / "config.json",
        identity_path=tmp_path / "identity.json",
    )
    created = storage.load_or_create_identity()
    username = os.environ.get("USERNAME", "")
    assert username, "USERNAME must be populated on Windows"

    # Simulate a legacy identity.json whose protected DACL only grants (R,W) without WRITE_OWNER
    res = subprocess.run(
        [
            "icacls",
            str(storage.identity_path),
            "/inheritance:r",
            "/grant:r",
            f"{username}:(R,W)",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    assert res.returncode == 0, f"icacls setup failed: {res.stdout} {res.stderr}"

    # Must tighten to owner-only protected DACL without raising WinError 5 (Access is denied)
    reloaded = storage.load_or_create_identity()
    assert reloaded.peer_id_hex == created.peer_id_hex
    assert reloaded.fingerprint == created.fingerprint
