//! Peers Screen — Live Peer Registry Table, Filtering, Direct Connect & Trust Controls.

use _bitchat_core::peers::{PeerLifecycleState, TrustState};

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_button, draw_panel, draw_scrollbar, draw_text_input, Rect};
use crate::sanitize::sanitize_single_line;
use crate::theme::{peer_identity_color, ThemePalette};

pub fn render_peers(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );

    let outer = area.inset(1, 0);
    if outer.w < 40 || outer.h < 14 {
        return;
    }

    let (top_bar, rest) = outer.split_top(2);
    let (table_area, footer_area) = rest.split_bottom(5);

    // Header
    buf.draw_str(
        top_bar.x + 1,
        top_bar.y,
        36,
        "BitChat — Peer Management",
        Style::new(theme.accent, theme.app_bg).bold(),
    );
    let filter_label = app
        .peers_transport_filter
        .as_deref()
        .map(|s| s.to_ascii_uppercase())
        .unwrap_or_else(|| "ALL".to_string());
    let local_info = format!(
        "Local: {} ({}) • Transport: {} • Filter [F]: {}",
        sanitize_single_line(&app.runtime.committed_settings().nickname),
        &app.runtime.identity.peer_id()[..8],
        app.runtime.active_transport().as_str().to_uppercase(),
        filter_label
    );
    let avail_r = top_bar.w.saturating_sub(38) as usize;
    if avail_r > 12 {
        let clipped = truncate_to_width(&local_info, avail_r);
        let rx = top_bar.x + top_bar.w.saturating_sub(clipped.chars().count() as u16 + 1);
        buf.draw_str(
            rx,
            top_bar.y,
            avail_r as u16,
            &clipped,
            Style::new(theme.muted_text, theme.app_bg),
        );
    }
    buf.draw_hline(
        top_bar.x,
        top_bar.y + 1,
        top_bar.w,
        '─',
        Style::new(theme.divider, theme.app_bg),
    );

    // Table panel
    draw_panel(
        buf,
        table_area,
        theme.primary_surface,
        theme.border,
        Some(("Discovered & Connected Peers", theme.accent)),
    );
    let inner = table_area.inset(1, 1);
    let peers = app
        .runtime
        .list_peers(app.peers_transport_filter.as_deref());

    if inner.h >= 3 && inner.w >= 30 {
        // Adaptive column widths
        let w = inner.w.saturating_sub(2) as usize;
        let col_name = (w * 18 / 100).clamp(10, 18);
        let col_addr = (w * 24 / 100).clamp(12, 24);
        let col_tr = 9usize;
        let col_state = (w * 20 / 100).clamp(12, 22);
        let col_fp = (w * 16 / 100).clamp(10, 16);
        let col_sig = w.saturating_sub(col_name + col_addr + col_tr + col_state + col_fp + 5);

        let hdr = format!(
            "{:<col_name$} {:<col_addr$} {:<col_tr$} {:<col_state$} {:<col_fp$} {}",
            "Peer Name",
            "Address / ID",
            "Transport",
            "Connection State",
            "Fingerprint",
            "Trust / Link"
        );
        buf.fill_rect(
            inner.x,
            inner.y,
            inner.w,
            1,
            theme.secondary_surface,
            theme.muted_text,
        );
        buf.draw_str(
            inner.x + 1,
            inner.y,
            inner.w.saturating_sub(2),
            &truncate_to_width(&hdr, w),
            Style::new(theme.muted_text, theme.secondary_surface).bold(),
        );

        let list_y = inner.y + 1;
        let visible_rows = inner.h.saturating_sub(1) as usize;

        if peers.is_empty() {
            let cy = list_y + visible_rows as u16 / 2;
            buf.draw_centered(
                inner.x,
                cy.saturating_sub(1),
                inner.w,
                "No BitChat peers discovered yet.",
                Style::new(theme.primary_text, theme.primary_surface).bold(),
            );
            buf.draw_centered(
                inner.x,
                cy,
                inner.w,
                "Ensure Bluetooth or LAN is active, press [R] to scan, or enter a peer address below.",
                Style::new(theme.muted_text, theme.primary_surface),
            );
        } else {
            let selected_idx = app.peers_selected.min(peers.len().saturating_sub(1));
            let scroll = selected_idx.saturating_sub(visible_rows.saturating_sub(1));

            for (i, p) in peers.iter().skip(scroll).take(visible_rows).enumerate() {
                let row_idx = scroll + i;
                let row_y = list_y + i as u16;
                let is_sel = row_idx == selected_idx && !app.peers_input_focused;
                let row_bg = if is_sel {
                    theme.selection
                } else if i % 2 == 1 {
                    theme.app_bg
                } else {
                    theme.primary_surface
                };
                buf.fill_rect(
                    inner.x,
                    row_y,
                    inner.w.saturating_sub(1),
                    1,
                    row_bg,
                    theme.primary_text,
                );

                let safe_name = sanitize_single_line(&p.nickname);
                let safe_addr = sanitize_single_line(&p.address);
                let tr = p.transport.to_ascii_uppercase();
                let st_label = match p.state {
                    PeerLifecycleState::Connected => "● Connected",
                    PeerLifecycleState::Authenticated => "● Authenticated",
                    PeerLifecycleState::Connecting => "◌ Connecting",
                    PeerLifecycleState::DiscoveredUnauthenticated => "○ Discovered",
                    PeerLifecycleState::Stale => "◌ Stale",
                    PeerLifecycleState::Disconnected => "× Disconnected",
                    PeerLifecycleState::Unavailable => "× Unavailable",
                    PeerLifecycleState::Blocked => "⊘ Blocked",
                };
                let fp_short = p
                    .fingerprint
                    .as_deref()
                    .map(|f| format!("{}…", &f[..f.len().min(10)]))
                    .unwrap_or_else(|| "Unauth".to_string());
                let sig = match (p.trust_state, p.rssi) {
                    (TrustState::Verified, Some(r)) => format!("✓ Verified ({r}dBm)"),
                    (TrustState::Verified, None) => "✓ Verified".to_string(),
                    (TrustState::TofuTrusted, Some(r)) => format!("TOFU ({r}dBm)"),
                    (TrustState::TofuTrusted, None) => "TOFU Trusted".to_string(),
                    (TrustState::Blocked, _) => "Blocked".to_string(),
                    (_, Some(r)) => format!("{r} dBm"),
                    _ => "Unverified".to_string(),
                };

                let line = format!(
                    "{:<col_name$} {:<col_addr$} {:<col_tr$} {:<col_state$} {:<col_fp$} {}",
                    truncate_to_width(&safe_name, col_name),
                    truncate_to_width(&safe_addr, col_addr),
                    truncate_to_width(&tr, col_tr),
                    truncate_to_width(st_label, col_state),
                    truncate_to_width(&fp_short, col_fp),
                    truncate_to_width(&sig, col_sig),
                );
                let row_fg = match p.state {
                    PeerLifecycleState::Connected | PeerLifecycleState::Authenticated => {
                        if is_sel {
                            theme.accent
                        } else {
                            peer_identity_color(&safe_name)
                        }
                    }
                    PeerLifecycleState::Blocked => theme.error,
                    _ if is_sel => theme.accent,
                    _ => theme.secondary_text,
                };
                buf.draw_str(
                    inner.x + 1,
                    row_y,
                    inner.w.saturating_sub(2),
                    &truncate_to_width(&line, w),
                    if is_sel {
                        Style::new(row_fg, row_bg).bold()
                    } else {
                        Style::new(row_fg, row_bg)
                    },
                );
            }

            draw_scrollbar(
                buf,
                inner.x + inner.w - 1,
                list_y,
                visible_rows as u16,
                peers.len(),
                visible_rows,
                scroll,
                theme,
            );
        }
    }

    // Footer: Manual Connect input + action buttons
    let input_rect = Rect::new(footer_area.x, footer_area.y, footer_area.w, 3);
    draw_text_input(
        buf,
        input_rect,
        &app.peers_connect_input.value,
        app.peers_connect_input.cursor,
        "Enter peer address (host:port or BLE addr) — Tab to focus, Enter to connect...",
        app.peers_input_focused,
        theme,
    );

    let btn_y = footer_area.y + 3;
    let buttons = [
        ("Connect [C]", true),
        ("Disconnect [D]", false),
        ("Refresh [R]", false),
        ("Chat [O]", false),
        ("Info [I]", false),
        ("Block [B]", false),
        ("Back [Esc]", false),
    ];
    let gap = 1u16;
    let btn_w = ((footer_area
        .w
        .saturating_sub(gap * (buttons.len() as u16 - 1)))
        / buttons.len() as u16)
        .clamp(9, 16);
    let mut bx = footer_area.x;
    for (label, primary) in buttons {
        if bx + btn_w <= footer_area.x + footer_area.w {
            draw_button(buf, bx, btn_y, btn_w, label, false, primary, theme);
        }
        bx = bx.saturating_add(btn_w + gap);
    }

    if let Some(ref msg) = app.peers_status_message {
        buf.draw_str(
            footer_area.x + 1,
            footer_area.y + 4,
            footer_area.w.saturating_sub(2),
            &truncate_to_width(
                &sanitize_single_line(msg),
                footer_area.w.saturating_sub(2) as usize,
            ),
            Style::new(theme.accent, theme.app_bg),
        );
    }
}
