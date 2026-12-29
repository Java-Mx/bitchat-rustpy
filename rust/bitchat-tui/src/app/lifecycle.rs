//! Terminal lifecycle, panic-safe restoration guard, and async TUI event loop.

use std::io::{self, Stdout};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;

use _bitchat_core::application::session::SessionRuntimeOptions;
use _bitchat_core::connect::TransportKind;
use _bitchat_core::core_version;
use crossterm::event::{self, DisableMouseCapture, EnableMouseCapture, Event as CrosstermEvent};
use crossterm::execute;
use crossterm::terminal::{
    disable_raw_mode, enable_raw_mode, EnterAlternateScreen, LeaveAlternateScreen,
};
use ratatui::backend::CrosstermBackend;
use ratatui::Terminal;
use tokio::sync::mpsc;

use crate::app::actions::{handle_backend_event, handle_key_event, handle_mouse_event};
use crate::app::state::{AppState, Screen};
use crate::backend::{BackendRequest, TuiBackendClient};
use crate::error::TuiError;
use crate::ui;

/// Launch configuration for the native Rust TUI.
#[derive(Debug, Clone, Default)]
pub struct TuiLaunchOptions {
    pub data_dir: Option<PathBuf>,
    pub transport_override: Option<String>,
    pub allow_loopback: bool,
}

/// RAII terminal guard that always restores raw mode, alternate screen,
/// mouse capture, and cursor visibility on normal exit OR panic.
pub struct TerminalGuard {
    terminal: Terminal<CrosstermBackend<Stdout>>,
    restored: bool,
}

impl TerminalGuard {
    pub fn enter() -> Result<Self, TuiError> {
        enable_raw_mode()?;
        let mut stdout = io::stdout();
        execute!(stdout, EnterAlternateScreen, EnableMouseCapture)?;
        let backend = CrosstermBackend::new(stdout);
        let mut terminal = Terminal::new(backend)?;
        terminal.clear()?;
        Ok(Self {
            terminal,
            restored: false,
        })
    }

    pub fn terminal_mut(&mut self) -> &mut Terminal<CrosstermBackend<Stdout>> {
        &mut self.terminal
    }

    pub fn restore(&mut self) {
        if self.restored {
            return;
        }
        self.restored = true;
        restore_terminal_best_effort();
        let _ = self.terminal.show_cursor();
    }
}

impl Drop for TerminalGuard {
    fn drop(&mut self) {
        self.restore();
    }
}

/// Best-effort static restoration callable from both `Drop` and panic hooks.
pub fn restore_terminal_best_effort() {
    let _ = disable_raw_mode();
    let mut stdout = io::stdout();
    let _ = execute!(stdout, LeaveAlternateScreen, DisableMouseCapture);
}

/// Run the full native Rust BitChat TUI inside an active Tokio runtime.
pub async fn run_tui_async(options: TuiLaunchOptions) -> Result<(), TuiError> {
    // Install panic hook that restores terminal before printing panic backtrace
    let prev_hook = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        restore_terminal_best_effort();
        prev_hook(info);
    }));

    let runtime_opts = SessionRuntimeOptions {
        data_dir: options.data_dir.clone(),
        allow_loopback: options.allow_loopback,
        ..SessionRuntimeOptions::default()
    };

    let mut client = TuiBackendClient::spawn(runtime_opts)?;
    let initial_snap = client.initial_snapshot().await?;
    let mut state = AppState::from_snapshot(initial_snap, core_version());

    // Load cached update metadata non-blockingly, and perform cooldown-respecting
    // background check when auto-check is enabled (skipped in loopback test mode).
    client.dispatch(BackendRequest::LoadCachedUpdateState {
        channel: state.settings.update_channel.clone(),
    });
    if state.settings.update_auto_check && !options.allow_loopback {
        client.dispatch(BackendRequest::CheckForUpdates {
            force: false,
            channel: state.settings.update_channel.clone(),
        });
    }

    // Optional --transport override enters Chat immediately and starts that transport
    if let Some(ref tr) = options.transport_override {
        if let Ok(kind) = TransportKind::parse(tr) {
            state.screen = Screen::Chat;
            client.dispatch(BackendRequest::StartTransport {
                kind,
                navigate_to_chat: true,
            });
        }
    }

    let mut guard = TerminalGuard::enter()?;

    // Dedicated OS thread polling Crossterm events so Tokio async tasks never block
    let stop_flag = Arc::new(AtomicBool::new(false));
    let reader_stop = Arc::clone(&stop_flag);
    let (term_tx, mut term_rx) = mpsc::unbounded_channel::<CrosstermEvent>();
    let reader_handle = std::thread::Builder::new()
        .name("bitchat-tui-input".to_string())
        .spawn(move || {
            while !reader_stop.load(Ordering::Relaxed) {
                match event::poll(Duration::from_millis(50)) {
                    Ok(true) => match event::read() {
                        Ok(ev) => {
                            if term_tx.send(ev).is_err() {
                                break;
                            }
                        }
                        Err(_) => break,
                    },
                    Ok(false) => {}
                    Err(_) => break,
                }
            }
        })
        .ok();

    let mut tick = tokio::time::interval(Duration::from_millis(160));
    let mut needs_redraw = true;

    loop {
        if needs_redraw {
            state.prune_expired_toasts();
            guard.terminal_mut().draw(|f| ui::render(f, &mut state))?;
            needs_redraw = false;
        }

        if state.should_quit {
            break;
        }

        tokio::select! {
            Some(term_ev) = term_rx.recv() => {
                let reqs = match term_ev {
                    CrosstermEvent::Key(key) => handle_key_event(&mut state, key),
                    CrosstermEvent::Mouse(mouse) => handle_mouse_event(&mut state, mouse),
                    CrosstermEvent::Resize(_, _) => Vec::new(),
                    _ => Vec::new(),
                };
                for r in reqs {
                    client.dispatch(r);
                }
                needs_redraw = true;
            }
            Some(backend_ev) = client.recv_event() => {
                let mut follow_ups = handle_backend_event(&mut state, backend_ev);
                // Coalesce any additional buffered backend events before redraw
                for extra in client.try_drain_events() {
                    follow_ups.extend(handle_backend_event(&mut state, extra));
                }
                for r in follow_ups {
                    client.dispatch(r);
                }
                needs_redraw = true;
            }
            _ = tick.tick() => {
                client.poll_tick();
                if !state.toasts.is_empty() {
                    let before = state.toasts.len();
                    state.prune_expired_toasts();
                    if state.toasts.len() != before {
                        needs_redraw = true;
                    }
                }
            }
            _ = tokio::signal::ctrl_c() => {
                state.should_quit = true;
                state.quit_reason = "sigint".to_string();
                break;
            }
        }
    }

    stop_flag.store(true, Ordering::Relaxed);
    guard.restore();

    // Execute clean 7-phase shutdown (stops BLE/LAN, flushes logs, zeroizes keys)
    let _ = client.shutdown(&state.quit_reason).await;

    if let Some(h) = reader_handle {
        let _ = h.join();
    }

    Ok(())
}
