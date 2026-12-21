//! ChatScreen composing Header, PeerSidebar, ChatView, Autocomplete, Composer, and StatusBar.

use ratatui::layout::Rect;
use ratatui::style::Style;
use ratatui::widgets::Block;
use ratatui::Frame;

use crate::app::state::AppState;
use crate::ui::components::{
    autocomplete::render_autocomplete, chat_view::render_chat_view, header::render_header,
    message_input::render_message_input, peer_sidebar::render_peer_sidebar,
    status_bar::render_status_bar,
};
use crate::ui::layout::split_chat_layout;

pub fn render_chat(f: &mut Frame<'_>, area: Rect, state: &mut AppState) {
    let p = state.palette();
    f.render_widget(Block::default().style(Style::default().bg(p.app_bg)), area);

    let ac_rows = if state.autocomplete_items.is_empty() {
        0
    } else {
        (state.autocomplete_items.len() as u16 + 2).min(8)
    };
    let compact = state.effective_density() == "compact";
    let layout = split_chat_layout(area, ac_rows, compact);

    render_header(f, layout.header, state);
    if let Some(sidebar_rect) = layout.sidebar {
        render_peer_sidebar(f, sidebar_rect, state);
    } else {
        state.hit_map.sidebar_area = None;
        state.hit_map.sidebar_rows.clear();
    }
    render_chat_view(f, layout.chat_view, state);
    if let Some(ac_rect) = layout.autocomplete {
        render_autocomplete(f, ac_rect, state);
    } else {
        state.hit_map.autocomplete_area = None;
        state.hit_map.autocomplete_rows.clear();
    }
    render_message_input(f, layout.composer, state);
    render_status_bar(f, layout.status_bar, state);
}
