//! PeersScreen matching Python/Textual (`peers.py`) with consistent padding,
//! slate table header, subtle dark-blue selection, AND full mouse/keyboard parity
//! on the peer table, manual address input bar, and all 7 footer action buttons.

use _bitchat_core::connect::TransportKind;
use _bitchat_core::peers::PeerLifecycleState;
use _bitchat_core::telemetry::sanitize_terminal_text;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Position, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Cell, Padding, Paragraph, Row, Table};
use ratatui::Frame;

use crate::app::state::{AppState, PeersFocus};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
};
use crate::ui::layout::{ensure_range_visible, rect_contains, wrap_text};
use crate::ui::theme::peer_color;

pub const PEERS_BUTTON_IDS: [&str; 7] = [
    "connect",
    "disconnect",
    "refresh",
    "open_chat",
    "peer_info",
    "block",
    "back",
];

pub fn render_peers(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.peers_rows.clear();
    state.hit_map.peers_input_area = None;
    state.hit_map.peers_footer.clear();
    f.render_widget(Block::default().style(Style::default().bg(p.app_bg)), area);

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(2),
            Constraint::Min(6),
            Constraint::Length(3),
            Constraint::Length(3),
        ])
        .split(area);

    // 1. Compact Header with consistent horizontal padding (never flush to column 0)
    let transport_str = match state.active_transport {
        TransportKind::Bluetooth => "Bluetooth LE",
        TransportKind::Lan => "LAN / Wi-Fi",
        TransportKind::Offline => "Offline",
    };
    let short_id: String = state.peer_id.chars().take(12).collect();
    let header_block = Block::default()
        .borders(Borders::BOTTOM)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::horizontal(2))
        .style(Style::default().bg(p.header_bg));
    let header_inner = header_block.inner(chunks[0]);
    f.render_widget(header_block, chunks[0]);

    let header_cols = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Min(24), Constraint::Length(44)])
        .split(header_inner);
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "BitChat — Peer Management",
            Style::default()
                .fg(p.accent)
                .bg(p.header_bg)
                .add_modifier(Modifier::BOLD),
        ))),
        header_cols[0],
    );
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            format!(
                "Local: {} [{}] • {}",
                state.nickname, short_id, transport_str
            ),
            Style::default().fg(p.muted_text).bg(p.header_bg),
        )))
        .alignment(Alignment::Right),
        header_cols[1],
    );

    // 2. Peer Table or Honest Empty State with consistent 2-col outer margin
    let table_outer = Rect::new(
        chunks[1].x.saturating_add(2),
        chunks[1].y.saturating_add(1),
        chunks[1].width.saturating_sub(4),
        chunks[1].height.saturating_sub(1),
    );
    let table_block = Block::default()
        .title(
            Line::from(Span::styled(
                format!(" Peers ({}) ", state.peers.len()),
                Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        )
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(
            Style::default().fg(if state.peers_focus == PeersFocus::List {
                p.border_subtle
            } else {
                p.border
            }),
        )
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.app_bg));
    let table_inner = table_block.inner(table_outer);
    f.render_widget(table_block, table_outer);

    if state.peers.is_empty() {
        let empty_w = table_inner.width.saturating_sub(2).max(16) as usize;
        let mut empty_lines = vec![
            Line::raw(""),
            Line::from(Span::styled(
                "No nearby or connected peers yet.",
                Style::default()
                    .fg(p.primary_text)
                    .add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        ];
        let help_msg = if state.active_transport == TransportKind::Offline {
            "Currently in Offline Mode. Press Esc then Connect to start Bluetooth or LAN."
        } else {
            "Press R or click Refresh to scan, or click the address box below (or press M) to connect manually."
        };
        for seg in wrap_text(help_msg, empty_w) {
            empty_lines.push(
                Line::from(Span::styled(seg, Style::default().fg(p.muted_text)))
                    .alignment(Alignment::Center),
            );
        }
        if let Some(ref banner) = state.peers_status_banner {
            empty_lines.push(Line::raw(""));
            for seg in wrap_text(banner, empty_w) {
                empty_lines.push(
                    Line::from(Span::styled(seg, Style::default().fg(p.accent)))
                        .alignment(Alignment::Center),
                );
            }
        }
        f.render_widget(Paragraph::new(empty_lines), table_inner);
    } else {
        let visible_rows = table_inner.height.saturating_sub(1).max(1) as usize;
        let total_peers = state.peers.len();
        let clamped_sel = state.peers_selected.min(total_peers.saturating_sub(1));
        state.peers_selected = clamped_sel;
        let max_scroll = total_peers.saturating_sub(visible_rows);
        if state.peers_follow_focus {
            state.peers_scroll =
                ensure_range_visible(state.peers_scroll, clamped_sel, 1, visible_rows, max_scroll);
        } else if state.peers_scroll > max_scroll {
            state.peers_scroll = max_scroll;
        }
        let peer_skip = state.peers_scroll;

        let header_row = Row::new(vec![
            "Peer Name",
            "Address / ID",
            "Transport",
            "Connection State",
            "Fingerprint",
            "Signal / Link",
        ])
        .style(
            Style::default()
                .fg(p.table_header_fg)
                .bg(p.table_header_bg)
                .add_modifier(Modifier::BOLD),
        );

        let rows: Vec<Row<'static>> = state
            .peers
            .iter()
            .enumerate()
            .skip(peer_skip)
            .take(visible_rows)
            .enumerate()
            .map(|(vis_i, (idx, peer))| {
                let selected = idx == clamped_sel;
                let bg = if selected { p.selection } else { p.app_bg };

                let row_y = table_inner.y.saturating_add(1 + vis_i as u16);
                if row_y < table_inner.y + table_inner.height {
                    state
                        .hit_map
                        .peers_rows
                        .push((Rect::new(table_inner.x, row_y, table_inner.width, 1), idx));
                }

                let state_color = match peer.state {
                    PeerLifecycleState::Connected | PeerLifecycleState::Authenticated => p.success,
                    PeerLifecycleState::Connecting => p.warning,
                    PeerLifecycleState::Blocked => p.error,
                    _ => p.muted_text,
                };
                let state_label = match peer.state {
                    PeerLifecycleState::Connected => "● Connected (Noise XX)",
                    PeerLifecycleState::Authenticated => "● Authenticated",
                    PeerLifecycleState::Connecting => "⌁ Connecting",
                    PeerLifecycleState::DiscoveredUnauthenticated => "○ Discovered",
                    PeerLifecycleState::Stale => "○ Stale",
                    PeerLifecycleState::Disconnected => "○ Disconnected",
                    PeerLifecycleState::Unavailable => "✕ Unavailable",
                    PeerLifecycleState::Blocked => "⊘ Blocked",
                };
                let fp_short = peer
                    .fingerprint
                    .as_deref()
                    .map(|s| format!("{}…", &s[..s.len().min(12)]))
                    .unwrap_or_else(|| "Unverified".to_string());
                let sig = if let Some(rssi) = peer.rssi {
                    format!("{rssi} dBm")
                } else if peer.transport == "lan" {
                    "TCP/LAN".to_string()
                } else {
                    "Mesh".to_string()
                };
                let clean_nick = sanitize_terminal_text(&peer.nickname, false);
                let clean_addr = sanitize_terminal_text(&peer.address, false);
                let addr_or_id = peer
                    .peer_id
                    .as_deref()
                    .map(|pid| format!("{clean_addr} ({})", &pid[..pid.len().min(8)]))
                    .unwrap_or(clean_addr);

                let prefix = if selected { "▎ " } else { "  " };
                Row::new(vec![
                    Cell::from(format!("{prefix}{clean_nick}")).style(
                        Style::default()
                            .fg(peer_color(&clean_nick))
                            .bg(bg)
                            .add_modifier(Modifier::BOLD),
                    ),
                    Cell::from(addr_or_id).style(Style::default().fg(p.primary_text).bg(bg)),
                    Cell::from(peer.transport.to_uppercase())
                        .style(Style::default().fg(p.primary_text).bg(bg)),
                    Cell::from(state_label).style(Style::default().fg(state_color).bg(bg)),
                    Cell::from(fp_short).style(Style::default().fg(p.muted_text).bg(bg)),
                    Cell::from(sig).style(Style::default().fg(p.primary_text).bg(bg)),
                ])
            })
            .collect();

        let table = Table::new(
            rows,
            [
                Constraint::Percentage(18),
                Constraint::Percentage(24),
                Constraint::Percentage(10),
                Constraint::Percentage(22),
                Constraint::Percentage(14),
                Constraint::Percentage(12),
            ],
        )
        .header(header_row)
        .column_spacing(1)
        .style(Style::default().bg(p.app_bg));

        f.render_widget(table, table_inner);
    }

    // 3. Manual Address / ID Input Bar (clickable hitbox + Tab focusable)
    let input_outer = Rect::new(
        chunks[2].x.saturating_add(2),
        chunks[2].y,
        chunks[2].width.saturating_sub(4),
        chunks[2].height,
    );
    state.hit_map.peers_input_area = Some(input_outer);
    let input_focused = state.peers_input_focused || state.peers_focus == PeersFocus::ManualInput;
    let input_border = if input_focused {
        p.border_subtle
    } else {
        p.border
    };
    let input_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(input_border))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.input_bg));
    let input_inner = input_block.inner(input_outer);
    f.render_widget(input_block, input_outer);

    let input_line = if state.peers_manual_input.is_empty() {
        Line::from(Span::styled(
            "Manual address/ID (click or press M to type, e.g. 192.168.1.42:41235 or AA:BB:CC:DD:EE:FF)",
            Style::default().fg(p.dim_text),
        ))
    } else {
        Line::from(Span::styled(
            state.peers_manual_input.clone(),
            Style::default().fg(p.input_fg),
        ))
    };
    f.render_widget(Paragraph::new(input_line), input_inner);
    if input_focused && state.modal.is_none() {
        let cx = input_inner
            .x
            .saturating_add(state.peers_manual_input.chars().count() as u16)
            .min(
                input_inner
                    .x
                    .saturating_add(input_inner.width.saturating_sub(1)),
            );
        f.set_cursor_position(Position::new(cx, input_inner.y));
    }

    // 4. Unified Footer Actions — ALL 7 buttons wired with exact mouse hitboxes & keyboard focus
    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(2, 2, 1, 0))
        .style(Style::default().bg(p.header_bg));
    let footer_inner = footer_block.inner(chunks[3]);
    f.render_widget(footer_block, chunks[3]);

    let has_peers = !state.peers.is_empty();
    let btn_state = |idx: usize, id: &str, requires_peer: bool| -> ButtonState {
        if requires_peer && !has_peers {
            ButtonState::Disabled
        } else if state.is_button_recently_activated(id) {
            ButtonState::Activated
        } else if state.peers_focus == PeersFocus::Footer(idx) {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons =
        [
            ButtonSpec::new("connect", "Connect", ButtonKind::Primary)
                .with_state(btn_state(0, "connect", false)),
            ButtonSpec::new("disconnect", "Disconnect", ButtonKind::Secondary)
                .with_state(btn_state(1, "disconnect", true)),
            ButtonSpec::new("refresh", "Refresh", ButtonKind::Contextual)
                .with_state(btn_state(2, "refresh", false)),
            ButtonSpec::new("open_chat", "Open Chat", ButtonKind::Primary).with_state(btn_state(
                3,
                "open_chat",
                false,
            )),
            ButtonSpec::new("peer_info", "Peer Info", ButtonKind::Navigation)
                .with_state(btn_state(4, "peer_info", true)),
            ButtonSpec::new("block", "Block", ButtonKind::Destructive)
                .with_state(btn_state(5, "block", true)),
            ButtonSpec::new("back", "Back (Esc)", ButtonKind::Secondary)
                .with_state(btn_state(6, "back", false)),
        ];
    let hits = render_button_row(f, footer_inner, &buttons, Alignment::Center, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row)
                && buttons[idx].state != ButtonState::Disabled
                && state.peers_focus != PeersFocus::Footer(idx)
            {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    state.hit_map.peers_footer.extend(hits);
}
