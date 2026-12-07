//! Commands & Shortcuts Reference Screen — Populated directly from Rust `NativeCommandEngine`.

use _bitchat_core::commands::{EXTENDED_REFERENCE, KEYBOARD_SHORTCUTS};

use crate::app::FrontendApp;
use crate::renderer::buffer::{truncate_to_width, CellBuffer, Style};
use crate::renderer::widgets::{draw_button, draw_panel, draw_scrollbar, Rect};
use crate::theme::ThemePalette;

pub fn render_commands(app: &FrontendApp, buf: &mut CellBuffer, area: Rect, theme: &ThemePalette) {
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

    let (header, rest) = outer.split_top(2);
    let (body, footer) = rest.split_bottom(2);

    buf.draw_str(
        header.x + 1,
        header.y,
        48,
        "BitChat — Commands & Shortcuts Reference",
        Style::new(theme.accent, theme.app_bg).bold(),
    );
    buf.draw_hline(
        header.x,
        header.y + 1,
        header.w,
        '─',
        Style::new(theme.divider, theme.app_bg),
    );

    let cmd_h = (body.h * 62 / 100).max(8);
    let (cmd_area, kb_area) = body.split_top(cmd_h);

    // 1. Slash Commands Table
    draw_panel(
        buf,
        cmd_area,
        theme.primary_surface,
        theme.border,
        Some((
            "Slash Commands & Diagnostic Syntax (↑/↓ scroll)",
            theme.accent,
        )),
    );
    let c_in = cmd_area.inset(1, 1);
    if c_in.h >= 3 && c_in.w >= 30 {
        let w = c_in.w.saturating_sub(2) as usize;
        let col_cmd = (w * 26 / 100).clamp(14, 26);
        let col_cat = 11usize;
        let col_ex = (w * 24 / 100).clamp(12, 24);
        let col_desc = w.saturating_sub(col_cmd + col_cat + col_ex + 3);

        buf.fill_rect(
            c_in.x,
            c_in.y,
            c_in.w,
            1,
            theme.secondary_surface,
            theme.muted_text,
        );
        let hdr = format!(
            "{:<col_cmd$} {:<col_cat$} {:<col_desc$} {}",
            "Command Syntax", "Category", "Description", "Example"
        );
        buf.draw_str(
            c_in.x + 1,
            c_in.y,
            c_in.w.saturating_sub(2),
            &truncate_to_width(&hdr, w),
            Style::new(theme.muted_text, theme.secondary_surface).bold(),
        );

        let visible = c_in.h.saturating_sub(1) as usize;
        let scroll = app
            .commands_scroll
            .min(EXTENDED_REFERENCE.len().saturating_sub(visible));

        for (i, (cmd, cat, desc, ex)) in EXTENDED_REFERENCE
            .iter()
            .skip(scroll)
            .take(visible)
            .enumerate()
        {
            let y = c_in.y + 1 + i as u16;
            let row_bg = if i % 2 == 1 {
                theme.app_bg
            } else {
                theme.primary_surface
            };
            buf.fill_rect(
                c_in.x,
                y,
                c_in.w.saturating_sub(1),
                1,
                row_bg,
                theme.primary_text,
            );
            let line = format!(
                "{:<col_cmd$} {:<col_cat$} {:<col_desc$} {}",
                truncate_to_width(cmd, col_cmd),
                truncate_to_width(cat, col_cat),
                truncate_to_width(desc, col_desc),
                truncate_to_width(ex, col_ex),
            );
            buf.draw_str(
                c_in.x + 1,
                y,
                c_in.w.saturating_sub(2),
                &truncate_to_width(&line, w),
                Style::new(theme.secondary_text, row_bg),
            );
            buf.draw_str(
                c_in.x + 1,
                y,
                col_cmd as u16,
                &truncate_to_width(cmd, col_cmd),
                Style::new(theme.accent, row_bg).bold(),
            );
        }

        draw_scrollbar(
            buf,
            c_in.x + c_in.w - 1,
            c_in.y + 1,
            visible as u16,
            EXTENDED_REFERENCE.len(),
            visible,
            scroll,
            theme,
        );
    }

    // 2. Global Keyboard Shortcuts Table
    draw_panel(
        buf,
        kb_area,
        theme.primary_surface,
        theme.border,
        Some(("Global Keyboard Navigation Shortcuts", theme.accent)),
    );
    let k_in = kb_area.inset(1, 1);
    if k_in.h >= 3 && k_in.w >= 30 {
        let w = k_in.w.saturating_sub(2) as usize;
        let col_key = 18usize;
        let col_act = 20usize;
        let col_desc = w.saturating_sub(col_key + col_act + 2);

        buf.fill_rect(
            k_in.x,
            k_in.y,
            k_in.w,
            1,
            theme.secondary_surface,
            theme.muted_text,
        );
        let hdr = format!(
            "{:<col_key$} {:<col_act$} {}",
            "Key Shortcut", "Action", "Description"
        );
        buf.draw_str(
            k_in.x + 1,
            k_in.y,
            k_in.w.saturating_sub(2),
            &truncate_to_width(&hdr, w),
            Style::new(theme.muted_text, theme.secondary_surface).bold(),
        );

        let visible = k_in.h.saturating_sub(1) as usize;
        for (i, (key, act, desc)) in KEYBOARD_SHORTCUTS.iter().take(visible).enumerate() {
            let y = k_in.y + 1 + i as u16;
            let row_bg = if i % 2 == 1 {
                theme.app_bg
            } else {
                theme.primary_surface
            };
            buf.fill_rect(k_in.x, y, k_in.w, 1, row_bg, theme.primary_text);
            let line = format!(
                "{:<col_key$} {:<col_act$} {}",
                truncate_to_width(key, col_key),
                truncate_to_width(act, col_act),
                truncate_to_width(desc, col_desc),
            );
            buf.draw_str(
                k_in.x + 1,
                y,
                k_in.w.saturating_sub(2),
                &truncate_to_width(&line, w),
                Style::new(theme.secondary_text, row_bg),
            );
            buf.draw_str(
                k_in.x + 1,
                y,
                col_key as u16,
                &truncate_to_width(key, col_key),
                Style::new(theme.accent, row_bg).bold(),
            );
        }
    }

    // Footer buttons
    let btn_y = footer.y + 1;
    let total_w = 40u16;
    let bx = footer.x + footer.w.saturating_sub(total_w) / 2;
    draw_button(buf, bx, btn_y, 18, "Open Chat [C]", false, true, theme);
    draw_button(
        buf,
        bx + 20,
        btn_y,
        20,
        "Back to Home [Esc]",
        false,
        false,
        theme,
    );
}
