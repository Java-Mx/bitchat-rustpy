//! Standalone binary entry point for `bitchat-tui` (when launched directly).

use bitchat_tui::{run_tui, TuiLaunchOptions};

fn main() {
    if let Err(err) = run_tui(TuiLaunchOptions::default()) {
        eprintln!("BitChat TUI error: {err}");
        std::process::exit(1);
    }
}
