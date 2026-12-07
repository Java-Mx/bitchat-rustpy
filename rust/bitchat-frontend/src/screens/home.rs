//! Home Screen & Central Dashboard — Visual parity with BitChat v0.4.2.

use crate::app::FrontendApp;
use crate::renderer::buffer::{CellBuffer, Style};
use crate::renderer::widgets::{draw_panel, Rect};
use crate::theme::{ThemePalette, WORDMARK_LINES};

pub const HOME_NAV_ITEMS: &[(&str, &str)] = &[
    ("connect", "Connect"),
    ("peers", "Peers"),
    ("settings", "Settings"),
    ("commands", "Commands"),
    ("telemetry", "System Telemetry"),
    ("quit", "Quit"),
];

pub fn render_home(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );

    // Centered terminal-native card matching v0.4.2 HomeScreen
    let card_w = area.w.saturating_sub(4).clamp(44, 64);
    let card_h = area.h.saturating_sub(2).clamp(18, 22);
    let card = area.centered(card_w, card_h);

    draw_panel(buf, card, theme.app_bg, theme.border, None);
    let inner = card.inset(2, 1);
    if inner.w < 10 || inner.h < 12 {
        return;
    }

    // 1. Centered geometric Unicode block wordmark in active theme logo_primary color
    let wordmark_style = Style::new(theme.logo_primary, theme.app_bg).bold();
    let mut y = inner.y + 1;
    for line in WORDMARK_LINES {
        if y < inner.y + inner.h {
            buf.draw_centered(inner.x, y, inner.w, line, wordmark_style);
        }
        y += 1;
    }

    // 2. Subtitle
    y += 1;
    let subtitle = format!(
        "Encrypted Peer-to-Peer Mesh • Decentralized • v{}",
        _bitchat_core::core_version()
    );
    if y < inner.y + inner.h {
        buf.draw_centered(
            inner.x,
            y,
            inner.w,
            &subtitle,
            Style::new(theme.muted_text, theme.app_bg),
        );
    }

    // 3. Vertical terminal-native navigation menu (moving '>' accent indicator)
    y += 2;
    let menu_x = inner.x + 2;
    for (idx, (_, label)) in HOME_NAV_ITEMS.iter().enumerate() {
        if y >= inner.y + inner.h.saturating_sub(2) {
            break;
        }
        let selected = idx == app.home_selected;
        if selected {
            let text = format!("> {label}");
            buf.draw_str(
                menu_x,
                y,
                inner.w.saturating_sub(4),
                &text,
                Style::new(theme.accent, theme.app_bg).bold(),
            );
        } else {
            let text = format!("  {label}");
            buf.draw_str(
                menu_x,
                y,
                inner.w.saturating_sub(4),
                &text,
                Style::new(theme.primary_text, theme.app_bg),
            );
        }
        y += 1;
    }

    // 4. Footer keyboard shortcut hint
    let hint_y = card.y + card.h.saturating_sub(3);
    if hint_y > y {
        buf.draw_centered(
            inner.x,
            hint_y,
            inner.w,
            "↑ / ↓ Navigate     Enter Select     [Q] Quit",
            Style::new(theme.muted_text, theme.app_bg),
        );
    }

    // Subtle prototype & live transport strip at very bottom of terminal
    if area.h >= 24 {
        let transport = app.runtime.active_transport().as_str().to_uppercase();
        let peers = app.runtime.connected_peer_count();
        let status = format!(
            "Native Rust UI (No Ratatui) • Transport: {transport} • Peers: {peers} • Theme: {} / {} • [F2] Theme",
            theme.base_theme_name, theme.accent_name
        );
        buf.draw_centered(
            area.x,
            area.y + area.h - 1,
            area.w,
            &status,
            Style::new(theme.dim_text, theme.app_bg),
        );
    }
}
