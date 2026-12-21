//! Premium bottom-right Toast notifications matching Python/Textual's Toast design.
//!
//! Styled with a solid dark elevated surface (`p.toast_bg`), thick left vertical
//! semantic accent stripe (`┃`), bold semantic title, wrapped primary-white body,
//! clean internal padding, strict deduplication, and bottom-right placement inside
//! the chat viewport (never overlapping line 1 of chat, the composer, or status bar).

use _bitchat_core::telemetry::sanitize_terminal_text;
use ratatui::layout::Rect;
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Clear, Padding, Paragraph, Wrap};
use ratatui::Frame;

use crate::app::state::{AppState, Screen};

pub fn render_toasts(f: &mut Frame<'_>, area: Rect, state: &AppState) {
    if state.toasts.is_empty() || area.width < 36 || area.height < 12 {
        return;
    }
    let p = state.palette();

    // Keep toasts safely above composer + status bar (7 rows from bottom on Chat, 4 elsewhere)
    let bottom_margin: u16 = if state.screen == Screen::Chat { 8 } else { 4 };
    let safe_bottom = area
        .y
        .saturating_add(area.height)
        .saturating_sub(bottom_margin);
    let safe_top = area.y.saturating_add(2);
    if safe_bottom <= safe_top + 3 {
        return;
    }

    let toast_w = 48u16.min(area.width.saturating_sub(6));
    let inner_text_w = toast_w.saturating_sub(4).max(12) as usize;
    let right_x = area
        .x
        .saturating_add(area.width)
        .saturating_sub(toast_w.saturating_add(2));

    let mut cursor_bottom = safe_bottom;

    // Render up to 2 most recent deduplicated toasts stacked upward from bottom-right
    for toast in state.toasts.iter().rev().take(2) {
        let safe_title = sanitize_terminal_text(&toast.title, false);
        let safe_msg = sanitize_terminal_text(&toast.message, true);
        let wrapped_lines = estimate_wrapped_lines(&safe_msg, inner_text_w).clamp(1, 4);
        // 1 top pad + 1 title + wrapped body + 1 bottom pad
        let toast_h = (wrapped_lines as u16).saturating_add(3);
        if cursor_bottom < safe_top.saturating_add(toast_h) {
            break;
        }
        let top_y = cursor_bottom.saturating_sub(toast_h);
        let rect = Rect::new(right_x, top_y, toast_w, toast_h);

        let stripe_color = match toast.severity.as_str() {
            "error" => p.error,
            "warning" => p.warning,
            "success" => p.success,
            _ => p.accent,
        };

        f.render_widget(Clear, rect);

        let block = Block::default()
            .borders(Borders::LEFT)
            .border_set(ratatui::symbols::border::Set {
                vertical_left: "┃",
                ..ratatui::symbols::border::PLAIN
            })
            .border_style(Style::default().fg(stripe_color).bg(p.toast_bg))
            .padding(Padding::new(1, 1, 1, 1))
            .style(Style::default().bg(p.toast_bg));

        let title_text = if toast.count > 1 {
            format!("{safe_title} (×{})", toast.count)
        } else {
            safe_title
        };

        let mut lines = Vec::with_capacity(1 + wrapped_lines);
        lines.push(Line::from(Span::styled(
            title_text,
            Style::default()
                .fg(stripe_color)
                .bg(p.toast_bg)
                .add_modifier(Modifier::BOLD),
        )));
        lines.push(Line::from(Span::styled(
            safe_msg,
            Style::default().fg(p.primary_text).bg(p.toast_bg),
        )));

        let para = Paragraph::new(lines)
            .wrap(Wrap { trim: true })
            .style(Style::default().bg(p.toast_bg))
            .block(block);
        f.render_widget(para, rect);

        cursor_bottom = top_y.saturating_sub(1);
    }
}

fn estimate_wrapped_lines(text: &str, width: usize) -> usize {
    if width == 0 || text.is_empty() {
        return 1;
    }
    let mut lines = 0usize;
    for raw in text.lines() {
        let chars = raw.chars().count();
        lines += chars.div_ceil(width).max(1);
    }
    lines.max(1)
}
