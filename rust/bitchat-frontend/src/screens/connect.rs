//! Connect Screen — Transport Selection, Independent BLE/LAN Status & Direct Peer Connect.

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_panel, draw_text_input, Rect};
use crate::sanitize::sanitize_single_line;
use crate::theme::ThemePalette;

pub const CONNECT_OPTIONS: &[(&str, &str, &str)] = &[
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

pub fn render_connect(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );

    let card_w = area.w.saturating_sub(4).clamp(60, 86);
    let card_h = area.h.saturating_sub(2).clamp(20, 28);
    let card = area.centered(card_w, card_h);

    draw_panel(buf, card, theme.primary_surface, theme.border, None);
    let inner = card.inset(2, 1);
    if inner.w < 20 || inner.h < 14 {
        return;
    }

    let mut y = inner.y;
    buf.draw_str(
        inner.x,
        y,
        inner.w,
        "Select Connection Transport",
        Style::new(theme.accent, theme.primary_surface).bold(),
    );
    y += 1;
    buf.draw_str(
        inner.x,
        y,
        inner.w,
        "Establish mesh connection before entering chat",
        Style::new(theme.muted_text, theme.primary_surface),
    );
    y += 1;
    buf.draw_hline(
        inner.x,
        y,
        inner.w,
        '─',
        Style::new(theme.divider, theme.primary_surface),
    );
    y += 1;

    // Transport menu items
    for (idx, (_, label, desc)) in CONNECT_OPTIONS.iter().enumerate() {
        if y + 1 >= inner.y + inner.h.saturating_sub(6) {
            break;
        }
        let selected = !app.connect_input_focused && idx == app.connect_selected;
        if selected {
            buf.fill_rect(inner.x, y, inner.w, 2, theme.selection, theme.accent);
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(2),
                &format!("> {label}"),
                Style::new(theme.accent, theme.selection).bold(),
            );
            buf.draw_str(
                inner.x + 4,
                y + 1,
                inner.w.saturating_sub(5),
                &truncate_to_width(desc, inner.w.saturating_sub(5) as usize),
                Style::new(theme.secondary_text, theme.selection),
            );
        } else {
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(2),
                &format!("  {label}"),
                Style::new(theme.primary_text, theme.primary_surface),
            );
            buf.draw_str(
                inner.x + 4,
                y + 1,
                inner.w.saturating_sub(5),
                &truncate_to_width(desc, inner.w.saturating_sub(5) as usize),
                Style::new(theme.dim_text, theme.primary_surface),
            );
        }
        y += 2;
    }

    y += 1;
    // Independent BLE & LAN health lines (never couple BLE failure to LAN availability)
    let ble_summary = app.runtime.backend.telemetry.ble_summary();
    let ble_line = match ble_summary {
        Some(s) => format!("BLE: {} ({})", s.headline, s.roles_line),
        None => {
            let snap = app.runtime.ble_telemetry();
            format!(
                "BLE: {} (Central: {} | Peripheral: {})",
                snap.overall_ble_status, snap.central_status, snap.peripheral_status
            )
        }
    };
    let ble_fg = match ble_summary.map(|s| s.overall_state.as_str()) {
        Some("available") => theme.success,
        Some("partially_available") => theme.warning,
        Some("unavailable" | "disabled") => theme.error,
        _ => theme.muted_text,
    };
    if y < inner.y + inner.h.saturating_sub(5) {
        buf.draw_str(
            inner.x,
            y,
            inner.w,
            &truncate_to_width(&sanitize_single_line(&ble_line), inner.w as usize),
            Style::new(ble_fg, theme.primary_surface),
        );
        y += 1;
    }

    let lan_snap = app.runtime.lan_telemetry();
    let lan_line = if lan_snap.is_running {
        format!(
            "LAN: {} • IP {} • TCP :{} • Discovered: {} • Connected: {}",
            lan_snap.status_summary,
            if lan_snap.selected_ip.is_empty() {
                "pending"
            } else {
                &lan_snap.selected_ip
            },
            lan_snap.listening_port,
            lan_snap.discovered_peers_count,
            lan_snap.connected_peers_count,
        )
    } else {
        "LAN: Ready (Native Rust/Tokio UDP 41234 + TCP 41235)".to_string()
    };
    let lan_fg = if lan_snap.is_running {
        theme.success
    } else {
        theme.secondary_text
    };
    if y < inner.y + inner.h.saturating_sub(4) {
        buf.draw_str(
            inner.x,
            y,
            inner.w,
            &truncate_to_width(&sanitize_single_line(&lan_line), inner.w as usize),
            Style::new(lan_fg, theme.primary_surface),
        );
        y += 1;
    }

    // Optional direct target connect input (Tab toggles focus)
    if y + 3 <= inner.y + inner.h.saturating_sub(1) {
        let input_rect = Rect::new(inner.x, y, inner.w, 3);
        draw_text_input(
            buf,
            input_rect,
            &app.connect_target_input.value,
            app.connect_target_input.cursor,
            "Direct connect (Tab): host:port or BLE address...",
            app.connect_input_focused,
            theme,
        );
        y += 3;
    }

    // Status message or controls hint
    let footer_y = card.y + card.h - 2;
    let footer_text = if let Some(ref status) = app.connect_status_message {
        sanitize_single_line(status)
    } else {
        "↑/↓ or 1-4 select • Enter connect • Tab manual target • [C] Chat • Esc back".to_string()
    };
    buf.draw_str(
        inner.x,
        footer_y,
        inner.w,
        &truncate_to_width(&footer_text, inner.w as usize),
        Style::new(
            if app.connect_status_message.is_some() {
                theme.accent
            } else {
                theme.dim_text
            },
            theme.primary_surface,
        ),
    );
    let _ = y;
}
