//! 4-row StatusBar matching Python/Textual Screenshots 3 & 6 (`status_bar.py`)
//! and Peer Management's unified dark-surface bold button system.
//!
//! Renders 6 genuine background-backed bold buttons (`Edit`, `Settings`, `Peers`
//! on row 1; `Commands`, `Help`, `Quit` on row 2 separated by a clean vertical gap
//! and horizontal inter-button spacing) with distinct Normal, Hovered, Focused,
//! Activated, and Disabled states plus floating shortcut tooltips.

use _bitchat_core::application::session::PUBLIC_CHANNEL;
use _bitchat_core::connect::TransportKind;
use _bitchat_core::lan::LanTransportPhase;
use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Clear, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, ChatFocus};
use crate::input::{active_key_for_action, format_key_display};
use crate::ui::components::button::{render_button_row, ButtonKind, ButtonSpec, ButtonState};

pub const STATUS_ACTION_IDS: [&str; 6] = [
    "edit_theme",
    "settings",
    "peers",
    "commands",
    "help",
    "quit",
];

const ACTION_ROW_1: [(&str, &str, ButtonKind); 3] = [
    ("edit_theme", "Edit", ButtonKind::Navigation),
    ("settings", "Settings", ButtonKind::Navigation),
    ("peers", "Peers", ButtonKind::Navigation),
];
const ACTION_ROW_2: [(&str, &str, ButtonKind); 3] = [
    ("commands", "Commands", ButtonKind::Navigation),
    ("help", "Help", ButtonKind::Navigation),
    ("quit", "Quit", ButtonKind::Destructive),
];

pub fn tooltip_for_action(action_id: &str, state: &AppState) -> String {
    let kb = &state.settings.keybindings;
    let disp = |k: &str| format_key_display(&active_key_for_action(k, kb));
    match action_id {
        "edit_theme" => format!("Edit Theme ({})", disp("edit_theme")),
        "settings" => format!("Settings ({})", disp("settings")),
        "peers" => format!("Peers ({})", disp("peers")),
        "commands" => format!("Commands ({})", disp("commands")),
        "help" => format!("Help ({})", disp("help")),
        "quit" => format!("Quit ({})", disp("quit")),
        _ => String::new(),
    }
}

pub fn render_status_bar(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.status_buttons.clear();

    let outer = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::horizontal(1))
        .style(Style::default().bg(p.header_bg));
    let inner = outer.inner(area);
    f.render_widget(outer, area);

    if inner.height == 0 || inner.width < 12 {
        return;
    }

    // Compact 3x2 right-aligned button grid matching Python TUI (`grid-size: 3 2; grid-gutter: 0;`)
    // Width 12 accommodates 8-char labels ("Settings", "Commands") with 2-col padding on each side.
    let show_grid = inner.width >= 60;
    let btn_w: u16 = 12;
    let gap: u16 = 0;
    let grid_w: u16 = btn_w * 3;

    let (left_area, right_area) = if show_grid {
        let cols = Layout::default()
            .direction(Direction::Horizontal)
            .constraints([Constraint::Fill(1), Constraint::Length(grid_w)])
            .split(inner);
        (cols[0], Some(cols[1]))
    } else {
        (inner, None)
    };

    // Left 3-line dense telemetry matching Python reference
    let (mesh_text, mesh_color) = match state.active_transport {
        TransportKind::Offline => ("● Offline Mode (Local Only)".to_string(), p.error),
        TransportKind::Lan => {
            let lan = &state.lan_telemetry;
            let connected = state.connected_peer_count().max(lan.connected_peers_count);
            let effective_phase = if lan.phase == LanTransportPhase::Disabled && state.lan_started {
                if connected > 0 {
                    LanTransportPhase::Connected
                } else if lan.udp_listener_active {
                    LanTransportPhase::DiscoveryOnly
                } else {
                    LanTransportPhase::Listening
                }
            } else {
                lan.phase
            };
            match effective_phase {
                LanTransportPhase::Connected => {
                    let plural = if connected == 1 { "peer" } else { "peers" };
                    (
                        format!(
                            "● LAN Connected • TCP :{} • UDP :{} • {} {}",
                            lan.listening_port, lan.discovery_port, connected, plural
                        ),
                        p.success,
                    )
                }
                LanTransportPhase::DiscoveryOnly => {
                    if !lan.has_usable_physical_interface
                        && lan.selected_reason == "no_usable_physical_ipv4_interface"
                        && !lan.tcp_bind_address.starts_with("127.")
                    {
                        (
                            "○ LAN No Active Network • Waiting for Wi-Fi / Ethernet".to_string(),
                            p.warning,
                        )
                    } else {
                        (
                            format!(
                                "○ LAN Scanning • TCP :{} • UDP :{} • 0 peers",
                                lan.listening_port, lan.discovery_port
                            ),
                            p.accent,
                        )
                    }
                }
                LanTransportPhase::Listening => {
                    if !lan.has_usable_physical_interface
                        && lan.selected_reason == "no_usable_physical_ipv4_interface"
                        && !lan.tcp_bind_address.starts_with("127.")
                    {
                        (
                            "○ LAN No Active Network • Waiting for Wi-Fi / Ethernet".to_string(),
                            p.warning,
                        )
                    } else {
                        (
                            format!("○ LAN Listening • TCP :{} • 0 peers", lan.listening_port),
                            p.accent,
                        )
                    }
                }
                LanTransportPhase::Starting => ("○ LAN Starting...".to_string(), p.warning),
                LanTransportPhase::Error => ("● LAN Error • Startup Failed".to_string(), p.error),
                LanTransportPhase::Stopped => {
                    ("○ LAN Stopped • Not Listening".to_string(), p.warning)
                }
                LanTransportPhase::Disabled => ("○ LAN Disabled".to_string(), p.muted_text),
            }
        }
        TransportKind::Bluetooth => {
            let ble = &state.ble_telemetry;
            if state.ble_started {
                let central = if ble.scanning_active {
                    "BLE Central Scanning"
                } else {
                    "BLE Central Idle"
                };
                let periph = if ble.peripheral_active {
                    "BLE Peripheral Active"
                } else if ble.peripheral_failed {
                    "BLE Peripheral Failed"
                } else {
                    "BLE Peripheral Standby"
                };
                (
                    format!("● Bluetooth Active • {central} • {periph}"),
                    p.dm_badge,
                )
            } else if ble.adapter_present {
                (
                    "○ Bluetooth Standby • Radio Detected".to_string(),
                    p.warning,
                )
            } else {
                ("● Bluetooth Unavailable • No Adapter".to_string(), p.error)
            }
        }
    };

    let target_text = if state.active_conversation == PUBLIC_CHANNEL {
        "Target: #public".to_string()
    } else {
        format!(
            "Target: {} (Encrypted DM)",
            state.active_conversation_label()
        )
    };

    let left_lines = vec![
        Line::from(Span::styled(
            mesh_text,
            Style::default()
                .fg(mesh_color)
                .bg(p.header_bg)
                .add_modifier(Modifier::BOLD),
        )),
        Line::from(Span::styled(
            "Noise XX • Forward Secrecy",
            Style::default().fg(p.muted_text).bg(p.header_bg),
        )),
        Line::from(Span::styled(
            target_text,
            Style::default().fg(p.accent).bg(p.header_bg),
        )),
    ];

    f.render_widget(
        Paragraph::new(left_lines).style(Style::default().bg(p.header_bg)),
        left_area,
    );

    // Right 3x2 compact dark-backed bold button block (zero vertical gap between Row 1 and Row 2,
    // zero horizontal gutter between columns — matching Python TUI `#status-actions-grid`)
    let mut hovered_tooltip: Option<(Rect, String)> = None;
    if let Some(grid_rect) = right_area {
        let (r1_area, r2_area) = if grid_rect.height >= 2 {
            let rows = Layout::default()
                .direction(Direction::Vertical)
                .constraints([
                    Constraint::Length(1),
                    Constraint::Length(1),
                    Constraint::Min(0),
                ])
                .split(grid_rect);
            (rows[0], Some(rows[1]))
        } else {
            (grid_rect, None)
        };

        let make_row = |row_idx: usize, items: &[(&'static str, &'static str, ButtonKind); 3]| {
            let mut specs = Vec::with_capacity(3);
            for (col_idx, (action_id, label, kind)) in items.iter().enumerate() {
                let flat_idx = row_idx * 3 + col_idx;
                let is_activated = state.is_button_recently_activated(action_id);
                let is_focused = state.chat_focus == ChatFocus::Footer(flat_idx);
                let is_hovered = state.hovered_status_action == Some(*action_id);
                let btn_state = if is_activated {
                    ButtonState::Activated
                } else if is_focused {
                    ButtonState::Focused
                } else if is_hovered {
                    ButtonState::Hovered
                } else {
                    ButtonState::Normal
                };
                specs.push(
                    ButtonSpec::new(action_id, label, *kind)
                        .with_width(btn_w)
                        .with_state(btn_state),
                );
            }
            specs
        };

        let row1_specs = make_row(0, &ACTION_ROW_1);
        let row2_specs = r2_area.map(|_| make_row(1, &ACTION_ROW_2));

        let hits1 = render_button_row(f, r1_area, &row1_specs, Alignment::Right, gap, &p);
        for (rect, id) in hits1 {
            state.hit_map.status_buttons.push((rect, id));
            if state.hovered_status_action == Some(id)
                || matches!(state.chat_focus, ChatFocus::Footer(i) if STATUS_ACTION_IDS[i] == id)
            {
                hovered_tooltip = Some((rect, tooltip_for_action(id, state)));
            }
        }

        if let (Some(r2), Some(specs2)) = (r2_area, row2_specs) {
            let hits2 = render_button_row(f, r2, &specs2, Alignment::Right, gap, &p);
            for (rect, id) in hits2 {
                state.hit_map.status_buttons.push((rect, id));
                if state.hovered_status_action == Some(id)
                    || matches!(state.chat_focus, ChatFocus::Footer(i) if STATUS_ACTION_IDS[i] == id)
                {
                    hovered_tooltip = Some((rect, tooltip_for_action(id, state)));
                }
            }
        }
    }

    // Floating hover/focus tooltip (zero layout shift!)
    if let Some((btn_rect, tip)) = hovered_tooltip {
        if !tip.is_empty() && area.y >= 1 {
            let tip_w = (tip.chars().count() as u16 + 2).min(area.width);
            let tip_x = btn_rect
                .x
                .min(area.x.saturating_add(area.width).saturating_sub(tip_w));
            let tip_y = area.y.saturating_sub(1);
            let tip_rect = Rect::new(tip_x, tip_y, tip_w, 1);
            f.render_widget(Clear, tip_rect);
            f.render_widget(
                Paragraph::new(Line::from(Span::styled(
                    format!(" {tip} "),
                    Style::default().fg(p.primary_text).bg(p.elevated_surface),
                ))),
                tip_rect,
            );
        }
    }
}
