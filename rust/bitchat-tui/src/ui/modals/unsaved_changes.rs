//! UnsavedChangesModal confirmation dialog matching Python/Textual (`settings.py`)
//! with deliberate separation between confirmation text and unified mouse/keyboard buttons.

use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph, Wrap};
use ratatui::Frame;

use crate::app::state::AppState;
use crate::ui::components::button::{
    render_button_row, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
    DIALOG_CONTENT_TO_ACTIONS_GAP, DIALOG_TITLE_GAP,
};
use crate::ui::layout::{centered_fixed_rect, rect_contains};

pub fn render_unsaved_changes_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    selected_action: usize,
) {
    let p = state.palette();
    state.hit_map.unsaved_buttons.clear();

    let popup = centered_fixed_rect(60, 14, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(3, 3, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    let sections = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(1),
            Constraint::Length(DIALOG_TITLE_GAP),
            Constraint::Min(3),
            Constraint::Length(DIALOG_CONTENT_TO_ACTIONS_GAP),
            Constraint::Length(3),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "◈ Unsaved Changes",
            Style::default().fg(p.warning).add_modifier(Modifier::BOLD),
        )))
        .alignment(Alignment::Center),
        sections[0],
    );

    let body = vec![
        Line::from(Span::styled(
            "You have modified settings that have not yet been saved to disk.",
            Style::default().fg(p.primary_text),
        ))
        .alignment(Alignment::Center),
        Line::raw(""),
        Line::from(Span::styled(
            "Discard your unsaved changes and close?",
            Style::default().fg(p.muted_text),
        ))
        .alignment(Alignment::Center),
    ];
    f.render_widget(Paragraph::new(body).wrap(Wrap { trim: false }), sections[2]);

    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let btn_area = footer_block.inner(sections[4]);
    f.render_widget(footer_block, sections[4]);

    let btn_state = |idx: usize| -> ButtonState {
        if idx == selected_action {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("discard", "Discard Changes", ButtonKind::Destructive)
            .with_width(19)
            .with_state(btn_state(0)),
        ButtonSpec::new("keep", "Keep Editing", ButtonKind::Secondary)
            .with_width(19)
            .with_state(btn_state(1)),
    ];
    let hits = render_button_row(f, btn_area, &buttons, Alignment::Center, BUTTON_GAP + 1, &p);
    // Re-render hovered button if mouse is over an unfocused button
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row) && idx != selected_action {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                crate::ui::components::button::render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    for (idx, (rect, _)) in hits.into_iter().enumerate() {
        state.hit_map.unsaved_buttons.push((rect, idx));
    }
}

/// Centered confirmation dialog before resetting Settings to factory defaults,
/// using the exact same centralized spacing tokens and unified button system.
pub fn render_confirm_reset_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    selected_action: usize,
) {
    let p = state.palette();
    state.hit_map.confirm_reset_buttons.clear();

    let popup = centered_fixed_rect(60, 14, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(3, 3, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    let sections = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(1),
            Constraint::Length(DIALOG_TITLE_GAP),
            Constraint::Min(3),
            Constraint::Length(DIALOG_CONTENT_TO_ACTIONS_GAP),
            Constraint::Length(3),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "◈ Reset Configuration to Defaults",
            Style::default().fg(p.warning).add_modifier(Modifier::BOLD),
        )))
        .alignment(Alignment::Center),
        sections[0],
    );

    let body = vec![
        Line::from(Span::styled(
            "Restore all settings and keybindings in the draft to defaults?",
            Style::default().fg(p.primary_text),
        ))
        .alignment(Alignment::Center),
        Line::raw(""),
        Line::from(Span::styled(
            "Your cryptographic identity and pinned contacts will be preserved.",
            Style::default().fg(p.muted_text),
        ))
        .alignment(Alignment::Center),
    ];
    f.render_widget(Paragraph::new(body).wrap(Wrap { trim: false }), sections[2]);

    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let btn_area = footer_block.inner(sections[4]);
    f.render_widget(footer_block, sections[4]);

    let btn_state = |idx: usize| -> ButtonState {
        if idx == selected_action {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("confirm_reset", "Reset Defaults", ButtonKind::Destructive)
            .with_width(18)
            .with_state(btn_state(0)),
        ButtonSpec::new("cancel_reset", "Cancel", ButtonKind::Secondary)
            .with_width(18)
            .with_state(btn_state(1)),
    ];
    let hits = render_button_row(f, btn_area, &buttons, Alignment::Center, BUTTON_GAP + 1, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row) && idx != selected_action {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                crate::ui::components::button::render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    for (idx, (rect, _)) in hits.into_iter().enumerate() {
        state.hit_map.confirm_reset_buttons.push((rect, idx));
    }
}
