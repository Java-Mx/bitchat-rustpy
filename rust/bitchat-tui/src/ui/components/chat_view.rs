//! ChatView matching Python/Textual Screenshot 6 & `chat_view.py`.
//!
//! Centered accent panel title (`Conversation (#public)`), consistent vertical
//! spacing between consecutive messages in both comfortable and compact density,
//! Unicode-safe multiline wrapping, right-aligned self messages, left-aligned
//! remote peer messages with deterministic CRC32 colors, and distinct system notices.

use _bitchat_core::telemetry::sanitize_terminal_text;
use chrono::{Local, TimeZone};
use ratatui::layout::{Alignment, Rect};
use ratatui::style::{Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, BorderType, Borders, Padding, Paragraph};
use ratatui::Frame;

use crate::app::state::{AppState, InlineKind};
use crate::ui::layout::wrap_text;
use crate::ui::theme::peer_color;

fn format_hhmm(epoch_secs: f64) -> String {
    let secs = epoch_secs as i64;
    if secs <= 0 {
        return Local::now().format("%H:%M").to_string();
    }
    match Local.timestamp_opt(secs, 0).single() {
        Some(dt) => dt.format("%H:%M").to_string(),
        None => Local::now().format("%H:%M").to_string(),
    }
}

pub fn render_chat_view(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    state.hit_map.chat_area = Some(area);

    let conv_label = state.active_conversation_label();
    let title = format!(" Conversation ({conv_label}) ");

    let block = Block::default()
        .title(
            Line::from(Span::styled(
                title,
                Style::default().fg(p.accent).add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        )
        .borders(Borders::ALL)
        .border_type(BorderType::Rounded)
        .border_style(Style::default().fg(p.border))
        .padding(Padding::new(1, 1, 0, 0))
        .style(Style::default().bg(p.app_bg));

    let inner = block.inner(area);
    f.render_widget(block, area);

    if inner.height == 0 || inner.width < 8 {
        return;
    }

    let show_ts = state.effective_show_timestamps();
    let max_w = inner.width as usize;
    let msg_wrap_w = max_w.max(12);
    let mut lines: Vec<Line<'static>> = Vec::new();

    enum Entry<'a> {
        Msg(&'a _bitchat_core::application::session::ChatMessage),
        Inline(&'a crate::app::state::InlineChatEntry),
    }

    let mut timeline: Vec<(f64, Entry<'_>)> = Vec::new();
    for m in &state.messages {
        timeline.push((m.timestamp, Entry::Msg(m)));
    }
    for e in &state.inline_entries {
        if e.conversation == state.active_conversation {
            timeline.push((e.timestamp, Entry::Inline(e)));
        }
    }
    timeline.sort_by(|a, b| a.0.total_cmp(&b.0));

    if timeline.is_empty() {
        lines.push(Line::raw(""));
        lines.push(
            Line::from(Span::styled(
                format!("No messages in {conv_label} yet."),
                Style::default()
                    .fg(p.muted_text)
                    .add_modifier(Modifier::BOLD),
            ))
            .alignment(Alignment::Center),
        );
        lines.push(Line::raw(""));
        for seg in wrap_text(
            "Type a message below, press / for commands, or @peer for encrypted DMs.",
            msg_wrap_w,
        ) {
            lines.push(
                Line::from(Span::styled(seg, Style::default().fg(p.dim_text)))
                    .alignment(Alignment::Center),
            );
        }
    } else {
        let total_items = timeline.len();
        for (item_idx, (_, item)) in timeline.into_iter().enumerate() {
            match item {
                Entry::Inline(e) => {
                    let ts = if show_ts {
                        format!("[{}] ", format_hhmm(e.timestamp))
                    } else {
                        String::new()
                    };
                    let (bullet_color, prefix, text_color) = match e.kind {
                        InlineKind::System => (p.accent, "● ", p.muted_text),
                        InlineKind::Security => (p.dm_badge, "● Security: ", p.secondary_text),
                        InlineKind::Error => (p.error, "! ", p.error),
                    };
                    let prefix_len = ts.chars().count() + prefix.chars().count();
                    let indent = " ".repeat(prefix_len);
                    let clean_text = sanitize_terminal_text(&e.text, true);
                    let wrapped = wrap_text(&clean_text, max_w.saturating_sub(prefix_len).max(12));
                    for (line_i, seg) in wrapped.into_iter().enumerate() {
                        if line_i == 0 {
                            lines.push(Line::from(vec![
                                Span::styled(ts.clone(), Style::default().fg(p.dim_text)),
                                Span::styled(
                                    prefix.to_string(),
                                    Style::default()
                                        .fg(bullet_color)
                                        .add_modifier(Modifier::BOLD),
                                ),
                                Span::styled(seg, Style::default().fg(text_color)),
                            ]));
                        } else {
                            lines.push(Line::from(vec![
                                Span::raw(indent.clone()),
                                Span::styled(seg, Style::default().fg(text_color)),
                            ]));
                        }
                    }
                    // Always add 1 clean blank row after system notices when another item follows
                    if item_idx + 1 < total_items {
                        lines.push(Line::raw(""));
                    }
                }
                Entry::Msg(m) => {
                    if m.is_system {
                        let clean_sys = sanitize_terminal_text(&m.content, true);
                        let wrapped = wrap_text(&clean_sys, max_w.saturating_sub(2).max(12));
                        for (line_i, seg) in wrapped.into_iter().enumerate() {
                            if line_i == 0 {
                                lines.push(Line::from(vec![
                                    Span::styled("● ", Style::default().fg(p.accent)),
                                    Span::styled(seg, Style::default().fg(p.muted_text)),
                                ]));
                            } else {
                                lines.push(Line::from(vec![
                                    Span::raw("  "),
                                    Span::styled(seg, Style::default().fg(p.muted_text)),
                                ]));
                            }
                        }
                        if item_idx + 1 < total_items {
                            lines.push(Line::raw(""));
                        }
                        continue;
                    }

                    let ts_str = if show_ts {
                        format!(" • {}", format_hhmm(m.timestamp))
                    } else {
                        String::new()
                    };

                    let (tag_text, tag_style) = if m.is_encrypted {
                        (
                            "[🔒 DM]",
                            Style::default().fg(p.dm_badge).add_modifier(Modifier::BOLD),
                        )
                    } else {
                        ("[Public]", Style::default().fg(p.dim_text))
                    };

                    let clean_sender = sanitize_terminal_text(&m.sender_name, false);
                    let clean_body = sanitize_terminal_text(&m.content, true);
                    let wrapped_body = wrap_text(&clean_body, msg_wrap_w);

                    if m.is_local {
                        let header = Line::from(vec![
                            Span::styled(tag_text.to_string(), tag_style),
                            Span::styled(ts_str, Style::default().fg(p.dim_text)),
                            Span::raw("  "),
                            Span::styled(
                                format!("{clean_sender} (You)"),
                                Style::default()
                                    .fg(p.self_color)
                                    .add_modifier(Modifier::BOLD),
                            ),
                        ])
                        .alignment(Alignment::Right);
                        lines.push(header);
                        for seg in wrapped_body {
                            lines.push(
                                Line::from(Span::styled(seg, Style::default().fg(p.primary_text)))
                                    .alignment(Alignment::Right),
                            );
                        }
                    } else {
                        let sender_color = peer_color(&clean_sender);
                        let header = Line::from(vec![
                            Span::styled(
                                clean_sender,
                                Style::default()
                                    .fg(sender_color)
                                    .add_modifier(Modifier::BOLD),
                            ),
                            Span::raw("  "),
                            Span::styled(tag_text.to_string(), tag_style),
                            Span::styled(ts_str, Style::default().fg(p.dim_text)),
                        ])
                        .alignment(Alignment::Left);
                        lines.push(header);
                        for seg in wrapped_body {
                            lines.push(
                                Line::from(Span::styled(seg, Style::default().fg(p.primary_text)))
                                    .alignment(Alignment::Left),
                            );
                        }
                    }

                    // Always maintain a clean 1-line vertical separation between consecutive
                    // messages (in both comfortable and compact density) so messages never collide.
                    if item_idx + 1 < total_items {
                        lines.push(Line::raw(""));
                    }
                }
            }
        }
    }

    // All lines are already pre-wrapped to `inner.width`, so `lines.len()` is exact!
    let total_lines = lines.len();
    let visible = inner.height as usize;
    let max_scroll = total_lines.saturating_sub(visible);
    let clamped_from_bottom = state.chat_scroll_from_bottom.min(max_scroll);
    state.chat_scroll_from_bottom = clamped_from_bottom;
    let scroll_y = max_scroll.saturating_sub(clamped_from_bottom) as u16;

    let para = Paragraph::new(lines)
        .scroll((scroll_y, 0))
        .style(Style::default().bg(p.app_bg));

    f.render_widget(para, inner);
}
