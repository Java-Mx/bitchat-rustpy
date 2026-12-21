//! HelpScreen modal matching Python/Textual Screenshot 3 (`help.py`).
//!
//! Displays both Slash Commands and the complete active user-configured
//! Keyboard Shortcuts from the centralized `KeybindingRegistry`, with mouse
//! row selection, scroll support, and Tab-focusable `Close (Esc)` button.

use _bitchat_core::commands::{COMMAND_SPECS, CONFIGURE_SPEC};
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Cell, Clear, Padding, Paragraph, Row, Table};
use ratatui::Frame;

use crate::app::state::AppState;
use crate::input::active_shortcut_rows;
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
    DIALOG_CONTENT_TO_ACTIONS_GAP,
};
use crate::ui::layout::{centered_scaled_rect, ensure_range_visible, rect_contains};

/// Return total rows rendered in the Help modal (commands + active shortcuts).
pub fn help_total_rows(state: &AppState) -> usize {
    COMMAND_SPECS.len() + 1 + active_shortcut_rows(&state.settings.keybindings).len()
}

pub fn render_help_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    scroll: usize,
    selected: usize,
    close_focused: bool,
) {
    let p = state.palette();
    state.hit_map.help_rows.clear();
    state.hit_map.help_close_btn = None;

    let popup = centered_scaled_rect(82, 80, 98, 30, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(2, 2, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    if inner.height < 8 || inner.width < 30 {
        return;
    }

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(2),
            Constraint::Min(5),
            Constraint::Length(DIALOG_CONTENT_TO_ACTIONS_GAP),
            Constraint::Length(1),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "BitChat Commands & Active Shortcuts",
            Style::default()
                .fg(p.accent)
                .bg(p.modal_bg)
                .add_modifier(Modifier::BOLD),
        ))),
        chunks[0],
    );

    let table_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.border))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.app_bg));
    let table_inner = table_block.inner(chunks[1]);
    f.render_widget(table_block, chunks[1]);

    // Combine all slash commands + live active shortcuts from KeybindingRegistry
    let mut entries: Vec<(String, String, String)> = COMMAND_SPECS
        .iter()
        .chain(std::iter::once(&CONFIGURE_SPEC))
        .map(|s| {
            let usage = if s.name == "/transport" {
                "/transport [bluetooth | lan | offline]".to_string()
            } else {
                s.usage.to_string()
            };
            (usage, s.category.to_string(), s.description.to_string())
        })
        .collect();
    for (key_disp, action, desc) in active_shortcut_rows(&state.settings.keybindings) {
        entries.push((
            key_disp,
            "Shortcut".to_string(),
            format!("{action} — {desc}"),
        ));
    }

    let visible_rows = table_inner.height.saturating_sub(1).max(1) as usize;
    let total_entries = entries.len();
    let clamped_sel = selected.min(total_entries.saturating_sub(1));
    let max_scroll = total_entries.saturating_sub(visible_rows);
    let eff_scroll = ensure_range_visible(scroll, clamped_sel, 1, visible_rows, max_scroll);
    if let Some(crate::app::state::Modal::Help {
        scroll: ref mut modal_scroll,
        selected: ref mut modal_sel,
        ..
    }) = state.modal
    {
        *modal_scroll = eff_scroll;
        *modal_sel = clamped_sel;
    }

    let header = Row::new(vec!["Command / Key", "Category", "Description"]).style(
        Style::default()
            .fg(p.table_header_fg)
            .bg(p.table_header_bg)
            .add_modifier(Modifier::BOLD),
    );
    let rows: Vec<Row<'static>> = entries
        .into_iter()
        .enumerate()
        .skip(eff_scroll)
        .take(visible_rows)
        .enumerate()
        .map(|(vis_i, (abs_idx, (usage, cat, desc)))| {
            let row_y = table_inner.y.saturating_add(1 + vis_i as u16);
            state.hit_map.help_rows.push((
                Rect::new(table_inner.x, row_y, table_inner.width, 1),
                abs_idx,
            ));

            let is_sel = !close_focused && abs_idx == clamped_sel;
            let bg = if is_sel { p.selection } else { p.app_bg };
            let fg = if is_sel { p.accent } else { p.primary_text };
            let style = Style::default().fg(fg).bg(bg).add_modifier(if is_sel {
                Modifier::BOLD
            } else {
                Modifier::empty()
            });
            Row::new(vec![
                Cell::from(usage).style(style),
                Cell::from(cat).style(style),
                Cell::from(desc).style(style),
            ])
        })
        .collect();

    let table = Table::new(
        rows,
        [
            Constraint::Percentage(34),
            Constraint::Percentage(14),
            Constraint::Percentage(52),
        ],
    )
    .header(header)
    .column_spacing(2)
    .style(Style::default().bg(p.app_bg));
    f.render_widget(table, table_inner);

    let close_state = if close_focused {
        ButtonState::Focused
    } else {
        ButtonState::Normal
    };
    let buttons = [
        ButtonSpec::new("close", "Close (Esc)", ButtonKind::Secondary)
            .with_width(16)
            .with_state(close_state),
    ];
    let hits = render_button_row(f, chunks[3], &buttons, Alignment::Center, BUTTON_GAP, &p);
    if let Some((rect, _)) = hits.first() {
        if let Some((col, row)) = state.hover_pos {
            if rect_contains(*rect, col, row) && !close_focused {
                let hovered = buttons[0].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
        state.hit_map.help_close_btn = Some(*rect);
    }
}
