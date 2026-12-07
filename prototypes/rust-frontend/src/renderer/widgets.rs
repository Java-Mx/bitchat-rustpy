//! Layout Primitives & Custom Reusable Widgets for BitChat's CellBuffer Renderer.

use crate::renderer::buffer::{display_width, truncate_to_width, CellBuffer, Style};
use crate::theme::{Rgb, ThemePalette};

/// Axis-aligned rectangle inside the terminal cell grid.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rect {
    pub x: u16,
    pub y: u16,
    pub w: u16,
    pub h: u16,
}

impl Rect {
    pub const fn new(x: u16, y: u16, w: u16, h: u16) -> Self {
        Self { x, y, w, h }
    }

    pub fn inset(self, pad_x: u16, pad_y: u16) -> Self {
        Self {
            x: self.x.saturating_add(pad_x),
            y: self.y.saturating_add(pad_y),
            w: self.w.saturating_sub(pad_x.saturating_mul(2)),
            h: self.h.saturating_sub(pad_y.saturating_mul(2)),
        }
    }

    pub fn centered(self, max_w: u16, max_h: u16) -> Self {
        let w = self.w.min(max_w);
        let h = self.h.min(max_h);
        let x = self.x + self.w.saturating_sub(w) / 2;
        let y = self.y + self.h.saturating_sub(h) / 2;
        Self { x, y, w, h }
    }

    pub fn split_top(self, top_h: u16) -> (Self, Self) {
        let h1 = top_h.min(self.h);
        let top = Self::new(self.x, self.y, self.w, h1);
        let rest = Self::new(
            self.x,
            self.y.saturating_add(h1),
            self.w,
            self.h.saturating_sub(h1),
        );
        (top, rest)
    }

    pub fn split_bottom(self, bottom_h: u16) -> (Self, Self) {
        let h2 = bottom_h.min(self.h);
        let h1 = self.h.saturating_sub(h2);
        let top = Self::new(self.x, self.y, self.w, h1);
        let bottom = Self::new(self.x, self.y.saturating_add(h1), self.w, h2);
        (top, bottom)
    }

    pub fn split_left(self, left_w: u16) -> (Self, Self) {
        let w1 = left_w.min(self.w);
        let left = Self::new(self.x, self.y, w1, self.h);
        let right = Self::new(
            self.x.saturating_add(w1),
            self.y,
            self.w.saturating_sub(w1),
            self.h,
        );
        (left, right)
    }

    pub fn contains(self, col: u16, row: u16) -> bool {
        col >= self.x
            && col < self.x.saturating_add(self.w)
            && row >= self.y
            && row < self.y.saturating_add(self.h)
    }
}

/// Draw a rounded bordered panel (`╭─╮│╰─╯`) with filled background and optional title.
pub fn draw_panel(
    buf: &mut CellBuffer,
    rect: Rect,
    bg: Rgb,
    border_fg: Rgb,
    title: Option<(&str, Rgb)>,
) {
    if rect.w < 2 || rect.h < 2 {
        return;
    }
    buf.fill_rect(rect.x, rect.y, rect.w, rect.h, bg, border_fg);
    let bstyle = Style::new(border_fg, bg);

    let x0 = rect.x;
    let y0 = rect.y;
    let x1 = rect.x + rect.w - 1;
    let y1 = rect.y + rect.h - 1;

    buf.set_cell(x0, y0, '╭', bstyle);
    buf.set_cell(x1, y0, '╮', bstyle);
    buf.set_cell(x0, y1, '╰', bstyle);
    buf.set_cell(x1, y1, '╯', bstyle);

    for x in (x0 + 1)..x1 {
        buf.set_cell(x, y0, '─', bstyle);
        buf.set_cell(x, y1, '─', bstyle);
    }
    for y in (y0 + 1)..y1 {
        buf.set_cell(x0, y, '│', bstyle);
        buf.set_cell(x1, y, '│', bstyle);
    }

    if let Some((text, title_fg)) = title {
        if rect.w > 6 {
            let max_title = (rect.w - 4) as usize;
            let clipped = truncate_to_width(text, max_title);
            let label = format!(" {clipped} ");
            buf.draw_str(
                x0 + 2,
                y0,
                rect.w - 3,
                &label,
                Style::new(title_fg, bg).bold(),
            );
        }
    }
}

/// Draw a modern, flush text input with a visible caret and NO garish blue focus box.
#[allow(clippy::too_many_arguments)]
pub fn draw_text_input(
    buf: &mut CellBuffer,
    rect: Rect,
    value: &str,
    cursor_chars: usize,
    placeholder: &str,
    focused: bool,
    theme: &ThemePalette,
) {
    if rect.w < 4 || rect.h == 0 {
        return;
    }
    let bg = theme.input_bg;
    let border_fg = if focused {
        theme.border_subtle
    } else {
        theme.border
    };

    if rect.h >= 3 {
        draw_panel(buf, rect, bg, border_fg, None);
        let inner = rect.inset(1, 1);
        draw_input_content(
            buf,
            inner,
            value,
            cursor_chars,
            placeholder,
            focused,
            bg,
            theme,
        );
    } else {
        buf.fill_rect(rect.x, rect.y, rect.w, rect.h, bg, theme.input_fg);
        let inner = Rect::new(rect.x + 1, rect.y, rect.w.saturating_sub(2), 1);
        draw_input_content(
            buf,
            inner,
            value,
            cursor_chars,
            placeholder,
            focused,
            bg,
            theme,
        );
    }
}

#[allow(clippy::too_many_arguments)]
fn draw_input_content(
    buf: &mut CellBuffer,
    inner: Rect,
    value: &str,
    cursor_chars: usize,
    placeholder: &str,
    focused: bool,
    bg: Rgb,
    theme: &ThemePalette,
) {
    if inner.w == 0 || inner.h == 0 {
        return;
    }
    let y = inner.y;
    let prefix = if focused { "› " } else { "  " };
    let prefix_fg = if focused {
        theme.accent
    } else {
        theme.dim_text
    };
    buf.draw_str(inner.x, y, 2, prefix, Style::new(prefix_fg, bg).bold());

    let text_x = inner.x.saturating_add(2);
    let avail = inner.w.saturating_sub(2) as usize;
    if avail == 0 {
        return;
    }

    if value.is_empty() {
        let ph = truncate_to_width(placeholder, avail);
        buf.draw_str(
            text_x,
            y,
            avail as u16,
            &ph,
            Style::new(theme.muted_text, bg),
        );
        if focused {
            // Visible thin cursor at start of placeholder
            let ch = ph.chars().next().unwrap_or(' ');
            buf.set_cell(text_x, y, ch, Style::new(bg, theme.accent).bold());
        }
        return;
    }

    let chars: Vec<char> = value.chars().collect();
    let clamped_cursor = cursor_chars.min(chars.len());
    // Horizontal window so cursor always stays inside [0, avail)
    let window_start = if clamped_cursor >= avail {
        clamped_cursor + 1 - avail
    } else {
        0
    };
    let visible: String = chars.iter().skip(window_start).take(avail).collect();
    buf.draw_str(
        text_x,
        y,
        avail as u16,
        &visible,
        Style::new(theme.input_fg, bg),
    );

    if focused {
        let rel = clamped_cursor.saturating_sub(window_start);
        if rel < avail {
            let caret_x = text_x.saturating_add(rel as u16);
            let caret_ch = chars.get(clamped_cursor).copied().unwrap_or(' ');
            buf.set_cell(caret_x, y, caret_ch, Style::new(bg, theme.accent).bold());
        }
    }
}

/// Draw a clean single-row action button (`[ Label ]`) matching theme tokens.
#[allow(clippy::too_many_arguments)]
pub fn draw_button(
    buf: &mut CellBuffer,
    x: u16,
    y: u16,
    width: u16,
    label: &str,
    focused: bool,
    primary: bool,
    theme: &ThemePalette,
) {
    if width < 3 {
        return;
    }
    let (fg, bg) = if focused {
        (theme.app_bg, theme.accent)
    } else if primary {
        (theme.accent, theme.button_hover)
    } else {
        (theme.button_fg, theme.button_bg)
    };
    buf.fill_rect(x, y, width, 1, bg, fg);
    let text = truncate_to_width(label, width.saturating_sub(2) as usize);
    let style = if focused || primary {
        Style::new(fg, bg).bold()
    } else {
        Style::new(fg, bg)
    };
    buf.draw_centered(x, y, width, &text, style);
}

/// Draw a radio selection row (`● Option` or `○ Option`) with subtle highlight when active.
#[allow(clippy::too_many_arguments)]
pub fn draw_radio_row(
    buf: &mut CellBuffer,
    x: u16,
    y: u16,
    width: u16,
    label: &str,
    selected: bool,
    focused: bool,
    theme: &ThemePalette,
) {
    let row_bg = if focused {
        theme.focus_surface
    } else if selected {
        theme.selection
    } else {
        theme.primary_surface
    };
    let dot_fg = if selected {
        theme.success
    } else {
        theme.dim_text
    };
    let text_fg = if focused {
        theme.accent
    } else if selected {
        theme.primary_text
    } else {
        theme.secondary_text
    };
    buf.fill_rect(x, y, width, 1, row_bg, text_fg);
    let dot = if selected { " ● " } else { " ○ " };
    buf.draw_str(x, y, 3, dot, Style::new(dot_fg, row_bg).bold());
    let clipped = truncate_to_width(label, width.saturating_sub(4) as usize);
    let st = if selected || focused {
        Style::new(text_fg, row_bg).bold()
    } else {
        Style::new(text_fg, row_bg)
    };
    buf.draw_str(x + 3, y, width.saturating_sub(3), &clipped, st);
}

/// Draw a vertical scrollbar track & thumb along the rightmost column of `rect`.
#[allow(clippy::too_many_arguments)]
pub fn draw_scrollbar(
    buf: &mut CellBuffer,
    x: u16,
    y: u16,
    height: u16,
    total_items: usize,
    visible_items: usize,
    offset: usize,
    theme: &ThemePalette,
) {
    if height < 2 || total_items <= visible_items {
        return;
    }
    let track_style = Style::new(theme.divider, theme.primary_surface);
    let thumb_style = Style::new(theme.scrollbar, theme.primary_surface);
    let thumb_h = ((visible_items as f64 / total_items as f64) * height as f64)
        .round()
        .clamp(1.0, height as f64) as u16;
    let max_offset = total_items.saturating_sub(visible_items).max(1);
    let max_top = height.saturating_sub(thumb_h);
    let thumb_top =
        ((offset.min(max_offset) as f64 / max_offset as f64) * max_top as f64).round() as u16;

    for i in 0..height {
        let in_thumb = i >= thumb_top && i < thumb_top + thumb_h;
        buf.set_cell(
            x,
            y + i,
            if in_thumb { '█' } else { '│' },
            if in_thumb { thumb_style } else { track_style },
        );
    }
}

/// Draw a clean bottom-right notification toast (matching BitChat v0.4.2 notice styling).
pub fn draw_toast(
    buf: &mut CellBuffer,
    title: &str,
    message: &str,
    severity: &str,
    theme: &ThemePalette,
) {
    let w = buf.width();
    let h = buf.height();
    if w < 36 || h < 8 {
        return;
    }
    let toast_w = w.clamp(32, 54);
    let toast_h = 5u16;
    let rect = Rect::new(
        w.saturating_sub(toast_w + 2),
        h.saturating_sub(toast_h + 2),
        toast_w,
        toast_h,
    );
    let bar_fg = match severity {
        "error" => theme.error,
        "warning" => theme.warning,
        _ => theme.accent,
    };
    draw_panel(buf, rect, theme.elevated_surface, theme.border, None);
    // Left accent severity stripe
    for row in (rect.y + 1)..(rect.y + rect.h - 1) {
        buf.set_cell(
            rect.x,
            row,
            '┃',
            Style::new(bar_fg, theme.elevated_surface).bold(),
        );
    }
    let inner_w = rect.w.saturating_sub(4) as usize;
    let t = truncate_to_width(title, inner_w);
    buf.draw_str(
        rect.x + 2,
        rect.y + 1,
        inner_w as u16,
        &t,
        Style::new(bar_fg, theme.elevated_surface).bold(),
    );
    let wrapped = crate::renderer::buffer::wrap_text(message, inner_w);
    for (idx, line) in wrapped.iter().take(2).enumerate() {
        buf.draw_str(
            rect.x + 2,
            rect.y + 2 + idx as u16,
            inner_w as u16,
            line,
            Style::new(theme.secondary_text, theme.elevated_surface),
        );
    }
    let _ = display_width(title);
}
