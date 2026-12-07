//! BitChat Native Rust Frontend Prototype (`bitchat-rust-ui`).
//!
//! Architecture:
//! - Backend: pure-Rust `bitchat-core` (`default-features = false`, zero CPython / PyO3).
//! - Terminal I/O: `crossterm` raw mode, alternate screen, keyboard & mouse events.
//! - Renderer: custom double-buffered differential cell buffer (ZERO Ratatui).
//! - Security: strict ANSI/CSI/OSC/BiDi escape-sequence sanitization on all untrusted peer text.

pub mod app;
pub mod cli;
pub mod renderer;
pub mod sanitize;
pub mod screens;
pub mod theme;
