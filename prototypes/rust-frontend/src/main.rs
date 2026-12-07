//! Standalone Entry Point for `bitchat-rust-ui` (Custom Crossterm Frontend, Zero Ratatui).

use std::io::{self, stdout};
use std::process::ExitCode;
use std::time::Duration;

use crossterm::cursor::{Hide, Show};
use crossterm::event::{self, DisableMouseCapture, EnableMouseCapture, Event};
use crossterm::execute;
use crossterm::terminal::{
    disable_raw_mode, enable_raw_mode, size, EnterAlternateScreen, LeaveAlternateScreen,
};

use _bitchat_core::application::session::SessionRuntimeOptions;

use bitchat_frontend::app::FrontendApp;
use bitchat_frontend::cli::{execute_non_tui_action, parse_cli_args, CliAction};
use bitchat_frontend::renderer::DiffRenderer;

/// RAII terminal guard guaranteeing raw mode, mouse capture, alternate screen,
/// and cursor visibility are ALWAYS restored — even on panic or early return.
struct TerminalGuard;

impl TerminalGuard {
    fn enter() -> io::Result<Self> {
        enable_raw_mode()?;
        let mut out = stdout();
        execute!(out, EnterAlternateScreen, Hide, EnableMouseCapture)?;
        Ok(Self)
    }
}

impl Drop for TerminalGuard {
    fn drop(&mut self) {
        let mut out = stdout();
        let _ = execute!(out, DisableMouseCapture, Show, LeaveAlternateScreen);
        let _ = disable_raw_mode();
    }
}

fn install_panic_restore_hook() {
    let prev = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        let mut out = stdout();
        let _ = execute!(out, DisableMouseCapture, Show, LeaveAlternateScreen);
        let _ = disable_raw_mode();
        prev(info);
    }));
}

fn run_interactive_tui() -> io::Result<()> {
    install_panic_restore_hook();

    let mut app = FrontendApp::new(SessionRuntimeOptions::default())
        .map_err(|e| io::Error::other(e.message))?;

    let _guard = TerminalGuard::enter()?;
    let mut renderer = DiffRenderer::new();
    let mut out = stdout();

    while !app.should_quit {
        app.tick();

        if app.dirty {
            let (w, h) = size().unwrap_or((100, 30));
            let frame = app.render_to_buffer(w.max(40), h.max(16));
            let metrics = renderer.flush(&mut out, &frame)?;
            app.last_frame_metrics = metrics;
            app.dirty = false;
        }

        if event::poll(Duration::from_millis(33))? {
            match event::read()? {
                Event::Key(k) => app.handle_key(k),
                Event::Mouse(m) => app.handle_mouse(m),
                Event::Resize(_, _) => {
                    renderer.invalidate();
                    app.dirty = true;
                }
                _ => {}
            }
        }
    }

    let _summary = app.runtime.shutdown("user_requested");
    Ok(())
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let action = parse_cli_args(&args);

    match action {
        CliAction::RunTui { .. } => match run_interactive_tui() {
            Ok(()) => ExitCode::SUCCESS,
            Err(e) => {
                eprintln!("bitchat-rust-ui error: {e}");
                ExitCode::FAILURE
            }
        },
        other => {
            let code = execute_non_tui_action(other);
            ExitCode::from(code as u8)
        }
    }
}
