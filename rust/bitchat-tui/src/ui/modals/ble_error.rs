//! BLE / LAN TransportErrorModal matching Python/Textual `ble_error.py` & `app.tcss`
//! with full mouse & keyboard parity, wrapped diagnostics, and unified buttons.

use _bitchat_core::connect::TransportKind;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph, Wrap};
use ratatui::Frame;

use crate::app::state::{AppState, TransportErrorModalState};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
    DIALOG_CONTENT_TO_ACTIONS_GAP,
};
use crate::ui::layout::{centered_fixed_rect, rect_contains};

pub fn render_transport_error_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    modal: &TransportErrorModalState,
) {
    let p = state.palette();
    state.hit_map.ble_error_buttons.clear();

    let popup = centered_fixed_rect(80, 20, area);
    f.render_widget(Clear, popup);

    let title_color = if modal.bluetooth_available && modal.central_active {
        p.dm_badge
    } else {
        p.error
    };

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.error_border))
        .padding(Padding::new(2, 2, 1, 1))
        .style(Style::default().bg(p.error_surface));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(2),
            Constraint::Min(6),
            Constraint::Length(DIALOG_CONTENT_TO_ACTIONS_GAP),
            Constraint::Length(3),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            modal.title.clone(),
            Style::default()
                .fg(title_color)
                .add_modifier(Modifier::BOLD),
        ))),
        chunks[0],
    );

    let mut lines = vec![Line::from(vec![
        Span::styled(
            "Details: ",
            Style::default().fg(p.error).add_modifier(Modifier::BOLD),
        ),
        Span::styled(
            modal.error_message.clone(),
            Style::default().fg(p.primary_text),
        ),
    ])];

    if let Some(ref det) = modal.details {
        lines.push(Line::raw(""));
        lines.push(Line::from(Span::styled(
            det.clone(),
            Style::default().fg(p.muted_text),
        )));
    }

    lines.push(Line::raw(""));
    let guidance = match modal.transport {
        TransportKind::Lan => {
            "Ensure Wi-Fi or Ethernet connectivity is active, verify firewall posture, then retry or switch transport."
        }
        _ => {
            "Ensure your Bluetooth adapter is enabled and permitted for this user, or switch to Wi-Fi/LAN or Offline Mode."
        }
    };
    lines.push(Line::from(Span::styled(
        guidance,
        Style::default().fg(p.muted_text),
    )));

    f.render_widget(Paragraph::new(lines).wrap(Wrap { trim: false }), chunks[1]);

    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.error_border))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.error_surface));
    let btn_area = footer_block.inner(chunks[3]);
    f.render_widget(footer_block, chunks[3]);

    let btn_state = |idx: usize| -> ButtonState {
        if idx == modal.selected_action {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = match modal.transport {
        TransportKind::Lan => [
            ButtonSpec::new("retry", "Retry LAN", ButtonKind::Contextual).with_state(btn_state(0)),
            ButtonSpec::new("switch", "Switch to BLE", ButtonKind::Primary)
                .with_state(btn_state(1)),
            ButtonSpec::new("offline", "Continue Offline", ButtonKind::Secondary)
                .with_state(btn_state(2)),
        ],
        _ => [
            ButtonSpec::new("retry", "Retry Adapter", ButtonKind::Contextual)
                .with_state(btn_state(0)),
            ButtonSpec::new("switch", "Continue Wi-Fi/LAN", ButtonKind::Primary)
                .with_state(btn_state(1)),
            ButtonSpec::new("offline", "Continue Offline", ButtonKind::Secondary)
                .with_state(btn_state(2)),
        ],
    };
    let hits = render_button_row(f, btn_area, &buttons, Alignment::Center, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row) && idx != modal.selected_action {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    for (idx, (rect, _)) in hits.into_iter().enumerate() {
        state.hit_map.ble_error_buttons.push((rect, idx));
    }
}
