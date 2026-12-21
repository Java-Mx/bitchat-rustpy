//! Official BitChat Native Rust Terminal User Interface (`Ratatui + Crossterm`).
//!
//! Connects directly to `rust/bitchat-core` (`default-features = false`) with
//! zero CPython, zero PyO3, and zero duplicate networking or crypto logic.

pub mod app;
pub mod backend;
pub mod error;
pub mod input;
pub mod ui;

pub use app::lifecycle::{restore_terminal_best_effort, run_tui_async, TuiLaunchOptions};
pub use error::TuiError;

/// Synchronous entry point using `bitchat-core`'s single shared Tokio runtime.
pub fn run_tui(options: TuiLaunchOptions) -> Result<(), TuiError> {
    let rt = _bitchat_core::runtime::shared_runtime()?;
    rt.block_on(run_tui_async(options))
}
