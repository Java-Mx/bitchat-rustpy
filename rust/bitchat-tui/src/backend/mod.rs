//! Typed backend bridge connecting `bitchat-tui` to `bitchat-core::AsyncSessionRuntime`.

pub mod client;
pub mod commands;
pub mod events;

pub use client::TuiBackendClient;
pub use commands::BackendRequest;
pub use events::BackendEvent;
