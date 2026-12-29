pub mod application;
pub mod ble;
pub mod commands;
pub mod connect;
pub mod crypto;
pub mod engine;
pub mod errors;
pub mod fragmentation;
pub mod framing;
pub mod lan;
pub mod mesh;
pub mod noise;
pub mod peers;
pub mod platform;
pub mod protocol;
pub mod runtime;
pub mod settings;
pub mod storage;
pub mod telemetry;
pub mod updates;

/// Authoritative native Rust core crate version.
pub const fn core_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}
