//! 3-row MessageInput composer matching Python/Textual Screenshot 6 & `app.tcss`.
//!
//! Flush with `ChatView`, restrained neutral border (zero aggressive blue focus border),
//! clean 1-char horizontal padding, and no `> ` prefix clutter.

use ratatui::layout::{Position, Rect};
use ratatui::style::Style;
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, ChatFocus};

pub fn render_message_input(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.composer_area = Some(area);

    let focused = state.chat_focus == ChatFocus::Composer && state.modal.is_none();

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.border))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.app_bg));

    let inner = block.inner(area);
    f.render_widget(block, area);

    if inner.width == 0 || inner.height == 0 {
        return;
    }

    let usable_w = inner.width as usize;

    let line = if state.composer_text.is_empty() {
        Line::from(Span::styled(
            "Type a message or / for commands...",
            Style::default().fg(p.dim_text).bg(p.app_bg),
        ))
    } else {
        let chars: Vec<char> = state.composer_text.chars().collect();
        let scroll = if state.composer_cursor > usable_w.saturating_sub(1) {
            state.composer_cursor + 1 - usable_w
        } else {
            0
        };
        let visible: String = chars.iter().skip(scroll).take(usable_w).collect();
        Line::from(Span::styled(
            visible,
            Style::default().fg(p.input_fg).bg(p.app_bg),
        ))
    };

    f.render_widget(
        Paragraph::new(line).style(Style::default().bg(p.app_bg)),
        inner,
    );

    if focused {
        let scroll = if state.composer_cursor > usable_w.saturating_sub(1) {
            state.composer_cursor + 1 - usable_w
        } else {
            0
        };
        let cursor_offset = (state.composer_cursor.saturating_sub(scroll)) as u16;
        let cx = inner
            .x
            .saturating_add(cursor_offset)
            .min(inner.x.saturating_add(inner.width.saturating_sub(1)));
        f.set_cursor_position(Position::new(cx, inner.y));
    }
}
