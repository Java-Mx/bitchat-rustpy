//! Responsive PeerSidebar matching Python/Textual Screenshot 6 & `sidebar.py`
//! with zero clipped section headings and clean hanging-indent wrapping.

use _bitchat_core::connect::TransportKind;
use _bitchat_core::peers::PeerLifecycleState;
use _bitchat_core::telemetry::sanitize_terminal_text;
use ratatui::layout::{Alignment, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, ChatFocus};
use crate::ui::layout::{truncate_with_ellipsis, wrap_text};
use crate::ui::theme::peer_color;

pub fn render_peer_sidebar(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    let compact = state.effective_density() == "compact";
    state.hit_map.sidebar_area = Some(area);
    state.hit_map.sidebar_rows.clear();

    let title = match state.active_transport {
        TransportKind::Bluetooth => " Peers (BLE Mesh) ",
        TransportKind::Lan => " Peers (LAN / Wi-Fi) ",
        TransportKind::Offline => " Peers (Offline) ",
    };

    let border_color = if state.chat_focus == ChatFocus::Sidebar {
        p.border_subtle
    } else {
        p.border
    };

    let block = Block::default()
        .title(
            Line::from(Span::styled(
                title,
                Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        )
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(border_color))
        .padding(Padding::new(1, 1, 0, 0))
        .style(Style::default().bg(p.sidebar_bg));

    let inner = block.inner(area);
    f.render_widget(block, area);

    if inner.height < 4 || inner.width < 14 {
        return;
    }

    let mut lines: Vec<Line<'static>> = Vec::new();
    let max_w = inner.width as usize;

    // 1. Local Node Identity (full unclipped heading; concise fallback only on narrow viewports)
    let sidebar_focused = state.chat_focus == ChatFocus::Sidebar;
    let local_focused = sidebar_focused && state.sidebar_selected == 0;
    let card_bg = if local_focused {
        p.selection
    } else {
        p.sidebar_bg
    };

    let short_id: String = state.peer_id.chars().take(12).collect();
    let short_fp: String = state.fingerprint.chars().take(14).collect();
    let card_start_row = inner.y;

    let lead_bar = if local_focused { "▎" } else { "" };
    let lead_w = if local_focused { 1 } else { 0 };
    let local_heading = if max_w.saturating_sub(lead_w) >= "Local Node [#public]".len() {
        "Local Node [#public]"
    } else {
        "Local [#public]"
    };
    lines.push(Line::from(vec![
        Span::styled(lead_bar, Style::default().fg(p.accent).bg(card_bg)),
        Span::styled(
            local_heading.to_string(),
            Style::default()
                .fg(p.accent)
                .bg(card_bg)
                .add_modifier(Modifier::BOLD),
        ),
    ]));
    lines.push(Line::from(Span::styled(
        truncate_with_ellipsis(&sanitize_terminal_text(&state.nickname, false), max_w),
        Style::default()
            .fg(p.primary_text)
            .bg(card_bg)
            .add_modifier(Modifier::BOLD),
    )));
    lines.push(Line::from(vec![
        Span::styled("ID: ", Style::default().fg(p.muted_text).bg(card_bg)),
        Span::styled(
            truncate_with_ellipsis(&short_id, max_w.saturating_sub(4)),
            Style::default().fg(p.dim_text).bg(card_bg),
        ),
    ]));
    if !compact {
        lines.push(Line::from(vec![
            Span::styled("FP: ", Style::default().fg(p.muted_text).bg(card_bg)),
            Span::styled(
                truncate_with_ellipsis(&format!("{short_fp}…"), max_w.saturating_sub(4)),
                Style::default().fg(p.dim_text).bg(card_bg),
            ),
        ]));
    }
    let card_rows = lines.len() as u16;
    state.hit_map.sidebar_rows.push((
        Rect::new(
            inner.x,
            card_start_row,
            inner.width,
            card_rows.min(inner.height),
        ),
        0,
    ));

    lines.push(Line::raw(""));

    // 2. Connected Peers Section (never clip heading mid-word!)
    let connected: Vec<_> = state.connected_peers().into_iter().cloned().collect();
    let conn_heading = if max_w >= "Connected (Enter: Chat)".len() {
        "Connected (Enter: Chat)".to_string()
    } else {
        format!("Connected ({})", connected.len())
    };
    lines.push(Line::from(Span::styled(
        conn_heading,
        Style::default()
            .fg(p.muted_text)
            .add_modifier(Modifier::BOLD),
    )));

    let mut next_idx = 1usize;
    if connected.is_empty() {
        for seg in wrap_text("No peers connected", max_w.saturating_sub(2)) {
            lines.push(Line::from(Span::styled(
                format!("  {seg}"),
                Style::default().fg(p.dim_text),
            )));
        }
    } else {
        for peer in &connected {
            let row_idx = next_idx;
            next_idx += 1;
            let row_y = inner.y.saturating_add(lines.len() as u16);
            if row_y >= inner.y.saturating_add(inner.height) {
                break;
            }
            let is_sel = sidebar_focused && state.sidebar_selected == row_idx;
            let is_active_dm = peer.peer_id.as_deref() == Some(state.active_conversation.as_str());
            let row_bg = if is_sel || is_active_dm {
                p.selection
            } else {
                p.sidebar_bg
            };
            let clean_nick = sanitize_terminal_text(&peer.nickname, false);
            let p_color = peer_color(&clean_nick);
            let lead = if is_sel { "▎● " } else { "● " };
            let lead_len = lead.chars().count();
            lines.push(Line::from(vec![
                Span::styled(lead, Style::default().fg(p.success).bg(row_bg)),
                Span::styled(
                    truncate_with_ellipsis(&clean_nick, max_w.saturating_sub(lead_len)),
                    Style::default()
                        .fg(p_color)
                        .bg(row_bg)
                        .add_modifier(Modifier::BOLD),
                ),
            ]));
            if !compact {
                let sec = if peer.authenticated {
                    "Noise XX"
                } else {
                    "Pending"
                };
                let tr_tag = if peer.transport == "lan" {
                    "TCP"
                } else {
                    "BLE"
                };
                lines.push(Line::from(Span::styled(
                    truncate_with_ellipsis(&format!("  {tr_tag} • {sec}"), max_w),
                    Style::default().fg(p.dim_text).bg(row_bg),
                )));
            }
            let h = if compact { 1 } else { 2 };
            state
                .hit_map
                .sidebar_rows
                .push((Rect::new(inner.x, row_y, inner.width, h), row_idx));
        }
    }

    lines.push(Line::raw(""));

    // 3. Discovered Peers Section (full heading, clean wrapped empty state)
    let discovered: Vec<_> = state.discovered_peers().into_iter().cloned().collect();
    let disc_heading = if max_w >= "Discovered (Nearby)".len() {
        "Discovered (Nearby)".to_string()
    } else {
        format!("Discovered ({})", discovered.len())
    };
    lines.push(Line::from(Span::styled(
        disc_heading,
        Style::default()
            .fg(p.muted_text)
            .add_modifier(Modifier::BOLD),
    )));

    if discovered.is_empty() {
        let empty_hint = if state.active_transport == TransportKind::Offline {
            "Offline (no scan)"
        } else {
            "Scanning for BitChat peers..."
        };
        for seg in wrap_text(empty_hint, max_w.saturating_sub(2)) {
            lines.push(Line::from(Span::styled(
                format!("  {seg}"),
                Style::default().fg(p.dim_text),
            )));
        }
    } else {
        for peer in &discovered {
            let row_idx = next_idx;
            next_idx += 1;
            let row_y = inner.y.saturating_add(lines.len() as u16);
            if row_y >= inner.y.saturating_add(inner.height) {
                break;
            }
            let is_sel = sidebar_focused && state.sidebar_selected == row_idx;
            let row_bg = if is_sel { p.selection } else { p.sidebar_bg };
            let dot_color = match peer.state {
                PeerLifecycleState::Connecting => p.warning,
                PeerLifecycleState::Blocked => p.error,
                _ => p.muted_text,
            };
            let clean_nick = sanitize_terminal_text(&peer.nickname, false);
            let lead = if is_sel { "▎○ " } else { "○ " };
            let lead_len = lead.chars().count();
            lines.push(Line::from(vec![
                Span::styled(lead, Style::default().fg(dot_color).bg(row_bg)),
                Span::styled(
                    truncate_with_ellipsis(&clean_nick, max_w.saturating_sub(lead_len)),
                    Style::default().fg(p.secondary_text).bg(row_bg),
                ),
            ]));
            if !compact {
                let detail = if let Some(rssi) = peer.rssi {
                    format!("  {} • {} dBm", peer.transport.to_uppercase(), rssi)
                } else {
                    format!("  {}", peer.address)
                };
                lines.push(Line::from(Span::styled(
                    truncate_with_ellipsis(&detail, max_w),
                    Style::default().fg(p.dim_text).bg(row_bg),
                )));
            }
            let h = if compact { 1 } else { 2 };
            state
                .hit_map
                .sidebar_rows
                .push((Rect::new(inner.x, row_y, inner.width, h), row_idx));
        }
    }

    f.render_widget(
        Paragraph::new(lines).style(Style::default().bg(p.sidebar_bg)),
        inner,
    );
}
