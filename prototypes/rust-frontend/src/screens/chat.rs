//! Chat Screen — Header, Responsive Peer Sidebar, Scrollable Feed,
//! Slash Autocomplete Popup, and Flush Modern Composer (NO blue focus box).

use _bitchat_core::application::session::PUBLIC_CHANNEL;
use _bitchat_core::commands::get_suggestions_inner;
use _bitchat_core::peers::{PeerLifecycleState, TrustState};

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, wrap_text, CellBuffer, Style};
use crate::renderer::widgets::{draw_panel, draw_scrollbar, draw_text_input, Rect};
use crate::sanitize::{sanitize_single_line, sanitize_terminal_text};
use crate::theme::{peer_identity_color, ThemePalette};

pub fn render_chat(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );
    if area.w < 24 || area.h < 10 {
        return;
    }

    // 1. Top Header Bar (1 row) + Bottom Status Bar (1 row)
    let (header_rect, rest) = area.split_top(1);
    let (body_rect, status_rect) = rest.split_bottom(1);

    render_header(app, buf, header_rect, theme);

    // 2. Responsive Sidebar (>= 84 cols shows 28-col left sidebar; narrower hides it cleanly)
    let show_sidebar = app.chat_sidebar_visible && body_rect.w >= 84;
    let (sidebar_opt, chat_col) = if show_sidebar {
        let sb_w = if body_rect.w >= 115 { 30 } else { 26 };
        let (sb, right) = body_rect.split_left(sb_w);
        (Some(sb), right)
    } else {
        (None, body_rect)
    };

    if let Some(sb_rect) = sidebar_opt {
        render_sidebar(app, buf, sb_rect, theme);
    }

    // 3. Chat Column: Message Feed + Optional Autocomplete Overlay + Flush 3-row Composer
    let (feed_rect, composer_rect) = chat_col.split_bottom(3);
    render_message_feed(app, buf, feed_rect, theme);

    // Slash autocomplete popup anchored cleanly above composer
    if app.chat_autocomplete_open && app.chat_input.value.starts_with('/') {
        let mut suggestions = get_suggestions_inner(&app.chat_input.value);
        suggestions.truncate(6);
        if !suggestions.is_empty() && feed_rect.h >= 4 {
            let pop_h = (suggestions.len() as u16 + 2).min(feed_rect.h);
            let pop_rect = Rect::new(
                feed_rect.x + 1,
                feed_rect.y + feed_rect.h - pop_h,
                feed_rect.w.saturating_sub(2).min(68),
                pop_h,
            );
            draw_panel(
                buf,
                pop_rect,
                theme.elevated_surface,
                theme.border_subtle,
                Some(("Commands (Tab/Enter)", theme.accent)),
            );
            let inner = pop_rect.inset(1, 1);
            for (i, spec) in suggestions.iter().take(inner.h as usize).enumerate() {
                let row_y = inner.y + i as u16;
                let selected = i == app.chat_autocomplete_idx;
                let row_bg = if selected {
                    theme.selection
                } else {
                    theme.elevated_surface
                };
                buf.fill_rect(inner.x, row_y, inner.w, 1, row_bg, theme.primary_text);
                let line = format!("{:<16} {}", spec.usage, spec.description);
                let clipped = truncate_to_width(&line, inner.w as usize);
                buf.draw_str(
                    inner.x,
                    row_y,
                    inner.w,
                    &clipped,
                    Style::new(
                        if selected {
                            theme.accent
                        } else {
                            theme.secondary_text
                        },
                        row_bg,
                    ),
                );
            }
        }
    }

    // Flush modern composer (no garish blue focus ring, clear caret)
    let placeholder = if app.runtime.active_conversation() == PUBLIC_CHANNEL {
        "Message #public or type / for commands..."
    } else {
        "Send encrypted Noise XX DM or type / for commands..."
    };
    draw_text_input(
        buf,
        composer_rect,
        &app.chat_input.value,
        app.chat_input.cursor,
        placeholder,
        !app.chat_sidebar_focused,
        theme,
    );

    render_status_bar(app, buf, status_rect, theme);
}

fn render_header(app: &FrontendApp, buf: &mut CellBuffer, rect: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        rect.x,
        rect.y,
        rect.w,
        1,
        theme.header_bg,
        theme.primary_text,
    );

    let transport = match app.runtime.active_transport() {
        _bitchat_core::connect::TransportKind::Bluetooth => "Secure • BLE Mesh",
        _bitchat_core::connect::TransportKind::Lan => "Secure • LAN Mesh",
        _bitchat_core::connect::TransportKind::Offline => "Offline • Local Only",
    };
    let peer_count = app.runtime.connected_peer_count();
    let status = if peer_count > 0 {
        format!(
            "● {peer_count} peer{}",
            if peer_count == 1 { "" } else { "s" }
        )
    } else if app.runtime.active_transport() == _bitchat_core::connect::TransportKind::Offline {
        "○ Offline".to_string()
    } else {
        "○ Scanning...".to_string()
    };

    let mut x = rect.x + 1;
    x += buf.draw_str(
        x,
        rect.y,
        12,
        "● BitChat",
        Style::new(theme.accent, theme.header_bg).bold(),
    );
    x += 1;
    let ver = format!("v{}", _bitchat_core::core_version());
    x += buf.draw_str(
        x,
        rect.y,
        10,
        &ver,
        Style::new(theme.dim_text, theme.header_bg),
    );
    x += 2;
    x += buf.draw_str(
        x,
        rect.y,
        24,
        transport,
        Style::new(theme.secondary_text, theme.header_bg),
    );
    x += 2;
    let status_fg = if peer_count > 0 {
        theme.success
    } else {
        theme.warning
    };
    x += buf.draw_str(
        x,
        rect.y,
        20,
        &status,
        Style::new(status_fg, theme.header_bg).bold(),
    );

    // Right-aligned local identity summary
    let nick = sanitize_single_line(&app.runtime.committed_settings().nickname);
    let pid = app.runtime.identity.peer_id();
    let fp = app.runtime.identity.fingerprint();
    let identity_str = format!(
        "{nick} [{} • {}...]",
        &pid[..8.min(pid.len())],
        &fp[..10.min(fp.len())]
    );
    let avail_right = rect.w.saturating_sub(x.saturating_sub(rect.x) + 2) as usize;
    if avail_right >= 12 {
        let clipped = truncate_to_width(&identity_str, avail_right);
        let rx = rect.x + rect.w.saturating_sub(clipped.chars().count() as u16 + 1);
        buf.draw_str(
            rx,
            rect.y,
            avail_right as u16,
            &clipped,
            Style::new(theme.muted_text, theme.header_bg),
        );
    }
}

fn render_sidebar(app: &FrontendApp, buf: &mut CellBuffer, rect: Rect, theme: &ThemePalette) {
    let title = match app.runtime.active_transport() {
        _bitchat_core::connect::TransportKind::Lan => "Peers (LAN / Wi-Fi)",
        _bitchat_core::connect::TransportKind::Bluetooth => "Peers (BLE Mesh)",
        _bitchat_core::connect::TransportKind::Offline => "Peers (Offline)",
    };
    let border_fg = if app.chat_sidebar_focused {
        theme.accent
    } else {
        theme.border
    };
    draw_panel(
        buf,
        rect,
        theme.sidebar_bg,
        border_fg,
        Some((title, theme.accent)),
    );
    let inner = rect.inset(1, 1);
    if inner.w < 10 || inner.h < 8 {
        return;
    }

    let mut y = inner.y;
    let nick = sanitize_single_line(&app.runtime.committed_settings().nickname);
    let pid = app.runtime.identity.peer_id();
    let fp = app.runtime.identity.fingerprint();

    // Local Node / #public card
    let pub_active = app.runtime.active_conversation() == PUBLIC_CHANNEL;
    let pub_bg = if pub_active {
        theme.selection
    } else {
        theme.primary_surface
    };
    buf.fill_rect(
        inner.x,
        y,
        inner.w,
        4.min(inner.h),
        pub_bg,
        theme.primary_text,
    );
    buf.draw_str(
        inner.x + 1,
        y,
        inner.w.saturating_sub(2),
        if pub_active {
            "> #public (Active)"
        } else {
            "  #public (Broadcast)"
        },
        Style::new(
            if pub_active {
                theme.accent
            } else {
                theme.primary_text
            },
            pub_bg,
        )
        .bold(),
    );
    y += 1;
    let self_color = peer_identity_color(&nick);
    buf.draw_str(
        inner.x + 1,
        y,
        inner.w.saturating_sub(2),
        &truncate_to_width(&nick, inner.w.saturating_sub(2) as usize),
        Style::new(self_color, pub_bg).bold(),
    );
    y += 1;
    buf.draw_str(
        inner.x + 1,
        y,
        inner.w.saturating_sub(2),
        &format!("ID: {}", &pid[..12.min(pid.len())]),
        Style::new(theme.muted_text, pub_bg),
    );
    y += 1;
    buf.draw_str(
        inner.x + 1,
        y,
        inner.w.saturating_sub(2),
        &format!("FP: {}...", &fp[..12.min(fp.len())]),
        Style::new(theme.dim_text, pub_bg),
    );
    y += 2;

    let peers = app.runtime.list_peers(None);
    let connected: Vec<_> = peers
        .iter()
        .filter(|p| {
            matches!(
                p.state,
                PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
            )
        })
        .collect();
    let discovered: Vec<_> = peers
        .iter()
        .filter(|p| {
            !matches!(
                p.state,
                PeerLifecycleState::Connected
                    | PeerLifecycleState::Authenticated
                    | PeerLifecycleState::Blocked
            )
        })
        .collect();

    if y < inner.y + inner.h {
        buf.draw_str(
            inner.x,
            y,
            inner.w,
            &format!("Connected ({})", connected.len()),
            Style::new(theme.muted_text, theme.sidebar_bg).bold(),
        );
        y += 1;
    }

    if connected.is_empty() {
        if y < inner.y + inner.h {
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(1),
                "No encrypted peers yet",
                Style::new(theme.dim_text, theme.sidebar_bg),
            );
            y += 1;
        }
    } else {
        for (idx, p) in connected.iter().enumerate() {
            if y >= inner.y + inner.h.saturating_sub(3) {
                break;
            }
            let pid_str = p.peer_id.as_deref().unwrap_or(&p.address);
            let is_active = app
                .runtime
                .active_conversation()
                .eq_ignore_ascii_case(pid_str);
            let is_cursor = app.chat_sidebar_focused && app.chat_sidebar_idx == idx + 1;
            let row_bg = if is_cursor {
                theme.focus_surface
            } else if is_active {
                theme.selection
            } else {
                theme.sidebar_bg
            };
            buf.fill_rect(inner.x, y, inner.w, 1, row_bg, theme.primary_text);
            let badge = match p.trust_state {
                TrustState::Verified => "✓",
                TrustState::FingerprintMismatch => "!",
                _ => "●",
            };
            let badge_fg = match p.trust_state {
                TrustState::Verified => theme.success,
                TrustState::FingerprintMismatch => theme.error,
                _ => theme.accent,
            };
            let clean_nick = sanitize_single_line(&p.nickname);
            buf.draw_str(
                inner.x + 1,
                y,
                2,
                badge,
                Style::new(badge_fg, row_bg).bold(),
            );
            buf.draw_str(
                inner.x + 3,
                y,
                inner.w.saturating_sub(4),
                &truncate_to_width(&clean_nick, inner.w.saturating_sub(4) as usize),
                Style::new(
                    if is_active {
                        theme.accent
                    } else {
                        peer_identity_color(&clean_nick)
                    },
                    row_bg,
                ),
            );
            y += 1;
        }
    }

    y += 1;
    if y < inner.y + inner.h {
        buf.draw_str(
            inner.x,
            y,
            inner.w,
            &format!("Discovered ({})", discovered.len()),
            Style::new(theme.muted_text, theme.sidebar_bg).bold(),
        );
        y += 1;
    }

    if discovered.is_empty() {
        if y < inner.y + inner.h {
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(1),
                "Scanning nearby...",
                Style::new(theme.dim_text, theme.sidebar_bg),
            );
        }
    } else {
        for p in discovered {
            if y >= inner.y + inner.h {
                break;
            }
            let clean_nick = sanitize_single_line(&p.nickname);
            let line = format!("○ {clean_nick} ({})", p.transport.to_ascii_uppercase());
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(2),
                &truncate_to_width(&line, inner.w.saturating_sub(2) as usize),
                Style::new(theme.muted_text, theme.sidebar_bg),
            );
            y += 1;
        }
    }
}

fn render_message_feed(app: &FrontendApp, buf: &mut CellBuffer, rect: Rect, theme: &ThemePalette) {
    let conv = app.runtime.active_conversation();
    let title = if conv == PUBLIC_CHANNEL {
        "#public • Mesh Broadcast".to_string()
    } else {
        let name = sanitize_single_line(&app.runtime.display_name_for_peer(conv));
        let noise_st = app
            .runtime
            .protocol
            .get_session_state(conv)
            .unwrap_or_else(|| "pending".to_string());
        format!("@{name} • Noise XX ({noise_st})")
    };

    draw_panel(
        buf,
        rect,
        theme.app_bg,
        theme.border,
        Some((&title, theme.accent)),
    );
    let inner = rect.inset(1, 1);
    if inner.w < 8 || inner.h < 2 {
        return;
    }

    let msgs = app.runtime.messages_for(conv);
    let cfg = app.runtime.committed_settings();
    let compact = cfg.density.eq_ignore_ascii_case("compact");
    let show_ts = cfg.show_timestamps;
    let text_w = inner.w.saturating_sub(2) as usize;

    // Build flattened display rows for smooth scrolling
    let mut rows: Vec<(String, Style)> = Vec::new();
    if msgs.is_empty() {
        rows.push((
            format!("Welcome to BitChat {conv} (Native Rust Frontend • Noise XX E2EE)."),
            Style::new(theme.muted_text, theme.app_bg),
        ));
        rows.push((
            "Type a message below, use @peer <msg> for encrypted DMs, or /help for commands."
                .to_string(),
            Style::new(theme.dim_text, theme.app_bg),
        ));
    } else {
        for m in &msgs {
            let safe_sender = sanitize_single_line(&m.sender_name);
            let safe_body = sanitize_terminal_text(&m.content);
            let ts_prefix = if show_ts {
                format_hhmm(m.timestamp)
            } else {
                String::new()
            };

            if m.is_system {
                let prefix = if ts_prefix.is_empty() {
                    "• ".to_string()
                } else {
                    format!("[{ts_prefix}] • ")
                };
                for line in wrap_text(&format!("{prefix}{safe_body}"), text_w) {
                    rows.push((line, Style::new(theme.muted_text, theme.app_bg)));
                }
            } else {
                let lock = if m.is_encrypted { "🔒 " } else { "" };
                let header = if ts_prefix.is_empty() {
                    format!("{lock}{safe_sender}:")
                } else {
                    format!("[{ts_prefix}] {lock}{safe_sender}:")
                };
                let sender_fg = if m.is_local {
                    theme.accent
                } else {
                    peer_identity_color(&safe_sender)
                };
                if compact {
                    let combined = format!("{header} {safe_body}");
                    for (idx, line) in wrap_text(&combined, text_w).into_iter().enumerate() {
                        rows.push((
                            line,
                            if idx == 0 {
                                Style::new(sender_fg, theme.app_bg)
                            } else {
                                Style::new(theme.primary_text, theme.app_bg)
                            },
                        ));
                    }
                } else {
                    rows.push((header, Style::new(sender_fg, theme.app_bg).bold()));
                    for line in wrap_text(&safe_body, text_w.saturating_sub(2).max(8)) {
                        rows.push((
                            format!("  {line}"),
                            Style::new(theme.primary_text, theme.app_bg),
                        ));
                    }
                    rows.push((String::new(), Style::new(theme.primary_text, theme.app_bg)));
                }
            }
        }
    }

    let visible = inner.h as usize;
    let total = rows.len();
    let max_scroll = total.saturating_sub(visible);
    let scroll_from_bottom = app.chat_scroll.min(max_scroll);
    let start_idx = max_scroll.saturating_sub(scroll_from_bottom);

    for (i, (line, st)) in rows.iter().skip(start_idx).take(visible).enumerate() {
        buf.draw_str(
            inner.x,
            inner.y + i as u16,
            inner.w.saturating_sub(1),
            line,
            *st,
        );
    }

    draw_scrollbar(
        buf,
        inner.x + inner.w - 1,
        inner.y,
        inner.h,
        total,
        visible,
        start_idx,
        theme,
    );
}

fn render_status_bar(app: &FrontendApp, buf: &mut CellBuffer, rect: Rect, theme: &ThemePalette) {
    buf.fill_rect(rect.x, rect.y, rect.w, 1, theme.header_bg, theme.muted_text);
    let left = format!(
        " {} • {} ",
        app.runtime.active_conversation(),
        if app.runtime.active_conversation() == PUBLIC_CHANNEL {
            "Broadcast"
        } else {
            "Noise XX E2EE"
        }
    );
    buf.draw_str(
        rect.x,
        rect.y,
        36,
        &left,
        Style::new(theme.accent, theme.header_bg).bold(),
    );
    let hints = "F1 Help • F2 Theme • F3 Settings • F4 Peers • PgUp/Dn Scroll • Esc Home";
    let avail = rect.w.saturating_sub(36) as usize;
    if avail >= 10 {
        let clipped = truncate_to_width(hints, avail);
        let hx = rect.x + rect.w.saturating_sub(clipped.chars().count() as u16 + 1);
        buf.draw_str(
            hx,
            rect.y,
            avail as u16,
            &clipped,
            Style::new(theme.dim_text, theme.header_bg),
        );
    }
}

fn format_hhmm(epoch_secs: f64) -> String {
    let total_secs = (epoch_secs.max(0.0) as u64) % 86_400;
    let h = total_secs / 3600;
    let m = (total_secs % 3600) / 60;
    format!("{h:02}:{m:02}")
}
