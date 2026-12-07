"""Dedicated settings screen and configuration architecture."""

from __future__ import annotations

import asyncio
import contextlib
import json
import logging
import sys
import time
from pathlib import Path
from typing import TYPE_CHECKING, Any, ClassVar

from textual.binding import Binding
from textual.containers import Grid, Horizontal, Vertical, VerticalScroll
from textual.css.query import NoMatches
from textual.keys import Keys
from textual.message import Message
from textual.screen import ModalScreen
from textual.widgets import (
    Button,
    Collapsible,
    Input,
    Label,
    RadioButton,
    RadioSet,
    Static,
    Switch,
)

from bitchat._native import HAS_NATIVE_CORE, _core, raise_mapped_error
from bitchat.network.adapter import (
    get_cached_network_info_snapshot,
    get_network_info_snapshot,
)
from bitchat.platform.windows_firewall import (
    WindowsFirewallDiagnostics,
    inspect_windows_firewall,
    run_windows_firewall_repair,
)
from bitchat.protocol.constants import (
    BITCHAT_CHARACTERISTIC_UUID,
    BITCHAT_SERVICE_UUID,
)
from bitchat.storage.config import (
    DEFAULT_KEYBINDINGS,
    AppConfig,
    FileConfigStorage,
    StorageInterface,
)
from bitchat.tui.theme import (
    ACCENT_CHOICES,
    apply_theme_classes_atomic,
    get_app_theme_tokens,
)
from bitchat.tui.widgets.action_grid import ResponsiveActionRow, ResponsiveFooterGrid

logger = logging.getLogger(__name__)
NETWORK_DIAGNOSTICS_TIMEOUT_SECONDS = 15.0
NETWORK_SNAPSHOT_MAX_AGE_SECONDS = 30.0
BLUETOOTH_DIAGNOSTICS_TIMEOUT_SECONDS = 8.0

if TYPE_CHECKING:
    from textual import events
    from textual.app import ComposeResult
    from textual.binding import BindingType

KEYBINDING_LABELS: dict[str, str] = {
    "help": "Help",
    "edit_theme": "Edit Theme",
    "settings": "Settings",
    "clear_chat": "Clear Chat",
    "quit": "Quit",
    "scroll_up": "Scroll Up",
    "scroll_down": "Scroll Down",
}
_KEY_MODIFIERS = ("ctrl", "alt", "shift")
_SUPPORTED_KEY_NAMES = frozenset(
    key.value for key in Keys if "+" not in key.value and not key.value.startswith("<")
)
_RESERVED_KEYBINDINGS = {
    "escape": "Escape is reserved for Back and dismiss actions.",
    "enter": "Enter is reserved for activating controls.",
    "return": "Enter is reserved for activating controls.",
    "tab": "Tab is reserved for focus navigation.",
    "shift+tab": "Shift+Tab is reserved for reverse focus navigation.",
    "ctrl+shift+p": "Ctrl+Shift+P is reserved for the command palette.",
    "ctrl+z": "Ctrl+Z is reserved by the terminal.",
    "alt+f4": "Alt+F4 is reserved by the window manager.",
}


def normalize_keybinding(value: str, action: str | None = None) -> str:
    """Validate and canonicalize one Textual key name via the Rust Settings backend."""
    if not isinstance(value, str):
        raise ValueError("Key name must be text.")
    if (
        HAS_NATIVE_CORE
        and _core is not None
        and hasattr(_core, "normalize_keybinding_raw")
    ):
        try:
            return str(_core.normalize_keybinding_raw(value, action))
        except ValueError as exc:
            raise_mapped_error(exc)

    parts = [part.strip().lower() for part in value.split("+")]
    if not parts or any(not part for part in parts):
        raise ValueError("Use a key name with optional Ctrl, Alt, or Shift modifiers.")

    base = parts[-1]
    modifiers = parts[:-1]
    if any(modifier not in _KEY_MODIFIERS for modifier in modifiers) or len(
        set(modifiers)
    ) != len(modifiers):
        raise ValueError("Modifiers may be Ctrl, Alt, and Shift, each used once.")
    if base not in _SUPPORTED_KEY_NAMES and not (
        len(base) == 1 and base.isascii() and base.isalnum()
    ):
        raise ValueError(f"Unsupported key name: {base!r}.")

    ordered_modifiers = sorted(modifiers, key=_KEY_MODIFIERS.index)
    key = "+".join((*ordered_modifiers, base))
    if key == "return":
        key = "enter"

    reason = _RESERVED_KEYBINDINGS.get(key)
    if key == "ctrl+c" and action == "quit":
        reason = None
    elif key == "ctrl+c":
        reason = "Ctrl+C is reserved for the terminal interrupt/quit action."
    if reason:
        raise ValueError(reason)
    return key


SETTINGS_CATEGORIES: list[tuple[str, str]] = [
    ("general", "General"),
    ("identity", "Security & Privacy"),
    ("bluetooth", "Bluetooth"),
    ("network", "Network & Connectivity"),
    ("notifications", "Messaging"),
    ("appearance", "Appearance"),
    ("startup", "About & Diagnostics"),
    ("advanced", "Performance"),
]


class SaveStatusIndicator(Static):
    """Status indicator cleanly centered below footer controls."""

    SAVED_TEXT = "✓ ALL CHANGES SAVED"
    UNSAVED_TEXT = "◈ UNSAVED CHANGES"
    SAVING_TEXT = "SAVING CHANGES..."
    VALIDATION_ERROR_TEXT = "✕ VALIDATION ERROR"
    ERROR_TEXT = "✕ SAVE FAILED"

    def __init__(self, id: str | None = None, **kwargs: Any) -> None:  # noqa: A002
        super().__init__(
            f"[#3fb950]{self.SAVED_TEXT}[/#3fb950]",
            id=id or "settings-save-indicator",
            classes="state-saved",
            **kwargs,
        )
        self.is_saved: bool = True

    def set_saved(self, message: str | None = None) -> None:
        self.is_saved = True
        self.remove_class("state-unsaved")
        self.remove_class("state-saving")
        self.remove_class("state-error")
        self.add_class("state-saved")
        text = message or self.SAVED_TEXT
        self.update(f"[#3fb950]{text}[/#3fb950]")

    def set_unsaved(self, message: str | None = None) -> None:
        self.is_saved = False
        self.remove_class("state-saved")
        self.remove_class("state-saving")
        self.remove_class("state-error")
        self.add_class("state-unsaved")
        text = message or self.UNSAVED_TEXT
        self.update(f"[#d29922]{text}[/#d29922]")

    def set_saving(self, message: str | None = None) -> None:
        self.is_saved = False
        self.remove_class("state-saved")
        self.remove_class("state-unsaved")
        self.remove_class("state-error")
        self.add_class("state-saving")
        text = message or self.SAVING_TEXT
        tokens = get_app_theme_tokens(getattr(self, "app", None))
        accent = tokens["accent"]
        self.update(f"[{accent}]{text}[/{accent}]")

    def set_validation_error(self, message: str | None = None) -> None:
        self.is_saved = False
        self.remove_class("state-saved")
        self.remove_class("state-unsaved")
        self.remove_class("state-saving")
        self.add_class("state-error")
        text = message or self.VALIDATION_ERROR_TEXT
        self.update(f"[#f85149]{text}[/#f85149]")

    def set_error(self, message: str | None = None) -> None:
        self.is_saved = False
        self.remove_class("state-saved")
        self.remove_class("state-unsaved")
        self.remove_class("state-saving")
        self.add_class("state-error")
        text = message or self.ERROR_TEXT
        self.update(f"[#f85149]{text}[/#f85149]")


class UnsavedChangesModal(ModalScreen[bool]):
    """Confirmation modal triggered when navigating away with unsaved settings."""

    BINDINGS: ClassVar[list[BindingType]] = [
        Binding("escape", "stay", "Keep Editing", priority=True),
        Binding("enter", "stay", "Keep Editing", priority=True),
    ]

    def compose(self) -> ComposeResult:
        with Vertical(id="unsaved-changes-dialog"):
            yield Label(
                "[bold #f85149]◈ Unsaved Changes[/bold #f85149]", id="unsaved-title"
            )
            yield Static(
                "You have modified settings that have not yet been saved to disk.\n\n"
                "Discard changes and leave?",
                id="unsaved-desc",
            )
            with (
                Horizontal(id="unsaved-actions"),
                ResponsiveFooterGrid(
                    id="unsaved-footer-buttons",
                    classes="footer-action-grid",
                ),
            ):
                yield Button(
                    "Discard Changes",
                    id="btn-unsaved-discard",
                    classes="action-btn unsaved-btn btn-discard",
                )
                yield Button(
                    "Keep Editing",
                    id="btn-unsaved-stay",
                    classes="action-btn unsaved-btn btn-keep",
                )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "btn-unsaved-discard":
            self.dismiss(True)
        else:
            self.dismiss(False)

    def action_stay(self) -> None:
        self.dismiss(False)


class FirewallRepairConfirmModal(ModalScreen[tuple[bool, bool] | None]):
    """Explicit user consent dialog for conflict removal and/or Public opt-in."""

    BINDINGS: ClassVar[list[BindingType]] = [
        Binding("escape", "cancel", "Cancel", priority=True),
    ]

    def __init__(self, diagnostics: WindowsFirewallDiagnostics) -> None:
        super().__init__()
        self._diag = diagnostics

    def compose(self) -> ComposeResult:
        lines: list[str] = []
        if self._diag.conflicting_blocks:
            lines.append(
                f"Detected {len(self._diag.conflicting_blocks)} explicit inbound "
                "Block rule(s) targeting BitChat:"
            )
            for conflict in self._diag.conflicting_blocks[:4]:
                lines.append(f"  - {conflict.display_name}: {conflict.reason}")
            lines.append(
                "\nExplicit Block rules override Allow rules. Approving repair "
                "removes ONLY these BitChat-matching Block rules; unrelated "
                "applications are never modified."
            )
        needs_public_choice = (
            "Public" in self._diag.active_profiles
            and not self._diag.public_profile_allowed
        )
        if needs_public_choice:
            if lines:
                lines.append("")
            lines.append(
                "Your active network is currently classified as Public. "
                "BitChat defaults to Private/Domain networks only, or you may "
                "explicitly opt in to LocalSubnet LAN access on Public networks."
            )

        grid_classes = (
            "footer-action-grid"
            if needs_public_choice
            else "footer-action-grid two-col"
        )

        with Vertical(id="fw-confirm-dialog"):
            yield Label(
                "[bold #d29922]Confirm Windows Defender Firewall Repair[/bold #d29922]",
                id="fw-confirm-title",
            )
            yield Static("\n".join(lines), id="fw-confirm-desc")
            with (
                Horizontal(id="fw-confirm-actions"),
                ResponsiveFooterGrid(
                    id="fw-confirm-footer-buttons",
                    classes=grid_classes,
                ),
            ):
                if needs_public_choice:
                    yield Button(
                        "Allow Private + Public",
                        id="btn-fw-allow-public",
                        classes="action-btn",
                    )
                    yield Button(
                        "Private / Domain Only",
                        id="btn-fw-private-only",
                        classes="action-btn",
                    )
                else:
                    yield Button(
                        "Repair & Remove Blocks",
                        id="btn-fw-remediate",
                        classes="action-btn",
                    )
                yield Button(
                    "Cancel",
                    id="btn-fw-cancel",
                    classes="action-btn",
                )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        bid = event.button.id
        has_conflicts = bool(self._diag.conflicting_blocks)
        if bid == "btn-fw-allow-public":
            self.dismiss((True, has_conflicts))
        elif bid == "btn-fw-private-only":
            self.dismiss((False, has_conflicts))
        elif bid == "btn-fw-remediate":
            self.dismiss((self._diag.public_profile_allowed, True))
        else:
            self.dismiss(None)

    def action_cancel(self) -> None:
        self.dismiss(None)


class SettingsScreen(ModalScreen[None]):
    """Dedicated settings screen with categories and persistent save indicators."""

    BINDINGS: ClassVar[list[BindingType]] = [
        Binding("escape", "dismiss_modal", "Cancel", priority=True),
        Binding("f3", "dismiss_modal", "Cancel", priority=True),
    ]

    class SettingsSaved(Message):
        """Emitted when user saves modified settings."""

        def __init__(
            self,
            nickname: str,
            max_hops: int,
            inter_fragment_delay_ms: int,
            keybindings: dict[str, str] | None = None,
            transport: str = "bluetooth",
            density: str = "comfortable",
            accent: str = "blue",
            base_theme: str = "midnight",
        ) -> None:
            super().__init__()
            self.nickname = nickname
            self.max_hops = max_hops
            self.inter_fragment_delay_ms = inter_fragment_delay_ms
            self.keybindings = keybindings or DEFAULT_KEYBINDINGS.copy()
            self.transport = transport
            self.density = density
            self.accent = accent
            self.base_theme = base_theme

    def __init__(
        self,
        current_nickname: str = "Anonymous",
        current_max_hops: int = 3,
        current_delay_ms: int = 20,
        current_keybindings: dict[str, str] | None = None,
        current_transport: str = "bluetooth",
        current_density: str = "comfortable",
        current_accent: str = "blue",
        current_base_theme: str = "midnight",
        current_show_timestamps: bool = True,
        current_debug: bool = False,
        current_security_mode: str = "normal",
        initial_category: str = "general",
        config: AppConfig | None = None,
        storage: StorageInterface | None = None,
        **kwargs: Any,
    ) -> None:
        super().__init__(**kwargs)
        self._custom_config = config
        self._custom_storage = storage
        self.current_nickname = current_nickname
        self.current_max_hops = current_max_hops
        self.current_delay_ms = current_delay_ms
        self.current_keybindings = (
            current_keybindings.copy()
            if current_keybindings
            else DEFAULT_KEYBINDINGS.copy()
        )
        self.current_transport = current_transport
        self.current_density = current_density
        self.current_accent = current_accent
        self.current_base_theme = current_base_theme
        self.current_show_timestamps = current_show_timestamps
        self.current_debug = current_debug
        self.current_security_mode = current_security_mode
        self._native_settings: Any | None = (
            _core.NativeSettingsManager(
                str(storage.config_path)
                if isinstance(storage, FileConfigStorage)
                else None
            )
            if (
                HAS_NATIVE_CORE
                and _core is not None
                and hasattr(_core, "NativeSettingsManager")
            )
            else None
        )
        self.active_category: str = self._normalize_category(initial_category)
        self.selected_category: str = self.active_category
        self.has_unsaved_changes: bool = False
        self._is_populating: bool = True
        self._initial_snapshot: dict[str, Any] | None = None
        self._network_info: Any | None = None
        self._network_info_worker: Any | None = None
        self._network_error: str | None = None
        self._firewall_info: WindowsFirewallDiagnostics | None = None
        self._firewall_repair_worker: Any | None = None
        self._firewall_action_message: str | None = None
        self._bluetooth_info: dict[str, Any] | None = None
        self._bluetooth_info_worker: Any | None = None
        self._bluetooth_error: str | None = None
        self._bluetooth_refresh_seconds: float | None = None
        self._bluetooth_last_refreshed_at: float | None = None
        self._opened_at = time.perf_counter()
        self._first_render_seconds: float | None = None
        self._network_refresh_seconds: float | None = None

    @staticmethod
    def _normalize_category(cat: str) -> str:
        clean = cat.strip().lower()
        if clean in (
            "network",
            "lan",
            "wifi",
            "wi-fi",
            "ethernet",
            "connectivity",
            "network & connectivity",
        ):
            return "network"
        if clean in ("bluetooth", "ble", "bt"):
            return "bluetooth"
        if clean in ("appearance", "theme", "density", "accent"):
            return "appearance"
        if clean in ("identity", "security", "crypto", "privacy", "security & privacy"):
            return "identity"
        if clean in ("notifications", "notify", "timestamps", "messaging", "chat"):
            return "notifications"
        if clean in (
            "startup",
            "behavior",
            "autostart",
            "about",
            "diagnostics",
            "about & diagnostics",
        ):
            return "startup"
        if clean in ("advanced", "keys", "keybindings", "debug", "performance"):
            return "advanced"
        return "general"

    def compose(self) -> ComposeResult:
        with Vertical(id="settings-dialog"):
            with Horizontal(id="settings-header-bar"):
                yield Label(
                    "BitChat Settings & Configuration",
                    id="settings-title",
                )
                yield Static(id="settings-active-cat-badge")

            # Main split layout: Left categories nav + Right fields scroll
            with Horizontal(id="settings-body-split"):
                with Vertical(id="settings-category-nav"):
                    yield Label(
                        "CATEGORIES",
                        classes="cat-nav-header",
                    )
                    for cat_id, cat_name in SETTINGS_CATEGORIES:
                        is_active = cat_id == self.active_category
                        active_cls = " active-cat" if is_active else ""
                        indicator = "> " if is_active else "  "
                        yield Button(
                            f"{indicator}{cat_name}",
                            id=f"btn-cat-{cat_id}",
                            classes=f"cat-nav-btn{active_cls}",
                        )

                with VerticalScroll(id="settings-form"):
                    # Category 1: General
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-general"
                    ):
                        yield Label(
                            "General",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Node display name, default transport, and mesh forwarding limits.",
                            classes="settings-cat-intro",
                        )
                        yield Label("Local Nickname (max 32 chars):")
                        yield Input(
                            value=self.current_nickname,
                            placeholder="Enter nickname...",
                            id="settings-input-nickname",
                        )
                        yield Static(classes="settings-divider")
                        yield Label("Default Transport:")
                        with RadioSet(id="settings-radio-transport"):
                            yield RadioButton(
                                "Bluetooth Low Energy (BLE)",
                                value=(self.current_transport == "bluetooth"),
                                id="radio-transport-bluetooth",
                            )
                            yield RadioButton(
                                "LAN / Wi-Fi Network",
                                value=(self.current_transport == "lan"),
                                id="radio-transport-lan",
                            )
                        yield Static(classes="settings-divider")
                        yield Label("Max Mesh Relay Hops (1-7):")
                        yield Input(
                            value=str(self.current_max_hops),
                            placeholder="3",
                            id="settings-input-hops",
                        )
                        yield Label("Inter-Fragment Delay (5-500 ms):")
                        yield Input(
                            value=str(self.current_delay_ms),
                            placeholder="20",
                            id="settings-input-delay",
                        )

                    # Category 2: Security & Privacy (Read-only / Safe)
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-identity"
                    ):
                        yield Label(
                            "Security & Privacy",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Local Ed25519/X25519 identity and peer authentication policy.",
                            classes="settings-cat-intro",
                        )
                        yield Label("Security Mode:")
                        with RadioSet(id="settings-radio-security-mode"):
                            yield RadioButton(
                                "Normal (Persistent identity across restarts)",
                                value=(self.current_security_mode != "maximum"),
                                id="radio-security-normal",
                            )
                            yield RadioButton(
                                "Maximum (Fresh session peer ID on each launch)",
                                value=(self.current_security_mode == "maximum"),
                                id="radio-security-maximum",
                            )
                        yield Static(classes="settings-divider")
                        yield Label("Local Peer ID:")
                        yield Static(
                            id="settings-static-peer-id", classes="safe-ident-display"
                        )
                        yield Label("Identity Fingerprint (SHA-256):")
                        yield Static(
                            id="settings-static-fingerprint",
                            classes="safe-ident-display",
                        )
                        with Collapsible(
                            title="Identity storage & verification details",
                            collapsed=True,
                            id="settings-coll-identity",
                        ):
                            yield Label("Identity File Location:")
                            yield Static(
                                id="settings-static-storage-path",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                "TOFU active. Private keys remain restricted to your OS user account and are never displayed.",
                                classes="settings-note",
                            )

                    # Category 3: Bluetooth / BLE
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-bluetooth"
                    ):
                        yield Label(
                            "Bluetooth",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Live native BLE adapter status and Central/Peripheral role diagnostics.",
                            classes="settings-cat-intro",
                        )
                        yield Label("BLE Transport Status:")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-runtime",
                            classes="safe-ident-display",
                        )
                        yield Label("Platform Driver Backend:")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-backend",
                            classes="safe-ident-display",
                        )
                        yield Label("Hardware Adapter (Name / Address / ID):")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-adapter",
                            classes="safe-ident-display",
                        )
                        yield Label("Bluetooth Radio & Adapter:")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-radio",
                            classes="safe-ident-display",
                        )
                        yield Label("BLE Central Role:")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-central",
                            classes="safe-ident-display",
                        )
                        yield Label("BLE Peripheral Role:")
                        yield Static(
                            "Not initialized",
                            id="settings-static-ble-peripheral",
                            classes="safe-ident-display",
                        )
                        yield Label("BLE Diagnostic Detail:")
                        yield Static(
                            "None",
                            id="settings-static-ble-error",
                            classes="safe-ident-display",
                        )
                        with ResponsiveActionRow(classes="settings-inline-actions"):
                            yield Button(
                                "Refresh Bluetooth Information",
                                id="btn-settings-bluetooth-refresh",
                                classes="action-btn",
                            )
                        with Collapsible(
                            title="Advanced Bluetooth & GATT details",
                            collapsed=False,
                            id="settings-coll-bluetooth",
                        ):
                            yield Label("Service UUID:")
                            yield Static(
                                BITCHAT_SERVICE_UUID.upper(),
                                id="settings-static-ble-uuid",
                                classes="safe-ident-display",
                            )
                            yield Label("Characteristic UUID:")
                            yield Static(
                                BITCHAT_CHARACTERISTIC_UUID.upper(),
                                id="settings-static-ble-char-uuid",
                                classes="safe-ident-display",
                            )
                            yield Label("GATT Server Status:")
                            yield Static(
                                "Not initialized",
                                id="settings-static-ble-gatt-status",
                                classes="safe-ident-display",
                            )
                            yield Label("Companion Advertisement:")
                            yield Static(
                                "Inactive",
                                id="settings-static-ble-adv-status",
                                classes="safe-ident-display",
                            )
                            yield Label("Peers & Negotiated MTU:")
                            yield Static(
                                "Discovered: 0 | Connected Central: 0 | Server Clients: 0 | MTU: 185B",
                                id="settings-static-ble-peers",
                                classes="safe-ident-display",
                            )
                            yield Label("Last Refresh:")
                            yield Static(
                                "Pending refresh...",
                                id="settings-static-ble-refresh",
                                classes="safe-ident-display",
                            )

                    # Category 4: Network & Connectivity
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-network"
                    ):
                        yield Label(
                            "Network & Connectivity",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "LAN transport ports, firewall posture, and active host network details.",
                            classes="settings-cat-intro",
                        )
                        yield Label("LAN Transport Status:")
                        yield Static(
                            id="settings-network-transport",
                            classes="safe-ident-display",
                        )
                        yield Label("UDP Peer Discovery Port (1024-65535):")
                        yield Input(value="41234", id="settings-input-udp-port")
                        yield Label("TCP Transport Server Port (1024-65535):")
                        yield Input(value="41235", id="settings-input-tcp-port")
                        yield Static(classes="settings-divider")
                        yield Label("Windows Defender Firewall (LAN):")
                        yield Static(
                            "LAN Firewall: Checking...",
                            id="settings-network-firewall",
                            classes="safe-ident-display",
                        )
                        yield Static(
                            "",
                            id="settings-network-firewall-detail",
                            classes="safe-ident-display",
                        )
                        with ResponsiveActionRow(classes="settings-inline-actions"):
                            yield Button(
                                "Refresh Network Information",
                                id="btn-settings-network-refresh",
                                classes="action-btn",
                            )
                            yield Button(
                                "Retry LAN Transport",
                                id="btn-settings-network-retry",
                                classes="action-btn",
                            )
                            yield Button(
                                "Repair Windows Firewall Rules",
                                id="btn-settings-firewall-repair",
                                classes="action-btn",
                            )
                        with Collapsible(
                            title="Host interface & socket diagnostics",
                            collapsed=False,
                            id="settings-coll-network",
                        ):
                            yield Static(
                                id="settings-network-connection",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-interface",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-ssid", classes="safe-ident-display"
                            )
                            yield Static(
                                id="settings-network-signal",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-ipv4", classes="safe-ident-display"
                            )
                            yield Static(
                                id="settings-network-ipv6", classes="safe-ident-display"
                            )
                            yield Static(
                                id="settings-network-subnet",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-gateway",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-dns", classes="safe-ident-display"
                            )
                            yield Static(
                                id="settings-network-diagnostics",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-discovery",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-listener",
                                classes="safe-ident-display",
                            )
                            yield Static(
                                id="settings-network-error",
                                classes="safe-ident-display",
                            )

                    # Category 5: Messaging
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-notifications"
                    ):
                        yield Label(
                            "Messaging",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Chat stream formatting and message display preferences.",
                            classes="settings-cat-intro",
                        )
                        with Horizontal(classes="settings-switch-row"):
                            yield Label("Show Message Timestamps:")
                            yield Switch(value=True, id="settings-switch-timestamps")
                        yield Static(
                            "Display [HH:MM] next to sent and received messages.",
                            classes="settings-field-help",
                        )

                    # Category 6: Appearance
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-appearance"
                    ):
                        yield Label(
                            "Appearance",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Choose base surface theme, interactive accent palette, and chat density.",
                            classes="settings-cat-intro",
                        )
                        yield Label("Base Theme:")
                        with RadioSet(id="settings-radio-base-theme"):
                            yield RadioButton(
                                "Midnight Dark (Deep navy slate)",
                                value=(self.current_base_theme != "platinum_black"),
                                id="radio-theme-midnight",
                            )
                            yield RadioButton(
                                "Platinum Black (True black & deep graphite)",
                                value=(self.current_base_theme == "platinum_black"),
                                id="radio-theme-platinum-black",
                            )
                        yield Static(classes="settings-divider")
                        yield Label("Accent Palette:")
                        with RadioSet(id="settings-radio-accent"):
                            yield RadioButton(
                                "Midnight Blue",
                                value=(self.current_accent == "blue"),
                                id="radio-accent-blue",
                            )
                            yield RadioButton(
                                "Cyber Cyan",
                                value=(self.current_accent == "cyan"),
                                id="radio-accent-cyan",
                            )
                            yield RadioButton(
                                "Terminal Emerald",
                                value=(self.current_accent == "emerald"),
                                id="radio-accent-emerald",
                            )
                            yield RadioButton(
                                "Amethyst Purple",
                                value=(self.current_accent == "purple"),
                                id="radio-accent-purple",
                            )
                            yield RadioButton(
                                "Platinum (Neutral monochrome highlight)",
                                value=(self.current_accent == "platinum"),
                                id="radio-accent-platinum",
                            )
                        yield Static(classes="settings-divider")
                        yield Label("Message Density:")
                        with RadioSet(id="settings-radio-density"):
                            yield RadioButton(
                                "Comfortable (Standard spacing)",
                                value=(self.current_density != "compact"),
                                id="radio-density-comfortable",
                            )
                            yield RadioButton(
                                "Compact (Tight spacing for small terminals)",
                                value=(self.current_density == "compact"),
                                id="radio-density-compact",
                            )

                    # Category 7: About & Diagnostics
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-startup"
                    ):
                        yield Label(
                            "About & Diagnostics",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Application metadata and operating system startup integration.",
                            classes="settings-cat-intro",
                        )
                        with Horizontal(classes="settings-switch-row"):
                            yield Label("Start BitChat automatically on sign-in:")
                            yield Switch(value=False, id="settings-switch-startup")
                        yield Static(
                            "Registers a per-user startup shortcut on Windows.",
                            id="settings-static-startup-note",
                            classes="settings-field-help",
                        )

                    # Category 8: Performance & Keyboard Shortcuts
                    with Vertical(
                        classes="settings-cat-section", id="section-cat-advanced"
                    ):
                        yield Label(
                            "Performance",
                            classes="settings-field-label settings-section-header",
                        )
                        yield Static(
                            "Diagnostic logging level and custom terminal shortcuts.",
                            classes="settings-cat-intro",
                        )
                        with Horizontal(classes="settings-switch-row"):
                            yield Label("Enable Debug Logging:")
                            yield Switch(value=False, id="settings-switch-debug")
                        yield Static(
                            "Writes detailed diagnostic telemetry to rotating log files.",
                            classes="settings-field-help",
                        )
                        yield Static(classes="settings-divider")
                        yield Label(
                            "Keyboard Shortcuts:",
                            classes="settings-group-title",
                        )
                        for action, label in KEYBINDING_LABELS.items():
                            val = self.current_keybindings.get(
                                action, DEFAULT_KEYBINDINGS.get(action, "")
                            )
                            with Horizontal(classes="settings-kb-row"):
                                yield Label(f"{label}:", classes="settings-kb-label")
                                yield Input(
                                    value=val,
                                    id=f"settings-kb-{action}",
                                    classes="settings-kb-input",
                                )

                        yield Static(
                            "Use Textual key names (e.g., f1, pageup, ctrl+l, alt+a). Each action requires a unique non-reserved key.",
                            id="settings-hint",
                        )

            # Bottom Controls & Dedicated Status Indicator
            with Vertical(id="settings-footer-bar"):
                with (
                    Horizontal(id="settings-footer-buttons-row"),
                    Grid(
                        id="settings-actions-left",
                        classes="footer-action-grid",
                    ),
                ):
                    yield Button(
                        "Save",
                        id="btn-settings-save",
                        classes="action-btn",
                    )
                    yield Button(
                        "Cancel", id="btn-settings-cancel", classes="action-btn"
                    )
                    yield Button(
                        "Reset",
                        id="btn-settings-restore-defaults",
                        classes="action-btn",
                    )
                with Horizontal(id="settings-actions-right"):
                    yield SaveStatusIndicator()

    def on_mount(self) -> None:
        """Render persisted settings immediately; refresh network only when needed."""
        # Textual ignores clicks on a Button while its press animation is active
        # (``-active``, 0.2s). Save is retried right after fixing a validation
        # error, so a click inside that window would be dropped and the previous
        # error would stay on screen. Every Save click must validate current input.
        with contextlib.suppress(NoMatches):
            self.query_one("#btn-settings-save", Button).active_effect_duration = 0
        self._update_responsive_nav(self.size.width)
        self._apply_category_visibility()
        self._populate_initial_fields()
        self._render_bluetooth_information()
        self._render_network_information()
        self._focus_category(self.selected_category)
        self.call_after_refresh(self._record_first_render)
        if self.active_category == "network":
            self._schedule_network_information_refresh()
        elif self.active_category == "bluetooth":
            self._schedule_bluetooth_information_refresh()

    def on_resize(self, event: events.Resize) -> None:
        """Adapt category navigation sidebar width on narrow terminals."""
        self._update_responsive_nav(event.size.width)

    def _update_responsive_nav(self, width: int) -> None:
        with contextlib.suppress(NoMatches):
            nav = self.query_one("#settings-category-nav")
            nav.set_class(width < 96, "compact-nav")

    def on_unmount(self) -> None:
        if self._network_info_worker is not None:
            self._network_info_worker.cancel()
        if self._bluetooth_info_worker is not None:
            self._bluetooth_info_worker.cancel()

    def _schedule_bluetooth_information_refresh(self, *, force: bool = False) -> None:
        """Run a bounded live Bluetooth probe while the Bluetooth category is open.

        Never spawns overlapping hardware probes when a refresh is already running.
        """
        _ = force
        if self.active_category != "bluetooth":
            return
        worker = self._bluetooth_info_worker
        if worker is not None and getattr(worker, "is_running", False):
            return
        self._bluetooth_info_worker = self.run_worker(
            self._refresh_bluetooth_information(),
            name="settings-bluetooth-diagnostics",
            group="settings-bluetooth-diagnostics",
            exclusive=True,
            exit_on_error=False,
        )

    def _get_bluetooth_transport(self) -> Any | None:
        """Return the coordinator's authoritative Bluetooth transport if available."""
        coord = getattr(self.app, "coordinator", None)
        if coord is None:
            return None
        transports = getattr(coord, "_transports", None)
        if isinstance(transports, dict) and transports.get("bluetooth") is not None:
            return transports.get("bluetooth")
        return getattr(coord, "ble_transport", None)

    async def _refresh_bluetooth_information(self) -> None:
        """Query live telemetry from the authoritative BluetoothTransport manager."""
        started = time.perf_counter()
        try:
            bt_trans = self._get_bluetooth_transport()
            if bt_trans is not None and hasattr(bt_trans, "refresh_diagnostics"):
                telem = await asyncio.wait_for(
                    bt_trans.refresh_diagnostics(),
                    timeout=BLUETOOTH_DIAGNOSTICS_TIMEOUT_SECONDS,
                )
                self._bluetooth_info = dict(telem)
            elif HAS_NATIVE_CORE and hasattr(_core, "probe_native_ble_adapter_raw"):
                raw = await asyncio.wait_for(
                    asyncio.to_thread(_core.probe_native_ble_adapter_raw),
                    timeout=BLUETOOTH_DIAGNOSTICS_TIMEOUT_SECONDS,
                )
                radio_raw = str(raw.get("radio_state") or "Unavailable")
                adapter_present = bool(raw.get("adapter_present", False))
                self._bluetooth_info = {
                    "backend_name": raw.get("platform_backend", "Native Rust BLE"),
                    "rust_ble_active": False,
                    "native_core_available": True,
                    "native_manager_constructed": False,
                    "native_adapter_probed": True,
                    "native_runtime_active": False,
                    "python_fallback_active": False,
                    "overall_ble_status": (
                        "Idle (Probe only — no active transport)"
                        if adapter_present and radio_raw.lower() == "on"
                        else "Bluetooth disabled"
                        if adapter_present and radio_raw.lower() in ("off", "disabled")
                        else "Unavailable"
                    ),
                    "adapter_available": adapter_present,
                    "ble_supported": bool(raw.get("ble_supported", False)),
                    "adapter_name": raw.get("adapter_name", "None Detected"),
                    "adapter_address": raw.get("adapter_address", "Unavailable"),
                    "adapter_id": raw.get("device_id", "Unavailable"),
                    "adapter_state": radio_raw,
                    "radio_state": radio_raw.lower(),
                    "central_supported": bool(raw.get("central_supported", False)),
                    "peripheral_supported": bool(
                        raw.get("peripheral_supported", False)
                    ),
                    "central_status": (
                        "Idle (Supported)"
                        if raw.get("central_supported") and radio_raw.lower() == "on"
                        else "Bluetooth disabled"
                        if adapter_present and radio_raw.lower() in ("off", "disabled")
                        else "Not supported"
                        if adapter_present
                        else "Unavailable"
                    ),
                    "peripheral_status": (
                        "Idle (Supported)"
                        if raw.get("peripheral_supported") and radio_raw.lower() == "on"
                        else "Bluetooth disabled"
                        if adapter_present and radio_raw.lower() in ("off", "disabled")
                        else "Not supported"
                        if adapter_present
                        else "Unavailable"
                    ),
                    "gatt_server_status": "Not initialized",
                    "discovery_advertisement_status": "Inactive",
                    "scanner_status": "Stopped",
                    "service_uuid": BITCHAT_SERVICE_UUID.upper(),
                    "characteristic_uuid": BITCHAT_CHARACTERISTIC_UUID.upper(),
                    "discovered_peers_count": 0,
                    "connected_central_count": 0,
                    "connected_server_clients_count": 0,
                    "active_mtu": 185,
                    "diagnostic_detail": raw.get("diagnostic_detail", ""),
                    "error_message": raw.get("error_message"),
                }
            else:
                self._bluetooth_info = {
                    "backend_name": "Unavailable",
                    "overall_ble_status": "Unavailable",
                    "rust_ble_active": False,
                    "adapter_available": False,
                    "adapter_name": "Unavailable",
                    "adapter_address": "Unavailable",
                    "adapter_id": "Unavailable",
                    "adapter_state": "Unavailable",
                    "gatt_server_status": "Unavailable",
                    "discovery_advertisement_status": "Inactive",
                    "central_status": "Unavailable",
                    "peripheral_status": "Unavailable",
                }
            self._bluetooth_refresh_seconds = time.perf_counter() - started
            self._bluetooth_last_refreshed_at = time.time()
            self._bluetooth_error = None
        except Exception as error:
            self._bluetooth_error = str(error)
            logger.warning("Settings Bluetooth diagnostics failed: %s", error)
        self._render_bluetooth_information()

    def _render_bluetooth_information(self) -> None:
        """Render all live Bluetooth diagnostics truthfully with zero blank boxes."""
        bt_trans = self._get_bluetooth_transport()
        live_telem: dict[str, Any] = {}
        if bt_trans is not None and hasattr(bt_trans, "get_telemetry"):
            with contextlib.suppress(Exception):
                live_telem = dict(bt_trans.get_telemetry())

        telem: dict[str, Any] = {}
        if self._bluetooth_info:
            telem.update(self._bluetooth_info)
        if live_telem:
            live_is_authoritative = bool(
                live_telem.get("native_adapter_probed")
                or live_telem.get("native_runtime_active")
                or live_telem.get("adapter_available")
            )
            if live_is_authoritative:
                telem.update(live_telem)
            else:
                for key, val in live_telem.items():
                    if (
                        val not in (None, "", "Not checked", "Not initialized")
                        or key not in telem
                    ):
                        telem[key] = val

        gatt_info: dict[str, Any] = (
            dict(telem["gatt"]) if isinstance(telem.get("gatt"), dict) else {}
        )

        default_backend = (
            "Windows WinRT (Rust native)"
            if sys.platform == "win32"
            else "Linux BlueZ D-Bus (Rust native zbus)"
            if sys.platform.startswith("linux")
            else "macOS CoreBluetooth"
        )
        backend_name = str(telem.get("backend_name") or default_backend)
        overall_status = str(telem.get("overall_ble_status") or "Not initialized")
        adapter_avail = bool(
            telem.get("adapter_available", telem.get("adapter_present", False))
        )
        ble_avail = bool(telem.get("ble_supported", adapter_avail))
        adapter_name = str(
            telem.get("adapter_name")
            or ("Detected" if adapter_avail else "Unavailable")
        )
        adapter_addr = str(telem.get("adapter_address") or "Unavailable")
        adapter_id = str(
            telem.get("adapter_id") or telem.get("device_id") or "Unavailable"
        )
        radio_state = str(
            telem.get("adapter_state")
            or (
                str(telem["radio_state"]).capitalize()
                if telem.get("radio_state")
                else "Not initialized"
            )
        )
        radio_off = radio_state.lower() in ("off", "disabled")
        central_sup = bool(telem.get("central_supported", False))
        periph_sup = bool(telem.get("peripheral_supported", False))
        central_status = str(
            telem.get("central_status")
            or (
                "Active (Scanning)"
                if telem.get("scanner_status") == "Active"
                or telem.get("native_scanner_running")
                else "Bluetooth disabled"
                if adapter_avail and radio_off
                else "Idle (Supported)"
                if adapter_avail and central_sup
                else "Not supported"
                if adapter_avail
                else "Unavailable"
            )
        )
        gatt_adv_active = bool(
            telem.get(
                "advertising_active",
                telem.get(
                    "native_peripheral_running",
                    gatt_info.get("is_advertising", False),
                ),
            )
        )
        peripheral_err_raw = telem.get("peripheral_error") or gatt_info.get(
            "last_error"
        )
        peripheral_status = str(
            telem.get("peripheral_status")
            or (
                "Active (GATT Ready)"
                if gatt_adv_active
                else f"Failed — {peripheral_err_raw}"
                if peripheral_err_raw
                else "Bluetooth disabled"
                if adapter_avail and radio_off
                else "Idle (Supported)"
                if adapter_avail and periph_sup
                else "Not supported"
                if adapter_avail
                else "Unavailable"
            )
        )
        gatt_status = str(
            telem.get("gatt_server_status")
            or gatt_info.get("gatt_server_status")
            or "Not initialized"
        )
        svc_registered = bool(
            gatt_info["service_registered"]
            if "service_registered" in gatt_info
            else telem.get("gatt_service_created", gatt_adv_active)
        )
        char_registered = bool(
            gatt_info["characteristic_registered"]
            if "characteristic_registered" in gatt_info
            else telem.get("gatt_characteristic_created", gatt_adv_active)
        )
        gatt_display = (
            f"{gatt_status} | "
            f"Service: {'Registered' if svc_registered else 'Not registered'} | "
            f"Characteristic: {'Registered' if char_registered else 'Not registered'}"
        )
        companion_adv_active = bool(telem.get("companion_advertising_active", False))
        adv_status = str(
            telem.get("discovery_advertisement_status")
            or gatt_info.get("discovery_advertisement_status")
            or ("Active" if companion_adv_active else "Inactive")
        )
        adv_display = (
            f"Advertising: {'Active' if gatt_adv_active else 'Inactive'} | "
            f"Companion: {adv_status}"
        )
        svc_uuid = str(telem.get("service_uuid") or BITCHAT_SERVICE_UUID.upper())
        char_uuid = str(
            telem.get("characteristic_uuid") or BITCHAT_CHARACTERISTIC_UUID.upper()
        )
        disc_count = int(telem.get("discovered_peers_count", 0) or 0)
        central_count = int(
            telem.get(
                "connected_central_count",
                telem.get("connected_peers_count", 0),
            )
            or 0
        )
        server_clients = int(telem.get("connected_server_clients_count", 0) or 0)
        mtu_raw = telem.get("active_mtu")
        mtu_display = (
            f"{int(mtu_raw)}B"
            if isinstance(mtu_raw, (int, float)) and int(mtu_raw) > 0
            else "Unavailable"
        )

        last_err = (
            self._bluetooth_error
            or peripheral_err_raw
            or telem.get("central_error")
            or telem.get("error_message")
            or "None"
        )
        failed_stage = (
            telem.get("failed_stage") or gatt_info.get("failed_stage") or "None"
        )
        raw_err_code = (
            telem.get("error_code")
            if telem.get("error_code") is not None
            else gatt_info.get("error_code")
        )
        error_code = str(raw_err_code) if raw_err_code is not None else "None"
        hresult = telem.get("hresult") or gatt_info.get("hresult") or "None"
        err_display = f"{last_err} | Stage: {failed_stage} | Code: {error_code} | HRESULT: {hresult}"

        # Truthful native Rust BLE runtime status (never assumes HAS_NATIVE_CORE == active)
        native_runtime_active = bool(telem.get("native_runtime_active", False))
        native_runtime_supported = bool(telem.get("native_runtime_supported", False))
        rust_ble_active = bool(telem.get("rust_ble_active", False))
        native_probed = bool(telem.get("native_adapter_probed", False))
        python_fallback = bool(telem.get("python_fallback_active", False))
        if native_runtime_active:
            rust_status_label = "Active (Production Native Runtime)"
        elif rust_ble_active and native_probed:
            rust_status_label = "Probed (Native Manager Ready)"
        elif python_fallback and native_probed and not native_runtime_supported:
            rust_status_label = "Hybrid (Rust Probe + Python Central Bridge)"
        elif python_fallback:
            rust_status_label = "Python Fallback Active"
        elif native_probed:
            rust_status_label = "Native Probe Only (No Active Transport)"
        elif HAS_NATIVE_CORE:
            rust_status_label = "Compiled (Not Initialized)"
        else:
            rust_status_label = "Unavailable (Python Fallback)"

        refreshed_ts = self._bluetooth_last_refreshed_at or (
            float(telem["last_refresh_timestamp"])
            if telem.get("last_refresh_timestamp")
            else None
        )
        if refreshed_ts is not None and refreshed_ts > 0:
            dur_part = (
                f" ({(self._bluetooth_refresh_seconds or 0.0) * 1000:.0f} ms)"
                if self._bluetooth_refresh_seconds is not None
                else ""
            )
            refresh_str = (
                f"Refreshed {time.strftime('%H:%M:%S', time.localtime(refreshed_ts))}"
                f"{dur_part} | Rust Native BLE: {rust_status_label}"
            )
        else:
            refresh_str = f"Not refreshed yet | Rust Native BLE: {rust_status_label}"

        tokens = get_app_theme_tokens(getattr(self, "app", None))
        accent = tokens["accent"]
        values = {
            "#settings-static-ble-backend": f"[dim #e6edf3]{backend_name}[/dim #e6edf3]",
            "#settings-static-ble-runtime": (
                f"[dim #e6edf3]{overall_status} | Engine: {rust_status_label}[/dim #e6edf3]"
            ),
            "#settings-static-ble-adapter": (
                f"[dim #e6edf3]{adapter_name} | Addr: {adapter_addr} | "
                f"ID: {adapter_id[:48]}[/dim #e6edf3]"
            ),
            "#settings-static-ble-radio": (
                f"[dim #e6edf3]Radio: {radio_state} | "
                f"BLE Available: {'Yes' if (adapter_avail and ble_avail) else 'No'} | "
                f"Central: {'Supported' if central_sup else 'Not supported'} | "
                f"Peripheral: {'Supported' if periph_sup else 'Not supported'}[/dim #e6edf3]"
            ),
            "#settings-static-ble-uuid": f"[dim {accent}]{svc_uuid}[/dim {accent}]",
            "#settings-static-ble-char-uuid": f"[dim {accent}]{char_uuid}[/dim {accent}]",
            "#settings-static-ble-peripheral": (
                f"[dim #e6edf3]{peripheral_status}[/dim #e6edf3]"
            ),
            "#settings-static-ble-gatt-status": (
                f"[dim #e6edf3]{gatt_display}[/dim #e6edf3]"
            ),
            "#settings-static-ble-adv-status": (
                f"[dim #e6edf3]{adv_display}[/dim #e6edf3]"
            ),
            "#settings-static-ble-central": (
                f"[dim #e6edf3]{central_status}[/dim #e6edf3]"
            ),
            "#settings-static-ble-peers": (
                f"[dim #e6edf3]Discovered: {disc_count} | "
                f"Connected Central: {central_count} | "
                f"Server Clients: {server_clients} | "
                f"ATT MTU: {mtu_display}[/dim #e6edf3]"
            ),
            "#settings-static-ble-error": f"[dim #e6edf3]{err_display}[/dim #e6edf3]",
            "#settings-static-ble-refresh": f"[dim #8b949e]{refresh_str}[/dim #8b949e]",
        }
        for selector, text in values.items():
            with contextlib.suppress(NoMatches):
                self.query_one(selector, Static).update(text)

    def _record_first_render(self) -> None:
        if self._first_render_seconds is None:
            self._first_render_seconds = time.perf_counter() - self._opened_at

    def _schedule_network_information_refresh(self, *, force: bool = False) -> None:
        """Run a cache-aware read-only query only while the network category is open."""
        if self.active_category != "network":
            return
        worker = self._network_info_worker
        if worker is not None and getattr(worker, "is_running", False):
            return
        self._network_info_worker = self.run_worker(
            self._refresh_network_information(force=force),
            name="settings-network-diagnostics",
            group="settings-network-diagnostics",
            exclusive=True,
            exit_on_error=False,
        )

    def _configured_lan_ports(self) -> tuple[int, int]:
        cfg = self._custom_config or getattr(self.app, "config", None) or AppConfig()
        udp_port = int(getattr(cfg, "lan_discovery_port", 41234) or 41234)
        tcp_port = int(getattr(cfg, "lan_tcp_port", 41235) or 41235)
        with contextlib.suppress(NoMatches, ValueError):
            u = int(self.query_one("#settings-input-udp-port", Input).value.strip())
            if 1024 <= u <= 65535:
                udp_port = u
        with contextlib.suppress(NoMatches, ValueError):
            t = int(self.query_one("#settings-input-tcp-port", Input).value.strip())
            if 1024 <= t <= 65535:
                tcp_port = t
        return (udp_port, tcp_port)

    async def _refresh_network_information(self, *, force: bool = False) -> None:
        """Refresh host interface data and Windows Firewall status asynchronously."""
        started = time.perf_counter()
        try:
            self._network_info = await asyncio.wait_for(
                get_network_info_snapshot(
                    force=force,
                    max_age_seconds=(
                        0.0 if force else NETWORK_SNAPSHOT_MAX_AGE_SECONDS
                    ),
                ),
                timeout=NETWORK_DIAGNOSTICS_TIMEOUT_SECONDS,
            )
            self._network_refresh_seconds = time.perf_counter() - started
            self._network_error = None
        except Exception as error:
            self._network_error = str(error)
            logger.warning("Settings network diagnostics failed: %s", error)

        try:
            udp_port, tcp_port = self._configured_lan_ports()
            self._firewall_info = await asyncio.wait_for(
                asyncio.to_thread(
                    inspect_windows_firewall,
                    udp_port=udp_port,
                    tcp_port=tcp_port,
                ),
                timeout=NETWORK_DIAGNOSTICS_TIMEOUT_SECONDS,
            )
        except Exception as fw_error:
            logger.debug("Settings Windows Firewall inspection failed: %s", fw_error)

        self._render_network_information()

    def _render_network_information(self) -> None:
        """Render only values present in the current OS and transport snapshots."""
        coord = getattr(self.app, "coordinator", None)
        lan_trans = (
            coord._transports.get("lan")
            if coord and hasattr(coord, "_transports")
            else None
        )
        manager = getattr(lan_trans, "adapter_manager", None)
        info = (
            self._network_info
            or get_cached_network_info_snapshot()
            or getattr(manager, "current_info", None)
        )
        telemetry = (
            lan_trans.get_telemetry()
            if lan_trans is not None and hasattr(lan_trans, "get_telemetry")
            else {}
        )
        connection_name = getattr(info, "connection_name", "Unavailable")
        connection_reason = getattr(info, "network_name_reason", None)
        if connection_name == "Unavailable":
            connection_name = (
                connection_reason or "Not reported by the operating system"
            )
        ssid = getattr(info, "ssid", "Unavailable")
        if getattr(info, "interface", "Unavailable") == "Ethernet":
            ssid = "Not applicable (Ethernet)"
        elif ssid == "Unavailable":
            ssid = (
                connection_reason or "Wi-Fi SSID not reported by the operating system"
            )
        signal_percent = getattr(info, "signal_strength_percent", None)
        signal_dbm = getattr(info, "signal_strength_dbm", None)
        signal = (
            f"{signal_percent}%"
            if isinstance(signal_percent, int)
            else f"{signal_dbm} dBm"
            if isinstance(signal_dbm, int)
            else "Not reported"
        )
        udp_bind_label = telemetry.get("udp_bind_address") or (
            f"port {telemetry.get('discovery_port', 'Unavailable')}"
        )
        tcp_bind_label = telemetry.get("tcp_bind_address") or (
            f"port {telemetry.get('listening_port') or 'Unavailable'}"
        )
        bcast_targets = ", ".join(telemetry.get("broadcast_targets") or ()) or "None"
        last_beacon_ts = telemetry.get("last_successful_beacon_at")
        last_beacon_str = (
            time.strftime("%H:%M:%S", time.localtime(float(last_beacon_ts)))
            if isinstance(last_beacon_ts, (int, float)) and last_beacon_ts > 0
            else "Never"
        )
        last_disc_ts = telemetry.get("last_peer_discovery_at")
        last_disc_str = (
            time.strftime("%H:%M:%S", time.localtime(float(last_disc_ts)))
            if isinstance(last_disc_ts, (int, float)) and last_disc_ts > 0
            else "Never"
        )
        rej_map = telemetry.get("rejection_reasons")
        rej_summary = (
            ", ".join(
                f"{k}={v}"
                for k, v in sorted(rej_map.items())[:5]
                if isinstance(v, int) and v > 0
            )
            if isinstance(rej_map, dict) and rej_map
            else "none"
        )
        engine_state = telemetry.get("engine_state") or telemetry.get(
            "state", "offline"
        )
        values = {
            "#settings-network-connection": (
                f"Connection: {connection_name} / "
                f"{getattr(info, 'status', 'Unknown')} / "
                f"{getattr(info, 'interface', 'Unavailable')}"
            ),
            "#settings-network-interface": (
                f"Interface: {getattr(info, 'interface_name', 'Unavailable')} "
                f"({getattr(info, 'interface_description', 'Unavailable')}) — "
                f"{getattr(info, 'interface_state', 'Unknown')}"
            ),
            "#settings-network-ssid": f"Wi-Fi SSID: {ssid}",
            "#settings-network-signal": f"Signal strength: {signal}",
            "#settings-network-ipv4": "IPv4: "
            + (", ".join(getattr(info, "ipv4_addresses", ())) or "Unavailable"),
            "#settings-network-ipv6": "IPv6: "
            + (", ".join(getattr(info, "ipv6_addresses", ())) or "Unavailable"),
            "#settings-network-subnet": "Subnet prefix: "
            + (
                ", ".join(str(value) for value in getattr(info, "subnet_prefixes", ()))
                or "Unavailable"
            ),
            "#settings-network-gateway": (
                f"Default gateway: {getattr(info, 'default_gateway', 'Unavailable')}"
            ),
            "#settings-network-dns": "DNS: "
            + (", ".join(getattr(info, "dns_servers", ())) or "Unavailable"),
            "#settings-network-diagnostics": (
                f"Provider: {getattr(info, 'provider_backend', 'unknown')}; "
                f"snapshot age: "
                f"{getattr(info, 'cache_age_seconds', None):.1f}s"
                if isinstance(getattr(info, "cache_age_seconds", None), (int, float))
                else f"Provider: {getattr(info, 'provider_backend', 'unknown')}; "
                "snapshot age: unknown"
            ),
            "#settings-network-transport": (
                f"Configured: {getattr(getattr(self.app, 'config', None), 'transport', 'bluetooth')}; "
                f"Active: {getattr(coord, 'active_transport_name', 'Unavailable')}"
            ),
            "#settings-network-discovery": (
                f"UDP discovery: {telemetry.get('status_summary') or telemetry.get('discovery', 'Not initialized')} "
                f"(bind {udp_bind_label}; "
                f"sent {telemetry.get('outbound_beacons_sent', 0)} beacons / "
                f"{telemetry.get('outbound_sends_succeeded', 0)} ok / "
                f"{telemetry.get('outbound_sends_failed', 0)} err / last {last_beacon_str}; "
                f"inbound {telemetry.get('inbound_datagrams', 0)} / "
                f"valid {telemetry.get('valid_discovery_packets', 0)} / "
                f"rejected {telemetry.get('invalid_or_rejected_packets', 0)} [{rej_summary}] / "
                f"rate-limited {telemetry.get('rate_limit_events', 0)}; "
                f"targets {bcast_targets})"
            ),
            "#settings-network-listener": (
                f"TCP listener: {telemetry.get('listening', 'Not initialized')} "
                f"(bind {tcp_bind_label}; "
                f"peers {telemetry.get('discovered_peers_count', 0)} discovered / "
                f"{telemetry.get('connected_peers_count', 0)} connected / last peer {last_disc_str}; "
                f"engine {telemetry.get('runtime', 'rust_tokio')} [{engine_state}])"
            ),
            "#settings-network-error": (
                "Last initialization/runtime error: "
                f"{self._network_error or telemetry.get('error_message') or telemetry.get('last_send_error') or 'None'}"
            ),
            "#settings-network-firewall": (
                self._firewall_info.status_label
                if self._firewall_info is not None
                else (
                    "LAN Firewall: Checking..."
                    if sys.platform == "win32"
                    else "LAN Firewall: Not Applicable (Non-Windows)"
                )
            ),
            "#settings-network-firewall-detail": (
                self._firewall_action_message
                or (
                    self._firewall_info.detail
                    if self._firewall_info is not None
                    else ""
                )
            ),
        }
        for selector, value in values.items():
            with contextlib.suppress(NoMatches):
                self.query_one(selector, Static).update(value)

        with contextlib.suppress(NoMatches):
            repair_btn = self.query_one("#btn-settings-firewall-repair", Button)
            repair_btn.disabled = sys.platform != "win32" or (
                self._firewall_info is not None and self._firewall_info.managed_by_gpo
            )

    def _focus_category(self, category_id: str) -> None:
        """Focus a category button without changing the displayed category."""
        with contextlib.suppress(NoMatches):
            self.query_one(f"#btn-cat-{category_id}", Button).focus()

    @staticmethod
    def _is_within(widget: Any, container_id: str) -> bool:
        """Return whether a widget is a descendant of the named container."""
        while widget is not None:
            if getattr(widget, "id", None) == container_id:
                return True
            widget = getattr(widget, "parent", None)
        return False

    def _move_category_focus(self, offset: int) -> None:
        """Move category focus, stopping at the first and last categories."""
        category_ids = [category_id for category_id, _ in SETTINGS_CATEGORIES]
        current_index = category_ids.index(self.selected_category)
        next_index = max(0, min(len(category_ids) - 1, current_index + offset))
        self.selected_category = category_ids[next_index]
        self._focus_category(self.selected_category)

    def _focus_active_category_content(self) -> None:
        """Focus the first interactive control in the displayed category."""
        with contextlib.suppress(NoMatches):
            section = self.query_one(f"#section-cat-{self.active_category}")
            for widget in section.query("Input, Button, RadioButton, Switch"):
                if widget.can_focus and widget.display:
                    widget.focus()
                    return

    def _apply_category_visibility(self) -> None:
        """Update category section visibility and active tab button styling."""
        sync_fn = getattr(self.app, "sync_screen_theme_if_stale", None)
        with self.app.batch_update():
            for cat_id, cat_name in SETTINGS_CATEGORIES:
                with contextlib.suppress(NoMatches):
                    sec = self.query_one(f"#section-cat-{cat_id}")
                    is_active = cat_id == self.active_category
                    if sec.display != is_active:
                        sec.display = is_active
                    if is_active and callable(sync_fn):
                        sync_fn(sec)
                    btn = self.query_one(f"#btn-cat-{cat_id}", Button)
                    indicator = "> " if is_active else "  "
                    new_label = f"{indicator}{cat_name}"
                    if str(btn.label) != new_label:
                        btn.label = new_label
                    if is_active:
                        if not btn.has_class("active-cat"):
                            btn.add_class("active-cat")
                    elif btn.has_class("active-cat"):
                        btn.remove_class("active-cat")

            with contextlib.suppress(NoMatches):
                badge = self.query_one("#settings-active-cat-badge", Static)
                cat_label = dict(SETTINGS_CATEGORIES).get(
                    self.active_category, "Settings"
                )
                badge.update(
                    f"[bold]Category:[/bold] [dim #e6edf3]{cat_label}[/dim #e6edf3]"
                )

    def on_collapsible_expanded(self, event: Collapsible.Expanded) -> None:
        """Ensure newly expanded collapsible contents match the latest theme generation."""
        sync_fn = getattr(self.app, "sync_screen_theme_if_stale", None)
        if callable(sync_fn):
            sync_fn(event.collapsible)

    def switch_category(self, category_id: str) -> None:
        """Switch active configuration category and its visible form section."""
        self.active_category = self._normalize_category(category_id)
        self.selected_category = self.active_category
        self._apply_category_visibility()
        if self.active_category == "network":
            self._render_network_information()
            self._schedule_network_information_refresh()
        elif self._network_info_worker is not None:
            self._network_info_worker.cancel()
        if self.active_category == "bluetooth":
            self._render_bluetooth_information()
            self._schedule_bluetooth_information_refresh()
        elif self._bluetooth_info_worker is not None:
            self._bluetooth_info_worker.cancel()

    def _capture_form_values(self) -> dict[str, Any]:
        """Capture normalized dictionary of all editable settings from form controls."""
        vals: dict[str, Any] = {}
        with contextlib.suppress(Exception):
            nick_w = self.query_one("#settings-input-nickname", Input)
            vals["nickname"] = nick_w.value.strip() or self.current_nickname

            try:
                hops_val = int(
                    self.query_one("#settings-input-hops", Input).value.strip()
                )
                vals["max_hops"] = max(1, min(7, hops_val))
            except (ValueError, TypeError):
                vals["max_hops"] = self.current_max_hops

            try:
                delay_val = int(
                    self.query_one("#settings-input-delay", Input).value.strip()
                )
                vals["delay_ms"] = max(5, min(500, delay_val))
            except (ValueError, TypeError):
                vals["delay_ms"] = self.current_delay_ms

            vals["transport"] = (
                "lan"
                if self.query_one("#radio-transport-lan", RadioButton).value
                else "bluetooth"
            )
            with contextlib.suppress(NoMatches):
                vals["lan_discovery_port"] = self.query_one(
                    "#settings-input-udp-port", Input
                ).value.strip()
                vals["lan_tcp_port"] = self.query_one(
                    "#settings-input-tcp-port", Input
                ).value.strip()

            kb: dict[str, str] = {}
            for action in KEYBINDING_LABELS:
                with contextlib.suppress(NoMatches):
                    inp = self.query_one(f"#settings-kb-{action}", Input)
                    k = inp.value.strip().lower()
                    if k:
                        kb[action] = k
                    else:
                        orig_kb = (
                            self._initial_snapshot.get("keybindings", {})
                            if self._initial_snapshot
                            else self.current_keybindings
                        )
                        kb[action] = orig_kb.get(
                            action, DEFAULT_KEYBINDINGS.get(action, "")
                        )
            vals["keybindings"] = kb

            vals["density"] = (
                "compact"
                if self.query_one("#radio-density-compact", RadioButton).value
                else "comfortable"
            )

            with contextlib.suppress(NoMatches):
                vals["base_theme"] = (
                    "platinum_black"
                    if self.query_one("#radio-theme-platinum-black", RadioButton).value
                    else "midnight"
                )

            accent = "blue"
            for acc in ACCENT_CHOICES:
                with contextlib.suppress(NoMatches):
                    if self.query_one(f"#radio-accent-{acc}", RadioButton).value:
                        accent = acc
                        break
            vals["accent"] = accent

            vals["show_timestamps"] = bool(
                self.query_one("#settings-switch-timestamps", Switch).value
            )
            vals["debug"] = bool(self.query_one("#settings-switch-debug", Switch).value)
            with contextlib.suppress(Exception):
                vals["startup"] = bool(
                    self.query_one("#settings-switch-startup", Switch).value
                )
            with contextlib.suppress(Exception):
                is_max = self.query_one("#radio-security-maximum", RadioButton).value
                vals["security_mode"] = "maximum" if is_max else "normal"
        return vals

    def _capture_appearance_values(self) -> tuple[str, str, str]:
        """Fast path reading only base theme, accent, and density controls."""
        base_theme = self.current_base_theme
        with contextlib.suppress(NoMatches):
            base_theme = (
                "platinum_black"
                if self.query_one("#radio-theme-platinum-black", RadioButton).value
                else "midnight"
            )
        accent = self.current_accent
        for acc in ACCENT_CHOICES:
            with contextlib.suppress(NoMatches):
                if self.query_one(f"#radio-accent-{acc}", RadioButton).value:
                    accent = acc
                    break
        density = self.current_density
        with contextlib.suppress(NoMatches):
            density = (
                "compact"
                if self.query_one("#radio-density-compact", RadioButton).value
                else "comfortable"
            )
        return base_theme, accent, density

    def _preview_appearance(self, base_theme: str, accent: str, density: str) -> None:
        """Apply live base-theme, accent, and density preview in a single atomic pass."""
        with contextlib.suppress(Exception):
            apply_fn = getattr(self.app, "apply_theme_state", None)
            if callable(apply_fn):
                apply_fn(base_theme, accent, density, refresh_screens=True)
            else:
                apply_theme_classes_atomic(self.app, base_theme, accent, density)

    def _revert_appearance_preview(self) -> None:
        """Restore committed base theme, accent, and density after cancel."""
        self._preview_appearance(
            self.current_base_theme, self.current_accent, self.current_density
        )

    def _check_dirty_state(self) -> None:
        """Compare current form values against committed state via Rust Settings Manager."""
        if self._is_populating or self._initial_snapshot is None:
            return
        current = self._capture_form_values()
        is_dirty = current != self._initial_snapshot
        if self._native_settings is not None:
            with contextlib.suppress(Exception):
                payload = {
                    "nickname": current.get("nickname", self.current_nickname),
                    "debug": bool(current.get("debug", False)),
                    "density": current.get("density", "comfortable"),
                    "show_timestamps": bool(current.get("show_timestamps", True)),
                    "base_theme": current.get("base_theme", self.current_base_theme),
                    "accent": current.get("accent", "blue"),
                    "transport": current.get("transport", "bluetooth"),
                    "security_mode": current.get("security_mode", "normal"),
                    "max_hops": current.get("max_hops", 3),
                    "inter_fragment_delay_ms": current.get("delay_ms", 20),
                    "keybindings": current.get("keybindings", {}),
                }
                udp_raw = current.get("lan_discovery_port")
                tcp_raw = current.get("lan_tcp_port")
                if udp_raw and str(udp_raw).isdigit():
                    payload["lan_discovery_port"] = int(udp_raw)
                if tcp_raw and str(tcp_raw).isdigit():
                    payload["lan_tcp_port"] = int(tcp_raw)
                native_dirty = bool(
                    self._native_settings.update_draft_from_json(json.dumps(payload))
                )
                is_dirty = native_dirty or is_dirty
        self.has_unsaved_changes = is_dirty
        with contextlib.suppress(NoMatches):
            indicator = self.query_one(SaveStatusIndicator)
            if is_dirty:
                indicator.set_unsaved()
            else:
                indicator.set_saved()

    def _populate_initial_fields(self) -> None:
        """Populate current configuration into all UI controls."""
        self._is_populating = True
        cfg = self._custom_config or getattr(self.app, "config", None) or AppConfig()
        coord = getattr(self.app, "coordinator", None)
        storage = (
            self._custom_storage
            or getattr(self.app, "storage", None)
            or FileConfigStorage()
        )

        # Nickname resolution: prioritize explicit argument, then coordinator, then config
        if self.current_nickname and self.current_nickname != "Anonymous":
            nick = self.current_nickname
        elif (
            coord and getattr(coord, "nickname", None) and coord.nickname != "Anonymous"
        ):
            nick = coord.nickname
        elif cfg.nickname and cfg.nickname != "Anonymous":
            nick = cfg.nickname
        else:
            nick = self.current_nickname or "Anonymous"
        self.current_nickname = nick

        # Transport resolution: prioritize configured transport
        if cfg.transport:
            self.current_transport = cfg.transport
        elif coord and hasattr(coord, "active_transport_name"):
            self.current_transport = coord.active_transport_name

        # Max hops & delay & appearance from config
        self.current_max_hops = cfg.max_hops
        self.current_delay_ms = cfg.inter_fragment_delay_ms
        self.current_density = cfg.density
        self.current_base_theme = getattr(cfg, "base_theme", "midnight")
        self.current_accent = cfg.accent
        self.current_show_timestamps = cfg.show_timestamps
        self.current_debug = cfg.debug
        self.current_security_mode = cfg.security_mode

        # Seed Rust NativeSettingsManager committed baseline
        if self._native_settings is not None:
            with contextlib.suppress(Exception):
                seed = cfg.to_dict()
                seed["nickname"] = self.current_nickname
                seed["transport"] = self.current_transport
                self._native_settings.load_from_json(json.dumps(seed))

        try:
            # 1. General Configuration
            self.query_one(
                "#settings-input-nickname", Input
            ).value = self.current_nickname
            self.query_one("#settings-input-hops", Input).value = str(
                self.current_max_hops
            )
            self.query_one("#settings-input-delay", Input).value = str(
                self.current_delay_ms
            )
            is_lan = self.current_transport == "lan"
            self.query_one("#radio-transport-lan", RadioButton).value = is_lan
            self.query_one("#radio-transport-bluetooth", RadioButton).value = not is_lan

            # 2. Identity & Security displays
            pid = coord.local_identity.peer_id_hex if coord else ""
            fp = coord.local_identity.fingerprint if coord else ""
            if not pid or not fp:
                with contextlib.suppress(Exception):
                    ident = storage.load_identity()
                    if ident:
                        pid = ident.peer_id_hex
                        fp = ident.fingerprint
            if not pid:
                pid = "Unavailable"
            if not fp:
                fp = "Unavailable"

            tokens = get_app_theme_tokens(getattr(self, "app", None))
            accent = tokens["accent"]
            self.query_one("#settings-static-peer-id", Static).update(
                f"[dim {accent}]{pid}[/dim {accent}]"
            )
            self.query_one("#settings-static-fingerprint", Static).update(
                f"[dim #e6edf3]{fp}[/dim #e6edf3]"
            )
            ident_path = str(
                getattr(
                    storage, "identity_path", Path.home() / ".bitchat" / "identity.json"
                )
            )
            with contextlib.suppress(NoMatches):
                self.query_one("#settings-static-storage-path", Static).update(
                    f"[dim #8b949e]{ident_path}[/dim #8b949e]"
                )
            with contextlib.suppress(NoMatches):
                self.query_one("#radio-security-normal", RadioButton).value = (
                    self.current_security_mode != "maximum"
                )
                self.query_one("#radio-security-maximum", RadioButton).value = (
                    self.current_security_mode == "maximum"
                )

            # 3. Bluetooth / BLE parameters (live telemetry; zero hardcoded guesses)
            self._render_bluetooth_information()

            # 4. LAN Networking parameters and read-only OS information
            with contextlib.suppress(NoMatches):
                self.query_one("#settings-input-udp-port", Input).value = str(
                    cfg.lan_discovery_port
                )
                self.query_one("#settings-input-tcp-port", Input).value = str(
                    cfg.lan_tcp_port
                )
                self._render_network_information()

            # 5. Notifications
            self.query_one(
                "#settings-switch-timestamps", Switch
            ).value = self.current_show_timestamps

            # 6. Appearance
            with contextlib.suppress(NoMatches):
                is_pb = self.current_base_theme == "platinum_black"
                self.query_one("#radio-theme-platinum-black", RadioButton).value = is_pb
                self.query_one("#radio-theme-midnight", RadioButton).value = not is_pb

            is_compact = self.current_density == "compact"
            self.query_one("#radio-density-compact", RadioButton).value = is_compact
            self.query_one(
                "#radio-density-comfortable", RadioButton
            ).value = not is_compact

            for acc in ACCENT_CHOICES:
                with contextlib.suppress(NoMatches):
                    self.query_one(f"#radio-accent-{acc}", RadioButton).value = (
                        self.current_accent == acc
                    )

            # 7. Startup & Behavior
            with contextlib.suppress(Exception):
                if sys.platform == "win32":
                    from bitchat.platform.startup import is_startup_enabled

                    self.query_one(
                        "#settings-switch-startup", Switch
                    ).value = is_startup_enabled()
                    self.query_one("#settings-static-startup-note", Static).update(
                        "[dim #8b949e]Registers BitChat shortcut in Windows user Startup folder.[/dim #8b949e]"
                    )
                else:
                    sw = self.query_one("#settings-switch-startup", Switch)
                    sw.value = False
                    sw.disabled = True
                    self.query_one("#settings-static-startup-note", Static).update(
                        "[dim #8b949e]Startup shortcut is supported on Windows (systemd service recommended on Linux).[/dim #8b949e]"
                    )

            # 8. Advanced: Debug & Keybindings
            self.query_one("#settings-switch-debug", Switch).value = cfg.debug

            for action in KEYBINDING_LABELS:
                val = self.current_keybindings.get(
                    action, DEFAULT_KEYBINDINGS.get(action, "")
                )
                with contextlib.suppress(NoMatches):
                    self.query_one(f"#settings-kb-{action}", Input).value = val

        except Exception as e:
            logger.debug("Failed populating settings fields: %s", e)
        finally:
            self._is_populating = False
            self._initial_snapshot = self._capture_form_values()
            if self._native_settings is not None:
                with contextlib.suppress(Exception):
                    snap = self._initial_snapshot or {}
                    seed_payload = {
                        "nickname": snap.get("nickname", self.current_nickname),
                        "debug": bool(snap.get("debug", False)),
                        "density": snap.get("density", "comfortable"),
                        "show_timestamps": bool(snap.get("show_timestamps", True)),
                        "base_theme": snap.get("base_theme", self.current_base_theme),
                        "accent": snap.get("accent", "blue"),
                        "transport": snap.get("transport", "bluetooth"),
                        "security_mode": snap.get("security_mode", "normal"),
                        "max_hops": snap.get("max_hops", 3),
                        "inter_fragment_delay_ms": snap.get("delay_ms", 20),
                        "keybindings": snap.get("keybindings", {}),
                        "contacts": dict(cfg.contacts),
                    }
                    udp_raw = snap.get("lan_discovery_port")
                    tcp_raw = snap.get("lan_tcp_port")
                    if udp_raw and str(udp_raw).isdigit():
                        seed_payload["lan_discovery_port"] = int(udp_raw)
                    if tcp_raw and str(tcp_raw).isdigit():
                        seed_payload["lan_tcp_port"] = int(tcp_raw)
                    self._native_settings.load_from_json(json.dumps(seed_payload))
                    self._native_settings.update_draft_from_json(
                        json.dumps(seed_payload)
                    )
                    self._native_settings.save(persist_to_disk=False)
            self.has_unsaved_changes = False
            with contextlib.suppress(NoMatches):
                self.query_one(SaveStatusIndicator).set_saved()

    def on_input_changed(self, event: Input.Changed) -> None:
        self._check_dirty_state()

    def on_switch_changed(self, event: Switch.Changed) -> None:
        self._check_dirty_state()

    def on_radio_set_changed(self, event: RadioSet.Changed) -> None:
        if not self._is_populating and event.radio_set.id in (
            "settings-radio-base-theme",
            "settings-radio-accent",
            "settings-radio-density",
        ):
            base_theme, accent, density = self._capture_appearance_values()
            self._preview_appearance(base_theme, accent, density)
        self._check_dirty_state()

    async def on_button_pressed(self, event: Button.Pressed) -> None:
        bid = event.button.id or ""
        if bid.startswith("btn-cat-"):
            event.stop()
            cat = bid.replace("btn-cat-", "")
            self.selected_category = cat
            self.switch_category(cat)
            event.button.focus()
        elif bid == "btn-settings-bluetooth-refresh":
            event.stop()
            self._schedule_bluetooth_information_refresh(force=True)
        elif bid == "btn-settings-network-refresh":
            event.stop()
            self._schedule_network_information_refresh(force=True)
        elif bid == "btn-settings-network-retry":
            event.stop()
            coord = getattr(self.app, "coordinator", None)
            if coord is not None and hasattr(coord, "switch_transport"):
                await coord.switch_transport("lan")
                self._schedule_network_information_refresh(force=True)
        elif bid == "btn-settings-firewall-repair":
            event.stop()
            await self._handle_repair_windows_firewall()
        elif bid in ("btn-settings-cancel", "btn-settings-back"):
            event.stop()
            self._handle_cancel_or_back()
        elif bid == "btn-settings-restore-defaults":
            event.stop()
            self._restore_defaults()
        elif bid == "btn-settings-save":
            event.stop()
            self._save_settings()

    async def _handle_repair_windows_firewall(self) -> None:
        """Launch explicit user-consented elevated Windows Firewall repair."""
        if sys.platform != "win32":
            self._firewall_action_message = (
                "Windows Defender Firewall repair is only available on Windows."
            )
            self._render_network_information()
            return

        udp_port, tcp_port = self._configured_lan_ports()
        if self._firewall_info is None:
            self._firewall_info = await asyncio.to_thread(
                inspect_windows_firewall,
                udp_port=udp_port,
                tcp_port=tcp_port,
            )

        diag = self._firewall_info
        if diag is not None and diag.managed_by_gpo:
            self._firewall_action_message = diag.detail
            self._render_network_information()
            return

        needs_confirm = diag is not None and (
            bool(diag.conflicting_blocks)
            or ("Public" in diag.active_profiles and not diag.public_profile_allowed)
        )
        if needs_confirm and diag is not None:

            def _on_confirm(choice: tuple[bool, bool] | None) -> None:
                if choice is None:
                    self._firewall_action_message = (
                        "Firewall repair cancelled. Existing rules were not modified."
                    )
                    self._render_network_information()
                    return
                allow_public, remediate_conflicts = choice
                self._schedule_firewall_repair_worker(
                    allow_public=allow_public,
                    remediate_conflicts=remediate_conflicts,
                )

            self.app.push_screen(FirewallRepairConfirmModal(diag), _on_confirm)
        else:
            self._schedule_firewall_repair_worker(
                allow_public=bool(diag.public_profile_allowed) if diag else False,
                remediate_conflicts=False,
            )

    def _schedule_firewall_repair_worker(
        self, *, allow_public: bool, remediate_conflicts: bool
    ) -> None:
        self._firewall_action_message = (
            "Launching elevated BitChat firewall helper (awaiting Administrator UAC)..."
        )
        self._render_network_information()
        self._firewall_repair_worker = self.run_worker(
            self._run_firewall_repair(
                allow_public=allow_public,
                remediate_conflicts=remediate_conflicts,
            ),
            name="settings-firewall-repair",
            group="settings-firewall-repair",
            exclusive=True,
            exit_on_error=False,
        )

    async def _run_firewall_repair(
        self, *, allow_public: bool, remediate_conflicts: bool
    ) -> None:
        udp_port, tcp_port = self._configured_lan_ports()
        result = await asyncio.to_thread(
            run_windows_firewall_repair,
            operation="repair",
            udp_port=udp_port,
            tcp_port=tcp_port,
            allow_public=allow_public,
            remediate_conflicts=remediate_conflicts,
        )
        if result.post_diagnostics is not None:
            self._firewall_info = result.post_diagnostics
        if result.succeeded:
            self._firewall_action_message = (
                f"Verified: {self._firewall_info.detail}"
                if self._firewall_info is not None
                else result.message
            )
        else:
            self._firewall_action_message = result.message
        self._render_network_information()

    def _restore_defaults(self) -> None:
        """Reset inputs to documented factory defaults via Rust Settings Manager (preserves identity & contacts)."""
        if self._native_settings is not None:
            with contextlib.suppress(Exception):
                self._native_settings.reset_to_defaults()
        try:
            self.query_one("#settings-input-nickname", Input).value = "Anonymous"
            self.query_one("#settings-input-hops", Input).value = "3"
            self.query_one("#settings-input-delay", Input).value = "20"
            self.query_one("#radio-transport-bluetooth", RadioButton).value = True
            with contextlib.suppress(NoMatches):
                self.query_one("#settings-input-udp-port", Input).value = "41234"
                self.query_one("#settings-input-tcp-port", Input).value = "41235"
            for action, default_key in DEFAULT_KEYBINDINGS.items():
                with contextlib.suppress(NoMatches):
                    self.query_one(f"#settings-kb-{action}", Input).value = default_key
            self.query_one("#settings-switch-timestamps", Switch).value = True
            self.query_one("#radio-density-comfortable", RadioButton).value = True
            with contextlib.suppress(NoMatches):
                self.query_one("#radio-theme-midnight", RadioButton).value = True
                self.query_one("#radio-theme-platinum-black", RadioButton).value = False
            self.query_one("#radio-accent-blue", RadioButton).value = True
            self.query_one("#settings-switch-debug", Switch).value = False
            with contextlib.suppress(NoMatches):
                self.query_one("#radio-security-normal", RadioButton).value = True
                self.query_one("#radio-security-maximum", RadioButton).value = False

            self._preview_appearance("midnight", "blue", "comfortable")
            tokens = get_app_theme_tokens(getattr(self, "app", None))
            accent = tokens["accent"]
            hint = self.query_one("#settings-hint", Static)
            hint.update(
                f"[bold {accent}]Settings restored to factory defaults (identity & contacts preserved). "
                f"Click 'Save' to persist.[/bold {accent}]"
            )
        except Exception as e:
            logger.debug("Failed restoring settings defaults: %s", e)
        finally:
            self._check_dirty_state()

    def _save_settings(self) -> None:
        """Validate via Rust Settings Manager, persist atomically, and transition save indicator."""
        try:
            indicator = self.query_one(SaveStatusIndicator)
            hint = self.query_one("#settings-hint", Static)
        except NoMatches:
            return

        nick_input = self.query_one("#settings-input-nickname", Input).value.strip()
        hops_input = self.query_one("#settings-input-hops", Input).value.strip()
        delay_input = self.query_one("#settings-input-delay", Input).value.strip()

        nick = nick_input or self.current_nickname or "Anonymous"
        if len(nick) > 32:
            hint.update(
                "[bold #f85149]Error: Nickname must not exceed 32 characters.[/bold #f85149]"
            )
            indicator.set_validation_error()
            return

        try:
            hops = int(hops_input)
            if not (1 <= hops <= 7):
                raise ValueError
        except ValueError:
            hint.update(
                "[bold #f85149]Error: Max hops must be integer 1-7.[/bold #f85149]"
            )
            indicator.set_validation_error()
            return

        try:
            delay = int(delay_input)
            if not (5 <= delay <= 500):
                raise ValueError
        except ValueError:
            hint.update(
                "[bold #f85149]Error: Fragment delay must be integer 5-500 ms.[/bold #f85149]"
            )
            indicator.set_validation_error()
            return

        try:
            udp_port = int(self.query_one("#settings-input-udp-port", Input).value)
            tcp_port = int(self.query_one("#settings-input-tcp-port", Input).value)
            if not (1024 <= udp_port <= 65535 and 1024 <= tcp_port <= 65535):
                raise ValueError
            if udp_port == tcp_port:
                hint.update(
                    "[bold #f85149]Error: LAN UDP discovery port and TCP transport port must be different.[/bold #f85149]"
                )
                indicator.set_validation_error()
                return
        except (ValueError, NoMatches):
            hint.update(
                "[bold #f85149]Error: LAN ports must be integers from 1024 to 65535.[/bold #f85149]"
            )
            indicator.set_validation_error()
            return

        # Selected transport
        selected_transport = "bluetooth"
        with contextlib.suppress(Exception):
            radio_set = self.query_one("#settings-radio-transport", RadioSet)
            if (
                radio_set.pressed_button
                and radio_set.pressed_button.id == "radio-transport-lan"
            ):
                selected_transport = "lan"

        # Validate keybindings (Rust-backed canonicalization & conflict detection)
        keybindings: dict[str, str] = {}
        assigned_keys: dict[str, str] = {}

        for action, label in KEYBINDING_LABELS.items():
            try:
                inp = self.query_one(f"#settings-kb-{action}", Input)
                if not inp.value.strip():
                    hint.update(
                        f"[bold #f85149]Error: Key for '{label}' cannot be empty.[/bold #f85149]"
                    )
                    inp.focus()
                    indicator.set_validation_error()
                    return
                try:
                    raw_key = normalize_keybinding(inp.value, action)
                except ValueError as exc:
                    hint.update(
                        f"[bold #f85149]Invalid key for '{label}': {exc}[/bold #f85149]"
                    )
                    inp.focus()
                    indicator.set_validation_error()
                    return

                if raw_key in assigned_keys:
                    conflict_label = assigned_keys[raw_key]
                    hint.update(
                        f"[bold #f85149]Key conflict: '{raw_key}' is assigned to both '{conflict_label}' and '{label}'.[/bold #f85149]"
                    )
                    inp.focus()
                    indicator.set_validation_error()
                    return

                assigned_keys[raw_key] = label
                keybindings[action] = raw_key
            except NoMatches:
                keybindings[action] = self.current_keybindings.get(
                    action, DEFAULT_KEYBINDINGS.get(action, "")
                )

        # Appearance & behavior
        density = "comfortable"
        with contextlib.suppress(Exception):
            if self.query_one("#radio-density-compact", RadioButton).value:
                density = "compact"

        base_theme = "midnight"
        with contextlib.suppress(Exception):
            if self.query_one("#radio-theme-platinum-black", RadioButton).value:
                base_theme = "platinum_black"

        accent = "blue"
        for acc in ACCENT_CHOICES:
            with contextlib.suppress(Exception):
                if self.query_one(f"#radio-accent-{acc}", RadioButton).value:
                    accent = acc
                    break

        timestamps = True
        with contextlib.suppress(Exception):
            timestamps = bool(
                self.query_one("#settings-switch-timestamps", Switch).value
            )

        debug = False
        with contextlib.suppress(Exception):
            debug = bool(self.query_one("#settings-switch-debug", Switch).value)

        # Selected security mode
        security_mode = "normal"
        with contextlib.suppress(Exception):
            if self.query_one("#radio-security-maximum", RadioButton).value:
                security_mode = "maximum"

        # Authoritative Rust cross-field validation (do NOT commit before disk persistence succeeds)
        if self._native_settings is not None:
            try:
                draft_payload = {
                    "nickname": nick,
                    "debug": debug,
                    "density": density,
                    "show_timestamps": timestamps,
                    "base_theme": base_theme,
                    "accent": accent,
                    "transport": selected_transport,
                    "security_mode": security_mode,
                    "max_hops": hops,
                    "inter_fragment_delay_ms": delay,
                    "lan_discovery_port": udp_port,
                    "lan_tcp_port": tcp_port,
                    "keybindings": keybindings,
                }
                self._native_settings.update_draft_from_json(json.dumps(draft_payload))
                issues = self._native_settings.validate_draft()
                if issues:
                    first_msg = issues[0].get("message", "Validation failed.")
                    hint.update(f"[bold #f85149]Error: {first_msg}[/bold #f85149]")
                    indicator.set_validation_error()
                    return
            except ValueError as exc:
                hint.update(f"[bold #f85149]Error: {exc}[/bold #f85149]")
                indicator.set_validation_error()
                return

        indicator.set_saving()

        # Persist candidate copy atomically BEFORE mutating in-memory cfg or committing Rust state
        storage: StorageInterface = (
            self._custom_storage
            or getattr(self.app, "storage", None)
            or FileConfigStorage()
        )
        cfg: AppConfig = (
            self._custom_config or getattr(self.app, "config", None) or AppConfig()
        )

        candidate_cfg = AppConfig(
            nickname=nick,
            debug=debug,
            density=density,
            show_timestamps=timestamps,
            base_theme=base_theme,
            accent=accent,
            transport=selected_transport,
            security_mode=security_mode,
            max_hops=hops,
            inter_fragment_delay_ms=delay,
            lan_discovery_port=udp_port,
            lan_tcp_port=tcp_port,
            schema_version=cfg.schema_version,
            keybindings=dict(keybindings),
            contacts=dict(cfg.contacts),
        )

        try:
            storage.save_config(candidate_cfg)
        except Exception as e:
            logger.error("Failed persisting settings to disk: %s", e)
            hint.update(f"[bold #f85149]Filesystem Error: {e}[/bold #f85149]")
            indicator.set_error()
            return

        # Disk persistence confirmed: now commit Rust backend and live in-memory config
        if self._native_settings is not None:
            with contextlib.suppress(Exception):
                self._native_settings.save(persist_to_disk=False)

        cfg.nickname = nick
        cfg.max_hops = hops
        cfg.inter_fragment_delay_ms = delay
        cfg.lan_discovery_port = udp_port
        cfg.lan_tcp_port = tcp_port
        cfg.transport = selected_transport
        cfg.security_mode = security_mode
        cfg.keybindings = keybindings
        cfg.density = density
        cfg.base_theme = base_theme
        cfg.accent = accent
        cfg.show_timestamps = timestamps
        cfg.debug = debug
        self.current_security_mode = security_mode

        # Handle startup shortcut on Windows only when the user actually toggled it
        if sys.platform == "win32":
            try:
                startup_switch = bool(
                    self.query_one("#settings-switch-startup", Switch).value
                )
                initial_startup = (
                    bool(self._initial_snapshot.get("startup", startup_switch))
                    if self._initial_snapshot is not None
                    else not startup_switch
                )
                if startup_switch != initial_startup:
                    from bitchat.platform.startup import (
                        disable_startup,
                        enable_startup,
                        is_startup_enabled,
                    )

                    if startup_switch and not is_startup_enabled():
                        enable_startup()
                    elif not startup_switch and is_startup_enabled():
                        disable_startup()
            except Exception as e:
                logger.debug("Startup shortcut update note: %s", e)

        # Update coordinator state if present
        coord = getattr(self.app, "coordinator", None)
        if coord is not None:
            coord.set_nickname(nick)
            coord.mesh_router.max_relay_ttl = hops
            coord.inter_fragment_delay = delay / 1000.0
            lan_trans = getattr(coord, "_transports", {}).get("lan")
            if lan_trans is not None and not getattr(lan_trans, "is_running", False):
                lan_trans.tcp_port = tcp_port
                lan_trans.server.port = tcp_port
                lan_trans.discovery_port = udp_port
                lan_trans.discovery.discovery_port = udp_port

        # Successful save
        self.current_nickname = nick
        self.current_max_hops = hops
        self.current_delay_ms = delay
        self.current_transport = selected_transport
        self.current_keybindings = keybindings
        self.current_base_theme = base_theme
        self.current_accent = accent
        self.current_density = density
        self._preview_appearance(base_theme, accent, density)

        self._initial_snapshot = self._capture_form_values()
        self.has_unsaved_changes = False
        indicator.set_saved()
        hint.update(
            "[bold #3fb950]All changes successfully saved to disk.[/bold #3fb950]"
        )

        # Post standard event so coordinator and app update
        msg = self.SettingsSaved(
            nick,
            hops,
            delay,
            keybindings,
            transport=selected_transport,
            density=density,
            accent=accent,
            base_theme=base_theme,
        )
        self.app.post_message(msg)
        self.dismiss()

    def _handle_cancel_or_back(self) -> None:
        """Handle Cancel or Back navigation with confirmation if dirty and preview revert."""
        if self.has_unsaved_changes:

            def _on_confirm(discard: bool | None) -> None:
                if discard:
                    if self._native_settings is not None:
                        with contextlib.suppress(Exception):
                            self._native_settings.cancel()
                    self._revert_appearance_preview()
                    self.has_unsaved_changes = False
                    self.dismiss()

            self.app.push_screen(UnsavedChangesModal(), _on_confirm)
        else:
            self._revert_appearance_preview()
            self.dismiss()

    def action_dismiss_modal(self) -> None:
        self._handle_cancel_or_back()

    def on_key(self, event: events.Key) -> None:
        """Handle category focus movement without stealing keys from form controls."""
        focused = self.focused

        # Text inputs own their arrow keys for caret movement. All other controls
        # retain normal Textual Tab / Shift+Tab and Enter behavior.
        if isinstance(focused, Input):
            return

        key = event.key
        in_navigation = self._is_within(focused, "settings-category-nav")
        in_form = self._is_within(focused, "settings-form")

        if in_navigation and key in ("up", "down"):
            self._move_category_focus(-1 if key == "up" else 1)
            event.prevent_default()
            event.stop()
            return

        if key == "left" and in_form:
            self._focus_category(self.active_category)
            self.selected_category = self.active_category
            event.prevent_default()
            event.stop()
            return

        if key == "right" and in_navigation:
            if self.selected_category != self.active_category:
                self.switch_category(self.selected_category)
            self._focus_active_category_content()
            event.prevent_default()
            event.stop()
            return


# Backward compatibility aliases
SettingsModal = SettingsScreen
