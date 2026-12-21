//! Home / Dashboard screen matching `src/bitchat/tui/screens/home.py`.
//!
//! Centered 3-line geometric block wordmark, subtitle, borderless centered
//! interactive text menu with moving `>` highlight, and keyboard navigation hint.

use ratatui::layout::{Alignment, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Paragraph};
use ratatui::Frame;

use crate::app::state::AppState;

/// Exact 25×3 pixel-art `BITCHAT` wordmark derived from `bitchat-new-logo.svg`
/// (`viewBox="0 0 25 3"`). Each pixel is rendered as two full blocks (`██`) so
/// pixels remain square in standard 1:2 terminal character cells (50 cols × 3 rows).
pub const WORDMARK_LINES: [&str; 3] = [
    "██████  ██  ██████  ██████  ██  ██  ██████  ██████",
    "████    ██    ██    ██      ██████  ██████    ██  ",
    "██████  ██    ██    ██████  ██  ██  ██  ██    ██  ",
];

/// Compact 1× pixel-art fallback (25 cols × 3 rows) for very narrow terminals (< 54 cols).
pub const WORDMARK_LINES_COMPACT: [&str; 3] = [
    "███ █ ███ ███ █ █ ███ ███",
    "██  █  █  █   ███ ███  █ ",
    "███ █  █  ███ █ █ █ █  █ ",
];

pub const HOME_MENU_ITEMS: [(&str, &str, &str); 6] = [
    ("connect", "1", "Connect"),
    ("peers", "2", "Peers"),
    ("settings", "3", "Settings"),
    ("commands", "4", "Commands"),
    ("telemetry", "5", "System Telemetry"),
    ("quit", "6", "Quit"),
];

pub fn render_home(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.home_items.clear();

    // Full app background
    f.render_widget(Block::default().style(Style::default().bg(p.app_bg)), area);

    // Content block height: 3 wordmark + 1 gap + 1 subtitle + 2 gap + 6 menu + 2 gap + 1 footer = 16
    let content_h = 17u16;
    let start_y = area.y + area.height.saturating_sub(content_h) / 2;

    // 1. Theme-adaptable pixel-art wordmark (2× square pixels on normal terminals, 1× compact on narrow)
    let wordmark = if area.width >= 54 {
        &WORDMARK_LINES
    } else {
        &WORDMARK_LINES_COMPACT
    };
    let mut wm_lines: Vec<Line<'static>> = wordmark
        .iter()
        .map(|l| {
            Line::from(Span::styled(
                (*l).to_string(),
                Style::default()
                    .fg(p.logo_primary)
                    .bg(p.app_bg)
                    .add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center)
        })
        .collect();
    wm_lines.push(Line::raw(""));
    wm_lines.push(
        Line::from(Span::styled(
            format!(
                "Encrypted Peer-to-Peer Mesh • Decentralized • v{}",
                state.version
            ),
            Style::default().fg(p.logo_subtitle).bg(p.app_bg),
        ))
        .alignment(Alignment::Center),
    );

    let header_rect = Rect::new(
        area.x,
        start_y,
        area.width,
        5.min(area.height.saturating_sub(start_y.saturating_sub(area.y))),
    );
    f.render_widget(
        Paragraph::new(wm_lines).style(Style::default().bg(p.app_bg)),
        header_rect,
    );

    // 2. Centered borderless interactive menu (no cards, no button backgrounds)
    let menu_w = 28u16.min(area.width.saturating_sub(4));
    let menu_x = area.x + area.width.saturating_sub(menu_w) / 2;
    let menu_y = start_y.saturating_add(7);

    for (idx, (_, num, label)) in HOME_MENU_ITEMS.iter().enumerate() {
        let row_y = menu_y.saturating_add(idx as u16);
        if row_y >= area.y + area.height.saturating_sub(2) {
            break;
        }
        let row_rect = Rect::new(menu_x, row_y, menu_w, 1);
        state.hit_map.home_items.push((row_rect, idx));

        let selected = idx == state.home_selected;
        let line = if selected {
            Line::from(vec![
                Span::styled(
                    "> ",
                    Style::default()
                        .fg(p.accent)
                        .bg(p.app_bg)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    format!("{num}  "),
                    Style::default()
                        .fg(p.accent)
                        .bg(p.app_bg)
                        .add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    (*label).to_string(),
                    Style::default()
                        .fg(p.accent)
                        .bg(p.app_bg)
                        .add_modifier(Modifier::BOLD),
                ),
            ])
        } else {
            Line::from(vec![
                Span::styled("  ", Style::default().bg(p.app_bg)),
                Span::styled(
                    format!("{num}  "),
                    Style::default().fg(p.dim_text).bg(p.app_bg),
                ),
                Span::styled(
                    (*label).to_string(),
                    Style::default().fg(p.primary_text).bg(p.app_bg),
                ),
            ])
        };

        f.render_widget(Paragraph::new(line), row_rect);
    }

    // 3. Footer hint
    let footer_y = menu_y
        .saturating_add(HOME_MENU_ITEMS.len() as u16 + 2)
        .min(area.y + area.height.saturating_sub(1));
    let footer_rect = Rect::new(area.x, footer_y, area.width, 1);
    let footer = Line::from(Span::styled(
        "↑ / ↓ Navigate     Enter Select     [Q] Quit",
        Style::default().fg(p.dim_text).bg(p.app_bg),
    ))
    .alignment(Alignment::Center);
    f.render_widget(Paragraph::new(footer), footer_rect);
}
