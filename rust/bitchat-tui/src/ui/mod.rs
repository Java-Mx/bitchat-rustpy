//! Root UI rendering entry point dispatching active screen, dimmed modal scrim,
//! centered modal overlay, and bottom-right deduplicated toasts.

pub mod components;
pub mod layout;
pub mod modals;
pub mod screens;
pub mod theme;

use ratatui::Frame;

use crate::app::state::{AppState, Modal, Screen};
use crate::ui::theme::dim_background;

/// Render the entire BitChat native TUI frame from `AppState`.
pub fn render(f: &mut Frame<'_>, state: &mut AppState) {
    let area = f.area();
    let backdrop = state.palette().app_bg;

    // 1. Render active underlying full-screen view
    match state.screen {
        Screen::Home => screens::home::render_home(f, area, state),
        Screen::Chat => screens::chat::render_chat(f, area, state),
        Screen::Peers => screens::peers::render_peers(f, area, state),
        Screen::Commands => screens::commands::render_commands(f, area, state),
        Screen::Telemetry => screens::telemetry::render_telemetry(f, area, state),
    }

    // 2. Render non-blocking bottom-right toasts over the base view (underneath modal overlays)
    if state.modal.is_none() {
        components::toast::render_toasts(f, area, state);
    }

    // 3. Dim live background and render centered modal overlay if open
    if let Some(modal) = state.modal.clone() {
        dim_background(f.buffer_mut(), area, backdrop);
        match modal {
            Modal::Connection(ref cm) => {
                modals::connection::render_connection_modal(f, area, state, cm);
            }
            Modal::Settings => {
                screens::settings::render_settings_modal(f, area, state);
            }
            Modal::Help {
                scroll,
                selected,
                close_focused,
            } => {
                modals::help::render_help_modal(f, area, state, scroll, selected, close_focused);
            }
            Modal::PeerInfo(ref pm) => {
                modals::peer_info::render_peer_info_modal(f, area, state, pm);
            }
            Modal::EditTheme(ref et) => {
                modals::edit_theme::render_edit_theme_modal(f, area, state, et);
            }
            Modal::TransportError(ref te) => {
                modals::ble_error::render_transport_error_modal(f, area, state, te);
            }
            Modal::UnsavedChanges {
                selected_action, ..
            } => {
                modals::unsaved_changes::render_unsaved_changes_modal(
                    f,
                    area,
                    state,
                    selected_action,
                );
            }
            Modal::ConfirmReset { selected_action } => {
                modals::unsaved_changes::render_confirm_reset_modal(
                    f,
                    area,
                    state,
                    selected_action,
                );
            }
            Modal::CommandPalette(ref cp) => {
                modals::command_palette::render_command_palette(f, area, state, cp);
            }
        }
    }
}
