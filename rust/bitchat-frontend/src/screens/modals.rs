//! Modal Overlays: Quick Theme Editor (F2), Peer Info (i), Help (F1), and Quit Confirmation.

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_button, draw_panel, draw_radio_row, Rect};
use crate::sanitize::sanitize_single_line;
use crate::screens::settings::{ACCENT_OPTIONS, BASE_THEME_OPTIONS};
use crate::screens::ModalKind;
use crate::theme::ThemePalette;

pub fn render_modal(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    match &app.modal {
        ModalKind::None => {}
        ModalKind::QuickTheme { selected_row } => {
            let rect = area.centered(area.w.saturating_sub(6).clamp(44, 60), 17);
            draw_panel(
                buf,
                rect,
                theme.elevated_surface,
                theme.accent,
                Some(("Quick Theme & Appearance Editor [F2]", theme.accent)),
            );
            let inner = rect.inset(2, 1);
            let draft = app.runtime.backend.settings.draft();
            let mut y = inner.y;

            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Base Theme:",
                Style::new(theme.muted_text, theme.elevated_surface).bold(),
            );
            y += 1;
            for (i, (id, label)) in BASE_THEME_OPTIONS.iter().enumerate() {
                draw_radio_row(
                    buf,
                    inner.x,
                    y,
                    inner.w,
                    label,
                    draft.base_theme.eq_ignore_ascii_case(id),
                    *selected_row == i,
                    theme,
                );
                y += 1;
            }
            y += 1;
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Accent Color:",
                Style::new(theme.muted_text, theme.elevated_surface).bold(),
            );
            y += 1;
            for (i, (id, label)) in ACCENT_OPTIONS.iter().enumerate() {
                draw_radio_row(
                    buf,
                    inner.x,
                    y,
                    inner.w,
                    label,
                    draft.accent.eq_ignore_ascii_case(id),
                    *selected_row == i + BASE_THEME_OPTIONS.len(),
                    theme,
                );
                y += 1;
            }
            y += 1;
            if y < inner.y + inner.h {
                buf.draw_centered(
                    inner.x,
                    y,
                    inner.w,
                    "↑/↓ Select • Enter Apply & Save • Esc Close",
                    Style::new(theme.dim_text, theme.elevated_surface),
                );
            }
        }
        ModalKind::PeerInfo { peer_query } => {
            let rect = area.centered(area.w.saturating_sub(6).clamp(48, 72), 14);
            draw_panel(
                buf,
                rect,
                theme.elevated_surface,
                theme.accent,
                Some(("Peer Security & Identity Inspection", theme.accent)),
            );
            let inner = rect.inset(2, 1);
            let mut y = inner.y;

            let peer = app.runtime.list_peers(None).into_iter().find(|p| {
                p.address.eq_ignore_ascii_case(peer_query)
                    || p.peer_id
                        .as_deref()
                        .is_some_and(|id| id.eq_ignore_ascii_case(peer_query))
                    || p.nickname.eq_ignore_ascii_case(peer_query)
            });

            if let Some(p) = peer {
                let noise_st = p
                    .peer_id
                    .as_deref()
                    .and_then(|id| app.runtime.protocol.get_session_state(id))
                    .unwrap_or_else(|| "none".to_string());
                let rows = [
                    format!("Nickname    : {}", sanitize_single_line(&p.nickname)),
                    format!("Address     : {}", sanitize_single_line(&p.address)),
                    format!(
                        "Peer ID     : {}",
                        p.peer_id.as_deref().unwrap_or("unassigned")
                    ),
                    format!("Transport   : {}", p.transport.to_ascii_uppercase()),
                    format!("Lifecycle   : {}", p.state.as_str()),
                    format!("Trust State : {}", p.trust_state.as_str()),
                    format!("Noise XX    : {noise_st}"),
                    format!(
                        "Fingerprint : {}",
                        p.fingerprint.as_deref().unwrap_or("unauthenticated")
                    ),
                ];
                for r in rows {
                    if y < inner.y + inner.h.saturating_sub(2) {
                        buf.draw_str(
                            inner.x,
                            y,
                            inner.w,
                            &truncate_to_width(&r, inner.w as usize),
                            Style::new(theme.secondary_text, theme.elevated_surface),
                        );
                        y += 1;
                    }
                }
            } else {
                buf.draw_str(
                    inner.x,
                    y,
                    inner.w,
                    &format!(
                        "No peer record found for '{}'.",
                        sanitize_single_line(peer_query)
                    ),
                    Style::new(theme.warning, theme.elevated_surface),
                );
            }
            buf.draw_centered(
                inner.x,
                rect.y + rect.h - 2,
                inner.w,
                "Press Esc or Enter to close",
                Style::new(theme.dim_text, theme.elevated_surface),
            );
        }
        ModalKind::Help => {
            let rect = area.centered(area.w.saturating_sub(6).clamp(48, 66), 16);
            draw_panel(
                buf,
                rect,
                theme.elevated_surface,
                theme.accent,
                Some(("BitChat Quick Help [F1]", theme.accent)),
            );
            let inner = rect.inset(2, 1);
            let lines = [
                "F1       Toggle Quick Help",
                "F2       Quick Theme Editor (Midnight / Platinum Black + 5 Accents)",
                "F3       Open Settings & Configuration",
                "F4       Open Peer Management",
                "Ctrl+L   Clear active chat history",
                "Ctrl+Q   Coordinated 7-phase Quit",
                "Esc      Return to previous screen / Home",
                "/help    Open complete Commands & Shortcuts reference",
                "@peer    Send Noise XX encrypted direct message",
            ];
            for (i, line) in lines.iter().enumerate() {
                if inner.y + i as u16 >= rect.y + rect.h - 2 {
                    break;
                }
                buf.draw_str(
                    inner.x,
                    inner.y + i as u16,
                    inner.w,
                    &truncate_to_width(line, inner.w as usize),
                    Style::new(theme.secondary_text, theme.elevated_surface),
                );
            }
            buf.draw_centered(
                inner.x,
                rect.y + rect.h - 2,
                inner.w,
                "Press Esc or F1 to close",
                Style::new(theme.dim_text, theme.elevated_surface),
            );
        }
        ModalKind::QuitConfirm { selected_yes } => {
            let rect = area.centered(area.w.saturating_sub(6).clamp(42, 54), 10);
            draw_panel(
                buf,
                rect,
                theme.elevated_surface,
                theme.warning,
                Some(("Quit BitChat?", theme.warning)),
            );
            let inner = rect.inset(2, 1);
            buf.draw_centered(
                inner.x,
                inner.y + 1,
                inner.w,
                "Shut down transports, zeroize keys, and exit?",
                Style::new(theme.primary_text, theme.elevated_surface),
            );
            let btn_y = inner.y + 4;
            let total_w = 28u16;
            let bx = inner.x + inner.w.saturating_sub(total_w) / 2;
            draw_button(buf, bx, btn_y, 12, "Quit [Y]", *selected_yes, true, theme);
            draw_button(
                buf,
                bx + 16,
                btn_y,
                12,
                "Cancel [N]",
                !*selected_yes,
                false,
                theme,
            );
        }
    }
}
