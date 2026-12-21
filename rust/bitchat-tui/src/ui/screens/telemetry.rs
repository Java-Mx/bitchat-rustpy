//! System Telemetry Screen matching Python/Textual Screenshot 5 (`telemetry.py`).
//!
//! - Crisp white/neutral foreground for ordinary diagnostic information (no sea of green `[✓]`)
//! - Complete real OS Wi-Fi, Network, IPv4/IPv6, Subnet, Gateway, DNS, Adapter & LAN diagnostics
//! - Properly wrapped & right-bounded cards with consistent internal padding (zero clipping)
//! - Full mouse & keyboard parity: clickable collapsible detail bars + Tab-focusable footer buttons

use ratatui::layout::{Alignment, Constraint, Direction, Layout, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, TelemetryFocus};
use crate::ui::components::button::{
    render_button_row, render_single_button, ButtonKind, ButtonSpec, ButtonState, BUTTON_GAP,
};
use crate::ui::layout::{rect_contains, truncate_with_ellipsis, wrap_text};

pub const TELEMETRY_BUTTON_IDS: [&str; 5] = ["refresh", "retry_ble", "retry_lan", "export", "back"];

pub fn render_telemetry(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.telemetry_footer.clear();
    state.hit_map.telemetry_toggles.clear();
    f.render_widget(Block::default().style(Style::default().bg(p.app_bg)), area);

    let outer = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Min(10), Constraint::Length(3)])
        .split(area);

    // Consistent outer horizontal & top padding so cards never hug terminal edges
    let body_rect = Rect::new(
        outer[0].x.saturating_add(2),
        outer[0].y.saturating_add(1),
        outer[0].width.saturating_sub(4),
        outer[0].height.saturating_sub(1),
    );

    if body_rect.width < 28 || body_rect.height < 6 {
        return;
    }

    let card_w = body_rect.width as usize;
    let inner_w = card_w.saturating_sub(2); // inside left `│` and right `│`
    let content_w = inner_w.saturating_sub(4).max(16); // 2-col left/right padding inside every card

    let mut lines: Vec<Line<'static>> = Vec::new();
    let mut toggle_line_indices: Vec<usize> = Vec::new();

    // Render a cleanly bounded, wrapped, padded card into `lines`
    let push_card = |out: &mut Vec<Line<'static>>,
                     toggles: &mut Vec<usize>,
                     title: &str,
                     rows: Vec<CardRow>| {
        out.push(Line::from(Span::styled(
            format!("╭{}╮", "─".repeat(inner_w)),
            Style::default().fg(p.border),
        )));
        let title_fit = truncate_with_ellipsis(title, content_w);
        out.push(Line::from(vec![
            Span::styled("│  ", Style::default().fg(p.border)),
            Span::styled(
                format!("{title_fit:<content_w$}"),
                Style::default()
                    .fg(p.accent)
                    .bg(p.app_bg)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled("  │", Style::default().fg(p.border)),
        ]));

        for row in rows {
            match row {
                CardRow::Check {
                    ok,
                    text,
                    warn,
                    err,
                } => {
                    let prefix = if err || warn {
                        "[!] "
                    } else if ok {
                        "[✓] "
                    } else {
                        "[—] "
                    };
                    // Section 9.1: White/neutral foreground for ordinary diagnostics;
                    // semantic color ONLY for real warnings or errors.
                    let prefix_fg = if err {
                        p.error
                    } else if warn {
                        p.warning
                    } else if ok {
                        p.primary_text
                    } else {
                        p.muted_text
                    };
                    let text_fg = if err {
                        p.error
                    } else if warn {
                        p.warning
                    } else {
                        p.primary_text
                    };

                    let wrap_w = content_w.saturating_sub(4).max(12);
                    let wrapped = wrap_text(&text, wrap_w);
                    for (li, seg) in wrapped.into_iter().enumerate() {
                        let lead = if li == 0 { prefix } else { "    " };
                        let pad = content_w.saturating_sub(4 + seg.chars().count());
                        out.push(Line::from(vec![
                            Span::styled("│  ", Style::default().fg(p.border)),
                            Span::styled(lead, Style::default().fg(prefix_fg)),
                            Span::styled(seg, Style::default().fg(text_fg)),
                            Span::raw(" ".repeat(pad)),
                            Span::styled("  │", Style::default().fg(p.border)),
                        ]));
                    }
                }
                CardRow::KeyVal {
                    label,
                    value,
                    muted,
                } => {
                    let label_str = format!("{label}: ");
                    let l_len = label_str.chars().count();
                    let wrap_w = content_w.saturating_sub(l_len.min(24)).max(12);
                    let wrapped = wrap_text(&value, wrap_w);
                    let val_fg = if muted { p.muted_text } else { p.primary_text };
                    for (li, seg) in wrapped.into_iter().enumerate() {
                        if li == 0 {
                            let used = l_len + seg.chars().count();
                            let pad = content_w.saturating_sub(used);
                            out.push(Line::from(vec![
                                Span::styled("│  ", Style::default().fg(p.border)),
                                Span::styled(label_str.clone(), Style::default().fg(p.muted_text)),
                                Span::styled(seg, Style::default().fg(val_fg)),
                                Span::raw(" ".repeat(pad)),
                                Span::styled("  │", Style::default().fg(p.border)),
                            ]));
                        } else {
                            let indent = "  ";
                            let used = 2 + seg.chars().count();
                            let pad = content_w.saturating_sub(used);
                            out.push(Line::from(vec![
                                Span::styled("│  ", Style::default().fg(p.border)),
                                Span::raw(indent),
                                Span::styled(seg, Style::default().fg(val_fg)),
                                Span::raw(" ".repeat(pad)),
                                Span::styled("  │", Style::default().fg(p.border)),
                            ]));
                        }
                    }
                }
                CardRow::SubLine { text, fg } => {
                    let wrapped = wrap_text(&text, content_w.saturating_sub(2).max(12));
                    for seg in wrapped {
                        let used = 2 + seg.chars().count();
                        let pad = content_w.saturating_sub(used);
                        out.push(Line::from(vec![
                            Span::styled("│  ", Style::default().fg(p.border)),
                            Span::raw("  "),
                            Span::styled(seg, Style::default().fg(fg)),
                            Span::raw(" ".repeat(pad)),
                            Span::styled("  │", Style::default().fg(p.border)),
                        ]));
                    }
                }
                CardRow::Collapsible { title, expanded } => {
                    toggles.push(out.len());
                    let arrow = if expanded { "▾ " } else { "▸ " };
                    let bar_text = truncate_with_ellipsis(&format!(" {arrow}{title} "), content_w);
                    let pad = content_w.saturating_sub(bar_text.chars().count());
                    out.push(Line::from(vec![
                        Span::styled("│  ", Style::default().fg(p.border)),
                        Span::styled(
                            bar_text,
                            Style::default()
                                .fg(p.primary_text)
                                .bg(p.collapsible_bg)
                                .add_modifier(Modifier::BOLD),
                        ),
                        Span::raw(" ".repeat(pad)),
                        Span::styled("  │", Style::default().fg(p.border)),
                    ]));
                }
                CardRow::Spacer => {
                    out.push(Line::from(vec![
                        Span::styled("│  ", Style::default().fg(p.border)),
                        Span::raw(" ".repeat(content_w)),
                        Span::styled("  │", Style::default().fg(p.border)),
                    ]));
                }
            }
        }

        out.push(Line::from(Span::styled(
            format!("╰{}╯", "─".repeat(inner_w)),
            Style::default().fg(p.border),
        )));
    };

    // Card 1: Application Status
    let lan_phase = state.lan_telemetry.phase;
    let transport_status_text = if state.active_transport
        == _bitchat_core::connect::TransportKind::Lan
        || state.lan_started
    {
        match lan_phase {
            _bitchat_core::lan::LanTransportPhase::Connected => "LAN CONNECTED",
            _bitchat_core::lan::LanTransportPhase::DiscoveryOnly => "LAN SCANNING (0 PEERS)",
            _bitchat_core::lan::LanTransportPhase::Listening => "LAN LISTENING (0 PEERS)",
            _bitchat_core::lan::LanTransportPhase::Starting => "LAN STARTING",
            _bitchat_core::lan::LanTransportPhase::Error => "LAN ERROR",
            _bitchat_core::lan::LanTransportPhase::Stopped => "LAN STOPPED",
            _bitchat_core::lan::LanTransportPhase::Disabled => {
                if state.lan_started {
                    "LAN SCANNING (0 PEERS)"
                } else {
                    "LAN DISABLED"
                }
            }
        }
    } else if state.ble_started {
        "BLUETOOTH ACTIVE"
    } else {
        "OFFLINE"
    };
    let mut app_rows = vec![
        CardRow::check(
            true,
            format!(
                "BitChat v{} • {} ({}) • Native Rust (Zero Python)",
                state.version,
                std::env::consts::OS,
                std::env::consts::ARCH
            ),
        ),
        CardRow::check(
            lan_phase.is_running_transport() || state.ble_started,
            format!(
                "Transport: {}; selected: {} • Health: {}",
                transport_status_text,
                state.active_transport.as_str().to_uppercase(),
                state.overall_health.to_uppercase()
            ),
        ),
        CardRow::check(
            true,
            format!(
                "Application running • security mode: {} • uptime {:.0}s • {} connected peers",
                state.settings.security_mode,
                state.uptime_seconds,
                state.connected_peer_count()
            ),
        ),
        CardRow::check(true, format!("Local peer ID: {}", state.peer_id)),
        CardRow::Spacer,
        CardRow::Collapsible {
            title: "Runtime and performance details (T or Click)".to_string(),
            expanded: state.telemetry_show_details,
        },
    ];
    if state.telemetry_show_details {
        let sent = state.counters.get("messages_sent").copied().unwrap_or(0);
        let recv = state
            .counters
            .get("messages_received")
            .copied()
            .unwrap_or(0);
        let hs = state
            .counters
            .get("handshakes_completed")
            .copied()
            .unwrap_or(0);
        app_rows.push(CardRow::KeyVal {
            label: "Counters".to_string(),
            value: format!("Messages sent: {sent} • received: {recv} • Noise XX handshakes: {hs}"),
            muted: false,
        });
        app_rows.push(CardRow::KeyVal {
            label: "Data directory".to_string(),
            value: state.data_dir.display().to_string(),
            muted: true,
        });
    }
    push_card(
        &mut lines,
        &mut toggle_line_indices,
        "Application Status",
        app_rows,
    );

    // Card 2: Bluetooth / BLE
    let ble = &state.ble_telemetry;
    let (ble_headline, ble_roles) = if let Some(ref s) = state.ble_summary {
        (
            format!(
                "{} — radio {}; adapter: {}",
                s.headline, s.adapter_state, ble.adapter_name
            ),
            s.roles_line.clone(),
        )
    } else {
        (
            format!(
                "BLE: {} — radio {}; adapter: {}",
                if ble.adapter_present {
                    "Detected"
                } else {
                    "Unavailable"
                },
                ble.adapter_state,
                if ble.adapter_name.is_empty() {
                    "Unavailable"
                } else {
                    &ble.adapter_name
                }
            ),
            format!(
                "Central: {}  |  Peripheral: {}",
                if ble.scanning_active {
                    "Active"
                } else if ble.central_supported {
                    "Standby"
                } else {
                    "Unavailable"
                },
                if ble.peripheral_active {
                    "Active"
                } else if ble.peripheral_failed {
                    "Unavailable"
                } else {
                    "Standby"
                }
            ),
        )
    };
    let mut ble_rows = vec![
        CardRow::check(ble.adapter_present, ble_headline),
        CardRow::check(ble.scanning_active, ble_roles),
        CardRow::check(
            ble.peripheral_active,
            format!(
                "GATT Service: {}; Advertising: {}",
                if ble.peripheral_active {
                    "Registered"
                } else {
                    "Not Registered"
                },
                if ble.peripheral_active {
                    "Active"
                } else {
                    "Inactive"
                }
            ),
        ),
        CardRow::check(
            true,
            format!(
                "Connected BLE peers: {} (discovered: {})",
                ble.connected_central_count + ble.connected_server_clients_count,
                ble.discovered_peers_count
            ),
        ),
    ];
    if let Some(warn) = state
        .ble_summary
        .as_ref()
        .and_then(|s| s.warning_message.as_ref())
    {
        ble_rows.push(CardRow::warn(warn.clone()));
    }
    ble_rows.push(CardRow::Spacer);
    ble_rows.push(CardRow::Collapsible {
        title: "Bluetooth technical details (T or Click)".to_string(),
        expanded: state.telemetry_show_details,
    });
    if state.telemetry_show_details {
        ble_rows.push(CardRow::KeyVal {
            label: "Platform backend".to_string(),
            value: format!("{} • Active MTU: {}B", ble.backend_name, ble.active_mtu),
            muted: false,
        });
        if let Some(err) = ble.peripheral_error.as_ref().or(ble.last_error.as_ref()) {
            ble_rows.push(CardRow::warn(format!("Last BLE diagnostic: {err}")));
        }
    }
    push_card(
        &mut lines,
        &mut toggle_line_indices,
        "Bluetooth / BLE",
        ble_rows,
    );

    // Card 3: Wi-Fi / Network & BitChat LAN Transport (Full Python-parity real OS diagnostics!)
    let lan = &state.lan_telemetry;
    let mut net_rows = Vec::new();
    if let Some(ref net) = state.network_diag {
        let host = &net.host_network;
        let connected = host.status.eq_ignore_ascii_case("connected");
        let conn_summary = match (&host.connection_name, host.connection_type.as_str()) {
            (Some(cname), ctype) if !cname.is_empty() => {
                format!(
                    "Network connection: {} — {} ({})",
                    host.status, cname, ctype
                )
            }
            (_, ctype) => format!("Network connection: {} ({})", host.status, ctype),
        };
        net_rows.push(CardRow::check(connected, conn_summary));

        let iface_summary = match (&host.active_interface, &host.adapter_description) {
            (Some(name), Some(desc)) => {
                format!(
                    "Active interface: {name} ({desc}); {}",
                    host.interface_state
                )
            }
            (Some(name), None) => format!("Active interface: {name}; {}", host.interface_state),
            _ => "Active interface: Unavailable".to_string(),
        };
        net_rows.push(CardRow::check(
            host.active_interface.is_some(),
            iface_summary,
        ));

        let ipv4_str = if host.ipv4_addresses.is_empty() {
            "Unavailable".to_string()
        } else {
            host.ipv4_addresses.join(", ")
        };
        let ipv6_str = if host.ipv6_addresses.is_empty() {
            "Unavailable".to_string()
        } else {
            host.ipv6_addresses.join(", ")
        };
        net_rows.push(CardRow::check(
            !host.ipv4_addresses.is_empty() || !host.ipv6_addresses.is_empty(),
            format!("IPv4: {ipv4_str}; IPv6: {ipv6_str}"),
        ));

        let prefix_str = if host.subnet_prefixes.is_empty() {
            "Unavailable".to_string()
        } else {
            host.subnet_prefixes
                .iter()
                .map(|p| p.to_string())
                .collect::<Vec<_>>()
                .join(", ")
        };
        let gw_str = host.default_gateway.as_deref().unwrap_or("Unavailable");
        net_rows.push(CardRow::check(
            host.default_gateway.is_some(),
            format!("Subnet prefix: {prefix_str}; gateway: {gw_str}"),
        ));

        let dns_str = if host.dns_servers.is_empty() {
            "Unavailable".to_string()
        } else {
            host.dns_servers.join(", ")
        };
        if host.ssid.is_some() || host.connection_type == "Wi-Fi" {
            let ssid_str = host.ssid.as_deref().unwrap_or("Unavailable");
            let sig_str = host
                .signal_percent
                .map(|s| format!("{s}%"))
                .unwrap_or_else(|| "Unavailable".to_string());
            net_rows.push(CardRow::check(
                host.ssid.is_some(),
                format!("SSID: {ssid_str}; signal: {sig_str}; DNS: {dns_str}"),
            ));
        } else {
            net_rows.push(CardRow::check(
                !host.dns_servers.is_empty(),
                format!("DNS servers: {dns_str}"),
            ));
        }

        // Dense structured metadata rows matching Python Screenshot 5
        net_rows.push(CardRow::KeyVal {
            label: "Network status".to_string(),
            value: host.status.clone(),
            muted: false,
        });
        net_rows.push(CardRow::KeyVal {
            label: "Connection name".to_string(),
            value: host
                .connection_name
                .clone()
                .unwrap_or_else(|| "Unavailable".to_string()),
            muted: false,
        });
        net_rows.push(CardRow::KeyVal {
            label: "Connection type".to_string(),
            value: host.connection_type.clone(),
            muted: false,
        });
        net_rows.push(CardRow::KeyVal {
            label: "Network interface".to_string(),
            value: format!(
                "{}{}",
                host.active_interface.as_deref().unwrap_or("Unavailable"),
                if host.is_default_route {
                    "; default route"
                } else {
                    ""
                }
            ),
            muted: false,
        });
        if let Some(ref desc) = host.adapter_description {
            net_rows.push(CardRow::KeyVal {
                label: "Adapter description".to_string(),
                value: desc.clone(),
                muted: false,
            });
        }
        if let Some(ref prof) = host.network_profile {
            net_rows.push(CardRow::KeyVal {
                label: "Network profile".to_string(),
                value: prof.clone(),
                muted: false,
            });
        }
        net_rows.push(CardRow::KeyVal {
            label: "Firewall posture".to_string(),
            value: net.firewall.status_label.clone(),
            muted: false,
        });
        for note in &host.availability_notes {
            net_rows.push(CardRow::SubLine {
                text: format!("Note: {note}"),
                fg: p.muted_text,
            });
        }
    } else {
        net_rows.push(CardRow::check(
            false,
            "Host network probe pending (press R or click Refresh)".to_string(),
        ));
    }

    net_rows.push(CardRow::Spacer);
    let lan_card_label = match lan.phase {
        _bitchat_core::lan::LanTransportPhase::Connected => format!(
            "BitChat LAN Transport: Connected — TCP :{} • UDP Discovery :{} • {} peers",
            lan.listening_port, lan.discovery_port, lan.connected_peers_count
        ),
        _bitchat_core::lan::LanTransportPhase::DiscoveryOnly => format!(
            "BitChat LAN Transport: Scanning / Discovery Only — TCP :{} • UDP :{} • 0 connected peers",
            lan.listening_port, lan.discovery_port
        ),
        _bitchat_core::lan::LanTransportPhase::Listening => format!(
            "BitChat LAN Transport: Listening (Discovery Off) — TCP :{} • 0 connected peers",
            lan.listening_port
        ),
        _bitchat_core::lan::LanTransportPhase::Starting => {
            "BitChat LAN Transport: Starting...".to_string()
        }
        _bitchat_core::lan::LanTransportPhase::Error => format!(
            "BitChat LAN Transport: Error — {}",
            lan.last_error.as_deref().unwrap_or("Startup failed")
        ),
        _bitchat_core::lan::LanTransportPhase::Stopped => format!(
            "BitChat LAN Transport: Stopped (TCP :{}, UDP :{})",
            state.settings.lan_tcp_port, state.settings.lan_discovery_port
        ),
        _bitchat_core::lan::LanTransportPhase::Disabled => format!(
            "BitChat LAN Transport: Disabled (TCP :{}, UDP :{})",
            state.settings.lan_tcp_port, state.settings.lan_discovery_port
        ),
    };
    net_rows.push(CardRow::check(
        lan.phase.is_running_transport(),
        lan_card_label,
    ));
    if !lan.broadcast_targets.is_empty() {
        net_rows.push(CardRow::KeyVal {
            label: "Broadcast targets".to_string(),
            value: lan.broadcast_targets.join(", "),
            muted: true,
        });
    }
    if let Some(ref err) = lan.last_error {
        net_rows.push(CardRow::warn(format!("LAN transport detail: {err}")));
    }

    net_rows.push(CardRow::Collapsible {
        title: "Network interfaces & provider details (T or Click)".to_string(),
        expanded: state.telemetry_show_details,
    });
    if state.telemetry_show_details {
        if let Some(ref net) = state.network_diag {
            net_rows.push(CardRow::KeyVal {
                label: "Diagnostics provider".to_string(),
                value: net.host_network.provider_backend.clone(),
                muted: true,
            });
            for iface in &net.host_network.interfaces {
                let kind_tag = if iface.is_virtual {
                    format!("{}, Virtual", iface.kind)
                } else {
                    format!("{}, Physical", iface.kind)
                };
                let addrs = if !iface.ipv4_addresses.is_empty() {
                    iface.ipv4_addresses.join(", ")
                } else if !iface.ipv6_addresses.is_empty() {
                    iface.ipv6_addresses.join(", ")
                } else {
                    "No IP".to_string()
                };
                let desc = if iface.description.is_empty() {
                    String::new()
                } else {
                    format!(" — {}", iface.description)
                };
                net_rows.push(CardRow::SubLine {
                    text: format!(
                        "{} [{}] {} ({}){}",
                        iface.name, kind_tag, addrs, iface.operational_state, desc
                    ),
                    fg: p.secondary_text,
                });
            }
        }
    }
    push_card(
        &mut lines,
        &mut toggle_line_indices,
        "Wi-Fi / Network & LAN Transport",
        net_rows,
    );

    // Card 4: Identity & Security
    let mut id_rows =
        vec![
        CardRow::check(
            true,
            format!("Local Nickname: {} • Peer ID: {}", state.nickname, state.peer_id),
        ),
        CardRow::check(true, format!("SHA-256 Fingerprint: {}", state.fingerprint)),
        CardRow::SubLine {
            text: "Private keys are zeroized on exit and never exposed in UI or diagnostic exports."
                .to_string(),
            fg: p.muted_text,
        },
    ];
    if let Some(ref path) = state.last_export_path {
        id_rows.push(CardRow::SubLine {
            text: format!("✓ Exported sanitized diagnostics: {}", path.display()),
            fg: p.primary_text,
        });
    }
    for diag in state.diagnostics.iter().take(3) {
        id_rows.push(CardRow::warn(format!(
            "[{} ×{}] {}",
            diag.component.to_uppercase(),
            diag.occurrence_count,
            diag.summary
        )));
    }
    push_card(
        &mut lines,
        &mut toggle_line_indices,
        "Identity & Security",
        id_rows,
    );

    let max_scroll = lines.len().saturating_sub(body_rect.height as usize);
    if state.telemetry_scroll > max_scroll {
        state.telemetry_scroll = max_scroll;
    }
    let scroll = state.telemetry_scroll;

    // Register clickable hitboxes for every visible collapsible bar
    for line_idx in toggle_line_indices {
        if line_idx >= scroll && line_idx < scroll + body_rect.height as usize {
            let y = body_rect.y.saturating_add((line_idx - scroll) as u16);
            state
                .hit_map
                .telemetry_toggles
                .push(Rect::new(body_rect.x, y, body_rect.width, 1));
        }
    }

    f.render_widget(
        Paragraph::new(lines)
            .scroll((scroll as u16, 0))
            .style(Style::default().bg(p.app_bg)),
        body_rect,
    );

    // Unified clean flat white footer buttons with keyboard focus & hover feedback
    let footer_block = Block::default()
        .borders(Borders::TOP)
        .border_style(Style::default().fg(p.divider))
        .padding(Padding::new(2, 2, 1, 0))
        .style(Style::default().bg(p.header_bg));
    let footer_inner = footer_block.inner(outer[1]);
    f.render_widget(footer_block, outer[1]);

    let btn_state = |idx: usize| -> ButtonState {
        if state.telemetry_focus == TelemetryFocus::Footer(idx) {
            ButtonState::Focused
        } else {
            ButtonState::Normal
        }
    };
    let buttons = [
        ButtonSpec::new("refresh", "Refresh", ButtonKind::Contextual)
            .with_width(11)
            .with_state(btn_state(0)),
        ButtonSpec::new("retry_ble", "Retry BLE", ButtonKind::Contextual)
            .with_width(13)
            .with_state(btn_state(1)),
        ButtonSpec::new("retry_lan", "Retry LAN", ButtonKind::Contextual)
            .with_width(13)
            .with_state(btn_state(2)),
        ButtonSpec::new("export", "Export JSON", ButtonKind::Contextual)
            .with_width(15)
            .with_state(btn_state(3)),
        ButtonSpec::new("back", "Back (Esc)", ButtonKind::Secondary)
            .with_width(14)
            .with_state(btn_state(4)),
    ];
    let hits = render_button_row(f, footer_inner, &buttons, Alignment::Right, BUTTON_GAP, &p);
    if let Some((col, row)) = state.hover_pos {
        for (idx, (rect, _)) in hits.iter().enumerate() {
            if rect_contains(*rect, col, row)
                && state.telemetry_focus != TelemetryFocus::Footer(idx)
            {
                let hovered = buttons[idx].with_state(ButtonState::Hovered);
                render_single_button(f, *rect, &hovered, false, &p);
            }
        }
    }
    let buttons_left_x = hits
        .first()
        .map(|(r, _)| r.x)
        .unwrap_or(footer_inner.x.saturating_add(footer_inner.width));
    state.hit_map.telemetry_footer.extend(hits);

    if let Some(ref banner) = state.telemetry_status_banner {
        let left_w = buttons_left_x
            .saturating_sub(footer_inner.x)
            .saturating_sub(2);
        if left_w > 12 {
            f.render_widget(
                Paragraph::new(Line::from(Span::styled(
                    truncate_with_ellipsis(banner, left_w as usize),
                    Style::default().fg(p.muted_text).bg(p.header_bg),
                ))),
                Rect::new(footer_inner.x, footer_inner.y, left_w, 1),
            );
        }
    }
}

enum CardRow {
    Check {
        ok: bool,
        text: String,
        warn: bool,
        err: bool,
    },
    KeyVal {
        label: String,
        value: String,
        muted: bool,
    },
    SubLine {
        text: String,
        fg: ratatui::style::Color,
    },
    Collapsible {
        title: String,
        expanded: bool,
    },
    Spacer,
}

impl CardRow {
    fn check(ok: bool, text: String) -> Self {
        Self::Check {
            ok,
            text,
            warn: false,
            err: false,
        }
    }

    fn warn(text: String) -> Self {
        Self::Check {
            ok: false,
            text,
            warn: true,
            err: false,
        }
    }
}
