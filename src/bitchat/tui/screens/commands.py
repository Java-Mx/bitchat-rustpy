"""CommandsScreen displaying application commands and shortcuts from the Rust Command Engine."""

from __future__ import annotations

import contextlib
from typing import TYPE_CHECKING, Any, ClassVar

from textual.binding import Binding
from textual.containers import Horizontal, Vertical
from textual.screen import Screen
from textual.widgets import Button, DataTable, Label, Static

from bitchat._native import HAS_NATIVE_CORE, _core
from bitchat.tui.theme import get_app_theme_tokens
from bitchat.tui.widgets.action_grid import ResponsiveFooterGrid

if TYPE_CHECKING:
    from textual.app import ComposeResult
    from textual.binding import BindingType


def _load_extended_commands(app: Any | None = None) -> list[tuple[str, str, str, str]]:
    backend = getattr(app, "backend", None) if app is not None else None
    if backend is not None and hasattr(backend, "commands"):
        return list(backend.commands.get_extended_commands())
    if HAS_NATIVE_CORE and _core is not None and hasattr(_core, "NativeCommandEngine"):
        return list(_core.NativeCommandEngine(False).get_extended_commands())
    return []


def _load_keyboard_shortcuts(app: Any | None = None) -> list[tuple[str, str, str]]:
    backend = getattr(app, "backend", None) if app is not None else None
    if backend is not None and hasattr(backend, "commands"):
        return list(backend.commands.get_keyboard_shortcuts())
    if HAS_NATIVE_CORE and _core is not None and hasattr(_core, "NativeCommandEngine"):
        return list(_core.NativeCommandEngine(False).get_keyboard_shortcuts())
    return []


# Exported for backward-compatible imports, populated from Rust Command Engine
EXTENDED_COMMANDS: list[tuple[str, str, str, str]] = _load_extended_commands()
KEYBOARD_SHORTCUTS: list[tuple[str, str, str]] = _load_keyboard_shortcuts()


class CommandsScreen(Screen[None]):
    """Dedicated screen presenting all application commands, syntax, and shortcuts."""

    BINDINGS: ClassVar[list[BindingType]] = [
        Binding("escape", "dismiss_screen", "Back", priority=True),
        Binding("q", "dismiss_screen", "Back", priority=True),
        Binding("f1", "dismiss_screen", "Back", priority=True),
        Binding("c", "open_chat", "Enter Chat", priority=True),
    ]

    def compose(self) -> ComposeResult:
        tokens = get_app_theme_tokens(getattr(self, "app", None))
        accent = tokens["accent"]
        muted = tokens["muted_text"]
        with Vertical(id="commands-screen-container"):
            with Horizontal(id="commands-top-header"):
                yield Label(
                    f"[bold {accent}]BitChat — Commands & Shortcuts Reference[/bold {accent}]",
                    id="commands-title",
                )
                yield Static(
                    f"[{muted}]Complete command syntax, examples, and shortcuts[/{muted}]",
                    id="commands-subtitle",
                )

            with Vertical(id="commands-tables-scroll"):
                yield Label(
                    "Slash Commands & Diagnostic Syntax",
                    classes="table-section-title",
                )
                cmd_table = DataTable(id="commands-table")
                cmd_table.cursor_type = "row"
                cmd_table.zebra_stripes = True
                yield cmd_table

                yield Label(
                    "Global Keyboard Navigation Shortcuts",
                    classes="table-section-title",
                )
                kb_table = DataTable(id="shortcuts-table")
                kb_table.cursor_type = "row"
                kb_table.zebra_stripes = True
                yield kb_table

            with (
                Horizontal(id="commands-action-bar"),
                ResponsiveFooterGrid(
                    id="commands-footer-buttons",
                    classes="footer-action-grid",
                ),
            ):
                yield Button(
                    "Open Chat [C]",
                    id="btn-commands-chat",
                    variant="primary",
                    classes="action-btn",
                )
                yield Button(
                    "Back to Dashboard (Esc)",
                    id="btn-commands-back",
                    classes="action-btn",
                )

    def on_mount(self) -> None:
        """Populate commands and keyboard shortcut tables from Rust Command Engine."""
        cmd_table = self.query_one("#commands-table", DataTable)
        cmd_table.add_columns("Command Syntax", "Category", "Description", "Example")

        for cmd, cat, desc, example in _load_extended_commands(
            getattr(self, "app", None)
        ):
            cmd_table.add_row(cmd, cat, desc, example)

        kb_table = self.query_one("#shortcuts-table", DataTable)
        kb_table.add_columns("Key Shortcut", "Action", "Description")

        for key, action, desc in _load_keyboard_shortcuts(getattr(self, "app", None)):
            kb_table.add_row(key, action, desc)

    def on_screen_resume(self) -> None:
        """Re-apply theme tokens when returning to screen."""
        sync_fn = getattr(self.app, "sync_screen_theme_if_stale", None)
        if callable(sync_fn):
            sync_fn(self)
        tokens = get_app_theme_tokens(getattr(self, "app", None))
        accent = tokens["accent"]
        muted = tokens["muted_text"]
        with contextlib.suppress(Exception):
            self.query_one("#commands-title", Label).update(
                f"[bold {accent}]BitChat — Commands & Shortcuts Reference[/bold {accent}]"
            )
            self.query_one("#commands-subtitle", Static).update(
                f"[{muted}]Complete command syntax, examples, and shortcuts[/{muted}]"
            )

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "btn-commands-back":
            event.stop()
            self.action_dismiss_screen()
        elif event.button.id == "btn-commands-chat":
            event.stop()
            self.action_open_chat()

    def action_open_chat(self) -> None:
        if hasattr(self.app, "action_open_chat"):
            self.app.action_open_chat()  # type: ignore[attr-defined]
        else:
            self.dismiss()

    def action_dismiss_screen(self) -> None:
        self.dismiss()
