//! EditThemeModal matching Python/Textual (`edit_theme.py`) with full mouse
//! and keyboard parity, unified buttons, and standardized `✓ ALL CHANGES SAVED`.

use _bitchat_core::settings::SaveState;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph, Wrap};
use ratatui::Frame;

use crate::app::state::{AppState, EditThemeModalState};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
    DIALOG_CONTENT_TO_ACTIONS_GAP,
};
use crate::ui::layout::{centered_fixed_rect, rect_contains};
use crate::ui::theme::{ACCENT_CHOICES, BASE_THEME_CHOICES};

pub fn render_edit_theme_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    modal: &EditThemeModalState,
) {
    let p = state.palette();
    state.hit_map.edit_theme_rows.clear();
    state.hit_map.edit_theme_footer.clear();

    let popup = centered_fixed_rect(76, 24, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(2, 2, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(2),
            Constraint::Min(9),
            Constraint::Length(DIALOG_CONTENT_TO_ACTIONS_GAP),
            Constraint::Length(5),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "Appearance & Theme Settings",
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
        ))),
        chunks[0],
    );

    let base_name = BASE_THEME_CHOICES
        .iter()
        .find(|(id, _, _)| *id == modal.base_theme)
        .map(|(_, name, desc)| format!("{name} — {desc}"))
        .unwrap_or_else(|| modal.base_theme.clone());
    let acc_name = ACCENT_CHOICES
        .iter()
        .find(|(id, _, _)| *id == modal.accent)
        .map(|(_, name, hex)| format!("{name} ({hex})"))
        .unwrap_or_else(|| modal.accent.clone());

    let rows_data = [
        (
            "Display Density",
            if modal.density == "compact" {
                "Compact (Higher information density)".to_string()
            } else {
                "Comfortable (Standard spacing)".to_string()
            },
        ),
        (
            "Message Timestamps",
            if modal.show_timestamps {
                "Show Timestamps (HH:MM)".to_string()
            } else {
                "Hide Timestamps".to_string()
            },
        ),
        ("Base Theme", base_name),
        ("Accent Palette", acc_name),
    ];

    let mut lines = Vec::new();
    for (idx, (label, val)) in rows_data.iter().enumerate() {
        let row_y = chunks[1].y.saturating_add(lines.len() as u16);
        if row_y < chunks[1].y.saturating_add(chunks[1].height) {
            state
                .hit_map
                .edit_theme_rows
                .push((Rect::new(chunks[1].x, row_y, chunks[1].width, 1), idx));
        }

        let sel = modal.selected_row == idx;
        let bg = if sel { p.selection } else { p.modal_bg };
        lines.push(Line::from(vec![
            Span::styled(
                if sel { "▎ " } else { "  " },
                Style::default().fg(p.accent).bg(bg),
            ),
            Span::styled(
                format!("{label:<22}"),
                Style::default()
                    .fg(if sel { p.primary_text } else { p.muted_text })
                    .bg(bg)
                    .add_modifier(if sel {
                        Modifier::BOLD
                    } else {
                        Modifier::empty()
                    }),
            ),
            Span::styled(
                format!("◀ {val} ▶"),
                Style::default()
                    .fg(if sel { p.accent } else { p.primary_text })
                    .bg(bg)
                    .add_modifier(Modifier::BOLD),
            ),
        ]));
        lines.push(Line::raw(""));
    }

    let hint_text = modal
        .hint
        .as_deref()
        .unwrap_or("Click or use ←/→/Enter to cycle options; Tab moves to action buttons.");
    lines.push(
        Line::from(Span::styled(hint_text, Style::default().fg(p.dim_text)))
            .alignment(Alignment::Center),
    );
    f.render_widget(Paragraph::new(lines).wrap(Wrap { trim: false }), chunks[1]);

    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let footer_inner = footer_block.inner(chunks[3]);
    f.render_widget(footer_block, chunks[3]);

    let f_rows = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(1),
            Constraint::Length(1),
            Constraint::Length(1),
            Constraint::Min(0),
        ])
        .split(footer_inner);

    let btn_state = |idx: usize| -> ButtonState {
        if modal.selected_row == 4 && modal.footer_index == idx {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("apply", "Apply", ButtonKind::Primary)
            .with_width(14)
            .with_state(btn_state(0)),
        ButtonSpec::new("cancel", "Cancel", ButtonKind::Secondary)
            .with_width(14)
            .with_state(btn_state(1)),
        ButtonSpec::new("reset", "Reset Defaults", ButtonKind::Destructive)
            .with_width(18)
            .with_state(btn_state(2)),
    ];
    let hits = render_button_row(f, f_rows[0], &buttons, Alignment::Center, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row)
                && !(modal.selected_row == 4 && modal.footer_index == idx)
            {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    for (idx, (rect, _)) in hits.into_iter().enumerate() {
        state.hit_map.edit_theme_footer.push((rect, idx));
    }

    let (ind_text, ind_color) = match modal.save_state {
        SaveState::AllChangesSaved => (SaveState::AllChangesSaved.display_label(), p.success),
        SaveState::UnsavedChanges => (SaveState::UnsavedChanges.display_label(), p.warning),
        SaveState::SavingChanges => (SaveState::SavingChanges.display_label(), p.accent),
        SaveState::ValidationError => (SaveState::ValidationError.display_label(), p.error),
        SaveState::SaveFailed => (SaveState::SaveFailed.display_label(), p.error),
    };
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            ind_text,
            Style::default().fg(ind_color).add_modifier(Modifier::BOLD),
        )))
        .alignment(Alignment::Center),
        f_rows[2],
    );
}
