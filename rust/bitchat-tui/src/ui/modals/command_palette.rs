//! Quick Command Palette modal (`Ctrl+Shift+P`) with mouse click & hover support,
//! restrained neutral border, and subtle dark-blue selection.

use ratatui::layout::{Constraint, Direction, Layout, Position, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Clear, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, CommandPaletteState};
use crate::ui::layout::{centered_fixed_rect, truncate_with_ellipsis};

pub const PALETTE_ENTRIES: [(&str, &str, &str); 11] = [
    (
        "connect",
        "Connect Transport",
        "Select BLE, LAN / Wi-Fi, or Offline Mode",
    ),
    (
        "chat",
        "Open Chat",
        "Go to active conversation and peer sidebar",
    ),
    (
        "peers",
        "Peer Management",
        "Inspect, scan, connect, verify, or block peers",
    ),
    (
        "settings",
        "Settings & Configuration",
        "Edit identity, network, theme, and keybindings",
    ),
    (
        "edit_theme",
        "Edit Theme & Appearance",
        "Switch Midnight/Platinum Black and accent",
    ),
    (
        "commands",
        "Commands & Shortcuts",
        "View full slash command & shortcut reference",
    ),
    (
        "telemetry",
        "System Telemetry",
        "Inspect BLE, LAN, firewall, and export diagnostics",
    ),
    (
        "scan",
        "Trigger Scan / Beacon",
        "Refresh BLE scan or send LAN UDP discovery",
    ),
    (
        "home",
        "Return to Dashboard",
        "Navigate back to BitChat Home screen",
    ),
    (
        "clear",
        "Clear Active Chat",
        "Clear messages in the active conversation",
    ),
    (
        "quit",
        "Quit BitChat",
        "Execute clean 7-phase shutdown and exit",
    ),
];

pub fn filtered_palette_entries(query: &str) -> Vec<(&'static str, &'static str, &'static str)> {
    let q = query.trim().to_ascii_lowercase();
    PALETTE_ENTRIES
        .iter()
        .copied()
        .filter(|(id, title, desc)| {
            q.is_empty()
                || id.contains(&q)
                || title.to_ascii_lowercase().contains(&q)
                || desc.to_ascii_lowercase().contains(&q)
        })
        .collect()
}

pub fn render_command_palette(
    f: &mut Frame<'_>,
    area: Rect,
    state: &mut AppState,
    modal: &CommandPaletteState,
) {
    let p = state.palette();
    state.hit_map.palette_rows.clear();

    let popup = centered_fixed_rect(72, 17, area);
    f.render_widget(Clear, popup);

    let block = Block::default()
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.modal_border))
        .padding(Padding::new(2, 2, 1, 1))
        .style(Style::default().bg(p.modal_bg));
    let inner = block.inner(popup);
    f.render_widget(block, popup);

    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Length(2), Constraint::Min(4)])
        .split(inner);

    let prompt_line = Line::from(vec![
        Span::styled(
            "▸ ",
            Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
        ),
        if modal.query.is_empty() {
            Span::styled(
                "Type to filter actions (Enter/Click to run, Esc to close)...",
                Style::default().fg(p.dim_text),
            )
        } else {
            Span::styled(modal.query.clone(), Style::default().fg(p.primary_text))
        },
    ]);
    f.render_widget(Paragraph::new(prompt_line), chunks[0]);
    let cx = chunks[0]
        .x
        .saturating_add(2 + modal.query.chars().count() as u16)
        .min(
            chunks[0]
                .x
                .saturating_add(chunks[0].width.saturating_sub(1)),
        );
    f.set_cursor_position(Position::new(cx, chunks[0].y));

    let items = filtered_palette_entries(&modal.query);
    let inner_w = chunks[1].width as usize;
    let title_w = 24usize.min(inner_w.saturating_sub(14));
    let desc_w = inner_w.saturating_sub(title_w + 4);
    let mut lines = Vec::new();
    for (idx, (_, title, desc)) in items.iter().enumerate() {
        let row_y = chunks[1].y.saturating_add(idx as u16);
        if row_y >= chunks[1].y.saturating_add(chunks[1].height) {
            break;
        }
        state
            .hit_map
            .palette_rows
            .push((Rect::new(chunks[1].x, row_y, chunks[1].width, 1), idx));

        let sel = idx == modal.selected_index;
        let bg = if sel { p.selection } else { p.modal_bg };
        lines.push(Line::from(vec![
            Span::styled(
                if sel { "▎ " } else { "  " },
                Style::default().fg(p.accent).bg(bg),
            ),
            Span::styled(
                format!("{:<title_w$}", truncate_with_ellipsis(title, title_w)),
                Style::default()
                    .fg(if sel { p.accent } else { p.primary_text })
                    .bg(bg)
                    .add_modifier(if sel {
                        Modifier::BOLD
                    } else {
                        Modifier::empty()
                    }),
            ),
            Span::styled("  ", Style::default().bg(bg)),
            Span::styled(
                truncate_with_ellipsis(desc, desc_w),
                Style::default().fg(p.muted_text).bg(bg),
            ),
        ]));
    }
    if lines.is_empty() {
        lines.push(Line::from(Span::styled(
            "  No matching actions.",
            Style::default().fg(p.dim_text),
        )));
    }
    f.render_widget(Paragraph::new(lines), chunks[1]);
}
