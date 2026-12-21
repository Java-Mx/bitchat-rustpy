//! Top application header matching `src/bitchat/tui/widgets/header.py`,
//! separated from the main chat body by a subtle full-width `p.divider` rule.

use _bitchat_core::connect::TransportKind;
use _bitchat_core::lan::LanTransportPhase;
use _bitchat_core::telemetry::sanitize_terminal_text;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::AppState;

pub fn render_header(f: &mut Frame<'_>, area: Rect, state: &AppState) {
    let p = state.palette();

    // Subtle full-width horizontal divider below header matching StatusBar's top divider
    let header_block = if area.height >= 2 {
        Block::default()
            .borders(Borders::BOTTOM)
            .border_style(Style::default().fg(p.divider))
            .padding(Padding::horizontal(1))
            .style(Style::default().bg(p.header_bg))
    } else {
        Block::default()
            .padding(Padding::horizontal(1))
            .style(Style::default().bg(p.header_bg))
    };
    let inner = header_block.inner(area);
    f.render_widget(header_block, area);

    if inner.height == 0 || inner.width < 12 {
        return;
    }

    let (transport_label, transport_color) = match state.active_transport {
        TransportKind::Bluetooth => ("Secure • BLE Mesh", p.dm_badge),
        TransportKind::Lan => ("Secure • LAN / Wi-Fi", p.accent),
        TransportKind::Offline => ("Local • Offline Mode", p.warning),
    };

    let connected = state.connected_peer_count();
    let (peer_text, peer_color) = if connected > 0 {
        let plural = if connected == 1 { "" } else { "s" };
        (format!("● {connected} peer{plural}"), p.success)
    } else if state.active_transport == TransportKind::Offline {
        ("○ Offline".to_string(), p.error)
    } else if state.active_transport == TransportKind::Lan
        && state.lan_telemetry.phase == LanTransportPhase::Error
    {
        ("● LAN Error".to_string(), p.error)
    } else if state.active_transport == TransportKind::Lan
        && state.lan_started
        && !state.lan_telemetry.has_usable_physical_interface
        && state.lan_telemetry.selected_reason == "no_usable_physical_ipv4_interface"
        && !state.lan_telemetry.tcp_bind_address.starts_with("127.")
    {
        ("○ No Network".to_string(), p.warning)
    } else if state.ble_started || state.lan_started {
        ("○ Scanning...".to_string(), p.accent)
    } else {
        ("○ Standby".to_string(), p.muted_text)
    };

    let clean_nick = sanitize_terminal_text(&state.nickname, false);
    let short_id: String = state.peer_id.chars().take(8).collect();
    let short_fp: String = state.fingerprint.chars().take(8).collect();
    let ident_text = if short_fp.is_empty() {
        format!("{clean_nick} [{short_id}]")
    } else {
        format!("{clean_nick} [{short_id} • {short_fp}…]")
    };

    let ident_width = (ident_text.chars().count() as u16).min(inner.width / 2);
    let chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Fill(1), Constraint::Length(ident_width)])
        .split(inner);

    let left_line = Line::from(vec![
        Span::styled(
            "● BitChat",
            Style::default()
                .fg(p.accent)
                .bg(p.header_bg)
                .add_modifier(Modifier::BOLD),
        ),
        Span::styled("  │  ", Style::default().fg(p.dim_text).bg(p.header_bg)),
        Span::styled(
            format!("v{}", state.version),
            Style::default().fg(p.dim_text).bg(p.header_bg),
        ),
        Span::styled("  │  ", Style::default().fg(p.dim_text).bg(p.header_bg)),
        Span::styled(
            transport_label,
            Style::default().fg(transport_color).bg(p.header_bg),
        ),
        Span::styled("  │  ", Style::default().fg(p.dim_text).bg(p.header_bg)),
        Span::styled(peer_text, Style::default().fg(peer_color).bg(p.header_bg)),
    ]);

    let right_line = Line::from(Span::styled(
        ident_text,
        Style::default().fg(p.muted_text).bg(p.header_bg),
    ));

    f.render_widget(Paragraph::new(left_line), chunks[0]);
    f.render_widget(
        Paragraph::new(right_line).alignment(Alignment::Right),
        chunks[1],
    );
}
