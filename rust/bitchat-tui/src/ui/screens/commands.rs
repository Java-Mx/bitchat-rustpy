//! Commands & Keyboard Shortcuts screen matching Python/Textual Screenshot 7 (`commands.py`).
//!
//! - Uses centralized `KeybindingRegistry` (`active_shortcut_rows`) so active user bindings
//!   are always reflected truthfully in Table 2
//! - Clean internal padding inside tables and balanced section breathing room
//! - Full mouse & keyboard parity on both tables and footer buttons (`Open Chat` | `Back`)

use _bitchat_core::commands::EXTENDED_REFERENCE;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Cell, Padding, Paragraph, Row, Table};
use ratatui::Frame;

use crate::app::state::{AppState, CommandsFocus};
use crate::input::active_shortcut_rows;
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
};
use crate::ui::layout::{ensure_range_visible, rect_contains};

pub fn render_commands(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.commands_cmd_rows.clear();
    state.hit_map.commands_kb_rows.clear();
    state.hit_map.commands_footer.clear();
    f.render_widget(Block::default().style(Style::default().bg(p.app_bg)), area);

    let outer = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Min(12), Constraint::Length(3)])
        .split(area);

    let padded_body = Rect::new(
        outer[0].x.saturating_add(2),
        outer[0].y.saturating_add(1),
        outer[0].width.saturating_sub(4),
        outer[0].height.saturating_sub(1),
    );

    let sections = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(1),
            Constraint::Percentage(54),
            Constraint::Length(1),
            Constraint::Length(1),
            Constraint::Min(7),
        ])
        .split(padded_body);

    // Section 1 heading (1-col indent matching table content padding)
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            " Slash Commands & Diagnostic Syntax",
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
        ))),
        sections[0],
    );

    // Table 1: Slash Commands & Diagnostic Syntax
    let cmd_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(
            if state.commands_focus == CommandsFocus::CommandsTable {
                p.border_subtle
            } else {
                p.border
            },
        ))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.app_bg));
    let cmd_inner = cmd_block.inner(sections[1]);
    f.render_widget(cmd_block, sections[1]);

    let cmd_header = Row::new(vec!["Command Syntax", "Category", "Description", "Example"]).style(
        Style::default()
            .fg(p.table_header_fg)
            .bg(p.table_header_bg)
            .add_modifier(Modifier::BOLD),
    );
    let visible_cmd_rows = cmd_inner.height.saturating_sub(1).max(1) as usize;
    let total_cmds = EXTENDED_REFERENCE.len();
    let clamped_cmd_sel = state.commands_selected.min(total_cmds.saturating_sub(1));
    state.commands_selected = clamped_cmd_sel;
    let max_cmd_scroll = total_cmds.saturating_sub(visible_cmd_rows);
    if state.commands_follow_focus {
        state.commands_scroll = ensure_range_visible(
            state.commands_scroll,
            clamped_cmd_sel,
            1,
            visible_cmd_rows,
            max_cmd_scroll,
        );
    } else if state.commands_scroll > max_cmd_scroll {
        state.commands_scroll = max_cmd_scroll;
    }
    let cmd_skip = state.commands_scroll;

    let cmd_rows: Vec<Row<'static>> = EXTENDED_REFERENCE
        .iter()
        .enumerate()
        .skip(cmd_skip)
        .take(visible_cmd_rows)
        .enumerate()
        .map(|(vis_i, (abs_idx, (usage, cat, desc, ex)))| {
            let row_y = cmd_inner.y.saturating_add(1 + vis_i as u16);
            state
                .hit_map
                .commands_cmd_rows
                .push((Rect::new(cmd_inner.x, row_y, cmd_inner.width, 1), abs_idx));

            let is_sel =
                state.commands_focus == CommandsFocus::CommandsTable && abs_idx == clamped_cmd_sel;
            let bg = if is_sel { p.selection } else { p.app_bg };
            let fg = if is_sel { p.accent } else { p.primary_text };
            let style = Style::default().fg(fg).bg(bg).add_modifier(if is_sel {
                Modifier::BOLD
            } else {
                Modifier::empty()
            });
            Row::new(vec![
                Cell::from((*usage).to_string()).style(style),
                Cell::from((*cat).to_string()).style(style),
                Cell::from((*desc).to_string()).style(style),
                Cell::from((*ex).to_string()).style(style),
            ])
        })
        .collect();

    let cmd_table = Table::new(
        cmd_rows,
        [
            Constraint::Percentage(23),
            Constraint::Percentage(11),
            Constraint::Percentage(44),
            Constraint::Percentage(22),
        ],
    )
    .header(cmd_header)
    .column_spacing(2)
    .style(Style::default().bg(p.app_bg));
    f.render_widget(cmd_table, cmd_inner);

    // Section 2 heading
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            " Global Keyboard Navigation Shortcuts",
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
        ))),
        sections[3],
    );

    // Table 2: Live Active Keyboard Shortcuts (ALL inactive shortcut labels in crisp white!)
    let kb_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(
            if state.commands_focus == CommandsFocus::ShortcutsTable {
                p.border_subtle
            } else {
                p.border
            },
        ))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.app_bg));
    let kb_inner = kb_block.inner(sections[4]);
    f.render_widget(kb_block, sections[4]);

    let shortcuts = active_shortcut_rows(&state.settings.keybindings);
    let visible_kb_rows = kb_inner.height.saturating_sub(1).max(1) as usize;
    let total_kbs = shortcuts.len();
    let clamped_kb_sel = state.shortcuts_selected.min(total_kbs.saturating_sub(1));
    state.shortcuts_selected = clamped_kb_sel;
    let max_kb_scroll = total_kbs.saturating_sub(visible_kb_rows);
    if state.shortcuts_follow_focus {
        state.shortcuts_scroll = ensure_range_visible(
            state.shortcuts_scroll,
            clamped_kb_sel,
            1,
            visible_kb_rows,
            max_kb_scroll,
        );
    } else if state.shortcuts_scroll > max_kb_scroll {
        state.shortcuts_scroll = max_kb_scroll;
    }
    let kb_skip = state.shortcuts_scroll;

    let kb_header = Row::new(vec!["Key Shortcut", "Action", "Description"]).style(
        Style::default()
            .fg(p.table_header_fg)
            .bg(p.table_header_bg)
            .add_modifier(Modifier::BOLD),
    );
    let kb_rows: Vec<Row<'static>> = shortcuts
        .into_iter()
        .enumerate()
        .skip(kb_skip)
        .take(visible_kb_rows)
        .enumerate()
        .map(|(vis_i, (abs_idx, (key, action, desc)))| {
            let row_y = kb_inner.y.saturating_add(1 + vis_i as u16);
            state
                .hit_map
                .commands_kb_rows
                .push((Rect::new(kb_inner.x, row_y, kb_inner.width, 1), abs_idx));

            let is_sel =
                state.commands_focus == CommandsFocus::ShortcutsTable && abs_idx == clamped_kb_sel;
            let bg = if is_sel { p.selection } else { p.app_bg };
            let fg = if is_sel { p.accent } else { p.primary_text };
            let style = Style::default().fg(fg).bg(bg).add_modifier(if is_sel {
                Modifier::BOLD
            } else {
                Modifier::empty()
            });
            Row::new(vec![
                Cell::from(key).style(style),
                Cell::from(action).style(style),
                Cell::from(desc).style(style),
            ])
        })
        .collect();

    let kb_table = Table::new(
        kb_rows,
        [
            Constraint::Percentage(18),
            Constraint::Percentage(24),
            Constraint::Percentage(58),
        ],
    )
    .header(kb_header)
    .column_spacing(2)
    .style(Style::default().bg(p.app_bg));
    f.render_widget(kb_table, kb_inner);

    // Footer bar: unified clean flat white buttons aligned right with Tab focus & hover feedback
    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(2, 2, 1, 0))
        .style(Style::default().bg(p.header_bg));
    let footer_inner = footer_block.inner(outer[1]);
    f.render_widget(footer_block, outer[1]);

    let btn_state = |idx: usize| -> ButtonState {
        if state.commands_focus == CommandsFocus::Footer(idx) {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("chat", "Open Chat", ButtonKind::Primary)
            .with_width(17)
            .with_state(btn_state(0)),
        ButtonSpec::new("back", "Back to Dashboard (Esc)", ButtonKind::Secondary)
            .with_width(27)
            .with_state(btn_state(1)),
    ];
    let hits = render_button_row(f, footer_inner, &buttons, Alignment::Right, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row) && state.commands_focus != CommandsFocus::Footer(idx)
            {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    state.hit_map.commands_footer.extend(hits);
}
