//! Centralized responsive terminal layout, spacing tokens, and Unicode-safe
//! text-wrapping helpers matching `src/bitchat/tui/styles/app.tcss`.

use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::Style;
use ratatui::text::{Line, Span};

/// Shared padding and spacing tokens used across all BitChat TUI views.
pub const SCREEN_PAD_X: u16 = 2;
pub const PANEL_PAD_X: u16 = 1;
pub const MODAL_PAD_X: u16 = 2;
pub const MODAL_PAD_Y: u16 = 1;

/// Main ChatScreen layout regions.
#[derive(Debug, Clone, Copy)]
pub struct ChatLayout {
    pub header: Rect,
    pub sidebar: Option<Rect>,
    pub chat_view: Rect,
    pub autocomplete: Option<Rect>,
    pub composer: Rect,
    pub status_bar: Rect,
}

/// Compute responsive ChatScreen regions from the live terminal frame area.
///
/// Allocates content-aware sidebar width so section headings (`Local Node [#public]`,
/// `Connected (Enter: Chat)`, `Discovered (Nearby)`) never clip on normal/large
/// terminals while preserving the majority (~72-80%) of horizontal width for the
/// conversation panel.
pub fn split_chat_layout(area: Rect, autocomplete_rows: u16, compact: bool) -> ChatLayout {
    let status_height = if area.height < 18 { 3 } else { 4 };
    let composer_height = if area.height < 14 { 2 } else { 3 };
    let header_height = if area.height < 16 { 1 } else { 2 };

    let outer = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(header_height),
            Constraint::Min(5),
            Constraint::Length(status_height),
        ])
        .split(area);

    let header = outer[0];
    let body = outer[1];
    let status_bar = outer[2];

    // Dynamic content-aware sidebar width + 1-col visual separation gutter before conversation:
    // - >=120 cols: 29 comfortable / 27 compact (conversation fills all remaining width to right edge)
    // - 96..119 cols: 27 comfortable / 25 compact
    // - 72..95 cols (e.g. 80x24): 25 comfortable / 23 compact
    // - <72 cols: auto-hide sidebar so conversation stays readable
    // Matches Python `app.tcss` (`#main-body { margin: 0; padding: 0; }`, `#chat-column { width: 1fr; }`):
    // no extra outer horizontal shrink so ChatView and Composer extend flush to the terminal right edge.
    let (sidebar, right_col) = if body.width >= 72 {
        let target_w: u16 = if body.width >= 118 {
            if compact {
                27
            } else {
                29
            }
        } else if body.width >= 94 {
            if compact {
                25
            } else {
                27
            }
        } else if compact {
            23
        } else {
            25
        };
        let max_sidebar = body.width.saturating_sub(45).max(22);
        let sidebar_width = target_w.min(max_sidebar).clamp(22, 30);
        let cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([
                Constraint::Length(sidebar_width),
                Constraint::Length(1),
                Constraint::Fill(1),
            ])
            .split(body);
        (Some(cols[0]), cols[2])
    } else {
        (None, body)
    };

    let ac_height = if autocomplete_rows > 0 && right_col.height > composer_height + 6 {
        autocomplete_rows
            .min(10)
            .min(right_col.height.saturating_sub(composer_height + 4))
    } else {
        0
    };

    let (chat_view, autocomplete, composer) = if ac_height > 0 {
        let rows = Layout::default()
            .direction(Direction::Vertical)
            .constraints([
                Constraint::Min(3),
                Constraint::Length(ac_height),
                Constraint::Length(composer_height),
            ])
            .split(right_col);
        (rows[0], Some(rows[1]), rows[2])
    } else {
        let rows = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Min(3), Constraint::Length(composer_height)])
            .split(right_col);
        (rows[0], None, rows[1])
    };

    ChatLayout {
        header,
        sidebar,
        chat_view,
        autocomplete,
        composer,
        status_bar,
    }
}

/// Center a modal of bounded dimensions inside `area` without overflowing small terminals.
pub fn centered_fixed_rect(max_width: u16, max_height: u16, area: Rect) -> Rect {
    let w = max_width
        .min(area.width.saturating_sub(2))
        .max(20.min(area.width));
    let h = max_height
        .min(area.height.saturating_sub(2))
        .max(10.min(area.height));
    let x = area.x + area.width.saturating_sub(w) / 2;
    let y = area.y + area.height.saturating_sub(h) / 2;
    Rect::new(x, y, w, h)
}

/// Center a modal scaled proportionally with safe min/max bounds (used for Settings/Help modals).
pub fn centered_scaled_rect(pct_x: u16, pct_y: u16, max_w: u16, max_h: u16, area: Rect) -> Rect {
    let target_w = ((u32::from(area.width) * u32::from(pct_x)) / 100) as u16;
    let target_h = ((u32::from(area.height) * u32::from(pct_y)) / 100) as u16;
    let w = target_w
        .min(max_w)
        .min(area.width.saturating_sub(2))
        .max(54.min(area.width));
    let h = target_h
        .min(max_h)
        .min(area.height.saturating_sub(2))
        .max(18.min(area.height));
    let x = area.x + area.width.saturating_sub(w) / 2;
    let y = area.y + area.height.saturating_sub(h) / 2;
    Rect::new(x, y, w, h)
}

/// Adjust `scroll` so the item spanning `[item_start, item_start + item_len)`
/// remains fully inside a viewport of `viewport_height` rows, clamped to `max_scroll`.
pub fn ensure_range_visible(
    scroll: usize,
    item_start: usize,
    item_len: usize,
    viewport_height: usize,
    max_scroll: usize,
) -> usize {
    let vh = viewport_height.max(1);
    let item_end = item_start.saturating_add(item_len.max(1));
    let mut next = scroll.min(max_scroll);
    if item_start < next {
        next = item_start;
    } else if item_end > next.saturating_add(vh) {
        next = item_end.saturating_sub(vh);
    }
    next.min(max_scroll)
}

/// Check whether `(col, row)` falls inside `rect`.
pub fn rect_contains(rect: Rect, col: u16, row: u16) -> bool {
    col >= rect.x
        && col < rect.x.saturating_add(rect.width)
        && row >= rect.y
        && row < rect.y.saturating_add(rect.height)
}

/// Unicode-safe word-wrapping helper that preserves explicit newlines and cleanly
/// splits overlong tokens (such as 64-char fingerprints or file paths) without clipping.
pub fn wrap_text(text: &str, max_width: usize) -> Vec<String> {
    let width = max_width.max(4);
    let mut out = Vec::new();
    for raw_para in text.split('\n') {
        if raw_para.trim().is_empty() {
            out.push(String::new());
            continue;
        }
        let mut current = String::new();
        let mut current_len = 0usize;

        for word in raw_para.split_whitespace() {
            let word_len = word.chars().count();
            if current_len == 0 {
                if word_len <= width {
                    current.push_str(word);
                    current_len = word_len;
                } else {
                    // Break long token across lines cleanly on character boundaries
                    let chars: Vec<char> = word.chars().collect();
                    for chunk in chars.chunks(width) {
                        let s: String = chunk.iter().collect();
                        if chunk.len() == width {
                            out.push(s);
                        } else {
                            current = s;
                            current_len = chunk.len();
                        }
                    }
                }
            } else if current_len + 1 + word_len <= width {
                current.push(' ');
                current.push_str(word);
                current_len += 1 + word_len;
            } else {
                out.push(current);
                current = String::new();
                current_len = 0;
                if word_len <= width {
                    current.push_str(word);
                    current_len = word_len;
                } else {
                    let chars: Vec<char> = word.chars().collect();
                    for chunk in chars.chunks(width) {
                        let s: String = chunk.iter().collect();
                        if chunk.len() == width {
                            out.push(s);
                        } else {
                            current = s;
                            current_len = chunk.len();
                        }
                    }
                }
            }
        }
        if current_len > 0 || raw_para.is_empty() {
            out.push(current);
        }
    }
    if out.is_empty() {
        out.push(String::new());
    }
    out
}

/// Render a `Label:   Value` row with clean hanging-indent wrapping so long
/// paths, fingerprints, and diagnostic strings NEVER clip off the right border.
pub fn labeled_wrapped_lines(
    label: &str,
    label_col_w: usize,
    value: &str,
    total_width: usize,
    label_style: Style,
    value_style: Style,
) -> Vec<Line<'static>> {
    let min_val_w = 12usize;
    let total_w = total_width.max(12);
    if total_w >= label_col_w + min_val_w {
        let val_w = total_w.saturating_sub(label_col_w);
        let wrapped = wrap_text(value, val_w);
        let mut lines = Vec::with_capacity(wrapped.len());
        let pad = " ".repeat(label_col_w);
        for (i, seg) in wrapped.into_iter().enumerate() {
            if i == 0 {
                lines.push(Line::from(vec![
                    Span::styled(format!("{label:<label_col_w$}"), label_style),
                    Span::styled(seg, value_style),
                ]));
            } else {
                lines.push(Line::from(vec![
                    Span::raw(pad.clone()),
                    Span::styled(seg, value_style),
                ]));
            }
        }
        lines
    } else {
        // Narrow terminal fallback: label on first line, wrapped indented value below
        let mut lines = vec![Line::from(Span::styled(
            label.trim_end().to_string(),
            label_style,
        ))];
        for seg in wrap_text(value, total_w.saturating_sub(2)) {
            lines.push(Line::from(vec![
                Span::raw("  "),
                Span::styled(seg, value_style),
            ]));
        }
        lines
    }
}

/// Count exact visual rows occupied by `lines` when rendered inside `width` columns.
pub fn wrapped_visual_rows(lines: &[Line<'_>], width: usize) -> usize {
    let w = width.max(1);
    lines
        .iter()
        .map(|l| {
            let len: usize = l.spans.iter().map(|s| s.content.chars().count()).sum();
            len.max(1).div_ceil(w)
        })
        .sum()
}

/// Intentionally truncate text with a clean ellipsis `…` ONLY where compact single-line
/// presentation is explicitly desired (e.g. compact status strips or IDs).
pub fn truncate_with_ellipsis(s: &str, max_chars: usize) -> String {
    if max_chars == 0 {
        return String::new();
    }
    let count = s.chars().count();
    if count <= max_chars {
        s.to_string()
    } else if max_chars == 1 {
        "…".to_string()
    } else {
        let mut out: String = s.chars().take(max_chars - 1).collect();
        out.push('…');
        out
    }
}
