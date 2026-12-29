//! Centered 8-Category Settings Modal matching Python/Textual Screenshot 4 (`settings.py`).
//!
//! Features:
//! - Dynamic unclipped left `CATEGORIES` rail (`Network & Connectivity` never clipped)
//! - Exact wrapped-row hitboxes for EVERY text box, radio option, toggle, action button,
//!   and interactive keybinding capture row (100% mouse + keyboard parity)
//! - Exact `✓ ALL CHANGES SAVED` permanent feedback with zero redundant save subtitles
//! - Hanging-indent text wrapping so long paths, fingerprints, and firewall details never clip

use _bitchat_core::settings::SaveState;
use _bitchat_core::updates::{TrustVerificationLevel, UpdateStatus};
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, SettingsFocus, SETTINGS_CATEGORIES};
use crate::input::{active_key_for_action, configurable_descriptors, format_key_display};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
};
use crate::ui::layout::{
    centered_scaled_rect, ensure_range_visible, labeled_wrapped_lines, rect_contains,
    truncate_with_ellipsis, wrap_text,
};
use crate::ui::theme::{ACCENT_CHOICES, BASE_THEME_CHOICES};

struct FieldHitRecord {
    start_line: usize,
    line_count: usize,
    field_idx: usize,
    option_idx: Option<usize>,
    kb_reset_idx: Option<usize>,
    kb_reset_width: u16,
}

pub fn render_settings_modal(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.settings_categories.clear();
    state.hit_map.settings_fields.clear();
    state.hit_map.settings_kb_reset_btns.clear();
    state.hit_map.settings_footer.clear();
    state.hit_map.settings_panel_area = None;

    let popup = centered_scaled_rect(88, 88, 108, 36, area);
    f.render_widget(Clear, popup);

    let dialog_block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(2, 2, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let inner = dialog_block.inner(popup);
    f.render_widget(dialog_block, popup);

    if inner.height < 12 || inner.width < 44 {
        return;
    }

    let outer = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(2),
            Constraint::Min(8),
            Constraint::Length(6),
        ])
        .split(inner);

    // 1. Header bar (`BitChat Settings & Configuration` left, `Category: <Name>` right)
    let cat_name = SETTINGS_CATEGORIES
        .get(state.settings_state.active_category)
        .map(|(_, label)| *label)
        .unwrap_or("General");
    let right_hdr_w = (12 + cat_name.chars().count() as u16).min(outer[0].width / 2);
    let header_cols = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Min(20), Constraint::Length(right_hdr_w)])
        .split(outer[0]);
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            "BitChat Settings & Configuration",
            Style::default()
                .fg(p.accent)
                .bg(p.modal_bg)
                .add_modifier(Modifier::BOLD),
        ))),
        header_cols[0],
    );
    f.render_widget(
        Paragraph::new(Line::from(vec![
            Span::styled(
                "Category: ",
                Style::default()
                    .fg(p.accent)
                    .bg(p.modal_bg)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled(
                cat_name.to_string(),
                Style::default().fg(p.muted_text).bg(p.modal_bg),
            ),
        ]))
        .alignment(Alignment::Right),
        header_cols[1],
    );

    // 2. Body split: Left borderless CATEGORIES rail sized dynamically to fit longest label unclipped
    let max_cat_len = SETTINGS_CATEGORIES
        .iter()
        .map(|(_, l)| l.chars().count())
        .max()
        .unwrap_or(22) as u16;
    // Need: `▎ > ` (4) + max_cat_len (22) + right pad (1) + divider (1) + right gutter (1) = 29
    let ideal_nav_w = max_cat_len + 7;
    let nav_w = ideal_nav_w
        .min(outer[1].width.saturating_sub(32))
        .max(22.min(outer[1].width / 2));

    let body = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Length(nav_w), Constraint::Min(28)])
        .split(outer[1]);

    let cat_block = Block::default()
        .borders(Borders::RIGHT)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 1, 0, 0))
        .style(Style::default().bg(p.modal_bg));
    let cat_inner = cat_block.inner(body[0]);
    f.render_widget(cat_block, body[0]);

    let cat_focused = state.settings_state.focus == SettingsFocus::Categories;
    let mut cat_lines = vec![
        Line::from(Span::styled(
            " CATEGORIES",
            Style::default()
                .fg(p.muted_text)
                .bg(p.modal_bg)
                .add_modifier(Modifier::BOLD),
        )),
        Line::raw(""),
    ];

    for (idx, (_, label)) in SETTINGS_CATEGORIES.iter().enumerate() {
        let active = idx == state.settings_state.active_category;
        let row_y = cat_inner.y.saturating_add(2 + idx as u16);
        let row_rect = Rect::new(cat_inner.x, row_y, cat_inner.width, 1);
        if row_y < cat_inner.y.saturating_add(cat_inner.height) {
            state.hit_map.settings_categories.push((row_rect, idx));
        }

        let hovered = state
            .hover_pos
            .is_some_and(|(col, row)| rect_contains(row_rect, col, row));
        let fill_w = cat_inner.width as usize;
        let text_budget = fill_w.saturating_sub(1);
        let prefix = if active { " > " } else { "   " };
        let label_fit = truncate_with_ellipsis(label, text_budget.saturating_sub(prefix.len()));
        let full_text = format!("{prefix}{label_fit}");

        let (bar, fg, bg, bold) = if active {
            let bg = if cat_focused {
                p.focus_surface
            } else {
                p.selection
            };
            let fg = if cat_focused {
                p.primary_text
            } else {
                p.accent
            };
            ("▎", fg, bg, true)
        } else if hovered {
            (" ", p.primary_text, p.focus_surface, false)
        } else {
            (" ", p.muted_text, p.secondary_surface, false)
        };
        let padded = format!("{full_text:<text_budget$}");
        cat_lines.push(Line::from(vec![
            Span::styled(
                bar,
                Style::default()
                    .fg(if active { p.accent } else { bg })
                    .bg(bg),
            ),
            Span::styled(
                padded,
                Style::default().fg(fg).bg(bg).add_modifier(if bold {
                    Modifier::BOLD
                } else {
                    Modifier::empty()
                }),
            ),
        ]));
    }
    f.render_widget(Paragraph::new(cat_lines), cat_inner);

    // Right scrollable content pane
    let right_pad_area = Rect::new(
        body[1].x.saturating_add(1),
        body[1].y,
        body[1].width.saturating_sub(1),
        body[1].height,
    );
    state.hit_map.settings_panel_area = Some(right_pad_area);

    let panel_pad = if area.height <= 26 || area.width <= 84 {
        Padding::new(1, 1, 0, 0)
    } else {
        Padding::new(2, 2, 1, 1)
    };
    let panel_block_base = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.border))
        .padding(panel_pad)
        .style(Style::default().bg(p.app_bg));
    let panel_inner = panel_block_base.inner(right_pad_area);

    let viewport_h = panel_inner.height.max(1) as usize;
    state.settings_state.last_viewport_height = viewport_h;
    let (field_lines, hit_records) = build_category_lines(state, &p, panel_inner.width as usize);

    // Lines are already explicitly wrapped to `panel_inner.width`, so `field_lines.len()` is exact!
    let total_lines = field_lines.len();
    let max_scroll = total_lines.saturating_sub(viewport_h);

    // Keyboard scroll-follows-focus: whenever focus is in Fields and follow_focus is active,
    // keep the entire selected field (including multi-line inputs / radio groups) inside viewport.
    if state.settings_state.follow_focus && state.settings_state.focus == SettingsFocus::Fields {
        let target_idx = state.settings_state.field_index;
        let mut min_start: Option<usize> = None;
        let mut max_end: usize = 0;
        for rec in &hit_records {
            if rec.field_idx == target_idx {
                min_start = Some(min_start.map_or(rec.start_line, |m| m.min(rec.start_line)));
                max_end = max_end.max(rec.start_line + rec.line_count);
            }
        }
        if let Some(start) = min_start {
            if target_idx == 0 && start <= state.settings_state.scroll_offset {
                state.settings_state.scroll_offset = 0;
            } else {
                let span_len = max_end.saturating_sub(start).max(1);
                state.settings_state.scroll_offset = ensure_range_visible(
                    state.settings_state.scroll_offset,
                    start,
                    span_len,
                    viewport_h,
                    max_scroll,
                );
            }
        }
    }
    if state.settings_state.scroll_offset > max_scroll {
        state.settings_state.scroll_offset = max_scroll;
    }
    let scroll = state.settings_state.scroll_offset;

    let panel_block = if max_scroll > 0 {
        let shown_end = (scroll + viewport_h).min(total_lines);
        panel_block_base.title_bottom(
            Line::from(Span::styled(
                format!(
                    " ↑/↓ • PgUp/PgDn • Home/End  ({}–{}/{}) ",
                    scroll + 1,
                    shown_end,
                    total_lines
                ),
                Style::default().fg(p.dim_text),
            ))
            .alignment(Alignment::Right),
        )
    } else {
        panel_block_base
    };
    f.render_widget(panel_block, right_pad_area);

    // Register exact screen-space hitboxes for visible fields, radios, toggles, and inline buttons
    for rec in hit_records {
        let end_line = rec.start_line + rec.line_count;
        if end_line <= scroll || rec.start_line >= scroll + panel_inner.height as usize {
            continue;
        }
        let vis_start = rec.start_line.saturating_sub(scroll);
        let vis_end = (end_line.saturating_sub(scroll)).min(panel_inner.height as usize);
        if vis_end > vis_start {
            let hit_rect = Rect::new(
                panel_inner.x,
                panel_inner.y.saturating_add(vis_start as u16),
                panel_inner.width,
                (vis_end - vis_start) as u16,
            );
            state
                .hit_map
                .settings_fields
                .push((hit_rect, rec.field_idx, rec.option_idx));
            if let Some(kb_idx) = rec.kb_reset_idx {
                let rw = rec.kb_reset_width.min(panel_inner.width);
                let reset_rect = Rect::new(
                    panel_inner.x + panel_inner.width.saturating_sub(rw),
                    panel_inner.y.saturating_add(vis_start as u16),
                    rw,
                    1,
                );
                state
                    .hit_map
                    .settings_kb_reset_btns
                    .push((reset_rect, kb_idx));
            }
        }
    }

    f.render_widget(
        Paragraph::new(field_lines)
            .scroll((scroll as u16, 0))
            .style(Style::default().bg(p.app_bg)),
        panel_inner,
    );

    // 3. Fixed centered footer (`Save | Cancel | Reset`) + unified SaveStatusIndicator
    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(0, 0, 1, 0))
        .style(Style::default().bg(p.modal_bg));
    let footer_inner = footer_block.inner(outer[2]);
    f.render_widget(footer_block, outer[2]);

    let f_rows = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(1),
            Constraint::Length(1),
            Constraint::Length(1),
            Constraint::Min(0),
        ])
        .split(footer_inner);

    let footer_focused = state.settings_state.focus == SettingsFocus::Footer;
    let footer_ids = ["settings_save", "settings_cancel", "settings_reset"];
    let footer_state = |idx: usize| -> ButtonState {
        if state.is_button_recently_activated(footer_ids[idx]) {
            ButtonState::Activated
        } else if footer_focused && state.settings_state.footer_index == idx {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("save", "Save", ButtonKind::Primary)
            .with_width(12)
            .with_state(footer_state(0)),
        ButtonSpec::new("cancel", "Cancel", ButtonKind::Secondary)
            .with_width(12)
            .with_state(footer_state(1)),
        ButtonSpec::new("reset", "Reset", ButtonKind::Destructive)
            .with_width(12)
            .with_state(footer_state(2)),
    ];
    let hits = render_button_row(f, f_rows[0], &buttons, Alignment::Center, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row)
                && !(footer_focused && state.settings_state.footer_index == idx)
            {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    for (idx, (rect, _)) in hits.into_iter().enumerate() {
        state.hit_map.settings_footer.push((rect, idx));
    }

    // Section 8 Mandatory Rule: Permanent successful save message is ALWAYS strictly
    // `✓ ALL CHANGES SAVED` with ZERO redundant supplementary text below it.
    let (ind_text, ind_color) = match state.settings_state.save_state {
        SaveState::AllChangesSaved => (SaveState::AllChangesSaved.display_label(), p.success),
        SaveState::UnsavedChanges => (SaveState::UnsavedChanges.display_label(), p.warning),
        SaveState::SavingChanges => (SaveState::SavingChanges.display_label(), p.accent),
        SaveState::ValidationError => (SaveState::ValidationError.display_label(), p.error),
        SaveState::SaveFailed => (SaveState::SaveFailed.display_label(), p.error),
    };
    f.render_widget(
        Paragraph::new(Line::from(Span::styled(
            ind_text,
            Style::default().fg(ind_color).add_modifier(Modifier::BOLD),
        )))
        .alignment(Alignment::Center),
        f_rows[2],
    );

    // Only display auxiliary detail line for errors or active unsaved/keybinding hints — NEVER when saved!
    if state.settings_state.save_state != SaveState::AllChangesSaved {
        if let Some(ref msg) = state.settings_state.status_message {
            let msg_color = if matches!(
                state.settings_state.save_state,
                SaveState::ValidationError | SaveState::SaveFailed
            ) {
                p.error
            } else {
                p.muted_text
            };
            if f_rows[3].height > 0 {
                f.render_widget(
                    Paragraph::new(Line::from(Span::styled(
                        truncate_with_ellipsis(msg, f_rows[3].width as usize),
                        Style::default().fg(msg_color),
                    )))
                    .alignment(Alignment::Center),
                    f_rows[3],
                );
            }
        }
    }
}

fn build_category_lines(
    state: &AppState,
    p: &crate::ui::theme::ThemePalette,
    content_w: usize,
) -> (Vec<Line<'static>>, Vec<FieldHitRecord>) {
    let ss = &state.settings_state;
    let draft = &ss.draft;
    let fields_focused = ss.focus == SettingsFocus::Fields;
    // Never exceed actual `content_w` (prevents any right-edge clipping on narrow terminals)
    let safe_w = content_w.max(12);
    let box_w = safe_w.saturating_sub(2).min(60).max(10.min(safe_w));
    let divider_line = Line::from(Span::styled(
        "─".repeat(safe_w),
        Style::default().fg(p.divider),
    ));

    let mut lines: Vec<Line<'static>> = Vec::new();
    let mut hits: Vec<FieldHitRecord> = Vec::new();

    let push_wrapped = |out: &mut Vec<Line<'static>>, text: &str, style: Style| {
        for seg in wrap_text(text, safe_w) {
            out.push(Line::from(Span::styled(seg, style)));
        }
    };

    let push_kv = |out: &mut Vec<Line<'static>>, label: &str, val: &str, val_style: Style| {
        out.extend(labeled_wrapped_lines(
            label,
            21,
            val,
            safe_w,
            Style::default().fg(p.muted_text),
            val_style,
        ));
    };

    let push_input_field = |out: &mut Vec<Line<'static>>,
                            hits: &mut Vec<FieldHitRecord>,
                            idx: usize,
                            label: &str,
                            value: String| {
        let selected = fields_focused && ss.field_index == idx;
        let b_color = if selected { p.border_subtle } else { p.border };
        let bg = if selected { p.input_bg } else { p.app_bg };
        let val_str = if selected && ss.editing_field {
            format!("{}▏", ss.edit_buffer)
        } else {
            value
        };
        let inner_w = box_w.saturating_sub(2);
        let fit_val = truncate_with_ellipsis(&val_str, inner_w.saturating_sub(2));
        let padded = format!(" {fit_val:<width$}", width = inner_w.saturating_sub(1));
        let top = format!("┌{}┐", "─".repeat(inner_w));
        let bot = format!("└{}┘", "─".repeat(inner_w));

        let start = out.len();
        for seg in wrap_text(label, safe_w) {
            out.push(Line::from(Span::styled(
                seg,
                Style::default().fg(if selected {
                    p.primary_text
                } else {
                    p.secondary_text
                }),
            )));
        }
        out.push(Line::from(Span::styled(top, Style::default().fg(b_color))));
        out.push(Line::from(vec![
            Span::styled("│", Style::default().fg(b_color)),
            Span::styled(
                padded,
                Style::default()
                    .fg(if selected && ss.editing_field {
                        p.warning
                    } else {
                        p.primary_text
                    })
                    .bg(bg),
            ),
            Span::styled("│", Style::default().fg(b_color)),
        ]));
        out.push(Line::from(Span::styled(bot, Style::default().fg(b_color))));
        hits.push(FieldHitRecord {
            start_line: start,
            line_count: out.len() - start,
            field_idx: idx,
            option_idx: None,
            kb_reset_idx: None,
            kb_reset_width: 0,
        });
        out.push(Line::raw(""));
    };

    let push_radio_group = |out: &mut Vec<Line<'static>>,
                            hits: &mut Vec<FieldHitRecord>,
                            idx: usize,
                            label: &str,
                            options: &[(&str, &str)],
                            active_id: &str| {
        let selected = fields_focused && ss.field_index == idx;
        for seg in wrap_text(label, safe_w) {
            out.push(Line::from(Span::styled(
                seg,
                Style::default().fg(if selected {
                    p.primary_text
                } else {
                    p.secondary_text
                }),
            )));
        }
        for (opt_i, (opt_id, opt_label)) in options.iter().enumerate() {
            let is_active = *opt_id == active_id;
            let bg = if is_active && selected {
                p.focus_surface
            } else if is_active {
                p.selection
            } else {
                p.app_bg
            };
            let dot = if is_active { " ● " } else { " ○ " };
            let dot_fg = if is_active { p.success } else { p.dim_text };
            let text_fg = if is_active {
                p.primary_text
            } else {
                p.muted_text
            };
            let row_start = out.len();
            let wrapped = wrap_text(opt_label, safe_w.saturating_sub(4));
            for (li, seg) in wrapped.into_iter().enumerate() {
                if li == 0 {
                    out.push(Line::from(vec![
                        Span::styled(dot, Style::default().fg(dot_fg).bg(bg)),
                        Span::styled(
                            format!("{seg} "),
                            Style::default()
                                .fg(text_fg)
                                .bg(bg)
                                .add_modifier(if is_active {
                                    Modifier::BOLD
                                } else {
                                    Modifier::empty()
                                }),
                        ),
                    ]));
                } else {
                    out.push(Line::from(vec![
                        Span::styled("   ", Style::default().bg(bg)),
                        Span::styled(format!("{seg} "), Style::default().fg(text_fg).bg(bg)),
                    ]));
                }
            }
            hits.push(FieldHitRecord {
                start_line: row_start,
                line_count: out.len() - row_start,
                field_idx: idx,
                option_idx: Some(opt_i),
                kb_reset_idx: None,
                kb_reset_width: 0,
            });
        }
        out.push(Line::raw(""));
    };

    let push_toggle_or_action = |out: &mut Vec<Line<'static>>,
                                 hits: &mut Vec<FieldHitRecord>,
                                 idx: usize,
                                 label: &str,
                                 val: String,
                                 is_button: bool| {
        let selected = fields_focused && ss.field_index == idx;
        let row_bg = if selected { p.selection } else { p.app_bg };
        let btn_bg = if selected {
            p.focus_surface
        } else if is_button {
            p.button_bg
        } else {
            row_bg
        };
        let bar = if selected { "▎ " } else { "  " };
        let val_chip = format!(" {val} ");
        let val_w = val_chip.chars().count();
        let label_len = label.chars().count();
        let start = out.len();
        if 2 + label_len.max(22) + 1 + val_w <= safe_w {
            let label_w = label_len.max(22).min(safe_w.saturating_sub(val_w + 3));
            out.push(Line::from(vec![
                Span::styled(bar, Style::default().fg(p.accent).bg(row_bg)),
                Span::styled(
                    format!("{:<label_w$}", truncate_with_ellipsis(label, label_w)),
                    Style::default().fg(p.secondary_text).bg(row_bg),
                ),
                Span::styled(" ", Style::default().bg(row_bg)),
                Span::styled(
                    val_chip,
                    Style::default()
                        .fg(if selected { p.accent } else { p.primary_text })
                        .bg(btn_bg)
                        .add_modifier(Modifier::BOLD),
                ),
            ]));
        } else {
            // Wrap cleanly onto two lines on narrow terminals so neither label nor action button clips
            for (li, seg) in wrap_text(label, safe_w.saturating_sub(2))
                .into_iter()
                .enumerate()
            {
                out.push(Line::from(vec![
                    Span::styled(
                        if li == 0 { bar } else { "  " },
                        Style::default().fg(p.accent).bg(row_bg),
                    ),
                    Span::styled(seg, Style::default().fg(p.secondary_text).bg(row_bg)),
                ]));
            }
            let fit_val = truncate_with_ellipsis(&val, safe_w.saturating_sub(6).max(8));
            out.push(Line::from(vec![
                Span::styled("  ", Style::default().bg(row_bg)),
                Span::styled(
                    format!(" {fit_val} "),
                    Style::default()
                        .fg(if selected { p.accent } else { p.primary_text })
                        .bg(btn_bg)
                        .add_modifier(Modifier::BOLD),
                ),
            ]));
        }
        hits.push(FieldHitRecord {
            start_line: start,
            line_count: out.len() - start,
            field_idx: idx,
            option_idx: None,
            kb_reset_idx: None,
            kb_reset_width: 0,
        });
        out.push(Line::raw(""));
    };

    let cat_title = SETTINGS_CATEGORIES
        .get(ss.active_category)
        .map(|(_, l)| *l)
        .unwrap_or("General");
    lines.push(Line::from(Span::styled(
        cat_title.to_string(),
        Style::default()
            .fg(p.primary_text)
            .add_modifier(Modifier::BOLD),
    )));

    match ss.active_category {
        0 => {
            push_wrapped(
                &mut lines,
                "Node display name, default transport, and mesh forwarding limits.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_input_field(
                &mut lines,
                &mut hits,
                0,
                "Local Nickname (max 32 chars):",
                draft.nickname.clone(),
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_radio_group(
                &mut lines,
                &mut hits,
                1,
                "Default Transport:",
                &[
                    ("bluetooth", "Bluetooth Low Energy (BLE)"),
                    ("lan", "LAN / Wi-Fi Network"),
                    ("offline", "Offline Mode (Local Only)"),
                ],
                &draft.transport,
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_input_field(
                &mut lines,
                &mut hits,
                2,
                "Max Mesh Relay Hops (1-7):",
                draft.max_hops.to_string(),
            );
            push_input_field(
                &mut lines,
                &mut hits,
                3,
                "Inter-Fragment Delay (5-500 ms):",
                draft.inter_fragment_delay_ms.to_string(),
            );
        }
        1 => {
            push_wrapped(
                &mut lines,
                "Local Ed25519/X25519 identity and peer authentication policy.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_radio_group(
                &mut lines,
                &mut hits,
                0,
                "Security Mode:",
                &[
                    ("normal", "Normal (Persistent identity across restarts)"),
                    ("maximum", "Maximum (Fresh ephemeral peer ID each launch)"),
                ],
                &draft.security_mode,
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_kv(
                &mut lines,
                "Local Peer ID:",
                &state.peer_id,
                Style::default().fg(p.primary_text),
            );
            push_kv(
                &mut lines,
                "SHA-256 Fingerprint:",
                &state.fingerprint,
                Style::default().fg(p.secondary_text),
            );
            push_kv(
                &mut lines,
                "Identity File:",
                &state.data_dir.join("identity.json").display().to_string(),
                Style::default().fg(p.dim_text),
            );
            lines.push(Line::raw(""));
            push_wrapped(
                &mut lines,
                "TOFU active. Private keys remain restricted to your OS user account and are never displayed.",
                Style::default().fg(p.dim_text),
            );
        }
        2 => {
            push_wrapped(
                &mut lines,
                "Live native BLE adapter status and Central/Peripheral role diagnostics.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            let ble = &state.ble_telemetry;
            push_kv(
                &mut lines,
                "Platform Driver:",
                &ble.backend_name,
                Style::default().fg(p.primary_text),
            );
            push_kv(
                &mut lines,
                "Adapter / Radio:",
                &format!(
                    "{} ({})",
                    if ble.adapter_present {
                        ble.adapter_name.as_str()
                    } else {
                        "Not detected"
                    },
                    ble.adapter_state
                ),
                Style::default().fg(if ble.adapter_present {
                    p.primary_text
                } else {
                    p.warning
                }),
            );
            push_kv(
                &mut lines,
                "BLE Central Role:",
                if ble.scanning_active {
                    "Active (Scanning)"
                } else if ble.central_supported {
                    "Standby (Supported)"
                } else {
                    "Unavailable"
                },
                Style::default().fg(p.primary_text),
            );
            push_kv(
                &mut lines,
                "BLE Peripheral Role:",
                if ble.peripheral_active {
                    "Active (GATT Advertising)"
                } else if ble.peripheral_failed {
                    "Unavailable / Failed (Central-only fallback)"
                } else if ble.peripheral_supported {
                    "Standby (Supported)"
                } else {
                    "Unsupported / Not Implemented"
                },
                Style::default().fg(if ble.peripheral_failed {
                    p.warning
                } else {
                    p.primary_text
                }),
            );
            if let Some(err) = ble.peripheral_error.as_ref().or(ble.last_error.as_ref()) {
                push_kv(
                    &mut lines,
                    "Diagnostic Detail:",
                    err,
                    Style::default().fg(p.warning),
                );
            }
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                0,
                "Bluetooth Probe:",
                "Refresh Bluetooth Information".to_string(),
                true,
            );
        }
        3 => {
            push_wrapped(
                &mut lines,
                "LAN transport ports, firewall posture, and active host network details.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_input_field(
                &mut lines,
                &mut hits,
                0,
                "UDP Peer Discovery Port (1024-65535):",
                draft.lan_discovery_port.to_string(),
            );
            push_input_field(
                &mut lines,
                &mut hits,
                1,
                "TCP Transport Server Port (1024-65535):",
                draft.lan_tcp_port.to_string(),
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                2,
                "Host Interfaces:",
                "Refresh Network Information".to_string(),
                true,
            );
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                3,
                "LAN Transport:",
                "Retry LAN Transport".to_string(),
                true,
            );
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                4,
                "Windows Firewall:",
                "Repair Windows Firewall Rules".to_string(),
                true,
            );
            if let Some(ref net) = state.network_diag {
                push_kv(
                    &mut lines,
                    "Firewall Posture:",
                    &net.firewall.status_label,
                    Style::default().fg(p.secondary_text),
                );
                let host = &net.host_network;
                if let Some(ref active) = host.active_interface {
                    push_kv(
                        &mut lines,
                        "Active Interface:",
                        &format!("{active} ({}; {})", host.connection_type, host.status),
                        Style::default().fg(p.primary_text),
                    );
                }
                if let Some(ref ssid) = host.ssid {
                    let sig = host
                        .signal_percent
                        .map(|s| format!(" ({s}%)"))
                        .unwrap_or_default();
                    push_kv(
                        &mut lines,
                        "Wi-Fi SSID:",
                        &format!("{ssid}{sig}"),
                        Style::default().fg(p.primary_text),
                    );
                }
                push_kv(
                    &mut lines,
                    "Active LAN NICs:",
                    &format!("{} interface(s)", net.lan_interfaces.len()),
                    Style::default().fg(p.secondary_text),
                );
            }
        }
        4 => {
            push_wrapped(
                &mut lines,
                "Chat stream formatting and message display preferences.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                0,
                "Show Timestamps:",
                if draft.show_timestamps {
                    "● Enabled (HH:MM)".to_string()
                } else {
                    "○ Disabled".to_string()
                },
                false,
            );
        }
        5 => {
            push_wrapped(
                &mut lines,
                "Base surface theme, interactive accent palette, and chat density (live preview).",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            let base_opts: Vec<(&str, &str)> = BASE_THEME_CHOICES
                .iter()
                .map(|(id, name, _)| (*id, *name))
                .collect();
            push_radio_group(
                &mut lines,
                &mut hits,
                0,
                "Base Theme:",
                &base_opts,
                &draft.base_theme,
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            let acc_opts: Vec<(&str, &str)> = ACCENT_CHOICES
                .iter()
                .map(|(id, name, _)| (*id, *name))
                .collect();
            push_radio_group(
                &mut lines,
                &mut hits,
                1,
                "Accent Palette:",
                &acc_opts,
                &draft.accent,
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_radio_group(
                &mut lines,
                &mut hits,
                2,
                "Message Density:",
                &[
                    ("comfortable", "Comfortable (Standard spacing)"),
                    ("compact", "Compact (Tighter sidebar & spacing)"),
                ],
                &draft.density,
            );
        }
        6 => {
            push_wrapped(
                &mut lines,
                "Application metadata, OS startup integration, and command-line PATH availability.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                0,
                "Start on sign-in:",
                if ss.startup_enabled {
                    "● Enabled".to_string()
                } else {
                    "○ Disabled".to_string()
                },
                false,
            );
            let path_label = if ss.path_managed_by_os {
                if ss.path_enabled {
                    "● Managed by MSIX Alias (bitchat.exe)".to_string()
                } else {
                    "○ MSIX App Execution Alias (Windows Settings)".to_string()
                }
            } else if !ss.path_supported {
                "○ Unavailable on this installation".to_string()
            } else if ss.path_enabled {
                "● Enabled (Reopen terminal after changes)".to_string()
            } else {
                "○ Disabled".to_string()
            };
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                1,
                "Add BitChat to PATH:",
                path_label,
                false,
            );
            push_kv(
                &mut lines,
                "Version:",
                &format!("BitChat v{} (Native Rust)", state.version),
                Style::default().fg(p.primary_text),
            );
            push_kv(
                &mut lines,
                "Data Directory:",
                &state.data_dir.display().to_string(),
                Style::default().fg(p.secondary_text),
            );
            push_kv(
                &mut lines,
                "Startup Status:",
                &state.startup_detail,
                Style::default().fg(p.dim_text),
            );
            push_kv(
                &mut lines,
                "CLI / PATH Status:",
                &state.path_status.detail,
                Style::default().fg(p.dim_text),
            );
        }
        7 => {
            push_wrapped(
                &mut lines,
                "Diagnostic logging level and interactive terminal keybinding configuration.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                0,
                "Enable Debug Logging:",
                if draft.debug {
                    "● Enabled".to_string()
                } else {
                    "○ Disabled".to_string()
                },
                false,
            );
            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_wrapped(
                &mut lines,
                "Keyboard Shortcuts (Enter/Click to rebind • Backspace/Del or [Reset] restores one • Esc cancels):",
                Style::default()
                    .fg(p.primary_text)
                    .add_modifier(Modifier::BOLD),
            );
            lines.push(Line::raw(""));
            let descriptors = configurable_descriptors();
            let reset_chip = " Reset ";
            let reset_w = reset_chip.chars().count();
            // Guarantee exact column sum <= safe_w across all terminal sizes so [Reset] never clips!
            let ctx_w: usize = if safe_w >= 48 {
                11
            } else if safe_w >= 40 {
                9
            } else {
                0
            };
            let overhead = 2 + reset_w + 1 + if ctx_w > 0 { ctx_w + 1 } else { 0 } + 1;
            let flex_w = safe_w.saturating_sub(overhead);
            let val_budget = (flex_w / 3).clamp(8, 16).min(flex_w);
            let label_w = flex_w.saturating_sub(val_budget).max(6);

            for (idx, desc) in descriptors.iter().enumerate() {
                let field_idx = 1 + idx;
                let capturing = ss.capturing_keybinding == Some(idx);
                let active_canon = active_key_for_action(desc.action_id, &draft.keybindings);
                let is_custom = active_canon != desc.default_key;
                let bound = format_key_display(&active_canon);
                let selected = fields_focused && ss.field_index == field_idx;
                let bg = if selected || capturing {
                    p.selection
                } else {
                    p.app_bg
                };
                let ctx_tag = format!("[{}]", desc.context.label());
                let val_str = if capturing {
                    "Press key…".to_string()
                } else {
                    bound
                };
                let fit_label = truncate_with_ellipsis(desc.label, label_w);
                let fit_val = truncate_with_ellipsis(&val_str, val_budget);
                let row_start = lines.len();
                let reset_style = if is_custom {
                    Style::default()
                        .fg(p.warning)
                        .bg(p.button_bg)
                        .add_modifier(Modifier::BOLD)
                } else {
                    Style::default().fg(p.dim_text).bg(p.secondary_surface)
                };
                let mut row_spans = vec![
                    Span::styled(
                        if selected || capturing { "▎ " } else { "  " },
                        Style::default().fg(p.accent).bg(bg),
                    ),
                    Span::styled(
                        format!("{fit_label:<label_w$} "),
                        Style::default().fg(p.secondary_text).bg(bg),
                    ),
                ];
                if ctx_w > 0 {
                    let fit_ctx = truncate_with_ellipsis(&ctx_tag, ctx_w);
                    row_spans.push(Span::styled(
                        format!("{fit_ctx:<ctx_w$} "),
                        Style::default().fg(p.dim_text).bg(bg),
                    ));
                }
                row_spans.push(Span::styled(
                    format!("{fit_val:<val_budget$} "),
                    Style::default()
                        .fg(if capturing {
                            p.warning
                        } else if is_custom {
                            p.accent
                        } else {
                            p.primary_text
                        })
                        .bg(bg)
                        .add_modifier(Modifier::BOLD),
                ));
                row_spans.push(Span::styled(reset_chip, reset_style));
                lines.push(Line::from(row_spans));
                hits.push(FieldHitRecord {
                    start_line: row_start,
                    line_count: 1,
                    field_idx,
                    option_idx: None,
                    kb_reset_idx: Some(idx),
                    kb_reset_width: reset_w as u16,
                });
            }
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                1 + descriptors.len(),
                "Keybinding Defaults:",
                "Restore All Default Keybindings".to_string(),
                true,
            );
        }
        8 => {
            let upd = &state.update_snapshot;
            push_wrapped(
                &mut lines,
                "Check official GitHub Releases for verified BitChat updates, inspect release notes, and configure update behavior.",
                Style::default().fg(p.muted_text),
            );
            lines.push(Line::raw(""));

            let status_style = match upd.status {
                UpdateStatus::UpToDate | UpdateStatus::InstallationPending => {
                    Style::default().fg(p.success).add_modifier(Modifier::BOLD)
                }
                UpdateStatus::UpdateAvailable
                | UpdateStatus::Checking
                | UpdateStatus::Downloading
                | UpdateStatus::Verifying => {
                    Style::default().fg(p.accent).add_modifier(Modifier::BOLD)
                }
                UpdateStatus::VerificationFailed | UpdateStatus::DownloadFailed => {
                    Style::default().fg(p.error).add_modifier(Modifier::BOLD)
                }
                UpdateStatus::RateLimited | UpdateStatus::RestartRequired => {
                    Style::default().fg(p.warning).add_modifier(Modifier::BOLD)
                }
                _ => Style::default().fg(p.secondary_text),
            };

            push_kv(
                &mut lines,
                "Installed Version:",
                &format!("v{}", upd.current_version),
                Style::default()
                    .fg(p.primary_text)
                    .add_modifier(Modifier::BOLD),
            );
            push_kv(
                &mut lines,
                "Latest Release:",
                &upd.latest_version
                    .as_deref()
                    .map(|v| format!("v{v}"))
                    .unwrap_or_else(|| "Not checked yet".to_string()),
                Style::default().fg(if upd.update_available {
                    p.accent
                } else {
                    p.primary_text
                }),
            );
            push_kv(
                &mut lines,
                "Update Status:",
                if state.update_busy {
                    "Working..."
                } else {
                    upd.status.label()
                },
                status_style,
            );
            if let Some(ref pub_date) = upd.published_at {
                push_kv(
                    &mut lines,
                    "Published:",
                    pub_date,
                    Style::default().fg(p.secondary_text),
                );
            }
            push_kv(
                &mut lines,
                "Release Channel:",
                upd.channel.label(),
                Style::default().fg(p.secondary_text),
            );
            let checked_text = match upd.last_checked_epoch {
                Some(ts) => {
                    let now = std::time::SystemTime::now()
                        .duration_since(std::time::UNIX_EPOCH)
                        .map(|d| d.as_secs())
                        .unwrap_or(ts);
                    let elapsed = now.saturating_sub(ts);
                    let age = if elapsed < 60 {
                        format!("{elapsed}s ago")
                    } else if elapsed < 3600 {
                        format!("{}m ago", elapsed / 60)
                    } else if elapsed < 86400 {
                        format!("{}h ago", elapsed / 3600)
                    } else {
                        format!("{}d ago", elapsed / 86400)
                    };
                    if upd.from_cache {
                        format!("{age} (cached)")
                    } else {
                        age
                    }
                }
                None => "Never".to_string(),
            };
            push_kv(
                &mut lines,
                "Last Checked:",
                &checked_text,
                Style::default().fg(p.dim_text),
            );
            push_kv(
                &mut lines,
                "Platform / Install:",
                &format!(
                    "{}/{} • {}",
                    upd.platform,
                    upd.arch,
                    upd.install_method.display_name()
                ),
                Style::default().fg(p.secondary_text),
            );
            if upd.trust_level != TrustVerificationLevel::Unverified {
                push_kv(
                    &mut lines,
                    "Integrity:",
                    upd.trust_level.label(),
                    Style::default().fg(p.success),
                );
            }
            if let Some(ref dl_path) = upd.downloaded_path {
                push_kv(
                    &mut lines,
                    "Verified Package:",
                    dl_path,
                    Style::default().fg(p.success),
                );
            }
            if let Some(ref err_msg) = upd.error_message {
                push_kv(
                    &mut lines,
                    "Update Error:",
                    err_msg,
                    Style::default().fg(p.error),
                );
            }
            if !upd.guided_action.is_empty() {
                push_kv(
                    &mut lines,
                    "Next Step:",
                    &upd.guided_action,
                    Style::default().fg(p.muted_text),
                );
            }

            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                0,
                "Check for Updates:",
                if state.update_busy {
                    "Checking Official GitHub Releases...".to_string()
                } else {
                    "Check Official Releases Now".to_string()
                },
                true,
            );
            let download_label = if state.update_busy {
                "Update Operation In Progress...".to_string()
            } else if upd.downloaded_path.is_some() {
                "Verified Artifact Ready (Show Install Steps)".to_string()
            } else if upd.update_available && upd.install_method.supports_verified_download() {
                if let Some(ref asset) = upd.selected_asset {
                    format!("Download & Verify {}", asset.name)
                } else {
                    "Download Verified Update".to_string()
                }
            } else if upd.update_available {
                "Show Package-Manager Upgrade Steps".to_string()
            } else {
                "Download Update (No Newer Release)".to_string()
            };
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                1,
                "Update Action:",
                download_label,
                true,
            );

            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                2,
                "Auto-check on startup:",
                if draft.update_auto_check {
                    "● Enabled".to_string()
                } else {
                    "○ Disabled".to_string()
                },
                false,
            );
            push_toggle_or_action(
                &mut lines,
                &mut hits,
                3,
                "Update notifications:",
                if draft.update_notify {
                    "● Enabled".to_string()
                } else {
                    "○ Disabled".to_string()
                },
                false,
            );
            push_radio_group(
                &mut lines,
                &mut hits,
                4,
                "Release Channel:",
                &[
                    ("stable", "Stable (Recommended production releases)"),
                    ("prerelease", "Prerelease (Include beta / RC builds)"),
                ],
                &draft.update_channel,
            );

            lines.push(divider_line.clone());
            lines.push(Line::raw(""));
            push_wrapped(
                &mut lines,
                "Release Notes / What's New:",
                Style::default()
                    .fg(p.primary_text)
                    .add_modifier(Modifier::BOLD),
            );
            lines.push(Line::raw(""));
            if upd.release_notes.trim().is_empty() {
                push_wrapped(
                    &mut lines,
                    "No release notes cached yet. Select 'Check Official Releases Now' to fetch verified release metadata.",
                    Style::default().fg(p.dim_text),
                );
            } else {
                for raw_line in upd.release_notes.lines().take(48) {
                    let trimmed = raw_line.trim();
                    if trimmed.is_empty() {
                        lines.push(Line::raw(""));
                    } else if trimmed.starts_with('#') {
                        push_wrapped(
                            &mut lines,
                            trimmed.trim_start_matches('#').trim(),
                            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
                        );
                    } else {
                        push_wrapped(&mut lines, trimmed, Style::default().fg(p.secondary_text));
                    }
                }
            }
        }
        _ => {}
    }

    (lines, hits)
}
