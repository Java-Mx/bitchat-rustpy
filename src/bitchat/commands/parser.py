"""Command parser & registry adapter backed by the native Rust Command Engine."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import StrEnum
from typing import Any

from bitchat._native import HAS_NATIVE_CORE, _core


class CommandType(StrEnum):
    """Supported command types."""

    INITIALIZE_CHAT = "initialize_chat"
    HELP = "help"
    EXIT = "exit"
    CONNECT = "connect"
    DISCONNECT = "disconnect"
    SCAN = "scan"
    ONLINE = "online"
    NAME = "name"
    DM = "dm"
    LARGE = "large"
    CLEAR = "clear"
    SETTINGS = "settings"
    EDIT = "edit"
    STATUS = "status"
    INFO = "info"
    PUBLIC = "public"
    TRANSPORT = "transport"
    CONFIGURE = "configure"
    HOME = "home"
    EMPTY = "empty"
    UNKNOWN = "unknown"


@dataclass(frozen=True)
class CommandSpec:
    """Specification of a supported slash command."""

    name: str
    usage: str
    description: str
    category: str
    arg_type: str | None = None


def _spec_from_native(raw: dict[str, Any]) -> CommandSpec:
    return CommandSpec(
        name=str(raw["name"]),
        usage=str(raw["usage"]),
        description=str(raw["description"]),
        category=str(raw["category"]),
        arg_type=raw.get("arg_type"),
    )


def _load_command_registry() -> list[CommandSpec]:
    if HAS_NATIVE_CORE and _core is not None and hasattr(_core, "NativeCommandEngine"):
        engine = _core.NativeCommandEngine(False)
        return [_spec_from_native(item) for item in engine.get_registry()]
    return [
        CommandSpec(
            "/connect",
            "/connect <address>",
            "Connect to a peer BLE address or IP",
            "Network",
            "peer_address",
        ),
        CommandSpec(
            "/disconnect",
            "/disconnect [address]",
            "Disconnect from peer or all",
            "Network",
            "peer_address",
        ),
        CommandSpec("/scan", "/scan", "Scan for nearby BitChat peers", "Network"),
        CommandSpec("/online", "/online", "List connected and known peers", "Network"),
        CommandSpec(
            "/peers", "/peers", "Inspect connected and nearby peers", "Network"
        ),
        CommandSpec(
            "/dm",
            "/dm <peer> <message>",
            "Send encrypted direct message",
            "Chat",
            "peer_id",
        ),
        CommandSpec(
            "/public", "/public", "Switch active conversation to #public", "Chat"
        ),
        CommandSpec(
            "/transport",
            "/transport [bluetooth|lan|offline]",
            "Switch active transport medium (bluetooth, lan, or offline)",
            "Network",
            "transport_medium",
        ),
        CommandSpec(
            "/info",
            "/info <peer>",
            "View peer fingerprint and crypto state",
            "Security",
            "peer_id",
        ),
        CommandSpec(
            "/name",
            "/name <nickname>",
            "Set local nickname and announce",
            "Identity",
            "nickname",
        ),
        CommandSpec(
            "/settings", "/settings", "Open settings and node configuration", "System"
        ),
        CommandSpec("/edit", "/edit", "Open appearance & theme editor", "UI"),
        CommandSpec(
            "/status", "/status", "Show network & security diagnostics", "System"
        ),
        CommandSpec(
            "/large",
            "/large <peer>",
            "Send 1000B test fragmented message",
            "Debug",
            "peer_id",
        ),
        CommandSpec("/clear", "/clear", "Clear chat history", "System"),
        CommandSpec("/help", "/help", "Show help and command list", "System"),
        CommandSpec(
            "/home",
            "/home",
            "Return to the BitChat dashboard home screen",
            "Navigation",
        ),
        CommandSpec("/exit", "/exit", "Exit BitChat", "System"),
    ]


COMMAND_REGISTRY: list[CommandSpec] = _load_command_registry()

CONFIGURE_SPEC = CommandSpec(
    name="/configure",
    usage="/configure [general|network|bluetooth|appearance]",
    description="Run system diagnostics, or open a settings category when specified",
    category="System",
    arg_type="category",
)


def get_command_suggestions(prefix: str) -> list[CommandSpec]:
    """Return matching CommandSpecs via the authoritative Rust Command Engine."""
    if (
        HAS_NATIVE_CORE
        and _core is not None
        and hasattr(_core, "get_command_suggestions_raw")
    ):
        return [
            _spec_from_native(item)
            for item in _core.get_command_suggestions_raw(prefix)
        ]
    norm = prefix.strip().lower()
    if not norm.startswith("/"):
        return []
    if norm == "/":
        return list(COMMAND_REGISTRY)
    results = [spec for spec in COMMAND_REGISTRY if spec.name.lower().startswith(norm)]
    if norm.startswith("/conf") and CONFIGURE_SPEC not in results:
        results.append(CONFIGURE_SPEC)
    return results


def is_slash_command(text: str) -> bool:
    """Return True if trimmed input begins with a slash command prefix ('/')."""
    return text.strip().startswith("/")


@dataclass(frozen=True)
class Command:
    """Structured representation of a parsed command."""

    command_type: CommandType
    raw_input: str
    args: list[str] = field(default_factory=list)
    error_message: str | None = None


class CommandParser:
    """Thin adapter over Rust `NativeCommandEngine` for command parsing & dispatch."""

    def __init__(self, *, slash_only: bool = False) -> None:
        self.slash_only = slash_only
        self._native: Any | None = (
            _core.NativeCommandEngine(slash_only)
            if (
                HAS_NATIVE_CORE
                and _core is not None
                and hasattr(_core, "NativeCommandEngine")
            )
            else None
        )

    @staticmethod
    def is_slash_command(text: str) -> bool:
        """Return True if trimmed input begins with a slash command prefix ('/')."""
        return is_slash_command(text)

    def parse(self, text: str, *, slash_only: bool | None = None) -> Command:
        """Parse a line of text into a Command using the Rust backend."""
        effective = self.slash_only if slash_only is None else slash_only
        if self._native is not None:
            raw = self._native.parse(text, effective)
            return Command(
                command_type=CommandType(raw["command_type"]),
                raw_input=raw["raw_input"],
                args=list(raw["args"]),
                error_message=raw["error_message"],
            )
        if (
            HAS_NATIVE_CORE
            and _core is not None
            and hasattr(_core, "parse_command_raw")
        ):
            raw = _core.parse_command_raw(text, effective)
            return Command(
                command_type=CommandType(raw["command_type"]),
                raw_input=raw["raw_input"],
                args=list(raw["args"]),
                error_message=raw["error_message"],
            )
        raise RuntimeError(
            "BitChat native Rust core (`NativeCommandEngine`) is required for "
            "command parsing. Rebuild with `uv run --no-sync python "
            "scripts/build_native.py`."
        )

    def dispatch(
        self,
        text: str,
        *,
        offline_mode: bool = False,
        has_coordinator: bool = True,
        slash_only: bool | None = None,
    ) -> dict[str, Any]:
        """Validate, check capabilities, and build a typed dispatch plan in Rust."""
        if self._native is None:
            raise RuntimeError(
                "BitChat native Rust core (`NativeCommandEngine`) is required "
                "for command dispatch."
            )
        return dict(
            self._native.dispatch(
                text,
                offline_mode=offline_mode,
                has_coordinator=has_coordinator,
                slash_only=slash_only,
            )
        )
