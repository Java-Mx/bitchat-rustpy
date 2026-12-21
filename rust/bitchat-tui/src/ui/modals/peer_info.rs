//! PeerInfoModal matching Python/Textual (`peer_info.py`) with full mouse &
//! keyboard parity, clean wrapped fingerprints, and unified action buttons.

use _bitchat_core::peers::{PeerLifecycleState, TrustState};
use _bitchat_core::telemetry::sanitize_terminal_text;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph, Wrap};
use ratatui::Frame;

use crate::app::state::{AppState, PeerInfoModalState};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
    DIALOG_CONTENT_TO_ACTIONS_GAP,
};
use crate::ui::layout::{centered_fixed_rect, labeled_wrapped_lines, rect_contains};
use crate::ui::theme::peer_color;

pub fn render_peer_info_modal(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    modal: &PeerInfoModalState,
) {
    let p = state.palette();
    state.hit_map.peer_info_buttons.clear();

    let popup = centered_fixed_rect(82, 24, area);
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
            Constraint::Length(3),
        ])
        .split(inner);

    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "Peer Identity & Cryptographic Diagnostics",
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
        ))),
        chunks[0],
    );

    let peer = &modal.peer;
    let is_connected = matches!(
        peer.state,
        PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
    );
    let status_dot = if is_connected { "●" } else { "○" };
    let status_color = if is_connected { p.success } else { p.warning };
    let status_text = if is_connected && peer.authenticated {
        "Transport connected • Noise identity authenticated"
    } else if is_connected {
        "Transport connected • identity unverified"
    } else if peer.state == PeerLifecycleState::Blocked {
        "Blocked by user"
    } else {
        "Discovered Nearby"
    };

    let enc_text = if peer.authenticated {
        "Established; peer ID bound to Noise XX static key"
    } else {
        "Handshake Pending / Public"
    };
    let enc_color = if peer.authenticated {
        p.success
    } else {
        p.warning
    };

    let trust_label = match peer.trust_state {
        TrustState::Verified => "Verified (Pinned)",
        TrustState::TofuTrusted => "TOFU Trusted",
        TrustState::FingerprintMismatch => "FINGERPRINT MISMATCH",
        TrustState::Blocked => "Blocked",
        TrustState::Unverified => "Unverified",
    };

    let rssi_str = peer
        .rssi
        .map(|r| format!("{r} dBm"))
        .unwrap_or_else(|| "LAN / Mesh".to_string());
    let fp_str = peer
        .fingerprint
        .as_deref()
        .unwrap_or("Not available (Handshake pending)");
    let pid_str = peer.peer_id.as_deref().unwrap_or("Unknown");
    let content_w = chunks[1].width as usize;

    let safe_nick = sanitize_terminal_text(&peer.nickname, false);
    let safe_addr = sanitize_terminal_text(&peer.address, false);
    let safe_fp = sanitize_terminal_text(fp_str, false);
    let safe_pid = sanitize_terminal_text(pid_str, false);

    let mut lines = vec![
        Line::from(vec![
            Span::styled(
                safe_nick.clone(),
                Style::default()
                    .fg(peer_color(&safe_nick))
                    .add_modifier(Modifier::BOLD),
            ),
            Span::raw("   "),
            Span::styled(
                format!("{status_dot} {status_text}"),
                Style::default().fg(status_color),
            ),
        ]),
        Line::from(Span::styled(
            format!(
                "Transport: {} ({})  │  Signal: {}  │  Trust: {}",
                safe_addr,
                peer.transport.to_uppercase(),
                rssi_str,
                trust_label
            ),
            Style::default().fg(p.muted_text),
        )),
        Line::raw(""),
        Line::from(Span::styled(
            "Noise XX Protocol State",
            Style::default()
                .fg(p.muted_text)
                .add_modifier(Modifier::BOLD),
        )),
        Line::from(vec![
            Span::styled("  Session State  : ", Style::default().fg(p.dim_text)),
            Span::styled(
                enc_text,
                Style::default().fg(enc_color).add_modifier(Modifier::BOLD),
            ),
        ]),
        Line::from(vec![
            Span::styled("  Cipher Suite   : ", Style::default().fg(p.dim_text)),
            Span::styled(
                "ChaCha20-Poly1305 / SHA-256 / X25519",
                Style::default().fg(p.primary_text),
            ),
        ]),
        Line::from(vec![
            Span::styled("  Forward Secrecy: ", Style::default().fg(p.dim_text)),
            Span::styled(
                "Active (Ephemeral ECDH per-session keys)",
                Style::default().fg(p.primary_text),
            ),
        ]),
        Line::raw(""),
    ];
    lines.extend(labeled_wrapped_lines(
        "Fingerprint: ",
        14,
        &safe_fp,
        content_w,
        Style::default()
            .fg(p.muted_text)
            .add_modifier(Modifier::BOLD),
        Style::default().fg(p.accent),
    ));
    lines.extend(labeled_wrapped_lines(
        "Peer ID: ",
        14,
        &safe_pid,
        content_w,
        Style::default().fg(p.muted_text),
        Style::default().fg(p.primary_text),
    ));

    f.render_widget(Paragraph::new(lines).wrap(Wrap { trim: false }), chunks[1]);

    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let btn_area = footer_block.inner(chunks[3]);
    f.render_widget(footer_block, chunks[3]);

    let block_label = if peer.state == PeerLifecycleState::Blocked {
        "Unblock"
    } else {
        "Block"
    };
    let btn_state = |idx: usize| -> ButtonState {
        if idx == modal.selected_action {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("dm", "Direct Message", ButtonKind::Primary).with_state(btn_state(0)),
        ButtonSpec::new("verify", "Verify / Pin", ButtonKind::Contextual).with_state(btn_state(1)),
        ButtonSpec::new("block", block_label, ButtonKind::Destructive).with_state(btn_state(2)),
        ButtonSpec::new("close", "Close (Esc)", ButtonKind::Secondary).with_state(btn_state(3)),
    ];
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
        state.hit_map.peer_info_buttons.push((rect, idx));
    }
}
