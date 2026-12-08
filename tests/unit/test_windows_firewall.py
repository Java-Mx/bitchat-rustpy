"""Comprehensive tests for Windows LAN Defender Firewall policy, diagnostics,
conflict detection, elevated repair flow, Settings UI, CLI, and real local LAN
UDP discovery / TCP messaging connectivity.

All firewall mutation tests are isolated/mocked and NEVER mutate the host's
live Windows Defender Firewall rules.
"""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path
from typing import Any
from unittest.mock import patch

import pytest
from textual.app import App, ComposeResult
from textual.widgets import Button, Static

from bitchat.__main__ import main
from bitchat.network.connection import LANConnection
from bitchat.network.discovery import LANDiscovery
from bitchat.network.models import DiscoveryPacket, LANDiscoveredPeer
from bitchat.network.server import LANServer
from bitchat.platform.capabilities import (
    BluetoothCapabilities,
    ConfiguredTransports,
    LanCapabilities,
    NetworkCapabilities,
    SystemCapabilities,
    SystemReport,
    format_configure_report,
)
from bitchat.platform.windows_firewall import (
    BITCHAT_DESCRIPTION_PREFIX,
    BITCHAT_INTERFACE_TYPES,
    BITCHAT_REMOTE_ADDRESSES,
    BITCHAT_RULE_GROUP,
    DEFAULT_LAN_TCP_PORT,
    DEFAULT_LAN_UDP_PORT,
    EXIT_CONFLICTS_REQUIRE_CONSENT,
    EXIT_OK,
    PROFILE_ALL,
    PROFILE_DOMAIN,
    PROFILE_PRIVATE,
    PROFILE_PUBLIC,
    PROTO_ANY,
    PROTO_TCP,
    PROTO_UDP,
    WIN32_ERROR_CANCELLED,
    ConflictingBlockRule,
    FirewallRepairResult,
    FirewallRuleInfo,
    WindowsFirewallDiagnostics,
    build_helper_cli_arguments,
    discovery_rule_name,
    evaluate_windows_firewall_policy,
    find_conflicting_block_rules,
    is_bitchat_owned_rule,
    local_ports_match,
    messaging_rule_name,
    normalize_windows_path,
    run_windows_firewall_repair,
    validate_bitchat_exe_path,
)
from bitchat.protocol.packet import BitchatPacket, MessageType
from bitchat.tui.screens.settings import FirewallRepairConfirmModal, SettingsScreen

APP_PATH = r"C:\Users\Alice\AppData\Local\Programs\BitChat\bitchat.exe"
UNICODE_SPACES_APP_PATH = (
    r"C:\Users\Jürgen Mahor\AppData\Local\Programs\BitChat App\bitchat.exe"
)
OTHER_INSTALL_APP_PATH = r"D:\Portable Apps\BitChat\bitchat.exe"


def _make_bitchat_allow_rules(
    app_path: str = APP_PATH,
    *,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
    profiles: int = PROFILE_PRIVATE | PROFILE_DOMAIN,
) -> list[FirewallRuleInfo]:
    return [
        FirewallRuleInfo(
            name=discovery_rule_name(udp_port),
            display_name=discovery_rule_name(udp_port),
            description=(
                f"{BITCHAT_DESCRIPTION_PREFIX} Allows BitChat LAN peer discovery "
                f"over UDP port {udp_port} on LocalSubnet."
            ),
            grouping=BITCHAT_RULE_GROUP,
            application_name=app_path,
            direction="in",
            action="allow",
            protocol=PROTO_UDP,
            local_ports=str(udp_port),
            remote_addresses=BITCHAT_REMOTE_ADDRESSES,
            interface_types=BITCHAT_INTERFACE_TYPES,
            profiles=profiles,
            enabled=True,
            edge_traversal=False,
        ),
        FirewallRuleInfo(
            name=messaging_rule_name(tcp_port),
            display_name=messaging_rule_name(tcp_port),
            description=(
                f"{BITCHAT_DESCRIPTION_PREFIX} Allows BitChat LAN peer messaging "
                f"over TCP port {tcp_port} on LocalSubnet."
            ),
            grouping=BITCHAT_RULE_GROUP,
            application_name=app_path,
            direction="in",
            action="allow",
            protocol=PROTO_TCP,
            local_ports=str(tcp_port),
            remote_addresses=BITCHAT_REMOTE_ADDRESSES,
            interface_types=BITCHAT_INTERFACE_TYPES,
            profiles=profiles,
            enabled=True,
            edge_traversal=False,
        ),
    ]


# ---------------------------------------------------------------------------
# 1. Path Validation, Normalization, Scoping & Port Matching
# ---------------------------------------------------------------------------


def test_path_validation_supports_spaces_and_unicode_and_rejects_unsafe() -> None:
    assert validate_bitchat_exe_path(UNICODE_SPACES_APP_PATH) == UNICODE_SPACES_APP_PATH
    assert normalize_windows_path(
        r"%LOCALAPPDATA%\Programs\BitChat\BitChat.EXE",
        env={"LOCALAPPDATA": r"C:\Users\Alice\AppData\Local"},
    ) == normalize_windows_path(APP_PATH)

    for bad in (
        "",
        r"bitchat.exe",
        r"\\server\share\bitchat.exe",
        r"C:\Users\Alice\*\bitchat.exe",
        r"C:\Users\Alice\..\bitchat.exe",
        r"C:\Windows\System32\bitchat.exe",
        r"C:\Users\Alice\AppData\Local\Programs\BitChat\powershell.exe",
    ):
        with pytest.raises(ValueError):
            validate_bitchat_exe_path(bad)


def test_local_ports_matching_and_bitchat_ownership() -> None:
    assert local_ports_match("*", 41234)
    assert local_ports_match("Any", 41235)
    assert local_ports_match("41234", 41234)
    assert not local_ports_match("41235", 41234)
    assert local_ports_match("41200-41250", 41234)
    assert local_ports_match("8080, 41235", 41235)

    allow_rules = _make_bitchat_allow_rules()
    assert all(is_bitchat_owned_rule(r) for r in allow_rules)
    unrelated = FirewallRuleInfo(
        name="OtherApp",
        grouping="OtherGroup",
        application_name=r"C:\Program Files\Other\app.exe",
    )
    assert not is_bitchat_owned_rule(unrelated)


def test_helper_cli_arguments_scoping_and_upgrade_old_path() -> None:
    args = build_helper_cli_arguments(
        "install",
        UNICODE_SPACES_APP_PATH,
        udp_port=41234,
        tcp_port=41235,
        allow_public=False,
        remediate_conflicts=False,
        old_app_path=OTHER_INSTALL_APP_PATH,
        result_file=r"C:\Temp\fw.json",
    )
    assert args[0] == "install"
    assert "--allow-public" not in args
    assert "--remediate-conflicts" not in args
    assert "--old-app-path" in args
    assert OTHER_INSTALL_APP_PATH in args

    with pytest.raises(ValueError):
        build_helper_cli_arguments("install", APP_PATH, udp_port=80, tcp_port=41235)
    with pytest.raises(ValueError):
        build_helper_cli_arguments("invalid_op", APP_PATH)


# ---------------------------------------------------------------------------
# 2. Policy Evaluation: Private, Public, Public Opt-In, Block Precedence, GPO
# ---------------------------------------------------------------------------


def test_policy_private_network_configured() -> None:
    diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(profiles=PROFILE_PRIVATE | PROFILE_DOMAIN),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
    )
    assert diag.status_code == "configured"
    assert diag.status_label == "LAN Firewall: Configured"
    assert diag.udp_allow_covers_active_profile is True
    assert diag.tcp_allow_covers_active_profile is True
    assert diag.public_profile_allowed is False
    assert diag.needs_repair is False


def test_policy_public_network_without_opt_in_is_not_configured() -> None:
    diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(profiles=PROFILE_PRIVATE | PROFILE_DOMAIN),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PUBLIC,
    )
    assert diag.status_code == "not_configured"
    assert diag.status_label == "LAN Firewall: Not Configured"
    assert diag.udp_allow_present is True
    assert diag.udp_allow_covers_active_profile is False
    assert "Public" in diag.detail
    assert diag.needs_repair is True


def test_policy_public_network_with_explicit_opt_in_is_configured() -> None:
    diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(
            profiles=PROFILE_PRIVATE | PROFILE_DOMAIN | PROFILE_PUBLIC
        ),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PUBLIC,
    )
    assert diag.status_code == "configured"
    assert diag.status_label == "LAN Firewall: Configured"
    assert diag.public_profile_allowed is True


def test_explicit_query_user_block_is_never_hidden_by_allow_rules() -> None:
    """Explicit inbound Block rules MUST override matching Allow rules."""
    allow_rules = _make_bitchat_allow_rules(
        profiles=PROFILE_PRIVATE | PROFILE_DOMAIN | PROFILE_PUBLIC
    )
    query_user_blocks = [
        FirewallRuleInfo(
            name="bitchat.exe",
            display_name="bitchat.exe",
            application_name=APP_PATH.lower(),
            direction="in",
            action="block",
            protocol=PROTO_UDP,
            local_ports="*",
            profiles=PROFILE_PUBLIC,
            enabled=True,
        ),
        FirewallRuleInfo(
            name="TCP Query User{1234-5678}C:\\Users\\Alice\\bitchat.exe",
            display_name="bitchat.exe",
            application_name=APP_PATH,
            direction="in",
            action="block",
            protocol=PROTO_TCP,
            local_ports="*",
            profiles=PROFILE_PUBLIC,
            enabled=True,
        ),
    ]
    unrelated_block = FirewallRuleInfo(
        name="OtherApp Block",
        application_name=r"C:\Program Files\OtherApp\other.exe",
        direction="in",
        action="block",
        protocol=PROTO_ANY,
        local_ports="*",
        profiles=PROFILE_ALL,
        enabled=True,
    )
    other_install_block = FirewallRuleInfo(
        name="SideBySide BitChat Block",
        application_name=OTHER_INSTALL_APP_PATH,
        direction="in",
        action="block",
        protocol=PROTO_ANY,
        local_ports="*",
        profiles=PROFILE_ALL,
        enabled=True,
    )

    diag = evaluate_windows_firewall_policy(
        rules=[*allow_rules, *query_user_blocks, unrelated_block, other_install_block],
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PUBLIC,
    )
    assert diag.status_code == "blocked_by_existing_rule"
    assert diag.status_label == "LAN Firewall: Blocked by Existing Rule"
    assert len(diag.conflicting_blocks) == 2
    assert all(c.is_query_user_rule for c in diag.conflicting_blocks)
    # Unrelated app and side-by-side install must never be flagged as conflicts
    conflict_apps = {
        normalize_windows_path(c.application_name) for c in diag.conflicting_blocks
    }
    assert conflict_apps == {normalize_windows_path(APP_PATH)}


def test_whole_app_block_rule_detected_and_blocks() -> None:
    whole_app_block = FirewallRuleInfo(
        name="Block BitChat Completely",
        application_name=APP_PATH,
        direction="in",
        action="block",
        protocol=PROTO_ANY,
        local_ports="*",
        profiles=PROFILE_ALL,
        enabled=True,
    )
    conflicts = find_conflicting_block_rules([whole_app_block], APP_PATH)
    assert len(conflicts) == 1
    assert "UDP 41234 & TCP 41235" in conflicts[0].reason

    diag = evaluate_windows_firewall_policy(
        rules=[*_make_bitchat_allow_rules(), whole_app_block],
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
    )
    assert diag.status_code == "blocked_by_existing_rule"
    assert diag.status_label == "LAN Firewall: Blocked by Existing Rule"


def test_uac_pending_reports_admin_required_when_rules_missing() -> None:
    diag = evaluate_windows_firewall_policy(
        rules=[],
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
        pending_uac_elevation=True,
    )
    assert diag.status_code == "admin_required"
    assert diag.status_label == "LAN Firewall: Administrative Permission Required"
    assert diag.needs_repair is True


def test_gpo_local_policy_merge_disabled_reports_managed_by_organization() -> None:
    diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
        local_policy_merge_enabled=False,
        local_policy_modify_state="ok",
    )
    assert diag.status_code == "managed_by_organization"
    assert diag.status_label == "LAN Firewall: Managed by Organization"
    assert diag.managed_by_gpo is True
    assert diag.needs_repair is False

    diag_override = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
        local_policy_merge_enabled=True,
        local_policy_modify_state="gp_override",
        third_party_firewalls=("ESET Firewall",),
    )
    assert diag_override.status_code == "managed_by_organization"
    assert "ESET Firewall" in diag_override.detail


# ---------------------------------------------------------------------------
# 3. Elevated Helper Invocation: UAC Cancel, Consent, Post-Repair Verification
# ---------------------------------------------------------------------------


def test_repair_uac_cancelled_does_not_fail_silently_or_claim_success(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_helper = tmp_path / "bitchat-fw-helper.exe"
    fake_helper.write_bytes(b"MZ")
    monkeypatch.setattr(sys, "platform", "win32")
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.locate_firewall_helper",
        lambda _app=None: fake_helper,
    )
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall._launch_elevated_windows_helper",
        lambda _exe, _args: (WIN32_ERROR_CANCELLED, True),
    )

    res = run_windows_firewall_repair(app_path=APP_PATH)
    assert res.succeeded is False
    assert res.status == "uac_cancelled"
    assert res.exit_code == WIN32_ERROR_CANCELLED
    assert "declined" in res.message.lower()


def test_repair_conflicts_without_consent_returns_conflicts_for_prompt(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_helper = tmp_path / "bitchat-fw-helper.exe"
    fake_helper.write_bytes(b"MZ")
    monkeypatch.setattr(sys, "platform", "win32")
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.locate_firewall_helper",
        lambda _app=None: fake_helper,
    )

    def _fake_launch(_exe: Path, args: list[str]) -> tuple[int, bool]:
        rf_idx = args.index("--result-file") + 1
        Path(args[rf_idx]).write_text(
            json.dumps(
                {
                    "status": "conflicts_detected",
                    "exit_code": EXIT_CONFLICTS_REQUIRE_CONSENT,
                    "message": "Conflicting inbound Block rules require consent.",
                    "conflicts": [
                        {
                            "name": "bitchat.exe",
                            "application_name": APP_PATH,
                            "protocol": PROTO_UDP,
                            "local_ports": "*",
                            "profiles": PROFILE_PUBLIC,
                            "reason": "Explicit Block overrides Allow for UDP 41234",
                            "is_query_user_rule": True,
                        }
                    ],
                }
            ),
            encoding="utf-8",
        )
        return (EXIT_CONFLICTS_REQUIRE_CONSENT, False)

    blocked_diag = evaluate_windows_firewall_policy(
        rules=[
            FirewallRuleInfo(
                name="bitchat.exe",
                application_name=APP_PATH,
                direction="in",
                action="block",
                protocol=PROTO_UDP,
                local_ports="*",
                profiles=PROFILE_PUBLIC,
            )
        ],
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PUBLIC,
    )
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall._launch_elevated_windows_helper",
        _fake_launch,
    )
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.inspect_windows_firewall",
        lambda **_kw: blocked_diag,
    )

    res = run_windows_firewall_repair(app_path=APP_PATH, remediate_conflicts=False)
    assert res.succeeded is False
    assert res.status == "conflicts_detected"
    assert res.exit_code == EXIT_CONFLICTS_REQUIRE_CONSENT
    assert len(res.conflicts) == 1
    assert res.conflicts[0].is_query_user_rule is True


def test_repair_verifies_effective_policy_after_helper_exits_zero(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Never claim success if post-repair inspection still shows blocked."""
    fake_helper = tmp_path / "bitchat-fw-helper.exe"
    fake_helper.write_bytes(b"MZ")
    monkeypatch.setattr(sys, "platform", "win32")
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.locate_firewall_helper",
        lambda _app=None: fake_helper,
    )

    def _fake_launch(_exe: Path, args: list[str]) -> tuple[int, bool]:
        rf_idx = args.index("--result-file") + 1
        Path(args[rf_idx]).write_text(
            json.dumps(
                {
                    "status": "configured",
                    "exit_code": EXIT_OK,
                    "message": "Configured.",
                    "rules_created": [
                        discovery_rule_name(),
                        messaging_rule_name(),
                    ],
                }
            ),
            encoding="utf-8",
        )
        return (EXIT_OK, False)

    monkeypatch.setattr(
        "bitchat.platform.windows_firewall._launch_elevated_windows_helper",
        _fake_launch,
    )

    # Case A: Post-inspection confirms configured -> succeeded=True
    ok_diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
    )
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.inspect_windows_firewall",
        lambda **_kw: ok_diag,
    )
    res_ok = run_windows_firewall_repair(app_path=APP_PATH, remediate_conflicts=True)
    assert res_ok.succeeded is True
    assert res_ok.post_diagnostics is not None
    assert res_ok.post_diagnostics.status_code == "configured"

    # Case B: Post-inspection still shows GPO block -> succeeded MUST be False
    gpo_diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
        local_policy_merge_enabled=False,
    )
    monkeypatch.setattr(
        "bitchat.platform.windows_firewall.inspect_windows_firewall",
        lambda **_kw: gpo_diag,
    )
    res_gpo = run_windows_firewall_repair(app_path=APP_PATH)
    assert res_gpo.succeeded is False
    assert res_gpo.status == "managed_by_organization"


# ---------------------------------------------------------------------------
# 4. CLI --configure & --repair-firewall
# ---------------------------------------------------------------------------


def test_configure_report_renders_windows_firewall_status() -> None:
    report = SystemReport(
        system=SystemCapabilities("Windows", "Windows 11", "AMD64", "CPython 3.12"),
        bluetooth=BluetoothCapabilities(
            "Intel BT",
            "Available",
            "Available",
            "Available",
            "Not applicable",
            "Granted",
        ),
        network=NetworkCapabilities("Connected", "Disconnected", "192.168.1.10", "::1"),
        lan=LanCapabilities(
            udp_discovery="Available (Port 24024)",
            tcp_transport="Available (Port 24025)",
            firewall="LAN Firewall: Blocked by Existing Rule",
            firewall_detail="Blocked by 2 explicit inbound Block rule(s)",
        ),
        configuration=ConfiguredTransports(
            "Enabled (Central + Peripheral)",
            "Enabled",
            "Enabled",
            "System ready.",
            "bluetooth",
        ),
    )
    rendered = format_configure_report(report)
    assert "Windows Firewall" in rendered
    assert "LAN Firewall: Blocked by Existing Rule" in rendered
    assert "Blocked by 2 explicit inbound Block rule(s)" in rendered

    # Long firewall detail must wrap onto column-21 aligned continuation lines
    long_report = SystemReport(
        system=report.system,
        bluetooth=report.bluetooth,
        network=report.network,
        lan=LanCapabilities(
            udp_discovery="Available (Port 24024)",
            tcp_transport="Available (Port 24025)",
            firewall="LAN Firewall: Blocked by Existing Rule",
            firewall_detail=(
                "Blocked by 2 explicit inbound Block rule(s) matching "
                "bitchat.exe. Explicit Block rules override Allow exceptions."
            ),
        ),
        configuration=report.configuration,
    )
    long_lines = format_configure_report(long_report).splitlines()
    detail_idx = next(
        i for i, ln in enumerate(long_lines) if ln.startswith("  Firewall Detail")
    )
    assert long_lines[detail_idx].startswith("  Firewall Detail    ")
    assert long_lines[detail_idx + 1].startswith(" " * 21)


def test_cli_repair_firewall_flag_invokes_repair_and_exits_cleanly(
    capsys: pytest.CaptureFixture[str],
) -> None:
    ok_diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PRIVATE,
    )
    fake_res = FirewallRepairResult(
        succeeded=True,
        status="configured",
        exit_code=EXIT_OK,
        message="Configured.",
        post_diagnostics=ok_diag,
    )
    with (
        patch.object(
            sys,
            "argv",
            ["bitchat", "--repair-firewall", "--remediate-conflicts"],
        ),
        patch(
            "bitchat.platform.windows_firewall.run_windows_firewall_repair",
            return_value=fake_res,
        ) as mock_repair,
    ):
        with pytest.raises(SystemExit) as exc:
            main()
        assert exc.value.code == 0
        mock_repair.assert_called_once()
        assert mock_repair.call_args.kwargs["remediate_conflicts"] is True
        assert mock_repair.call_args.kwargs["allow_public"] is False

    out = capsys.readouterr().out
    assert "LAN Firewall: Configured" in out


# ---------------------------------------------------------------------------
# 5. Settings -> Network & Connectivity UI & Consent Modal
# ---------------------------------------------------------------------------


class _SettingsHostApp(App[None]):
    CSS_PATH = str(
        Path(__file__).resolve().parent.parent.parent
        / "src"
        / "bitchat"
        / "tui"
        / "styles"
        / "app.tcss"
    )

    def compose(self) -> ComposeResult:
        yield Static("host")


def test_repair_with_non_bitchat_python_exe_returns_clean_message(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Never expose raw .venv / python.exe / code paths in firewall UI errors."""
    monkeypatch.setattr(sys, "platform", "win32")
    res = run_windows_firewall_repair(
        app_path=r"D:\bitchat-python\.venv\Scripts\python.exe"
    )
    assert res.succeeded is False
    assert res.status == "app_not_installed"
    assert ".venv" not in res.message
    assert "python.exe" not in res.message
    assert "D:\\" not in res.message
    assert "bitchat.exe" in res.message


@pytest.mark.asyncio
async def test_settings_network_ui_displays_firewall_and_requires_consent_on_conflicts(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(sys, "platform", "win32")

    blocked_diag = WindowsFirewallDiagnostics(
        is_windows=True,
        status_code="blocked_by_existing_rule",
        status_label="LAN Firewall: Blocked by Existing Rule",
        app_path=APP_PATH,
        udp_port=41234,
        tcp_port=41235,
        active_profiles=("Public",),
        active_profile_mask=PROFILE_PUBLIC,
        firewall_enabled_profiles={"Public": True},
        local_policy_merge_enabled=True,
        managed_by_gpo=False,
        udp_allow_present=False,
        tcp_allow_present=False,
        udp_allow_covers_active_profile=False,
        tcp_allow_covers_active_profile=False,
        public_profile_allowed=False,
        conflicting_blocks=(
            ConflictingBlockRule(
                name="bitchat.exe",
                display_name="bitchat.exe",
                application_name=APP_PATH,
                protocol=PROTO_UDP,
                local_ports="*",
                profiles=PROFILE_PUBLIC,
                reason="Explicit Block overrides Allow for UDP 41234 discovery",
                is_query_user_rule=True,
            ),
        ),
        third_party_firewalls=(),
        helper_path=r"C:\Users\Alice\AppData\Local\Programs\BitChat\bitchat-fw-helper.exe",
        detail="Blocked by 1 explicit inbound Block rule(s) (bitchat.exe).",
    )
    ok_diag = evaluate_windows_firewall_policy(
        rules=_make_bitchat_allow_rules(
            profiles=PROFILE_PRIVATE | PROFILE_DOMAIN | PROFILE_PUBLIC
        ),
        app_path=APP_PATH,
        active_profile_mask=PROFILE_PUBLIC,
    )

    repair_calls: list[dict[str, Any]] = []

    def _fake_repair(**kwargs: Any) -> FirewallRepairResult:
        repair_calls.append(kwargs)
        return FirewallRepairResult(
            succeeded=True,
            status="configured",
            exit_code=EXIT_OK,
            message="Configured.",
            post_diagnostics=ok_diag,
        )

    monkeypatch.setattr(
        "bitchat.tui.screens.settings.inspect_windows_firewall",
        lambda **_kw: blocked_diag,
    )
    monkeypatch.setattr(
        "bitchat.tui.screens.settings.run_windows_firewall_repair",
        _fake_repair,
    )

    async def _fake_net_snapshot(**_kw: Any) -> Any:
        return None

    monkeypatch.setattr(
        "bitchat.tui.screens.settings.get_network_info_snapshot",
        _fake_net_snapshot,
    )

    app = _SettingsHostApp()
    async with app.run_test(size=(120, 60)) as pilot:
        screen = SettingsScreen(initial_category="network")
        await app.push_screen(screen)
        fw_static = screen.query_one("#settings-network-firewall", Static)
        for _ in range(60):
            if "LAN Firewall: Blocked by Existing Rule" in str(fw_static.render()):
                break
            await pilot.pause(0.05)
        assert "LAN Firewall: Blocked by Existing Rule" in str(fw_static.render())

        # Pressing Repair must open FirewallRepairConfirmModal before mutating anything
        repair_btn = screen.query_one("#btn-settings-firewall-repair", Button)
        assert repair_btn.disabled is False
        repair_btn.press()
        for _ in range(40):
            if isinstance(app.screen, FirewallRepairConfirmModal):
                break
            await pilot.pause(0.05)
        assert isinstance(app.screen, FirewallRepairConfirmModal)
        assert repair_calls == []

        # Verify modal is centered with transparent backdrop and unclipped buttons
        modal_screen = app.screen
        dialog = modal_screen.query_one("#fw-confirm-dialog")
        for _ in range(20):
            if dialog.region.width > 0:
                break
            await pilot.pause(0.05)
        assert dialog.region.x > 0
        assert dialog.region.y > 0
        assert dialog.region.right <= app.size.width
        assert modal_screen.styles.background.a < 1.0
        for btn_id in (
            "#btn-fw-allow-public",
            "#btn-fw-private-only",
            "#btn-fw-cancel",
        ):
            btn = modal_screen.query_one(btn_id, Button)
            assert btn.region.x >= dialog.region.x
            assert btn.region.right <= dialog.region.right
            assert btn.region.width >= 8

        # Approving Private + Public triggers repair with explicit flags
        modal_screen.query_one("#btn-fw-allow-public", Button).press()
        for _ in range(60):
            if len(repair_calls) == 1 and "LAN Firewall: Configured" in str(
                fw_static.render()
            ):
                break
            await pilot.pause(0.05)

        assert len(repair_calls) == 1
        assert repair_calls[0]["allow_public"] is True
        assert repair_calls[0]["remediate_conflicts"] is True
        assert "LAN Firewall: Configured" in str(fw_static.render())


# ---------------------------------------------------------------------------
# 6. Real Local LAN UDP Discovery Beacon & TCP Connection / Messaging Test
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_real_lan_udp_discovery_and_tcp_peer_messaging_end_to_end() -> None:
    """Verify actual BitChat LAN UDP discovery beacon & TCP framed messaging work."""
    from bitchat.network.adapter import get_local_ip

    peer_a_id = bytes.fromhex("1122334455667788")
    peer_b_id = bytes.fromhex("8877665544332211")

    received_by_a: list[bytes] = []
    received_by_b: list[bytes] = []
    discovered_on_a: list[LANDiscoveredPeer] = []
    accepted_on_b: list[LANConnection] = []

    def _on_accepted_b(conn: LANConnection) -> None:
        conn.on_packet_received = lambda pkt, _addr: received_by_b.append(pkt.payload)
        accepted_on_b.append(conn)

    local_lan_ip = get_local_ip()
    use_real_lan_udp = bool(local_lan_ip and not local_lan_ip.startswith("127."))
    bind_host = "0.0.0.0" if use_real_lan_udp else "127.0.0.1"

    server_a = LANServer(host=bind_host, port=0)
    server_b = LANServer(host=bind_host, port=0, on_connection_accepted=_on_accepted_b)

    await server_a.start()
    await server_b.start()
    try:
        assert server_a.bound_port > 0
        assert server_b.bound_port > 0

        disc_a = LANDiscovery(
            local_peer_id=peer_a_id.hex(),
            local_nickname="NodeA",
            listening_port=server_a.bound_port,
            discovery_port=0,
            on_peer_discovered=lambda peer: discovered_on_a.append(peer),
        )
        await disc_a.start()
        try:
            bound_udp_port = disc_a.discovery_port
            assert bound_udp_port > 0

            # Send a genuine UDP DiscoveryPacket from NodeB to NodeA's UDP socket
            beacon = DiscoveryPacket(
                peer_id=peer_b_id.hex(),
                nickname="NodeB",
                port=server_b.bound_port,
                instance_id="node-b-instance",
            ).to_bytes()
            if use_real_lan_udp:
                loop = asyncio.get_running_loop()
                sender_transport, _ = await loop.create_datagram_endpoint(
                    asyncio.DatagramProtocol,
                    remote_addr=(local_lan_ip, bound_udp_port),
                )
                try:
                    sender_transport.sendto(beacon)
                    for _ in range(30):
                        if discovered_on_a:
                            break
                        await asyncio.sleep(0.05)
                finally:
                    sender_transport.close()
                expected_ip = local_lan_ip
            else:
                disc_a._process_incoming_packet(beacon, "192.168.1.50")
                expected_ip = "192.168.1.50"

            assert len(discovered_on_a) == 1
            discovered_peer = discovered_on_a[0]
            assert discovered_peer.peer_id == peer_b_id.hex()
            assert discovered_peer.ip == expected_ip
            assert discovered_peer.port == server_b.bound_port
            assert discovered_peer.nickname == "NodeB"

            # Establish real outbound TCP LANConnection to discovered peer
            connect_ip = discovered_peer.ip if use_real_lan_udp else "127.0.0.1"
            client_a = LANConnection(
                peer_address=f"{connect_ip}:{discovered_peer.port}",
                on_packet_received=lambda pkt, _addr: received_by_a.append(pkt.payload),
            )
            await client_a.connect()
            try:
                pkt_ab = BitchatPacket.create(
                    message_type=MessageType.Message,
                    sender_id=peer_a_id,
                    payload=b"hello-from-node-a",
                )
                await client_a.send_packet(pkt_ab)
                for _ in range(30):
                    if received_by_b and accepted_on_b:
                        break
                    await asyncio.sleep(0.05)
                assert received_by_b == [b"hello-from-node-a"]
                assert len(accepted_on_b) == 1

                # Reply from NodeB -> NodeA over the accepted inbound TCP stream
                pkt_ba = BitchatPacket.create(
                    message_type=MessageType.Message,
                    sender_id=peer_b_id,
                    payload=b"hello-from-node-b",
                )
                await accepted_on_b[0].send_packet(pkt_ba)
                for _ in range(30):
                    if received_by_a:
                        break
                    await asyncio.sleep(0.05)
                assert received_by_a == [b"hello-from-node-b"]
            finally:
                await client_a.close()
        finally:
            await disc_a.stop()
    finally:
        await server_a.stop()
        await server_b.stop()
