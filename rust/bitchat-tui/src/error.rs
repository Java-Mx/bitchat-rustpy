//! Structured error type for `bitchat-tui`.

use std::fmt;

use _bitchat_core::errors::CoreError;

#[derive(Debug)]
pub enum TuiError {
    Io(std::io::Error),
    Core(CoreError),
    Terminal(String),
}

impl fmt::Display for TuiError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(e) => write!(f, "Terminal I/O error: {e}"),
            Self::Core(e) => write!(f, "Backend error: {}", e.message),
            Self::Terminal(msg) => write!(f, "Terminal error: {msg}"),
        }
    }
}

impl std::error::Error for TuiError {}

impl From<std::io::Error> for TuiError {
    fn from(value: std::io::Error) -> Self {
        Self::Io(value)
    }
}

impl From<CoreError> for TuiError {
    fn from(value: CoreError) -> Self {
        Self::Core(value)
    }
}
