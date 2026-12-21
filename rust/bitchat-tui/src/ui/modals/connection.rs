//! ConnectionModal matching Python/Textual Screenshot 1 (`connection.py`) with
//! dynamic text width calculation, hanging-indent wrapping, adaptive dialog
//! height, and automatic scroll-to-selection on compact terminals.

use ratatui::layout::{Alignment, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, ConnectionModalState};
use crate::ui::layout::{centered_fixed_rect, ensure_range_visible, wrap_text};

pub const CONN_OPTIONS: [(&str, &str, &str); 4] = [
    (
        "ble",
        "1. Bluetooth Low Energy (BLE)",
        "Direct peer-to-peer mesh using WinRT (Windows) or BlueZ (Linux)",
    ),
    (
        "lan",
        "2. Local Area Network (LAN / Wi-Fi)",
        "Subnet peer discovery via UDP broadcast and TCP transport",
    ),
    (
        "offline",
        "3. Offline Mode (Local Only)",
        "Local state only without radio transmissions",
    ),
    (
        "back",
        "4. Back to Dashboard",
        "Return to the BitChat dashboard",
    ),
];

pub fn render_connection_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    modal: &ConnectionModalState,
) {
    let p = state.palette();
    state.hit_map.conn_items.clear();

    // Compute preferred width dynamically so descriptions fit cleanly on standard terminals
    // and wrap gracefully on narrower viewports without clipping past dialog borders.
    let target_w = 76u16
        .min(area.width.saturating_sub(2))
        .max(24.min(area.width));
    let est_inner_w = target_w.saturating_sub(6).max(16) as usize;

    let mut lines: Vec<Line<'static>> = Vec::new();
    for seg in wrap_text("Select Connection Transport", est_inner_w) {
        lines.push(
            Line::from(Span::styled(
                seg,
                Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        );
    }
    for seg in wrap_text(
        "Establish mesh connection before entering chat",
        est_inner_w,
    ) {
        lines.push(
            Line::from(Span::styled(seg, Style::default().fg(p.muted_text)))
                .alignment(Alignment::Center),
        );
    }
    lines.push(Line::raw(""));

    let mut option_ranges: Vec<(usize, usize, usize)> = Vec::with_capacity(CONN_OPTIONS.len());
    let title_budget = est_inner_w.saturating_sub(2).max(12);
    let desc_budget = est_inner_w.saturating_sub(4).max(12);

    for (idx, (_, label, desc)) in CONN_OPTIONS.iter().enumerate() {
        let start_line = lines.len();
        let selected = idx == modal.selected_index;
        let title_style = if selected {
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD)
        } else {
            Style::default().fg(p.primary_text)
        };
        let desc_style = if selected {
            Style::default().fg(p.muted_text)
        } else {
            Style::default().fg(p.dim_text)
        };

        for (li, seg) in wrap_text(label, title_budget).into_iter().enumerate() {
            let prefix = if li == 0 {
                if selected {
                    "> "
                } else {
                    "  "
                }
            } else {
                "  "
            };
            lines.push(Line::from(Span::styled(
                format!("{prefix}{seg}"),
                title_style,
            )));
        }

        for seg in wrap_text(desc, desc_budget) {
            lines.push(Line::from(Span::styled(format!("    {seg}"), desc_style)));
        }

        let count = lines.len() - start_line;
        option_ranges.push((idx, start_line, count));
        lines.push(Line::raw(""));
    }

    let (status_text, status_style) = if modal.is_connecting {
        (
            format!(
                "⌁ {}",
                modal
                    .status_message
                    .as_deref()
                    .unwrap_or("Initializing transport...")
            ),
            Style::default().fg(p.warning).add_modifier(Modifier::BOLD),
        )
    } else if modal.is_error {
        (
            format!(
                "✕ {}",
                modal
                    .status_message
                    .as_deref()
                    .unwrap_or("Transport initialization failed.")
            ),
            Style::default().fg(p.error).add_modifier(Modifier::BOLD),
        )
    } else {
        (
            "↑/↓ or 1-4 to select • Enter to connect • Esc to return".to_string(),
            Style::default().fg(p.dim_text),
        )
    };
    for seg in wrap_text(&status_text, est_inner_w) {
        lines.push(Line::from(Span::styled(seg, status_style)).alignment(Alignment::Center));
    }

    // Size dialog height dynamically to hold all wrapped lines cleanly (+2 border +2 vertical padding)
    let needed_h = (lines.len() as u16).saturating_add(4);
    let popup = centered_fixed_rect(target_w, needed_h, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(2, 2, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    if inner.height < 4 || inner.width < 16 {
        return;
    }

    // Auto-scroll to keep the selected option visible on very short terminals
    let viewport_h = inner.height as usize;
    let max_scroll = lines.len().saturating_sub(viewport_h);
    let scroll = if let Some(&(_, start, count)) = option_ranges
        .iter()
        .find(|(idx, _, _)| *idx == modal.selected_index)
    {
        ensure_range_visible(0, start, count, viewport_h, max_scroll)
    } else {
        0
    };

    // Register exact visible multi-row mouse hitboxes for each option
    for (idx, start_line, line_count) in option_ranges {
        let end_line = start_line + line_count;
        if end_line <= scroll || start_line >= scroll + viewport_h {
            continue;
        }
        let vis_start = start_line.saturating_sub(scroll);
        let vis_end = end_line.saturating_sub(scroll).min(viewport_h);
        if vis_end > vis_start {
            state.hit_map.conn_items.push((
                Rect::new(
                    inner.x,
                    inner.y.saturating_add(vis_start as u16),
                    inner.width,
                    (vis_end - vis_start) as u16,
                ),
                idx,
            ));
        }
    }

    f.render_widget(
        Paragraph::new(lines)
            .scroll((scroll as u16, 0))
            .style(Style::default().bg(p.modal_bg)),
        inner,
    );
}
