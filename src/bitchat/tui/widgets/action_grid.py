"""Reusable, theme-aware ActionGrid component for consistent bottom navigation and action bars."""

from __future__ import annotations

import contextlib
import dataclasses
import logging
import math
from typing import TYPE_CHECKING, Any

from textual.containers import Grid
from textual.geometry import NULL_OFFSET, Region, Size, Spacing
from textual.layout import ArrangeResult, Layout, WidgetPlacement
from textual.message import Message
from textual.widget import Widget
from textual.widgets import Button

if TYPE_CHECKING:
    from collections.abc import Sequence

    from textual import events
    from textual.app import ComposeResult

logger = logging.getLogger(__name__)


class WrapLayout(Layout):
    """Flow-wrapping layout that packs children left-to-right and wraps overflow to the next row."""

    name = "wrap"

    def __init__(self, hgap: int = 2, vgap: int = 1) -> None:
        self.hgap = max(0, hgap)
        self.vgap = max(0, vgap)

    @staticmethod
    def _measure_child(
        child: Widget, avail_width: int, viewport: Size
    ) -> tuple[int, int]:
        gutter = child.styles.gutter
        max_inner = max(1, avail_width - gutter.width)
        content_w = child.get_content_width(Size(max_inner, 1), viewport)
        if isinstance(child, Button):
            label_len = len(str(child.label))
            content_w = max(content_w, label_len)
        total_w = min(avail_width, max(1, content_w + gutter.width))
        inner_w = max(1, total_w - gutter.width)
        content_h = child.get_content_height(Size(inner_w, 1), viewport, inner_w)
        total_h = max(1, content_h + gutter.height)
        return total_w, total_h

    def arrange(
        self,
        parent: Widget,
        children: list[Widget],
        size: Size,
        greedy: bool = True,
    ) -> ArrangeResult:
        viewport = parent.app.viewport_size
        avail_w = max(1, size.width)
        x = 0
        y = 0
        row_h = 0
        placements: list[WidgetPlacement] = []

        for child in children:
            if not getattr(child, "display", True):
                continue
            w, h = self._measure_child(child, avail_w, viewport)
            if x > 0 and x + self.hgap + w > avail_w:
                x = 0
                y += row_h + self.vgap
                row_h = 0
            elif x > 0:
                x += self.hgap
            placements.append(
                WidgetPlacement(
                    Region(x, y, w, h),
                    NULL_OFFSET,
                    Spacing(),
                    child,
                    0,
                    False,
                    False,
                    False,
                )
            )
            x += w
            row_h = max(row_h, h)
        return placements

    def get_content_width(self, widget: Widget, container: Size, viewport: Size) -> int:
        return container.width

    def get_content_height(
        self, widget: Widget, container: Size, viewport: Size, width: int
    ) -> int:
        avail_w = max(1, width)
        x = 0
        y = 0
        row_h = 0
        for child in widget._nodes:
            if not getattr(child, "display", True):
                continue
            w, h = self._measure_child(child, avail_w, viewport)
            if x > 0 and x + self.hgap + w > avail_w:
                x = 0
                y += row_h + self.vgap
                row_h = 0
            elif x > 0:
                x += self.hgap
            x += w
            row_h = max(row_h, h)
        return y + row_h


class ResponsiveActionRow(Widget):
    """Horizontal action-button group that automatically wraps buttons onto new rows
    whenever available horizontal width is insufficient — zero right-edge clipping.
    """

    DEFAULT_CSS = """
    ResponsiveActionRow {
        width: 100%;
        height: auto;
        min-height: 1;
        overflow-x: hidden;
    }
    """

    def __init__(
        self,
        *children: Widget,
        hgap: int = 2,
        vgap: int = 1,
        name: str | None = None,
        id: str | None = None,  # noqa: A002
        classes: str | None = None,
        disabled: bool = False,
    ) -> None:
        super().__init__(
            *children, name=name, id=id, classes=classes, disabled=disabled
        )
        self._wrap_layout = WrapLayout(hgap=hgap, vgap=vgap)

    @property
    def layout(self) -> Layout:
        return self._wrap_layout


class ResponsiveFooterGrid(Grid):
    """Equal-width footer button grid that wraps onto additional rows when narrow.

    Preserves the exact single-row equal-width layout whenever all button labels
    fit cleanly; automatically reduces columns and expands vertically when the
    available container width would otherwise clip button text.
    """

    DEFAULT_CSS = """
    ResponsiveFooterGrid {
        max-width: 100%;
        height: auto;
    }
    """

    def __init__(
        self,
        *children: Widget,
        min_padding: int = 2,
        name: str | None = None,
        id: str | None = None,  # noqa: A002
        classes: str | None = None,
        disabled: bool = False,
    ) -> None:
        super().__init__(
            *children, name=name, id=id, classes=classes, disabled=disabled
        )
        self._min_padding = max(0, min_padding)
        self._last_cols: int | None = None
        self._last_rows: int | None = None

    def on_mount(self) -> None:
        self.call_after_refresh(self._sync_responsive_columns)

    def on_resize(self, _event: events.Resize) -> None:
        self._sync_responsive_columns()

    def _sync_responsive_columns(self) -> None:
        buttons = [
            child
            for child in self._nodes
            if isinstance(child, Button) and getattr(child, "display", True)
        ]
        n = len(buttons)
        if n <= 1:
            return

        avail = self.content_size.width
        if avail <= 0 and self.parent is not None:
            avail = getattr(self.parent, "content_size", Size(0, 0)).width
        if avail <= 0:
            return

        # Required column width so the longest label is fully readable without clipping
        needed_col = max(len(str(btn.label)) + self._min_padding for btn in buttons)
        gutter_x = int(self.styles.grid_gutter_horizontal or 0)

        # Pick the largest column count (n..1) where every column >= needed_col
        chosen_cols = 1
        for cols in range(n, 0, -1):
            col_w = (avail - max(0, cols - 1) * gutter_x) // cols
            if col_w >= needed_col:
                chosen_cols = cols
                break

        rows = math.ceil(n / chosen_cols)
        if chosen_cols == self._last_cols and rows == self._last_rows:
            return
        self._last_cols = chosen_cols
        self._last_rows = rows

        with contextlib.suppress(Exception):
            self.styles.grid_size_columns = chosen_cols
            self.styles.grid_size_rows = rows
            self.styles.grid_columns = " ".join(["1fr"] * chosen_cols)
            self.styles.grid_rows = " ".join(["1"] * rows)
            if rows > 1:
                self.styles.grid_gutter_vertical = 1
                if gutter_x == 0:
                    self.styles.grid_gutter_horizontal = 1
                self.styles.height = rows * 2 - 1
            else:
                self.styles.grid_gutter_vertical = 0
                self.styles.height = 1


@dataclasses.dataclass
class ActionItem:
    """Definition for a single button item inside an ActionGrid."""

    label: str
    id: str
    action: str | None = None
    classes: str = "action-btn"
    disabled: bool = False
    variant: str = "default"
    shortcut: str | None = None
    column_span: int = 1
    row_span: int = 1
    tooltip: str | None = None


class ActionGrid(Grid):
    """Reusable, accessible, responsive action grid for bottom bars and modal footers.

    Supports standardized proportional layouts:
      - '2:2:1': 3 columns with 2:2:1 width ratio across 2 rows (chat and peers screens).
      - 'equal-3': 3 columns with 1:1:1 ratio (settings, theme modals).
      - 'equal-2': 2 columns with 1:1 ratio (commands, quit modals).
      - 'equal-4': 4 columns with 1:1:1:1 ratio (telemetry).
    """

    DEFAULT_CLASSES = "footer-action-grid"

    class ActionTriggered(Message):
        """Emitted when an action button within this grid is activated."""

        def __init__(self, action_id: str, action: str | None = None) -> None:
            super().__init__()
            self.action_id = action_id
            self.action = action or action_id

    def __init__(
        self,
        items: Sequence[ActionItem] | None = None,
        layout: str = "2:2:1",
        id: str | None = None,  # noqa: A002
        classes: str | None = None,
        **kwargs: Any,
    ) -> None:
        grid_classes = [self.DEFAULT_CLASSES]
        if classes:
            grid_classes.append(classes)

        layout_normalized = layout.lower().strip()
        if layout_normalized in ("2:2:2", "2-2-2", "equal-3-2row"):
            grid_classes.append("action-grid-2-2-2")
            self._grid_size = (3, 2)
            self._grid_cols = "2fr 2fr 2fr"
        elif layout_normalized in ("2:2:1", "2-2-1", "proportional"):
            grid_classes.append("action-grid-2-2-1")
            self._grid_size = (3, 2)
            self._grid_cols = "2fr 2fr 1fr"
        elif layout_normalized in ("equal-3", "3-col", "3"):
            grid_classes.append("action-grid-3-col")
            self._grid_size = (3, 1)
            self._grid_cols = "1fr 1fr 1fr"
        elif layout_normalized in ("equal-2", "2-col", "2"):
            grid_classes.append("action-grid-2-col")
            self._grid_size = (2, 1)
            self._grid_cols = "1fr 1fr"
        elif layout_normalized in ("equal-4", "4-col", "4"):
            grid_classes.append("action-grid-4-col")
            self._grid_size = (4, 1)
            self._grid_cols = "1fr 1fr 1fr 1fr"
        else:
            grid_classes.append(f"action-grid-{layout_normalized}")
            self._grid_size = (3, 1)
            self._grid_cols = "1fr 1fr 1fr"

        super().__init__(
            id=id,
            classes=" ".join(grid_classes),
            **kwargs,
        )
        self.action_items: list[ActionItem] = list(items or [])
        self._action_map: dict[str, str | None] = {
            item.id: item.action for item in self.action_items
        }

    def compose(self) -> ComposeResult:
        """Compose child buttons based on defined ActionItems."""
        for item in self.action_items:
            btn = Button(
                item.label,
                id=item.id,
                classes=item.classes,
                disabled=item.disabled,
            )
            if item.tooltip:
                btn.tooltip = item.tooltip
            if item.column_span > 1:
                btn.styles.column_span = item.column_span
            if item.row_span > 1:
                btn.styles.row_span = item.row_span
            yield btn

    def set_action_disabled(self, action_id: str, disabled: bool) -> None:
        """Update disabled state of a button and apply visual classes."""
        try:
            btn = self.query_one(f"#{action_id}", Button)
            btn.disabled = disabled
            if disabled:
                btn.add_class("action-btn-disabled")
                btn.remove_class("action-btn-enabled")
            else:
                btn.remove_class("action-btn-disabled")
                btn.add_class("action-btn-enabled")
        except Exception as e:
            logger.debug(
                "Failed updating action button %s disabled state: %s", action_id, e
            )

    def set_action_label(self, action_id: str, new_label: str) -> None:
        """Update label of a specific action button."""
        try:
            btn = self.query_one(f"#{action_id}", Button)
            btn.label = new_label
        except Exception as e:
            logger.debug("Failed updating action button %s label: %s", action_id, e)

    def on_button_pressed(self, event: Button.Pressed) -> None:
        """Post ActionTriggered message on button activation."""
        action_id = event.button.id or ""
        action = self._action_map.get(action_id, action_id)
        self.post_message(self.ActionTriggered(action_id, action))
