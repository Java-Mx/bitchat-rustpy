//! Settings Screen — Full v0.4.2 Two-Pane Redesign, 8 Categories,
//! Base Theme (Midnight Dark + Platinum Black), 5 Accents with Live Preview,
//! Fixed Centered `Save | Cancel | Reset` Footer, and Authoritative Rust Save State.

use _bitchat_core::lan::interfaces::enumerate_lan_interfaces_native;
use _bitchat_core::settings::SaveState;

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_button, draw_panel, draw_radio_row, draw_text_input, Rect};
use crate::sanitize::sanitize_single_line;
use crate::theme::ThemePalette;

pub const SETTINGS_CATEGORIES: &[(&str, &str)] = &[
    ("general", "General"),
    ("security", "Security & Privacy"),
    ("bluetooth", "Bluetooth"),
    ("network", "Network & Connectivity"),
    ("messaging", "Messaging"),
    ("appearance", "Appearance"),
    ("about", "About & Diagnostics"),
    ("performance", "Performance"),
];

pub const BASE_THEME_OPTIONS: &[(&str, &str)] = &[
    ("midnight", "Midnight Dark (Default)"),
    ("platinum_black", "Platinum Black (Pure OLED #000000)"),
];

pub const ACCENT_OPTIONS: &[(&str, &str)] = &[
    ("blue", "Midnight Blue (Default)"),
    ("cyan", "Cyber Cyan"),
    ("emerald", "Terminal Emerald"),
    ("purple", "Amethyst Purple"),
    ("platinum", "Platinum Neutral"),
];

pub const DENSITY_OPTIONS: &[(&str, &str)] = &[
    ("comfortable", "Comfortable (Standard line spacing)"),
    ("compact", "Compact (Tight spacing for small terminals)"),
];

pub const TRANSPORT_OPTIONS: &[(&str, &str)] = &[
    ("bluetooth", "Bluetooth Low Energy (BLE)"),
    ("lan", "LAN / Wi-Fi Network"),
    ("offline", "Offline Mode (Local Only)"),
];

pub const SECURITY_OPTIONS: &[(&str, &str)] = &[
    ("normal", "Normal (Persistent identity.json + Noise XX)"),
    ("maximum", "Maximum (Ephemeral identity per launch)"),
];

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SettingsFocus {
    Categories,
    Content,
    Footer(usize), // 0 = Save, 1 = Cancel, 2 = Reset
}

pub fn render_settings(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
    buf.fill_rect(
        area.x,
        area.y,
        area.w,
        area.h,
        theme.app_bg,
        theme.primary_text,
    );

    // Centered bordered frame matching v0.4.2 SettingsScreen screenshots
    let frame_w = area.w.saturating_sub(4).clamp(68, 114);
    let frame_h = area.h.saturating_sub(2).clamp(22, 36);
    let frame = area.centered(frame_w, frame_h);
    draw_panel(buf, frame, theme.app_bg, theme.border, None);

    let inner = frame.inset(2, 1);
    if inner.w < 40 || inner.h < 16 {
        return;
    }

    // 1. Top Header row
    let (header_rect, rest) = inner.split_top(2);
    let (body_rect, footer_rect) = rest.split_bottom(4);

    let (_, cat_label) = SETTINGS_CATEGORIES
        .get(app.settings_category)
        .copied()
        .unwrap_or(("general", "General"));

    buf.draw_str(
        header_rect.x,
        header_rect.y,
        40,
        "BitChat Settings & Configuration",
        Style::new(theme.accent, theme.app_bg).bold(),
    );
    let right_cat = format!("Category: {cat_label}");
    let rx = header_rect.x + header_rect.w.saturating_sub(right_cat.len() as u16);
    buf.draw_str(
        rx,
        header_rect.y,
        10,
        "Category: ",
        Style::new(theme.accent, theme.app_bg).bold(),
    );
    buf.draw_str(
        rx + 10,
        header_rect.y,
        right_cat.len() as u16,
        cat_label,
        Style::new(theme.muted_text, theme.app_bg),
    );
    buf.draw_hline(
        header_rect.x,
        header_rect.y + 1,
        header_rect.w,
        '─',
        Style::new(theme.divider, theme.app_bg),
    );

    // 2. Two-pane Body: Left CATEGORIES sidebar + Right scrollable detail card
    let sidebar_w = if body_rect.w >= 86 { 26 } else { 22 };
    let (sb_rect, detail_outer) = body_rect.split_left(sidebar_w);
    let detail_rect = Rect::new(
        detail_outer.x + 1,
        detail_outer.y,
        detail_outer.w.saturating_sub(1),
        detail_outer.h,
    );

    render_category_sidebar(app, buf, sb_rect, theme);
    render_category_detail(app, buf, detail_rect, theme);

    // 3. Fixed Centered Footer: Save | Cancel | Reset + Authoritative Rust save-state indicator
    buf.draw_hline(
        footer_rect.x,
        footer_rect.y,
        footer_rect.w,
        '─',
        Style::new(theme.divider, theme.app_bg),
    );

    let btn_w = 12u16;
    let gap = 2u16;
    let total_btn_w = btn_w * 3 + gap * 2;
    let start_x = footer_rect.x + footer_rect.w.saturating_sub(total_btn_w) / 2;
    let btn_y = footer_rect.y + 1;

    draw_button(
        buf,
        start_x,
        btn_y,
        btn_w,
        "Save",
        app.settings_focus == SettingsFocus::Footer(0),
        true,
        theme,
    );
    draw_button(
        buf,
        start_x + btn_w + gap,
        btn_y,
        btn_w,
        "Cancel",
        app.settings_focus == SettingsFocus::Footer(1),
        false,
        theme,
    );
    draw_button(
        buf,
        start_x + (btn_w + gap) * 2,
        btn_y,
        btn_w,
        "Reset",
        app.settings_focus == SettingsFocus::Footer(2),
        false,
        theme,
    );

    // Authoritative Rust SaveState indicator centered cleanly below buttons
    let save_state = app.runtime.backend.settings.save_state_enum();
    let label = if let Some(err) = app.runtime.backend.settings.last_error_inner() {
        format!(
            "{} — {}",
            save_state.display_label(),
            sanitize_single_line(err)
        )
    } else {
        save_state.display_label().to_string()
    };
    let ind_fg = match save_state {
        SaveState::AllChangesSaved => theme.success,
        SaveState::UnsavedChanges => theme.warning,
        SaveState::SavingChanges => theme.accent,
        SaveState::ValidationError | SaveState::SaveFailed => theme.error,
    };
    buf.draw_centered(
        footer_rect.x,
        footer_rect.y + 3,
        footer_rect.w,
        &truncate_to_width(&label, footer_rect.w as usize),
        Style::new(ind_fg, theme.app_bg).bold(),
    );
}

fn render_category_sidebar(
    app: &FrontendApp,
    buf: &mut CellBuffer,
    rect: Rect,
    theme: &ThemePalette,
) {
    buf.fill_rect(
        rect.x,
        rect.y,
        rect.w,
        rect.h,
        theme.sidebar_bg,
        theme.primary_text,
    );
    buf.draw_vline(
        rect.x + rect.w - 1,
        rect.y,
        rect.h,
        '│',
        Style::new(theme.divider, theme.sidebar_bg),
    );
    let w = rect.w.saturating_sub(2);
    buf.draw_str(
        rect.x + 1,
        rect.y,
        w,
        "CATEGORIES",
        Style::new(theme.muted_text, theme.sidebar_bg).bold(),
    );

    let focused_cat = app.settings_focus == SettingsFocus::Categories;
    for (idx, (_, label)) in SETTINGS_CATEGORIES.iter().enumerate() {
        let y = rect.y + 2 + idx as u16;
        if y >= rect.y + rect.h {
            break;
        }
        let selected = idx == app.settings_category;
        let row_bg = if selected && focused_cat {
            theme.focus_surface
        } else if selected {
            theme.selection
        } else {
            theme.sidebar_bg
        };
        let fg = if selected {
            theme.accent
        } else {
            theme.secondary_text
        };
        buf.fill_rect(rect.x, y, rect.w.saturating_sub(1), 1, row_bg, fg);
        let text = if selected {
            format!("> {label}")
        } else {
            format!("  {label}")
        };
        buf.draw_str(
            rect.x + 1,
            y,
            w,
            &truncate_to_width(&text, w as usize),
            if selected {
                Style::new(fg, row_bg).bold()
            } else {
                Style::new(fg, row_bg)
            },
        );
    }

    // Small navigation hint at bottom of sidebar
    if rect.h >= 14 {
        buf.draw_str(
            rect.x + 1,
            rect.y + rect.h - 2,
            w,
            "Tab: Switch Pane",
            Style::new(theme.dim_text, theme.sidebar_bg),
        );
        buf.draw_str(
            rect.x + 1,
            rect.y + rect.h - 1,
            w,
            "Ctrl+S: Save • Esc",
            Style::new(theme.dim_text, theme.sidebar_bg),
        );
    }
}

fn render_category_detail(
    app: &FrontendApp,
    buf: &mut CellBuffer,
    rect: Rect,
    theme: &ThemePalette,
) {
    let content_focused = app.settings_focus == SettingsFocus::Content;
    let border_fg = if content_focused {
        theme.border_subtle
    } else {
        theme.border
    };
    draw_panel(buf, rect, theme.primary_surface, border_fg, None);
    let inner = rect.inset(2, 1);
    if inner.w < 20 || inner.h < 10 {
        return;
    }

    let draft = app.runtime.backend.settings.draft();
    let idx = app.settings_field_idx;
    let mut y = inner.y;

    match app.settings_category {
        // 0: General
        0 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "General Configuration",
                "Core identity, transport selection, and mesh forwarding limits.",
                theme,
            );
            // Field 0: Nickname
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Local Nickname (visible to mesh peers, max 32 chars):",
                Style::new(theme.primary_text, theme.primary_surface),
            );
            y += 1;
            draw_text_input(
                buf,
                Rect::new(inner.x, y, inner.w, 3),
                &app.settings_nick_input.value,
                app.settings_nick_input.cursor,
                "Anonymous",
                content_focused && idx == 0,
                theme,
            );
            y += 4;

            // Field 1: Default Transport
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Default Transport Medium (Left/Right or Enter to change):",
                Style::new(theme.primary_text, theme.primary_surface),
            );
            y += 1;
            for (t_id, t_label) in TRANSPORT_OPTIONS {
                if y < inner.y + inner.h.saturating_sub(3) {
                    draw_radio_row(
                        buf,
                        inner.x,
                        y,
                        inner.w,
                        t_label,
                        draft.transport.eq_ignore_ascii_case(t_id),
                        content_focused && idx == 1 && draft.transport.eq_ignore_ascii_case(t_id),
                        theme,
                    );
                    y += 1;
                }
            }
            y += 1;

            // Field 2: Max Mesh Relay Hops
            if y + 1 < inner.y + inner.h {
                let hops_focused = content_focused && idx == 2;
                let row_bg = if hops_focused {
                    theme.focus_surface
                } else {
                    theme.primary_surface
                };
                buf.fill_rect(inner.x, y, inner.w, 1, row_bg, theme.primary_text);
                let hops_text =
                    format!("Max Mesh Relay Hops (TTL 1–7):   ◀  {}  ▶", draft.max_hops);
                buf.draw_str(
                    inner.x + 1,
                    y,
                    inner.w.saturating_sub(2),
                    &hops_text,
                    Style::new(
                        if hops_focused {
                            theme.accent
                        } else {
                            theme.primary_text
                        },
                        row_bg,
                    )
                    .bold(),
                );
            }
        }

        // 1: Security & Privacy
        1 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Security & Privacy",
                "Noise XX encryption, identity persistence mode, and trusted contacts.",
                theme,
            );
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Identity Security Mode (Left/Right or Enter to toggle):",
                Style::new(theme.primary_text, theme.primary_surface),
            );
            y += 1;
            for (s_id, s_label) in SECURITY_OPTIONS {
                if y < inner.y + inner.h.saturating_sub(4) {
                    draw_radio_row(
                        buf,
                        inner.x,
                        y,
                        inner.w,
                        s_label,
                        draft.security_mode.eq_ignore_ascii_case(s_id),
                        content_focused
                            && idx == 0
                            && draft.security_mode.eq_ignore_ascii_case(s_id),
                        theme,
                    );
                    y += 1;
                }
            }
            y += 1;
            let info_lines = [
                format!("Local Peer ID    : {}", app.runtime.identity.peer_id()),
                format!(
                    "Fingerprint      : {}…",
                    &app.runtime.identity.fingerprint()[..32]
                ),
                format!(
                    "Identity Mode    : {}",
                    if app.runtime.identity.is_ephemeral() {
                        "Ephemeral (in-memory only)"
                    } else {
                        "Persisted (~/.bitchat/identity.json)"
                    }
                ),
                format!(
                    "Trusted Contacts : {} verified peer(s)",
                    draft.contacts.len()
                ),
                "Cipher Suite     : Noise_XX_25519_ChaChaPoly_SHA256 (Rust native)".to_string(),
            ];
            for line in info_lines {
                if y < inner.y + inner.h {
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &truncate_to_width(&line, inner.w as usize),
                        Style::new(theme.secondary_text, theme.primary_surface),
                    );
                    y += 1;
                }
            }
        }

        // 2: Bluetooth
        2 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Bluetooth Low Energy (BLE)",
                "Native OS BLE adapter status, independent Central/Peripheral roles.",
                theme,
            );
            let snap = app.runtime.ble_telemetry();
            let lines = [
                ("Platform Backend", snap.backend_name.clone(), theme.accent),
                (
                    "Adapter Name",
                    sanitize_single_line(&snap.adapter_name),
                    theme.primary_text,
                ),
                (
                    "Radio State",
                    snap.adapter_state.clone(),
                    theme.secondary_text,
                ),
                ("BLE Central", snap.central_status.clone(), theme.success),
                (
                    "BLE Peripheral",
                    snap.peripheral_status.clone(),
                    if snap.peripheral_failed {
                        theme.warning
                    } else {
                        theme.secondary_text
                    },
                ),
                (
                    "Overall Status",
                    snap.overall_ble_status.clone(),
                    theme.primary_text,
                ),
                (
                    "Active MTU",
                    format!("{} bytes", snap.active_mtu),
                    theme.muted_text,
                ),
            ];
            for (k, v, fg) in lines {
                if y < inner.y + inner.h.saturating_sub(2) {
                    let row = format!("{k:<18}: {v}");
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &truncate_to_width(&row, inner.w as usize),
                        Style::new(fg, theme.primary_surface),
                    );
                    y += 1;
                }
            }
            if let Some(summary) = app.runtime.backend.telemetry.ble_summary() {
                if let Some(ref warn) = summary.warning_message {
                    y += 1;
                    if y < inner.y + inner.h {
                        buf.draw_str(
                            inner.x,
                            y,
                            inner.w,
                            &truncate_to_width(&format!("[!] {warn}"), inner.w as usize),
                            Style::new(theme.warning, theme.primary_surface),
                        );
                    }
                }
            }
        }

        // 3: Network & Connectivity
        3 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Network & Connectivity (Native Tokio LAN)",
                "Authoritative UDP subnet discovery and framed TCP peer transport ports.",
                theme,
            );
            let port_rows = [
                (
                    0usize,
                    "UDP Discovery Port (1024–65535)",
                    draft.lan_discovery_port,
                ),
                (
                    1usize,
                    "TCP Transport Port (1024–65535)",
                    draft.lan_tcp_port,
                ),
            ];
            for (f_idx, label, port) in port_rows {
                if y < inner.y + inner.h.saturating_sub(4) {
                    let focused = content_focused && idx == f_idx;
                    let bg = if focused {
                        theme.focus_surface
                    } else {
                        theme.primary_surface
                    };
                    buf.fill_rect(inner.x, y, inner.w, 1, bg, theme.primary_text);
                    let line = format!("{label:<34}:  ◀  {port}  ▶");
                    buf.draw_str(
                        inner.x + 1,
                        y,
                        inner.w.saturating_sub(2),
                        &truncate_to_width(&line, inner.w.saturating_sub(2) as usize),
                        Style::new(
                            if focused {
                                theme.accent
                            } else {
                                theme.primary_text
                            },
                            bg,
                        ),
                    );
                    y += 2;
                }
            }
            let ifaces = enumerate_lan_interfaces_native();
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Active OS IPv4 Interfaces:",
                Style::new(theme.muted_text, theme.primary_surface).bold(),
            );
            y += 1;
            for iface in ifaces
                .into_iter()
                .filter(|i| i.is_up && !i.ipv4.is_loopback())
                .take(5)
            {
                if y < inner.y + inner.h {
                    let kind = if iface.is_virtual {
                        "Virtual"
                    } else {
                        &iface.kind
                    };
                    let line = format!(
                        "  • {} ({}) — {}/{}",
                        sanitize_single_line(&iface.name),
                        kind,
                        iface.ipv4,
                        iface
                            .prefix_len
                            .map(|p| p.to_string())
                            .unwrap_or_else(|| "?".to_string())
                    );
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &truncate_to_width(&line, inner.w as usize),
                        Style::new(theme.secondary_text, theme.primary_surface),
                    );
                    y += 1;
                }
            }
        }

        // 4: Messaging
        4 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Messaging & Shortcuts",
                "Timestamp rendering, packet pacing, and validated keybindings.",
                theme,
            );
            let ts_focused = content_focused && idx == 0;
            draw_radio_row(
                buf,
                inner.x,
                y,
                inner.w,
                &format!(
                    "Show Message Timestamps: {}",
                    if draft.show_timestamps {
                        "Enabled"
                    } else {
                        "Disabled"
                    }
                ),
                draft.show_timestamps,
                ts_focused,
                theme,
            );
            y += 2;
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Configured Global Keybindings:",
                Style::new(theme.muted_text, theme.primary_surface).bold(),
            );
            y += 1;
            for (action, key) in &draft.keybindings {
                if y < inner.y + inner.h {
                    let line = format!("  {:<18} ->  {}", action, key.to_ascii_uppercase());
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &line,
                        Style::new(theme.secondary_text, theme.primary_surface),
                    );
                    y += 1;
                }
            }
        }

        // 5: Appearance (Midnight Dark + Platinum Black + 5 Accents + Density — LIVE PREVIEW!)
        5 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Appearance & Theme",
                "Customize message density, base theme (Midnight / Platinum Black), and accent color.",
                theme,
            );
            // Field 0: Message Density
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Message Density (Left/Right or Enter):",
                Style::new(theme.primary_text, theme.primary_surface),
            );
            y += 1;
            for (d_id, d_label) in DENSITY_OPTIONS {
                if y < inner.y + inner.h {
                    let sel = draft.density.eq_ignore_ascii_case(d_id);
                    draw_radio_row(
                        buf,
                        inner.x,
                        y,
                        inner.w,
                        d_label,
                        sel,
                        content_focused && idx == 0 && sel,
                        theme,
                    );
                    y += 1;
                }
            }
            y += 1;

            // Field 1: Base Theme (Midnight Dark / Platinum Black)
            buf.draw_str(
                inner.x,
                y,
                inner.w,
                "Base Theme (Live Preview):",
                Style::new(theme.primary_text, theme.primary_surface),
            );
            y += 1;
            for (b_id, b_label) in BASE_THEME_OPTIONS {
                if y < inner.y + inner.h {
                    let sel = draft.base_theme.eq_ignore_ascii_case(b_id);
                    draw_radio_row(
                        buf,
                        inner.x,
                        y,
                        inner.w,
                        b_label,
                        sel,
                        content_focused && idx == 1 && sel,
                        theme,
                    );
                    y += 1;
                }
            }
            y += 1;

            // Field 2: Accent Color (5 accents)
            if y < inner.y + inner.h {
                buf.draw_str(
                    inner.x,
                    y,
                    inner.w,
                    "Theme Accent Color (Live Preview):",
                    Style::new(theme.primary_text, theme.primary_surface),
                );
                y += 1;
            }
            for (a_id, a_label) in ACCENT_OPTIONS {
                if y < inner.y + inner.h {
                    let sel = draft.accent.eq_ignore_ascii_case(a_id);
                    draw_radio_row(
                        buf,
                        inner.x,
                        y,
                        inner.w,
                        a_label,
                        sel,
                        content_focused && idx == 2 && sel,
                        theme,
                    );
                    y += 1;
                }
            }
        }

        // 6: About & Diagnostics
        6 => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "About & Diagnostics",
                "Pure-Rust native application stack and privacy-preserving diagnostics.",
                theme,
            );
            let dbg_focused = content_focused && idx == 0;
            draw_radio_row(
                buf,
                inner.x,
                y,
                inner.w,
                &format!(
                    "Debug Logging (Redacted): {}",
                    if draft.debug { "Enabled" } else { "Disabled" }
                ),
                draft.debug,
                dbg_focused,
                theme,
            );
            y += 2;
            let about = [
                format!("BitChat Version   : v{}", _bitchat_core::core_version()),
                "Frontend Engine   : Custom Rust Crossterm Diff Renderer (Zero Ratatui)"
                    .to_string(),
                "Backend Runtime   : Native Rust bitchat-core (Zero CPython / PyO3)".to_string(),
                format!(
                    "Platform          : {} / {}",
                    std::env::consts::OS,
                    std::env::consts::ARCH
                ),
                format!("Data Directory    : {}", app.runtime.data_dir.display()),
                "Storage Engine    : JSON-only (config.json + identity.json; Zero SQLite)"
                    .to_string(),
            ];
            for line in about {
                if y < inner.y + inner.h {
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &truncate_to_width(&line, inner.w as usize),
                        Style::new(theme.secondary_text, theme.primary_surface),
                    );
                    y += 1;
                }
            }
        }

        // 7: Performance
        _ => {
            draw_section_header(
                buf,
                inner,
                &mut y,
                "Performance & Renderer Metrics",
                "Fragment pacing and live differential terminal renderer telemetry.",
                theme,
            );
            let delay_focused = content_focused && idx == 0;
            let bg = if delay_focused {
                theme.focus_surface
            } else {
                theme.primary_surface
            };
            buf.fill_rect(inner.x, y, inner.w, 1, bg, theme.primary_text);
            buf.draw_str(
                inner.x + 1,
                y,
                inner.w.saturating_sub(2),
                &format!(
                    "Inter-Fragment Delay (5–500 ms):  ◀  {} ms  ▶",
                    draft.inter_fragment_delay_ms
                ),
                Style::new(
                    if delay_focused {
                        theme.accent
                    } else {
                        theme.primary_text
                    },
                    bg,
                )
                .bold(),
            );
            y += 2;
            let m = app.last_frame_metrics;
            let perf_lines = [
                format!(
                    "Last Frame Diff Cells : {} / {}",
                    m.diff_cells, m.total_cells
                ),
                format!("Last Frame Flush Time : {} µs", m.flush_micros),
                format!("Last Frame ANSI Bytes : {} bytes", m.bytes_emitted),
                format!(
                    "Active Noise Sessions : {}",
                    app.runtime.protocol.session_count()
                ),
                format!(
                    "Tracked Peers         : {}",
                    app.runtime.list_peers(None).len()
                ),
            ];
            for line in perf_lines {
                if y < inner.y + inner.h {
                    buf.draw_str(
                        inner.x,
                        y,
                        inner.w,
                        &line,
                        Style::new(theme.secondary_text, theme.primary_surface),
                    );
                    y += 1;
                }
            }
        }
    }
}

fn draw_section_header(
    buf: &mut CellBuffer,
    inner: Rect,
    y: &mut u16,
    title: &str,
    subtitle: &str,
    theme: &ThemePalette,
) {
    buf.draw_str(
        inner.x,
        *y,
        inner.w,
        title,
        Style::new(theme.accent, theme.primary_surface).bold(),
    );
    *y += 1;
    buf.draw_str(
        inner.x,
        *y,
        inner.w,
        &truncate_to_width(subtitle, inner.w as usize),
        Style::new(theme.muted_text, theme.primary_surface),
    );
    *y += 2;
}
