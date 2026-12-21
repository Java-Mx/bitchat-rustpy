//! Scrollable, mouse- and keyboard-accessible AutocompletePalette matching
//! `src/bitchat/tui/widgets/autocomplete.py` with adaptive non-colliding columns.

use ratatui::layout::Rect;
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::AppState;
use crate::ui::layout::truncate_with_ellipsis;
use crate::ui::theme::peer_color;

pub fn render_autocomplete(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    state.hit_map.autocomplete_area = None;
    state.hit_map.autocomplete_rows.clear();

    if state.autocomplete_items.is_empty() || area.height < 3 {
        return;
    }

    let p = state.palette();
    state.hit_map.autocomplete_area = Some(area);
    f.render_widget(Clear, area);

    let total = state.autocomplete_items.len();
    let clamped_sel = state.autocomplete_selected.min(total.saturating_sub(1));
    state.autocomplete_selected = clamped_sel;

    let visible_rows = area.height.saturating_sub(2).max(1) as usize;

    // Auto-scroll window to always keep the selected suggestion visible
    if clamped_sel < state.autocomplete_scroll {
        state.autocomplete_scroll = clamped_sel;
    } else if clamped_sel >= state.autocomplete_scroll + visible_rows {
        state.autocomplete_scroll = clamped_sel + 1 - visible_rows;
    }
    let max_scroll = total.saturating_sub(visible_rows);
    if state.autocomplete_scroll > max_scroll {
        state.autocomplete_scroll = max_scroll;
    }

    let scroll_badge = if total > visible_rows {
        format!(
            " Suggestions ({}/{}) • ↑/↓ or Scroll • Tab/Enter/Click • Esc ",
            clamped_sel + 1,
            total
        )
    } else {
        " Suggestions (↑/↓ select • Tab/Enter/Click accept • Esc close) ".to_string()
    };

    let block = Block::default()
        .title(Span::styled(
            scroll_badge,
            Style::default().fg(p.muted_text),
        ))
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.border_subtle))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.elevated_surface));

    let inner = block.inner(area);
    f.render_widget(block, area);

    if inner.width < 16 || inner.height == 0 {
        return;
    }

    let inner_w = inner.width as usize;

    // Adaptive column widths with GUARANTEED gap between Command, Category, and Description
    let max_label_len = state
        .autocomplete_items
        .iter()
        .map(|i| i.label.chars().count())
        .max()
        .unwrap_or(16);
    let max_cat_len = state
        .autocomplete_items
        .iter()
        .map(|i| i.category.chars().count())
        .max()
        .unwrap_or(8);

    let prefix_w = 2usize; // "▎ " or "  "
    let gap = 2usize;
    let cat_w = max_cat_len.clamp(8, 12);
    let max_cmd_allowed = inner_w
        .saturating_sub(prefix_w + gap + cat_w + gap + 18)
        .max(16);
    let cmd_w = max_label_len.clamp(18, max_cmd_allowed);
    let desc_w = inner_w.saturating_sub(prefix_w + cmd_w + gap + cat_w + gap);

    let mut lines = Vec::with_capacity(visible_rows);

    for (row_offset, (abs_idx, item)) in state
        .autocomplete_items
        .iter()
        .enumerate()
        .skip(state.autocomplete_scroll)
        .take(visible_rows)
        .enumerate()
    {
        let row_y = inner.y.saturating_add(row_offset as u16);
        state
            .hit_map
            .autocomplete_rows
            .push((Rect::new(inner.x, row_y, inner.width, 1), abs_idx));

        let selected = abs_idx == clamped_sel;
        let hovered = state.autocomplete_hovered == Some(abs_idx);
        let bg = if selected {
            p.selection
        } else if hovered {
            p.focus_surface
        } else {
            p.elevated_surface
        };
        let label_fg = if item.is_peer {
            peer_color(item.label.trim_start_matches('@'))
        } else if selected {
            p.accent
        } else {
            p.primary_text
        };

        let prefix = if selected { "▎ " } else { "  " };
        let cmd_cell = truncate_with_ellipsis(&item.label, cmd_w);
        let cat_cell = truncate_with_ellipsis(&item.category, cat_w);
        let desc_cell = truncate_with_ellipsis(&item.description, desc_w);

        let mut spans = vec![
            Span::styled(prefix, Style::default().fg(p.accent).bg(bg)),
            Span::styled(
                format!("{cmd_cell:<cmd_w$}"),
                Style::default()
                    .fg(label_fg)
                    .bg(bg)
                    .add_modifier(if selected {
                        Modifier::BOLD
                    } else {
                        Modifier::empty()
                    }),
            ),
            Span::styled("  ", Style::default().bg(bg)),
            Span::styled(
                format!("{cat_cell:<cat_w$}"),
                Style::default().fg(p.muted_text).bg(bg),
            ),
        ];
        if desc_w > 0 {
            spans.push(Span::styled("  ", Style::default().bg(bg)));
            spans.push(Span::styled(
                format!("{desc_cell:<desc_w$}"),
                Style::default()
                    .fg(if selected {
                        p.primary_text
                    } else {
                        p.secondary_text
                    })
                    .bg(bg),
            ));
        }

        lines.push(Line::from(spans));
    }

    f.render_widget(
        Paragraph::new(lines).style(Style::default().bg(p.elevated_surface)),
        inner,
    );
}
