"""Windows Defender Firewall diagnostics, conflict detection, and elevated repair.

Read-only inspection runs completely unelevated using the Windows Firewall COM
interface (``HNetCfg.FwPolicy2``) and SecurityCenter2 metadata. Mutations are
strictly delegated to the narrowly scoped ``bitchat-fw-helper.exe`` native
binary via an explicit Windows UAC ``runas`` request; ``bitchat.exe`` itself
never runs elevated.
"""

from __future__ import annotations

import contextlib
import ctypes
import json
import logging
import os
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Sequence

logger = logging.getLogger(__name__)

DEFAULT_LAN_UDP_PORT: int = 41234
DEFAULT_LAN_TCP_PORT: int = 41235

BITCHAT_RULE_GROUP: str = "BitChat LAN"
BITCHAT_DESCRIPTION_PREFIX: str = "BitChat-Owned Rule [Java-Mx.BitChat]:"
BITCHAT_REMOTE_ADDRESSES: str = "LocalSubnet"
BITCHAT_INTERFACE_TYPES: str = "Lan,Wireless"

# Windows NET_FW_PROFILE2_* bitmasks
PROFILE_DOMAIN: int = 0x1
PROFILE_PRIVATE: int = 0x2
PROFILE_PUBLIC: int = 0x4
PROFILE_ALL: int = 0x7FFF_FFFF

# Windows NET_FW_IP_PROTOCOL_* constants
PROTO_TCP: int = 6
PROTO_UDP: int = 17
PROTO_ANY: int = 256

# Helper exit codes (mirrored in rust/bitchat-fw-helper/src/policy.rs)
EXIT_OK: int = 0
EXIT_INVALID_ARGS: int = 2
EXIT_CONFLICTS_REQUIRE_CONSENT: int = 3
EXIT_ADMIN_REQUIRED: int = 4
EXIT_POLICY_BLOCKED: int = 5
EXIT_FIREWALL_API_ERROR: int = 6
WIN32_ERROR_CANCELLED: int = 1223

STATUS_LABELS: dict[str, str] = {
    "configured": "LAN Firewall: Configured",
    "not_configured": "LAN Firewall: Not Configured",
    "blocked_by_existing_rule": "LAN Firewall: Blocked by Existing Rule",
    "admin_required": "LAN Firewall: Administrative Permission Required",
    "managed_by_organization": "LAN Firewall: Managed by Organization",
    "unsupported_platform": "LAN Firewall: Not Applicable (Non-Windows)",
    "error": "LAN Firewall: Inspection Error",
}


@dataclass(frozen=True)
class FirewallRuleInfo:
    """Normalized snapshot of one Windows Defender Firewall rule."""

    name: str
    display_name: str = ""
    description: str = ""
    grouping: str = ""
    application_name: str = ""
    direction: str = "in"  # "in" | "out"
    action: str = "allow"  # "allow" | "block"
    protocol: int = PROTO_ANY
    local_ports: str = "*"
    remote_addresses: str = "*"
    interface_types: str = "All"
    profiles: int = PROFILE_ALL
    enabled: bool = True
    edge_traversal: bool = False


@dataclass(frozen=True)
class ConflictingBlockRule:
    """Verified explicit inbound Block rule overriding BitChat LAN Allow rules."""

    name: str
    display_name: str
    application_name: str
    protocol: int
    local_ports: str
    profiles: int
    reason: str
    is_query_user_rule: bool = False


@dataclass(frozen=True)
class WindowsFirewallDiagnostics:
    """Effective Windows Defender Firewall diagnostics for BitChat LAN."""

    is_windows: bool
    status_code: str
    status_label: str
    app_path: str
    udp_port: int
    tcp_port: int
    active_profiles: tuple[str, ...]
    active_profile_mask: int
    firewall_enabled_profiles: dict[str, bool]
    local_policy_merge_enabled: bool | None
    managed_by_gpo: bool
    udp_allow_present: bool
    tcp_allow_present: bool
    udp_allow_covers_active_profile: bool
    tcp_allow_covers_active_profile: bool
    public_profile_allowed: bool
    conflicting_blocks: tuple[ConflictingBlockRule, ...]
    third_party_firewalls: tuple[str, ...]
    helper_path: str | None
    detail: str
    error: str | None = None

    @property
    def needs_repair(self) -> bool:
        return self.is_windows and self.status_code in {
            "not_configured",
            "blocked_by_existing_rule",
            "admin_required",
        }


@dataclass(frozen=True)
class FirewallRepairResult:
    """Outcome of running the elevated ``bitchat-fw-helper.exe`` operation."""

    succeeded: bool
    status: str
    exit_code: int
    message: str
    conflicts: tuple[ConflictingBlockRule, ...] = ()
    rules_created: tuple[str, ...] = ()
    rules_removed: tuple[str, ...] = ()
    remediated_conflicts: tuple[str, ...] = ()
    post_diagnostics: WindowsFirewallDiagnostics | None = None


def discovery_rule_name(udp_port: int = DEFAULT_LAN_UDP_PORT) -> str:
    return f"BitChat LAN Discovery (UDP {udp_port})"


def messaging_rule_name(tcp_port: int = DEFAULT_LAN_TCP_PORT) -> str:
    return f"BitChat LAN Messaging (TCP {tcp_port})"


def profile_mask_to_names(mask: int) -> tuple[str, ...]:
    """Decode Windows ``NET_FW_PROFILE2_*`` bitmask into human-readable names."""
    if mask == PROFILE_ALL or mask < 0:
        return ("Domain", "Private", "Public")
    names: list[str] = []
    if mask & PROFILE_DOMAIN:
        names.append("Domain")
    if mask & PROFILE_PRIVATE:
        names.append("Private")
    if mask & PROFILE_PUBLIC:
        names.append("Public")
    return tuple(names)


def expand_windows_env_vars(raw: str, env: dict[str, str] | None = None) -> str:
    """Expand ``%VAR%`` tokens in Windows firewall paths safely."""
    env_map = env if env is not None else dict(os.environ)
    env_ci = {k.lower(): v for k, v in env_map.items()}

    def _replace(match: re.Match[str]) -> str:
        key = match.group(1).lower()
        return env_ci.get(key, match.group(0))

    return re.sub(r"%([A-Za-z0-9_()]+)%", _replace, raw)


def normalize_windows_path(raw: str, env: dict[str, str] | None = None) -> str:
    """Normalize a Windows executable path for case-insensitive matching."""
    cleaned = expand_windows_env_vars(raw.strip().strip('"'), env=env)
    if cleaned.startswith("\\\\?\\"):
        cleaned = cleaned[4:]
    cleaned = cleaned.replace("/", "\\")
    cleaned = re.sub(r"\\{2,}", r"\\", cleaned)
    return cleaned.rstrip("\\").lower()


def validate_bitchat_exe_path(raw: str) -> str:
    """Validate that a candidate path points to a local ``bitchat.exe``."""
    cleaned = raw.strip().strip('"')
    if not cleaned:
        raise ValueError("Executable path must not be empty.")
    if any(ch in cleaned for ch in ("*", "?", "\n", "\r", "\x00")):
        raise ValueError("Executable path contains forbidden characters.")
    if cleaned.startswith("\\\\?\\"):
        cleaned = cleaned[4:]
    cleaned = cleaned.replace("/", "\\")
    if not re.match(r"^[A-Za-z]:\\", cleaned):
        raise ValueError(f"Expected an absolute local Windows path, got {cleaned!r}.")
    parts = cleaned.split("\\")
    if any(part in ("..", ".") for part in parts):
        raise ValueError("Executable path must not contain relative path segments.")
    lower = cleaned.lower()
    if not lower.endswith("\\bitchat.exe"):
        raise ValueError(f"Target executable must be bitchat.exe, got {cleaned!r}.")
    if lower.startswith("c:\\windows\\"):
        raise ValueError("Refusing to target Windows system directory.")
    return cleaned


def local_ports_match(local_ports: str, port: int) -> bool:
    """Return True if a Windows Firewall LocalPorts spec covers ``port``."""
    trimmed = (local_ports or "").strip()
    if not trimmed or trimmed == "*" or trimmed.lower() == "any":
        return True
    for token in trimmed.split(","):
        part = token.strip()
        if not part:
            continue
        if part == "*" or part.lower() == "any":
            return True
        if "-" in part:
            start_s, end_s = part.split("-", 1)
            with contextlib.suppress(ValueError):
                if int(start_s.strip()) <= port <= int(end_s.strip()):
                    return True
        else:
            with contextlib.suppress(ValueError):
                if int(part) == port:
                    return True
    return False


def profiles_overlap(rule_profiles: int, target_profiles: int) -> bool:
    """Return True if two Windows firewall profile bitmasks overlap."""
    norm_rule = (
        (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
        if (rule_profiles == PROFILE_ALL or rule_profiles < 0)
        else (rule_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC))
    )
    norm_target = (
        (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
        if (target_profiles == PROFILE_ALL or target_profiles < 0)
        else (target_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC))
    )
    return bool(norm_rule & norm_target)


def is_bitchat_owned_rule(rule: FirewallRuleInfo) -> bool:
    """Return True if a firewall rule is owned by BitChat."""
    if rule.grouping.lower() == BITCHAT_RULE_GROUP.lower():
        return True
    if rule.description.startswith(BITCHAT_DESCRIPTION_PREFIX):
        return True
    name_l = rule.name.lower()
    return name_l.startswith("bitchat lan discovery (udp ") or name_l.startswith(
        "bitchat lan messaging (tcp "
    )


def find_conflicting_block_rules(
    rules: Sequence[FirewallRuleInfo],
    app_path: str,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
    target_profiles: int = PROFILE_ALL,
    *,
    env: dict[str, str] | None = None,
) -> tuple[ConflictingBlockRule, ...]:
    """Identify enabled inbound Block rules conflicting with ``app_path``.

    Matches by normalized executable path (case-insensitive) rather than display
    name, ensuring Windows-generated ``Query User`` TCP/UDP rules and whole-app
    Block rules are reliably detected while unrelated applications are never
    touched.
    """
    target_norm = normalize_windows_path(app_path, env=env)
    conflicts: list[ConflictingBlockRule] = []
    for rule in rules:
        if not rule.enabled:
            continue
        if rule.direction.lower() != "in" or rule.action.lower() != "block":
            continue
        if not rule.application_name.strip():
            continue
        if normalize_windows_path(rule.application_name, env=env) != target_norm:
            continue
        if not profiles_overlap(rule.profiles, target_profiles):
            continue

        blocks_udp = rule.protocol in (PROTO_ANY, PROTO_UDP) and local_ports_match(
            rule.local_ports, udp_port
        )
        blocks_tcp = rule.protocol in (PROTO_ANY, PROTO_TCP) and local_ports_match(
            rule.local_ports, tcp_port
        )
        if not (blocks_udp or blocks_tcp):
            continue

        is_query_user = (
            "query user" in rule.name.lower()
            or "query user" in rule.display_name.lower()
            or "query user" in rule.description.lower()
            or (
                rule.name.strip().lower() == "bitchat.exe"
                and not rule.grouping.strip()
                and rule.protocol in (PROTO_TCP, PROTO_UDP)
                and (rule.local_ports or "*").strip() in ("", "*")
            )
        )
        if blocks_udp and blocks_tcp:
            reason = (
                f"Explicit Block overrides Allow for UDP {udp_port} & TCP {tcp_port}"
            )
        elif blocks_udp:
            reason = f"Explicit Block overrides Allow for UDP {udp_port} discovery"
        else:
            reason = f"Explicit Block overrides Allow for TCP {tcp_port} messaging"

        conflicts.append(
            ConflictingBlockRule(
                name=rule.name,
                display_name=rule.display_name or rule.name,
                application_name=rule.application_name,
                protocol=rule.protocol,
                local_ports=(rule.local_ports or "*").strip() or "*",
                profiles=rule.profiles,
                reason=reason,
                is_query_user_rule=is_query_user,
            )
        )
    return tuple(conflicts)


def _rule_allows_target(
    rule: FirewallRuleInfo,
    target_norm: str,
    protocol: int,
    port: int,
    required_profiles: int,
    *,
    env: dict[str, str] | None = None,
) -> bool:
    if not rule.enabled:
        return False
    if rule.direction.lower() != "in" or rule.action.lower() != "allow":
        return False
    if not rule.application_name.strip():
        return False
    if normalize_windows_path(rule.application_name, env=env) != target_norm:
        return False
    if rule.protocol not in (PROTO_ANY, protocol):
        return False
    if not local_ports_match(rule.local_ports, port):
        return False
    if required_profiles == 0:
        return True
    rule_prof = (
        (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
        if (rule.profiles == PROFILE_ALL or rule.profiles < 0)
        else rule.profiles
    )
    return (rule_prof & required_profiles) == required_profiles


def evaluate_windows_firewall_policy(
    *,
    rules: Sequence[FirewallRuleInfo],
    app_path: str,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
    active_profile_mask: int = PROFILE_PRIVATE,
    firewall_enabled_profiles: dict[str, bool] | None = None,
    local_policy_merge_enabled: bool | None = True,
    local_policy_modify_state: str = "ok",
    third_party_firewalls: Sequence[str] = (),
    helper_path: str | None = None,
    pending_uac_elevation: bool = False,
    env: dict[str, str] | None = None,
) -> WindowsFirewallDiagnostics:
    """Evaluate effective Windows Defender Firewall policy for BitChat LAN.

    Explicit inbound Block rules always take precedence over matching Allow rules,
    matching Windows Defender Firewall runtime semantics.
    """
    target_norm = normalize_windows_path(app_path, env=env)
    active_mask = active_profile_mask & (
        PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
    )
    active_names = profile_mask_to_names(active_mask) if active_mask else ()
    eval_mask = active_mask or (PROFILE_DOMAIN | PROFILE_PRIVATE)
    fw_enabled = dict(firewall_enabled_profiles or {})

    managed_by_gpo = (
        local_policy_modify_state.lower() == "gp_override"
        or local_policy_merge_enabled is False
    )

    # Check both overall presence (Private/Domain) and active-profile coverage.
    udp_present = any(
        _rule_allows_target(
            r, target_norm, PROTO_UDP, udp_port, PROFILE_PRIVATE, env=env
        )
        or _rule_allows_target(r, target_norm, PROTO_UDP, udp_port, eval_mask, env=env)
        for r in rules
    )
    tcp_present = any(
        _rule_allows_target(
            r, target_norm, PROTO_TCP, tcp_port, PROFILE_PRIVATE, env=env
        )
        or _rule_allows_target(r, target_norm, PROTO_TCP, tcp_port, eval_mask, env=env)
        for r in rules
    )
    udp_covers_active = any(
        _rule_allows_target(r, target_norm, PROTO_UDP, udp_port, eval_mask, env=env)
        for r in rules
    )
    tcp_covers_active = any(
        _rule_allows_target(r, target_norm, PROTO_TCP, tcp_port, eval_mask, env=env)
        for r in rules
    )
    public_allowed = any(
        _rule_allows_target(
            r, target_norm, PROTO_UDP, udp_port, PROFILE_PUBLIC, env=env
        )
        for r in rules
    ) and any(
        _rule_allows_target(
            r, target_norm, PROTO_TCP, tcp_port, PROFILE_PUBLIC, env=env
        )
        for r in rules
    )

    conflicts = find_conflicting_block_rules(
        rules,
        app_path,
        udp_port=udp_port,
        tcp_port=tcp_port,
        target_profiles=eval_mask,
        env=env,
    )

    if managed_by_gpo:
        status_code = "managed_by_organization"
        detail = (
            "Local Windows Defender Firewall policy merging is disabled by "
            "Group Policy / MDM. Your network administrator must deploy inbound "
            f"LocalSubnet rules for UDP {udp_port} and TCP {tcp_port}."
        )
    elif local_policy_modify_state.lower() == "inbound_blocked":
        status_code = "blocked_by_existing_rule"
        prof_str = "/".join(active_names) if active_names else "active"
        detail = (
            f"Windows Defender Firewall is set to 'Block all incoming connections' "
            f"on the {prof_str} profile, overriding all Allow rules for UDP "
            f"{udp_port} and TCP {tcp_port}. Disable 'Blocks all incoming "
            "connections' in Windows Security -> Firewall & network protection "
            "if you want LAN peer discovery."
        )
    elif conflicts:
        status_code = "blocked_by_existing_rule"
        conflict_names = ", ".join(c.display_name for c in conflicts[:3])
        detail = (
            f"Blocked by {len(conflicts)} explicit inbound Block rule(s) "
            f"({conflict_names}) matching {app_path}. Explicit Block rules "
            "override Allow exceptions."
        )
    elif udp_covers_active and tcp_covers_active:
        status_code = "configured"
        prof_str = "/".join(active_names) if active_names else "Private"
        detail = (
            f"Inbound UDP {udp_port} & TCP {tcp_port} allowed ({prof_str} profile)."
        )
    elif pending_uac_elevation:
        status_code = "admin_required"
        detail = (
            "Automatic LAN firewall setup was skipped without Administrator "
            "approval. Click 'Repair Windows Firewall Rules' to configure UDP "
            f"{udp_port} & TCP {tcp_port}."
        )
    else:
        status_code = "not_configured"
        if (active_mask & PROFILE_PUBLIC) and (udp_present and tcp_present):
            detail = (
                "Active network is classified as Public, while BitChat LAN rules "
                "only allow Private/Domain networks. Use 'Repair Windows Firewall "
                "Rules' with Public opt-in or switch your trusted network to Private."
            )
        else:
            missing: list[str] = []
            if not udp_covers_active:
                missing.append(f"UDP {udp_port} discovery")
            if not tcp_covers_active:
                missing.append(f"TCP {tcp_port} messaging")
            prof_str = "/".join(active_names) if active_names else "active"
            detail = (
                f"Missing inbound BitChat Allow rule(s) for {', '.join(missing)} "
                f"on {prof_str} profile."
            )

    if third_party_firewalls:
        detail += (
            f" Additional firewall product(s) detected: "
            f"{', '.join(third_party_firewalls)}."
        )

    return WindowsFirewallDiagnostics(
        is_windows=True,
        status_code=status_code,
        status_label=STATUS_LABELS[status_code],
        app_path=app_path,
        udp_port=udp_port,
        tcp_port=tcp_port,
        active_profiles=active_names,
        active_profile_mask=active_mask,
        firewall_enabled_profiles=fw_enabled,
        local_policy_merge_enabled=local_policy_merge_enabled,
        managed_by_gpo=managed_by_gpo,
        udp_allow_present=udp_present,
        tcp_allow_present=tcp_present,
        udp_allow_covers_active_profile=udp_covers_active,
        tcp_allow_covers_active_profile=tcp_covers_active,
        public_profile_allowed=public_allowed,
        conflicting_blocks=conflicts,
        third_party_firewalls=tuple(third_party_firewalls),
        helper_path=helper_path,
        detail=detail,
    )


def resolve_bitchat_executable_path(explicit_path: str | None = None) -> str:
    """Resolve the installed ``bitchat.exe`` path (or current frozen executable)."""
    if explicit_path:
        return explicit_path
    if getattr(sys, "frozen", False):
        return str(Path(sys.executable).resolve())

    # Check HKCU BitChat installer metadata if present on Windows
    if sys.platform == "win32":
        with contextlib.suppress(Exception):
            import winreg

            with winreg.OpenKey(
                winreg.HKEY_CURRENT_USER, r"Software\Java-Mx\BitChat"
            ) as key:
                install_loc, _ = winreg.QueryValueEx(key, "InstallLocation")
                candidate = Path(str(install_loc)) / "bitchat.exe"
                if candidate.is_file():
                    return str(candidate.resolve())

    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        default_exe = Path(local_app) / "Programs" / "BitChat" / "bitchat.exe"
        if default_exe.is_file():
            return str(default_exe.resolve())

    # Fallback to locally built standalone bundle or venv launcher bitchat.exe
    repo_root = Path(__file__).resolve().parent.parent.parent.parent
    for extra in (
        repo_root / "dist" / "bitchat" / "bitchat.exe",
        Path(sys.executable).resolve().parent / "bitchat.exe",
    ):
        if extra.is_file():
            return str(extra.resolve())

    return str(Path(sys.executable).resolve())


def locate_firewall_helper(app_path: str | None = None) -> Path | None:
    """Locate the bundled ``bitchat-fw-helper.exe`` executable."""
    candidates: list[Path] = []
    if app_path:
        candidates.append(Path(app_path).resolve().parent / "bitchat-fw-helper.exe")
    if getattr(sys, "frozen", False):
        candidates.append(
            Path(sys.executable).resolve().parent / "bitchat-fw-helper.exe"
        )

    repo_root = Path(__file__).resolve().parent.parent.parent.parent
    candidates.extend(
        [
            repo_root / "dist" / "bitchat" / "bitchat-fw-helper.exe",
            repo_root / "target" / "release" / "bitchat-fw-helper.exe",
            repo_root / "target" / "debug" / "bitchat-fw-helper.exe",
        ]
    )
    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        candidates.append(
            Path(local_app) / "Programs" / "BitChat" / "bitchat-fw-helper.exe"
        )

    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None


def _read_pending_uac_flag() -> bool:
    if sys.platform != "win32":
        return False
    with contextlib.suppress(Exception):
        import winreg

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, r"Software\Java-Mx\BitChat"
        ) as key:
            val, _ = winreg.QueryValueEx(key, "FirewallStatus")
            return str(val).strip().lower() == "pending_uac"
    return False


def _detect_third_party_firewalls() -> tuple[str, ...]:
    """Read registered third-party firewall providers quickly via winreg (<1ms).

    Inspects ``HKLM\\SOFTWARE\\Microsoft\\Security Center\\Provider\\Fw`` so we
    never block on slow WMI/CIM SecurityCenter2 queries while still alerting
    users when a third-party endpoint firewall is installed alongside Windows
    Defender Firewall.
    """
    if sys.platform != "win32":
        return ()
    providers: list[str] = []
    with contextlib.suppress(Exception):
        import winreg

        base_key = r"SOFTWARE\Microsoft\Security Center\Provider\Fw"
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, base_key) as root:
            idx = 0
            while True:
                try:
                    sub_name = winreg.EnumKey(root, idx)
                except OSError:
                    break
                idx += 1
                with (
                    contextlib.suppress(OSError),
                    winreg.OpenKey(root, sub_name) as sub,
                ):
                    display_name, _ = winreg.QueryValueEx(sub, "DISPLAYNAME")
                    name_str = str(display_name).strip()
                    if (
                        name_str
                        and "windows defender" not in name_str.lower()
                        and "microsoft defender" not in name_str.lower()
                        and name_str not in providers
                    ):
                        providers.append(name_str)
    return tuple(providers)


def _read_local_firewall_merge_policy(active_mask: int) -> bool | None:
    """Read Windows GPO ``AllowLocalPolicyMerge`` via winreg.

    Fast (<1ms) registry check avoiding the slow NetSecurity CIM module cold-load.
    Returns ``False`` if Group Policy explicitly disables local firewall rule
    merging for any active profile, ``True`` otherwise.
    """
    if sys.platform != "win32":
        return None
    with contextlib.suppress(Exception):
        import winreg

        base = r"SOFTWARE\Policies\Microsoft\WindowsFirewall"
        profile_keys = [
            (PROFILE_DOMAIN, rf"{base}\DomainProfile"),
            (PROFILE_PRIVATE, rf"{base}\StandardProfile"),
            (PROFILE_PUBLIC, rf"{base}\PublicProfile"),
        ]
        for bit, subkey in profile_keys:
            if active_mask and not (active_mask & bit):
                continue
            with (
                contextlib.suppress(FileNotFoundError, OSError),
                winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, subkey) as key,
            ):
                val, _ = winreg.QueryValueEx(key, "AllowLocalPolicyMerge")
                if int(val) == 0:
                    return False
    return True


def _query_windows_firewall_com(app_path: str) -> dict[str, Any]:
    """Read-only unelevated Windows Firewall policy query via HNetCfg.FwPolicy2."""
    pwsh = shutil.which("powershell.exe") or shutil.which("pwsh") or "powershell.exe"
    script = r"""
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$fw = New-Object -ComObject HNetCfg.FwPolicy2
$activeMask = [int]$fw.CurrentProfileTypes
$modifyStateInt = [int]$fw.LocalPolicyModifyState
$modifyState = switch ($modifyStateInt) {
    0 { 'ok' }
    1 { 'gp_override' }
    2 { 'inbound_blocked' }
    default { 'unknown' }
}
$enabledMap = [ordered]@{
    Domain  = [bool]$fw.FirewallEnabled(1)
    Private = [bool]$fw.FirewallEnabled(2)
    Public  = [bool]$fw.FirewallEnabled(4)
}
$targetLower = ([string]$env:BITCHAT_FW_APP_PATH).ToLowerInvariant()
$rulesOut = New-Object System.Collections.Generic.List[object]
$cmp = [System.StringComparison]::OrdinalIgnoreCase
foreach ($r in $fw.Rules) {
    $app = $r.ApplicationName
    $name = $r.Name
    $grp = $r.Grouping
    $interesting = $false
    if ($grp -and $grp.Equals('BitChat LAN', $cmp)) {
        $interesting = $true
    } elseif ($app) {
        $appL = $app.ToLowerInvariant()
        if ($appL.EndsWith('\bitchat.exe') -or $appL -eq $targetLower) {
            $interesting = $true
        }
    } elseif ($name -and $name.IndexOf('BitChat', $cmp) -ge 0) {
        $interesting = $true
    }
    if (-not $interesting) { continue }
    $rulesOut.Add([ordered]@{
        name             = [string]$name
        display_name     = [string]$name
        description      = [string]$r.Description
        grouping         = [string]$grp
        application_name = [string]$app
        direction        = if ([int]$r.Direction -eq 1) { 'in' } else { 'out' }
        action           = if ([int]$r.Action -eq 1) { 'allow' } else { 'block' }
        protocol         = [int]$r.Protocol
        local_ports      = [string]$r.LocalPorts
        remote_addresses = [string]$r.RemoteAddresses
        interface_types  = [string]$r.InterfaceTypes
        profiles         = [int]$r.Profiles
        enabled          = [bool]$r.Enabled
        edge_traversal   = [bool]$r.EdgeTraversal
    })
}
[ordered]@{
    active_profile_mask       = $activeMask
    local_policy_modify_state = $modifyState
    firewall_enabled_profiles = $enabledMap
    rules                     = $rulesOut
    third_party_firewalls     = @()
} | ConvertTo-Json -Depth 5 -Compress
"""
    env = os.environ.copy()
    env["BITCHAT_FW_APP_PATH"] = app_path
    res = subprocess.run(
        [pwsh, "-NoProfile", "-NonInteractive", "-Command", script],
        env=env,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=10.0,
        check=False,
    )
    if res.returncode != 0 or not res.stdout.strip():
        raise RuntimeError(
            res.stderr.strip() or f"Firewall query exited with code {res.returncode}"
        )
    data = dict(json.loads(res.stdout.strip()))
    data["local_policy_merge_enabled"] = _read_local_firewall_merge_policy(
        int(data.get("active_profile_mask") or 0)
    )
    if not data.get("third_party_firewalls"):
        data["third_party_firewalls"] = list(_detect_third_party_firewalls())
    return data


def inspect_windows_firewall(
    *,
    app_path: str | None = None,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
) -> WindowsFirewallDiagnostics:
    """Perform a live read-only Windows Defender Firewall diagnostic check.

    Never requires elevation and never modifies any firewall rule.
    """
    resolved_app = resolve_bitchat_executable_path(app_path)
    helper = locate_firewall_helper(resolved_app)
    helper_str = str(helper) if helper is not None else None

    if sys.platform != "win32":
        return WindowsFirewallDiagnostics(
            is_windows=False,
            status_code="unsupported_platform",
            status_label=STATUS_LABELS["unsupported_platform"],
            app_path=resolved_app,
            udp_port=udp_port,
            tcp_port=tcp_port,
            active_profiles=(),
            active_profile_mask=0,
            firewall_enabled_profiles={},
            local_policy_merge_enabled=None,
            managed_by_gpo=False,
            udp_allow_present=False,
            tcp_allow_present=False,
            udp_allow_covers_active_profile=False,
            tcp_allow_covers_active_profile=False,
            public_profile_allowed=False,
            conflicting_blocks=(),
            third_party_firewalls=(),
            helper_path=helper_str,
            detail="Windows Defender Firewall applies to Windows hosts only.",
        )

    try:
        raw = _query_windows_firewall_com(resolved_app)
        rules: list[FirewallRuleInfo] = []
        raw_rules = raw.get("rules") or []
        if isinstance(raw_rules, dict):
            raw_rules = [raw_rules]
        for entry in raw_rules:
            rules.append(
                FirewallRuleInfo(
                    name=str(entry.get("name") or ""),
                    display_name=str(
                        entry.get("display_name") or entry.get("name") or ""
                    ),
                    description=str(entry.get("description") or ""),
                    grouping=str(entry.get("grouping") or ""),
                    application_name=str(entry.get("application_name") or ""),
                    direction=str(entry.get("direction") or "in"),
                    action=str(entry.get("action") or "allow"),
                    protocol=int(entry.get("protocol", PROTO_ANY)),
                    local_ports=str(entry.get("local_ports") or "*"),
                    remote_addresses=str(entry.get("remote_addresses") or "*"),
                    interface_types=str(entry.get("interface_types") or "All"),
                    profiles=int(entry.get("profiles", PROFILE_ALL)),
                    enabled=bool(entry.get("enabled", True)),
                    edge_traversal=bool(entry.get("edge_traversal", False)),
                )
            )
        third_party = raw.get("third_party_firewalls") or []
        if isinstance(third_party, str):
            third_party = [third_party]
        return evaluate_windows_firewall_policy(
            rules=rules,
            app_path=resolved_app,
            udp_port=udp_port,
            tcp_port=tcp_port,
            active_profile_mask=int(raw.get("active_profile_mask") or 0),
            firewall_enabled_profiles={
                str(k): bool(v)
                for k, v in (raw.get("firewall_enabled_profiles") or {}).items()
            },
            local_policy_merge_enabled=raw.get("local_policy_merge_enabled"),
            local_policy_modify_state=str(
                raw.get("local_policy_modify_state") or "unknown"
            ),
            third_party_firewalls=[str(x) for x in third_party if x],
            helper_path=helper_str,
            pending_uac_elevation=_read_pending_uac_flag(),
        )
    except Exception as exc:
        logger.debug("Windows firewall inspection failed: %s", exc)
        return WindowsFirewallDiagnostics(
            is_windows=True,
            status_code="error",
            status_label=STATUS_LABELS["error"],
            app_path=resolved_app,
            udp_port=udp_port,
            tcp_port=tcp_port,
            active_profiles=(),
            active_profile_mask=0,
            firewall_enabled_profiles={},
            local_policy_merge_enabled=None,
            managed_by_gpo=False,
            udp_allow_present=False,
            tcp_allow_present=False,
            udp_allow_covers_active_profile=False,
            tcp_allow_covers_active_profile=False,
            public_profile_allowed=False,
            conflicting_blocks=(),
            third_party_firewalls=(),
            helper_path=helper_str,
            detail="Unable to query Windows Defender Firewall status right now.",
            error=str(exc),
        )


def build_helper_cli_arguments(
    operation: str,
    app_path: str,
    *,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
    allow_public: bool = False,
    remediate_conflicts: bool = False,
    old_app_path: str | None = None,
    result_file: str | None = None,
) -> list[str]:
    """Construct validated CLI arguments for ``bitchat-fw-helper.exe``."""
    if operation not in ("install", "repair", "uninstall", "status"):
        raise ValueError(f"Unsupported firewall helper operation: {operation!r}")
    validated_app = validate_bitchat_exe_path(app_path)
    if not (1024 <= udp_port <= 65535 and 1024 <= tcp_port <= 65535):
        raise ValueError("LAN ports must be between 1024 and 65535.")

    args = [
        operation,
        "--app-path",
        validated_app,
        "--udp-port",
        str(udp_port),
        "--tcp-port",
        str(tcp_port),
    ]
    if allow_public:
        args.append("--allow-public")
    if remediate_conflicts:
        args.append("--remediate-conflicts")
    if old_app_path:
        args.extend(["--old-app-path", validate_bitchat_exe_path(old_app_path)])
    if result_file:
        args.extend(["--result-file", result_file])
    return args


def _launch_elevated_windows_helper(
    helper_exe: Path,
    args: Sequence[str],
    timeout_ms: int = 60_000,
) -> tuple[int, bool]:
    """Launch ``bitchat-fw-helper.exe`` via Win32 ``ShellExecuteExW('runas')``.

    Returns ``(exit_code, uac_cancelled)``. Only the narrow helper process
    receives Administrator elevation; ``bitchat.exe`` remains unelevated.
    """
    if sys.platform != "win32":
        return (EXIT_FIREWALL_API_ERROR, False)

    from ctypes import wintypes

    class SHELLEXECUTEINFOW(ctypes.Structure):
        _fields_ = [
            ("cbSize", wintypes.DWORD),
            ("fMask", wintypes.ULONG),
            ("hwnd", wintypes.HWND),
            ("lpVerb", wintypes.LPCWSTR),
            ("lpFile", wintypes.LPCWSTR),
            ("lpParameters", wintypes.LPCWSTR),
            ("lpDirectory", wintypes.LPCWSTR),
            ("nShow", ctypes.c_int),
            ("hInstApp", wintypes.HINSTANCE),
            ("lpIDList", ctypes.c_void_p),
            ("lpClass", wintypes.LPCWSTR),
            ("hkeyClass", wintypes.HKEY),
            ("dwHotKey", wintypes.DWORD),
            ("hIconOrMonitor", wintypes.HANDLE),
            ("hProcess", wintypes.HANDLE),
        ]

    see_mask_nocloseprocess = 0x00000040
    sw_hide = 0
    wait_object_0 = 0x00000000

    shell32 = ctypes.WinDLL("shell32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

    param_str = subprocess.list2cmdline(list(args))
    sei = SHELLEXECUTEINFOW()
    sei.cbSize = ctypes.sizeof(SHELLEXECUTEINFOW)
    sei.fMask = see_mask_nocloseprocess
    sei.lpVerb = "runas"
    sei.lpFile = str(helper_exe)
    sei.lpParameters = param_str
    sei.lpDirectory = str(helper_exe.parent)
    sei.nShow = sw_hide

    ok = shell32.ShellExecuteExW(ctypes.byref(sei))
    if not ok:
        err = ctypes.get_last_error()
        if err == WIN32_ERROR_CANCELLED:
            return (WIN32_ERROR_CANCELLED, True)
        raise OSError(err, f"ShellExecuteExW('runas') failed with Win32 error {err}")

    h_proc = sei.hProcess
    if not h_proc:
        return (EXIT_FIREWALL_API_ERROR, False)

    try:
        wait_res = kernel32.WaitForSingleObject(h_proc, timeout_ms)
        if wait_res != wait_object_0:
            return (EXIT_FIREWALL_API_ERROR, False)
        exit_code = wintypes.DWORD(EXIT_FIREWALL_API_ERROR)
        kernel32.GetExitCodeProcess(h_proc, ctypes.byref(exit_code))
        return (int(exit_code.value), False)
    finally:
        kernel32.CloseHandle(h_proc)


def _parse_helper_conflicts(raw_list: Any) -> tuple[ConflictingBlockRule, ...]:
    out: list[ConflictingBlockRule] = []
    if not isinstance(raw_list, list):
        return ()
    for item in raw_list:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "")
        out.append(
            ConflictingBlockRule(
                name=name,
                display_name=name,
                application_name=str(item.get("application_name") or ""),
                protocol=int(item.get("protocol", PROTO_ANY)),
                local_ports=str(item.get("local_ports") or "*"),
                profiles=int(item.get("profiles", PROFILE_ALL)),
                reason=str(item.get("reason") or "Explicit Block rule"),
                is_query_user_rule=bool(item.get("is_query_user_rule", False)),
            )
        )
    return tuple(out)


def run_windows_firewall_repair(
    *,
    operation: str = "repair",
    app_path: str | None = None,
    udp_port: int = DEFAULT_LAN_UDP_PORT,
    tcp_port: int = DEFAULT_LAN_TCP_PORT,
    allow_public: bool = False,
    remediate_conflicts: bool = False,
    old_app_path: str | None = None,
) -> FirewallRepairResult:
    """Invoke the elevated ``bitchat-fw-helper.exe`` and verify effective policy."""
    if sys.platform != "win32":
        return FirewallRepairResult(
            succeeded=False,
            status="unsupported_platform",
            exit_code=EXIT_FIREWALL_API_ERROR,
            message="Windows Firewall repair is only supported on Windows.",
        )

    resolved_app = resolve_bitchat_executable_path(app_path)
    try:
        validated_app = validate_bitchat_exe_path(resolved_app)
    except ValueError as exc:
        logger.debug("Firewall repair skipped for non-bitchat executable: %s", exc)
        return FirewallRepairResult(
            succeeded=False,
            status="app_not_installed",
            exit_code=EXIT_INVALID_ARGS,
            message=(
                "Windows Firewall auto-repair applies to the installed BitChat "
                "Windows app (bitchat.exe). Install BitChat using the official "
                "Windows installer or run the standalone bitchat.exe."
            ),
        )

    helper_exe = locate_firewall_helper(validated_app)
    if helper_exe is None:
        return FirewallRepairResult(
            succeeded=False,
            status="helper_missing",
            exit_code=EXIT_FIREWALL_API_ERROR,
            message=(
                "BitChat Windows Firewall helper was not found. "
                "Reinstall BitChat using the official Windows installer."
            ),
        )

    fd, result_file_str = tempfile.mkstemp(prefix="bitchat_fw_", suffix=".json")
    os.close(fd)
    result_path = Path(result_file_str)

    try:
        args = build_helper_cli_arguments(
            operation,
            validated_app,
            udp_port=udp_port,
            tcp_port=tcp_port,
            allow_public=allow_public,
            remediate_conflicts=remediate_conflicts,
            old_app_path=old_app_path,
            result_file=str(result_path),
        )
        exit_code, cancelled = _launch_elevated_windows_helper(helper_exe, args)
        if cancelled:
            return FirewallRepairResult(
                succeeded=False,
                status="uac_cancelled",
                exit_code=WIN32_ERROR_CANCELLED,
                message=(
                    "Administrator permission (UAC) was declined. Windows Firewall "
                    "rules were not modified."
                ),
            )

        payload: dict[str, Any] = {}
        if result_path.is_file():
            raw_text = result_path.read_text(encoding="utf-8", errors="replace").strip()
            if raw_text:
                with contextlib.suppress(json.JSONDecodeError):
                    payload = dict(json.loads(raw_text))

        conflicts = _parse_helper_conflicts(payload.get("conflicts"))
        rules_created = tuple(str(x) for x in (payload.get("rules_created") or []))
        rules_removed = tuple(str(x) for x in (payload.get("rules_removed") or []))
        remediated = tuple(str(x) for x in (payload.get("remediated_conflicts") or []))
        default_status = "configured" if exit_code == 0 else "error"
        status = str(payload.get("status") or default_status)
        message = str(
            payload.get("message")
            or f"Firewall helper completed with exit code {exit_code}."
        )

        # Re-verify effective firewall policy after helper completes (Section 7).
        post_diag = inspect_windows_firewall(
            app_path=resolved_app, udp_port=udp_port, tcp_port=tcp_port
        )
        if operation == "uninstall":
            succeeded = exit_code == EXIT_OK
        else:
            succeeded = exit_code == EXIT_OK and post_diag.status_code == "configured"
            if exit_code == EXIT_OK and not succeeded:
                status = post_diag.status_code
                message = post_diag.detail

        return FirewallRepairResult(
            succeeded=succeeded,
            status=status,
            exit_code=exit_code,
            message=message,
            conflicts=conflicts,
            rules_created=rules_created,
            rules_removed=rules_removed,
            remediated_conflicts=remediated,
            post_diagnostics=post_diag,
        )
    except Exception as exc:
        logger.warning("Failed running Windows Firewall helper: %s", exc)
        return FirewallRepairResult(
            succeeded=False,
            status="error",
            exit_code=EXIT_FIREWALL_API_ERROR,
            message=(
                "Unable to complete Windows Defender Firewall repair. "
                "Verify Administrator permission (UAC) and try again."
            ),
        )
    finally:
        with contextlib.suppress(OSError):
            result_path.unlink()
