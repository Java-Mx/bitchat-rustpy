"""PeersScreen providing peer discovery, connection management, and status."""

from __future__ import annotations

import contextlib
import logging
from typing import TYPE_CHECKING, ClassVar

from textual.binding import Binding
from textual.containers import Grid, Horizontal, Vertical
from textual.screen import Screen
from textual.widgets import Button, DataTable, Input, Label, Static

from bitchat._native import HAS_NATIVE_CORE, _core
from bitchat.tui.theme import get_app_theme_tokens

if TYPE_CHECKING:
    from textual import events
    from textual.app import ComposeResult
    from textual.binding import BindingType

logger = logging.getLogger(__name__)


class PeersScreen(Screen[None]):
    """Dedicated screen for discovering, inspecting, and connecting to peers."""

    BINDINGS: ClassVar[list[BindingType]] = [
        Binding("escape", "dismiss_screen", "Back", priority=True),
        Binding("r", "refresh_peers", "Refresh"),
        Binding("c", "connect", "Connect"),
        Binding("d", "disconnect", "Disconnect"),
        Binding("o", "open_chat", "Open Chat"),
    ]

    def compose(self) -> ComposeResult:
        with Vertical(id="peers-screen-container"):
            with Horizontal(id="peers-top-header"):
                yield Label(
                    "BitChat — Peer Management",
                    id="peers-title",
                )
                yield Static(id="peers-local-info")

            with Vertical(id="peers-table-container"):
                table = DataTable(id="peers-table")
                table.cursor_type = "row"
                table.zebra_stripes = True
                yield table

                with Vertical(id="peers-empty-container"):
                    yield Label(
                        "No BitChat peers discovered yet.",
                        id="peers-empty-title",
                    )
                    yield Label(
                        "Ensure radio/LAN is active and peers are nearby.\n"
                        "Press [Refresh] to scan or enter peer address below.",
                        id="peers-empty-subtitle",
                    )

            with Horizontal(id="peers-action-bar"):
                yield Input(
                    placeholder="Enter peer address or ID...",
                    id="peer-connect-input",
                )
                with Grid(
                    id="peers-footer-buttons",
                    classes="footer-action-grid",
                ):
                    # Row 1: Connect (2fr), Disconnect (2fr), Back (2fr)
                    yield Button(
                        "Connect",
                        id="btn-peers-connect",
                        classes="action-btn",
                    )
                    yield Button(
                        "Disconnect",
                        id="btn-peers-disconnect",
                        classes="action-btn",
                    )
                    yield Button(
                        "Back",
                        id="btn-peers-back",
                        classes="action-btn",
                    )
                    # Row 2: Refresh (2fr), Open Chat (2fr), Spacer (2fr)
                    yield Button(
                        "Refresh",
                        id="btn-peers-refresh",
                        classes="action-btn",
                    )
                    yield Button(
                        "Open Chat",
                        id="btn-peers-chat",
                        classes="action-btn",
                    )
                    yield Static(
                        "", id="peers-grid-spacer", classes="action-btn-spacer"
                    )

    def _ensure_table_columns(self, table: DataTable[object]) -> None:
        """Guarantee table columns exist before rows are added (mount-race guard)."""
        if not table.ordered_columns:
            self._last_peer_rows = None
            table.add_columns(
                "Peer Name",
                "Address / ID",
                "Transport",
                "Connection State",
                "Fingerprint",
                "Signal / Link",
            )

    def on_mount(self) -> None:
        """Setup table columns and size footer for the available terminal width."""
        self._last_peer_rows: list[tuple[str, ...]] | None = None
        self._last_local_info: str | None = None
        table = self.query_one("#peers-table", DataTable)
        self._ensure_table_columns(table)
        self._update_footer_layout(self.size.width)
        self.refresh_peer_list()
        self._update_button_states()

    def on_resize(self, event: events.Resize) -> None:
        """Move the peer entry above the action grid when horizontal space is tight."""
        self._update_footer_layout(event.size.width)

    def _update_footer_layout(self, width: int) -> None:
        with contextlib.suppress(Exception):
            footer = self.query_one("#peers-action-bar")
            compact = width < 120
            footer.set_class(compact, "compact-footer")

    def _get_peer_registry(self) -> object | None:
        backend = getattr(self.app, "backend", None)
        if backend is not None and hasattr(backend, "peers"):
            return backend.peers
        if not hasattr(self, "_local_peer_registry"):
            self._local_peer_registry = (
                _core.NativePeerRegistry()
                if (
                    HAS_NATIVE_CORE
                    and _core is not None
                    and hasattr(_core, "NativePeerRegistry")
                )
                else None
            )
        return self._local_peer_registry

    def refresh_peer_list(self) -> None:
        """Synchronize transport peers into the Rust Peer Registry and render authoritative state."""
        coord = getattr(self.app, "coordinator", None)
        tokens = get_app_theme_tokens(getattr(self, "app", None))
        accent = tokens["accent"]
        primary = tokens["primary_text"]
        muted = tokens["muted_text"]
        success = tokens["success"]
        warning = tokens["warning"]
        error = tokens["error"]

        local_pid = ""
        local_nick = "Anonymous"
        active_transport = "Unknown"

        if coord is not None:
            local_pid = coord.local_identity.peer_id_hex.lower()
            local_nick = coord.nickname
            active_transport = coord.effective_active_transport_name.upper()

        local_info_markup = (
            f"[{muted}]Local Node:[/{muted}] "
            f"[bold {primary}]{local_nick}[/bold {primary}] "
            f"([{accent}]{local_pid[:8]}[/{accent}]) | "
            f"[{muted}]Transport:[/{muted}] "
            f"[bold {accent}]{active_transport}[/bold {accent}]"
        )
        if getattr(self, "_last_local_info", None) != local_info_markup:
            self._last_local_info = local_info_markup
            with contextlib.suppress(Exception):
                self.query_one("#peers-local-info", Static).update(local_info_markup)

        try:
            table = self.query_one("#peers-table", DataTable)
        except Exception:
            return
        self._ensure_table_columns(table)

        if coord is None:
            if getattr(self, "_last_peer_rows", None) != []:
                self._last_peer_rows = []
                table.clear()
            with contextlib.suppress(Exception):
                self.query_one("#peers-empty-container").display = True
                table.display = False
            self._update_button_states()
            return

        active_transport_name = coord.effective_active_transport_name
        connected_peers = (
            set(coord.active_transport.connected_peers)
            if active_transport_name != "offline"
            else set()
        )
        discovered_peers = (
            coord.active_transport.discovered_peers
            if active_transport_name != "offline"
            else {}
        )
        authenticated_peers = getattr(self.app, "_authenticated_transport_peers", set())
        raw_local_addr = getattr(coord, "local_address", "")
        local_addr = raw_local_addr if isinstance(raw_local_addr, str) else ""
        safe_pid = local_pid if isinstance(local_pid, str) and local_pid else None
        safe_nick = local_nick if isinstance(local_nick, str) and local_nick else None

        registry: object | None = self._get_peer_registry()
        new_rows: list[tuple[str, ...]] = []

        if registry is not None and active_transport_name in ("bluetooth", "lan"):
            # Rust NativePeerRegistry owns self-filtering, dedup, state classification, and ordering
            reg: object = registry
            reg.set_local_identity(  # type: ignore[attr-defined]
                local_peer_id=safe_pid,
                local_nickname=safe_nick,
                local_addresses=[local_addr] if local_addr else [],
            )
            # Reconcile live transport peers against the Rust registry without
            # wiping blocked peers or first_seen_at metadata on every refresh.
            conn_lower = {a.lower() for a in connected_peers}
            disc_lower = {a.lower() for a in discovered_peers}
            live_addrs = conn_lower | disc_lower
            for existing in list(reg.list_peers(active_transport_name)):  # type: ignore[attr-defined]
                ex_addr = str(existing.get("address", ""))
                ex_addr_low = ex_addr.lower()
                ex_state = str(existing.get("state", ""))
                if ex_state == "blocked":
                    continue
                if ex_addr_low not in live_addrs:
                    with contextlib.suppress(Exception):
                        reg.remove_peer(ex_addr, active_transport_name)  # type: ignore[attr-defined]
                elif ex_addr_low not in conn_lower and ex_state in (
                    "connected",
                    "authenticated",
                    "connecting",
                ):
                    with contextlib.suppress(Exception):
                        reg.mark_disconnected(ex_addr, active_transport_name)  # type: ignore[attr-defined]

            for addr in sorted(connected_peers):
                pid = coord.address_to_peer_id.get(addr, "")
                nick = coord.peer_nicknames.get(pid, pid[:8] if pid else addr[:12])
                session = coord.get_session(pid) if pid else None
                fp = (
                    session.remote_fingerprint
                    if session and session.remote_fingerprint
                    else ""
                )
                is_auth = (pid in authenticated_peers) or (
                    session.is_established if session else False
                )
                with contextlib.suppress(Exception):
                    if is_auth and pid and fp:
                        cfg = getattr(self.app, "config", None)
                        stored_fp = (
                            cfg.get_contact_fingerprint(pid)
                            if cfg is not None
                            and hasattr(cfg, "get_contact_fingerprint")
                            else None
                        )
                        trust_verified = bool(
                            stored_fp and stored_fp.lower() == fp.lower()
                        )
                        fp_mismatch = bool(
                            stored_fp and stored_fp.lower() != fp.lower()
                        )
                        reg.mark_authenticated_and_connected(  # type: ignore[attr-defined]
                            addr,
                            active_transport_name,
                            pid,
                            fp,
                            nickname=nick,
                            trust_verified=trust_verified,
                            fingerprint_mismatch=fp_mismatch,
                        )
                    else:
                        reg.mark_connecting(addr, active_transport_name)  # type: ignore[attr-defined]

            for addr_key, peer in sorted(discovered_peers.items()):
                peer_pid = getattr(peer, "peer_id", None) or None
                name = (
                    getattr(peer, "nickname", None)
                    or getattr(peer, "name", None)
                    or None
                )
                rssi = getattr(peer, "rssi", None)
                with contextlib.suppress(Exception):
                    reg.upsert_discovered(  # type: ignore[attr-defined]
                        addr_key,
                        active_transport_name,
                        peer_id=peer_pid,
                        nickname=name,
                        rssi=int(rssi) if rssi is not None else None,
                    )

            for rec in reg.list_peers(active_transport_name):  # type: ignore[attr-defined]
                st = rec["state"]
                if st == "connected":
                    conn_state = f"[{success}]● Connected[/{success}]"
                elif st == "authenticated":
                    conn_state = f"[{success}]● Authenticated[/{success}]"
                elif st == "connecting":
                    conn_state = f"[{warning}]● Connecting / Pending[/{warning}]"
                elif st == "stale":
                    conn_state = f"[{warning}]○ Stale[/{warning}]"
                elif st == "blocked":
                    conn_state = f"[{error}]✕ Blocked[/{error}]"
                elif st == "disconnected":
                    conn_state = f"[{muted}]○ Disconnected[/{muted}]"
                else:
                    conn_state = f"[{muted}]Discovered (Unauth)[/{muted}]"

                raw_fp = rec.get("fingerprint")
                trust_st = str(rec.get("trust_state", ""))
                if trust_st == "fingerprint_mismatch":
                    fp_disp = f"[{error}]✕ MISMATCH[/{error}]"
                elif raw_fp and trust_st == "verified":
                    fp_disp = f"[{success}]✓ {raw_fp[:12]}...[/{success}]"
                elif raw_fp:
                    fp_disp = f"{raw_fp[:16]}..."
                else:
                    fp_disp = "Pending" if st == "connecting" else "-"
                rssi_val = rec.get("rssi")
                signal_disp = (
                    "Strong"
                    if st in ("connected", "authenticated") and rssi_val is None
                    else (f"{rssi_val} dBm" if rssi_val is not None else "-")
                )
                new_rows.append(
                    (
                        str(rec["nickname"]),
                        str(rec["address"]),
                        str(rec["transport"]).upper(),
                        conn_state,
                        fp_disp,
                        signal_disp,
                    )
                )

        if getattr(self, "_last_peer_rows", None) != new_rows:
            prev_row = table.cursor_row if table.row_count > 0 else 0
            self._last_peer_rows = list(new_rows)
            table.clear()
            for row_vals in new_rows:
                table.add_row(*row_vals)
            if new_rows:
                with contextlib.suppress(Exception):
                    table.move_cursor(row=min(prev_row, len(new_rows) - 1))

        has_peers = len(new_rows) > 0
        with contextlib.suppress(Exception):
            empty_box = self.query_one("#peers-empty-container")
            table.display = has_peers
            empty_box.display = not has_peers

        self._update_button_states()

    def _update_button_states(self) -> None:
        """Update disabled state of peer action buttons based on current state."""
        try:
            table = self.query_one("#peers-table", DataTable)
            inp = self.query_one("#peer-connect-input", Input)
            has_input = bool(inp.value.strip())
            has_row = table.cursor_row is not None and table.row_count > 0

            coord = getattr(self.app, "coordinator", None)
            has_connected = False
            if coord is not None and coord.effective_active_transport_name != "offline":
                has_connected = bool(coord.active_transport.connected_peers)

            # Connect is enabled if input has text or a row in table is selected
            btn_connect = self.query_one("#btn-peers-connect", Button)
            btn_connect.disabled = not (has_input or has_row)

            # Disconnect is enabled if input has text or connected peers exist or row selected
            btn_disconnect = self.query_one("#btn-peers-disconnect", Button)
            btn_disconnect.disabled = not (has_input or has_connected or has_row)

            # Open Chat is enabled if row is selected or input has text
            btn_chat = self.query_one("#btn-peers-chat", Button)
            btn_chat.disabled = not (has_row or has_input)

            # Refresh and Back are always enabled
            self.query_one("#btn-peers-refresh", Button).disabled = False
            self.query_one("#btn-peers-back", Button).disabled = False
        except Exception as e:
            logger.debug("Failed updating peer button states: %s", e)

    def on_input_changed(self, event: Input.Changed) -> None:
        if event.input.id == "peer-connect-input":
            self._update_button_states()

    def on_input_submitted(self, event: Input.Submitted) -> None:
        if event.input.id == "peer-connect-input":
            self._handle_connect()

    def on_data_table_row_selected(self, event: DataTable.RowSelected) -> None:
        self._update_button_states()
        self.action_open_chat()

    def on_data_table_row_highlighted(self, event: DataTable.RowHighlighted) -> None:
        self._update_button_states()

    def on_button_pressed(self, event: Button.Pressed) -> None:
        """Handle button actions on PeersScreen."""
        match event.button.id:
            case "btn-peers-back":
                event.stop()
                self.action_dismiss_screen()
            case "btn-peers-chat":
                event.stop()
                self.action_open_chat()
            case "btn-peers-refresh":
                event.stop()
                self.action_refresh_peers()
            case "btn-peers-connect":
                event.stop()
                self._handle_connect()
            case "btn-peers-disconnect":
                event.stop()
                self._handle_disconnect()

    def _get_target_peer(self) -> str:
        """Get the peer target from input box or selected row."""
        try:
            inp = self.query_one("#peer-connect-input", Input)
            target = inp.value.strip()
            if target:
                return target
            table = self.query_one("#peers-table", DataTable)
            if table.cursor_row is not None and table.row_count > 0:
                row = table.get_row_at(table.cursor_row)
                if (
                    row
                    and len(row) > 1
                    and str(row[1]) not in ("-", "Click [Refresh] to scan")
                ):
                    return str(row[1])
        except Exception:
            pass
        return ""

    def _handle_connect(self) -> None:
        """Connect to peer entered in input or selected in table."""
        inp = self.query_one("#peer-connect-input", Input)
        target = self._get_target_peer()
        inp.value = ""

        if target:
            coord = getattr(self.app, "coordinator", None)
            if coord is not None:
                trans_name = getattr(
                    coord, "effective_active_transport_name", "bluetooth"
                )
                backend = getattr(self.app, "backend", None)
                if backend is not None:
                    # Enforce Rust connection eligibility (offline / self-loopback / blocked)
                    if hasattr(backend, "connect"):
                        try:
                            backend.connect.select_transport(trans_name)
                            backend.connect.validate_connection_request(
                                target, trans_name
                            )
                        except ValueError as exc:
                            logger.warning(
                                "Rust connect validation rejected %s: %s", target, exc
                            )
                            if hasattr(self.app, "notify"):
                                self.app.notify(
                                    str(exc),
                                    title="Connection Rejected",
                                    severity="warning",
                                )
                            return
                    if hasattr(backend, "peers") and trans_name in ("bluetooth", "lan"):
                        try:
                            backend.peers.mark_connecting(target, trans_name)
                        except ValueError as exc:
                            logger.warning(
                                "Rust peer registry rejected %s: %s", target, exc
                            )
                            if hasattr(self.app, "notify"):
                                self.app.notify(
                                    str(exc),
                                    title="Peer Restricted",
                                    severity="warning",
                                )
                            return

                spawn = getattr(self.app, "_spawn_task", None)
                if callable(spawn):

                    async def _conn() -> None:
                        try:
                            await coord.connect_peer(target, timeout=10.0)
                        except Exception as e:
                            logger.warning("Peer connect failed: %s", e)
                            if (
                                backend is not None
                                and hasattr(backend, "peers")
                                and trans_name in ("bluetooth", "lan")
                            ):
                                with contextlib.suppress(Exception):
                                    backend.peers.mark_disconnected(target, trans_name)
                        finally:
                            self.refresh_peer_list()

                    spawn(_conn())

    def _handle_disconnect(self) -> None:
        """Disconnect selected or all peers."""
        inp = self.query_one("#peer-connect-input", Input)
        target = inp.value.strip()
        inp.value = ""

        coord = getattr(self.app, "coordinator", None)
        if coord is not None:
            spawn = getattr(self.app, "_spawn_task", None)
            if callable(spawn):

                async def _disc() -> None:
                    try:
                        if target:
                            await coord.disconnect_peer(target)
                        else:
                            # If row selected, disconnect that row
                            table = self.query_one("#peers-table", DataTable)
                            row_addr = ""
                            if table.cursor_row is not None and table.row_count > 0:
                                row = table.get_row_at(table.cursor_row)
                                if row and len(row) > 1:
                                    row_addr = str(row[1])
                            if (
                                row_addr
                                and row_addr in coord.active_transport.connected_peers
                            ):
                                await coord.disconnect_peer(row_addr)
                            else:
                                for addr in list(
                                    coord.active_transport.connected_peers
                                ):
                                    await coord.disconnect_peer(addr)
                    except Exception as e:
                        logger.warning("Peer disconnect error: %s", e)
                    finally:
                        self.refresh_peer_list()

                spawn(_disc())

    def action_connect(self) -> None:
        self._handle_connect()

    def action_disconnect(self) -> None:
        self._handle_disconnect()

    def action_refresh_peers(self) -> None:
        """Trigger active transport discovery and refresh peer table."""
        coord = getattr(self.app, "coordinator", None)
        if coord is not None:
            spawn = getattr(self.app, "_spawn_task", None)
            if callable(spawn):

                async def _scan() -> None:
                    try:
                        await coord.active_transport.start_discovery()
                    except Exception as e:
                        logger.warning("Peer scan error: %s", e)
                    finally:
                        self.refresh_peer_list()

                spawn(_scan())
        self.refresh_peer_list()

    def action_open_chat(self) -> None:
        """Transition into chat screen, opening selected peer's conversation if selected."""
        try:
            target_nick = ""
            table = self.query_one("#peers-table", DataTable)
            if table.cursor_row is not None and table.row_count > 0:
                row = table.get_row_at(table.cursor_row)
                if row and len(row) > 0:
                    raw_name = str(row[0])
                    if raw_name and raw_name != "Unknown":
                        target_nick = raw_name
            if not target_nick:
                inp_val = self.query_one("#peer-connect-input", Input).value.strip()
                if inp_val:
                    target_nick = inp_val

            if target_nick:
                switch_fn = getattr(self.app, "switch_conversation_context", None)
                if callable(switch_fn):
                    switch_fn(f"@{target_nick}")
        except Exception as e:
            logger.debug("Failed opening selected peer conversation: %s", e)

        open_chat = getattr(self.app, "action_open_chat", None)
        if callable(open_chat):
            open_chat()
        else:
            self.dismiss()

    def action_dismiss_screen(self) -> None:
        """Return to previous screen (Dashboard or Chat)."""
        self.dismiss()
