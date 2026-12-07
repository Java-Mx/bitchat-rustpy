//! System Telemetry Screen — Layered Application, BLE (Clean Degraded Central-Only),
//! Wi-Fi/LAN Interfaces, Deduplicated Diagnostics, and Sanitized Export.

use _bitchat_core::lan::interfaces::enumerate_lan_interfaces_native;

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_button, draw_panel, draw_scrollbar, Rect};
use crate::sanitize::sanitize_single_line;
use crate::theme::ThemePalette;

pub fn render_telemetry(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );
    let outer = area.inset(1, 0);
    if outer.w < 42 || outer.h < 14 {
        return;
    }

    let (header, rest) = outer.split_top(2);
    let (body, footer) = rest.split_bottom(3);

    buf.draw_str(
        header.x + 1,
        header.y,
        36,
        "BitChat — System Telemetry",
        Style::new(theme.accent, theme.app_bg).bold(),
    );
    let health = app.runtime.backend.telemetry.compute_overall_health();
    let health_fg = match health {
        "healthy" => theme.success,
        "degraded" => theme.warning,
        _ => theme.error,
    };
    let rt_info = format!(
        "Health: {} • Uptime: {:.0}s • Native Rust (Zero Python)",
        health.to_ascii_uppercase(),
        app.runtime.backend.telemetry.uptime_seconds()
    );
    let avail_r = header.w.saturating_sub(38) as usize;
    if avail_r > 12 {
        let clipped = truncate_to_width(&rt_info, avail_r);
        let rx = header.x + header.w.saturating_sub(clipped.chars().count() as u16 + 1);
        buf.draw_str(
            rx,
            header.y,
            avail_r as u16,
            &clipped,
            Style::new(health_fg, theme.app_bg).bold(),
        );
    }
    buf.draw_hline(
        header.x,
        header.y + 1,
        header.w,
        '─',
        Style::new(theme.divider, theme.app_bg),
    );

    // Build structured telemetry lines so the screen scrolls smoothly on every terminal height
    let mut lines: Vec<(String, Style)> = Vec::new();
    let card_bg = theme.primary_surface;

    // --- Section 1: Application Status ---
    lines.push((
        "── Application Status ────────────────────────────────────────────────────────"
            .to_string(),
        Style::new(theme.accent, card_bg).bold(),
    ));
    lines.push((
        format!(
            "[✓] BitChat v{} • {} / {} • Native Rust Runtime (Zero CPython, Zero Ratatui)",
            _bitchat_core::core_version(),
            std::env::consts::OS,
            std::env::consts::ARCH
        ),
        Style::new(theme.primary_text, card_bg),
    ));
    lines.push((
        format!(
            "[✓] Active Transport: {} • Security Mode: {} • Health: {}",
            app.runtime.active_transport().as_str().to_uppercase(),
            app.runtime.committed_settings().security_mode,
            health
        ),
        Style::new(theme.secondary_text, card_bg),
    ));
    lines.push((
        format!(
            "[✓] Local Peer ID: {} • Fingerprint: {}…",
            app.runtime.identity.peer_id(),
            &app.runtime.identity.fingerprint()[..24]
        ),
        Style::new(theme.secondary_text, card_bg),
    ));
    lines.push((String::new(), Style::new(theme.primary_text, card_bg)));

    // --- Section 2: Bluetooth / BLE (Clean Degraded Central-Only Presentation) ---
    lines.push((
        "── Bluetooth / BLE ───────────────────────────────────────────────────────────"
            .to_string(),
        Style::new(theme.accent, card_bg).bold(),
    ));
    let ble_snap = app.runtime.ble_telemetry();
    let ble_sum = app.runtime.backend.telemetry.ble_summary();

    let (radio_line, roles_line, warn_opt, action_opt) = if let Some(s) = ble_sum {
        (
            format!(
                "[{}] {} • Adapter: {} ({})",
                if s.overall_state == "available" {
                    "✓"
                } else if s.degraded {
                    "!"
                } else {
                    "-"
                },
                s.headline,
                sanitize_single_line(&ble_snap.adapter_name),
                s.adapter_state
            ),
            format!("[✓] {}", s.roles_line),
            s.warning_message.clone(),
            s.recommended_action.clone(),
        )
    } else {
        (
            format!(
                "[-] BLE: {} • Adapter: {} ({})",
                ble_snap.overall_ble_status,
                sanitize_single_line(&ble_snap.adapter_name),
                ble_snap.adapter_state
            ),
            format!(
                "[-] Central: {}  |  Peripheral: {}",
                ble_snap.central_status, ble_snap.peripheral_status
            ),
            ble_snap.peripheral_error.clone(),
            None,
        )
    };
    lines.push((radio_line, Style::new(theme.primary_text, card_bg)));
    lines.push((roles_line, Style::new(theme.secondary_text, card_bg)));
    lines.push((
        format!(
            "[✓] Connected BLE peers: {} (Discovered: {}, MTU: {})",
            ble_snap.connected_central_count + ble_snap.connected_server_clients_count,
            ble_snap.discovered_peers_count,
            ble_snap.active_mtu
        ),
        Style::new(theme.secondary_text, card_bg),
    ));
    if let Some(w) = warn_opt {
        lines.push((
            format!("[!] {}", sanitize_single_line(&w)),
            Style::new(theme.warning, card_bg).bold(),
        ));
    }
    if let Some(act) = action_opt {
        lines.push((
            format!("    Recommended: {}", sanitize_single_line(&act)),
            Style::new(theme.muted_text, card_bg),
        ));
    }

    // Expandable technical details toggle (`D`)
    let toggle_label = if app.telemetry_show_details {
        "▾ Bluetooth technical details (press [D] to collapse)"
    } else {
        "▸ Bluetooth technical details (press [D] to expand)"
    };
    lines.push((
        toggle_label.to_string(),
        Style::new(theme.muted_text, card_bg).bold(),
    ));
    if app.telemetry_show_details {
        lines.push((
            format!("    Platform backend : {}", ble_snap.backend_name),
            Style::new(theme.dim_text, card_bg),
        ));
        lines.push((
            format!(
                "    BLE Central      : {} (supported={})",
                ble_snap.central_status, ble_snap.central_supported
            ),
            Style::new(theme.dim_text, card_bg),
        ));
        lines.push((
            format!(
                "    BLE Peripheral   : {} (supported={}, stage={})",
                ble_snap.peripheral_status,
                ble_snap.peripheral_supported,
                ble_snap.failed_stage.as_deref().unwrap_or("none")
            ),
            Style::new(theme.dim_text, card_bg),
        ));
        if let Some(code) = ble_snap.error_code {
            lines.push((
                format!(
                    "    Native Error Code: {code} (HRESULT: {})",
                    ble_snap.hresult.as_deref().unwrap_or("n/a")
                ),
                Style::new(theme.warning, card_bg),
            ));
        }
    }
    lines.push((String::new(), Style::new(theme.primary_text, card_bg)));

    // --- Section 3: Wi-Fi / Network & Native Tokio LAN ---
    lines.push((
        "── Wi-Fi / Network (Native Rust/Tokio LAN) ───────────────────────────────────"
            .to_string(),
        Style::new(theme.accent, card_bg).bold(),
    ));
    let lan = app.runtime.lan_telemetry();
    lines.push((
        format!(
            "[{}] LAN Engine: {} • TCP :{} (listening={}) • UDP :{} (broadcasting={})",
            if lan.is_running { "✓" } else { "-" },
            lan.status_summary,
            lan.listening_port,
            lan.tcp_listener_active,
            lan.discovery_port,
            lan.udp_broadcasting_active
        ),
        Style::new(
            if lan.is_running {
                theme.success
            } else {
                theme.secondary_text
            },
            card_bg,
        ),
    ));
    lines.push((
        format!(
            "[✓] Selected Interface: {} • IP: {} • Broadcast targets: {}",
            if lan.selected_interface.is_empty() {
                "Auto"
            } else {
                &lan.selected_interface
            },
            if lan.selected_ip.is_empty() {
                "n/a"
            } else {
                &lan.selected_ip
            },
            if lan.broadcast_targets.is_empty() {
                "none".to_string()
            } else {
                lan.broadcast_targets.join(", ")
            }
        ),
        Style::new(theme.secondary_text, card_bg),
    ));
    lines.push((
        format!(
            "[✓] LAN Counters: beacons={} • rx_datagrams={} • tcp_tx={} • tcp_rx={} • peers={}",
            lan.outbound_beacons_sent,
            lan.inbound_datagrams,
            lan.tcp_frames_sent,
            lan.tcp_frames_received,
            lan.connected_peers_count
        ),
        Style::new(theme.muted_text, card_bg),
    ));
    let active_ifaces: Vec<_> = enumerate_lan_interfaces_native()
        .into_iter()
        .filter(|i| i.is_up && !i.ipv4.is_loopback())
        .collect();
    for iface in active_ifaces.iter().take(4) {
        lines.push((
            format!(
                "    Interface: {} [{}] {}/{} {}",
                sanitize_single_line(&iface.name),
                if iface.is_virtual {
                    "Virtual"
                } else {
                    &iface.kind
                },
                iface.ipv4,
                iface
                    .prefix_len
                    .map(|p| p.to_string())
                    .unwrap_or_else(|| "?".to_string()),
                if iface.is_default_route {
                    "(default route)"
                } else {
                    ""
                }
            ),
            Style::new(theme.dim_text, card_bg),
        ));
    }
    lines.push((String::new(), Style::new(theme.primary_text, card_bg)));

    // --- Section 4: Deduplicated Diagnostics ---
    let diags = app.runtime.backend.telemetry.diagnostics_list();
    lines.push((
        format!(
            "── Deduplicated Diagnostics ({} record(s)) ────────────────────────────────────",
            diags.len()
        ),
        Style::new(theme.accent, card_bg).bold(),
    ));
    if diags.is_empty() {
        lines.push((
            "[✓] No warnings or errors recorded.".to_string(),
            Style::new(theme.success, card_bg),
        ));
    } else {
        for d in diags.iter().take(10) {
            let fg = match d.notification_severity.as_str() {
                "error" => theme.error,
                "warning" => theme.warning,
                _ => theme.muted_text,
            };
            lines.push((
                format!(
                    "[{} ×{}] {}: {}",
                    d.category.as_str(),
                    d.occurrence_count,
                    d.component.to_ascii_uppercase(),
                    sanitize_single_line(&d.summary)
                ),
                Style::new(fg, card_bg),
            ));
        }
    }

    // Draw scrollable telemetry panel
    draw_panel(
        buf,
        body,
        card_bg,
        theme.border,
        Some(("Live Native Telemetry (↑/↓ scroll)", theme.accent)),
    );
    let inner = body.inset(2, 1);
    let visible = inner.h as usize;
    let total = lines.len();
    let max_scroll = total.saturating_sub(visible);
    let scroll = app.telemetry_scroll.min(max_scroll);

    for (i, (text, style)) in lines.iter().skip(scroll).take(visible).enumerate() {
        buf.draw_str(
            inner.x,
            inner.y + i as u16,
            inner.w.saturating_sub(2),
            &truncate_to_width(text, inner.w.saturating_sub(2) as usize),
            *style,
        );
    }
    draw_scrollbar(
        buf,
        inner.x + inner.w - 1,
        inner.y,
        inner.h,
        total,
        visible,
        scroll,
        theme,
    );

    // Footer actions + export confirmation
    let btns = [
        ("Refresh [R]", true),
        ("Retry BLE [B]", false),
        ("Retry LAN [L]", false),
        ("Details [D]", false),
        ("Export [E]", false),
        ("Back [Esc]", false),
    ];
    let gap = 1u16;
    let btn_w = ((footer.w.saturating_sub(gap * (btns.len() as u16 - 1))) / btns.len() as u16)
        .clamp(10, 16);
    let total_w = btn_w * btns.len() as u16 + gap * (btns.len() as u16 - 1);
    let mut bx = footer.x + footer.w.saturating_sub(total_w) / 2;
    for (label, primary) in btns {
        draw_button(buf, bx, footer.y + 1, btn_w, label, false, primary, theme);
        bx = bx.saturating_add(btn_w + gap);
    }

    if let Some(ref msg) = app.telemetry_status_message {
        buf.draw_centered(
            footer.x,
            footer.y + 2,
            footer.w,
            &truncate_to_width(&sanitize_single_line(msg), footer.w as usize),
            Style::new(theme.success, theme.app_bg),
        );
    }
}
