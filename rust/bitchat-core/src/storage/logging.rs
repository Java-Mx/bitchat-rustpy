//! Redacted, Rotating Local File Logger (Stage 6).
//!
//! Ensures every line written to `~/.bitchat/bitchat.log` passes through
//! `crate::telemetry::sanitize_text` and control-character stripping so private
//! keys, tokens, credentials, and raw chat message bodies are never logged.

use std::collections::VecDeque;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use crate::telemetry::{sanitize_terminal_text, sanitize_text};

pub const DEFAULT_MAX_LOG_BYTES: u64 = 10 * 1024 * 1024;
pub const DEFAULT_MAX_LOG_BACKUPS: usize = 5;
pub const MAX_RECENT_LOG_LINES: usize = 256;

#[derive(Debug, Clone)]
pub struct RedactedFileLogger {
    path: PathBuf,
    max_bytes: u64,
    max_backups: usize,
    debug_enabled: bool,
    recent: VecDeque<String>,
}

impl RedactedFileLogger {
    pub fn new(path: PathBuf, debug_enabled: bool) -> Self {
        Self {
            path,
            max_bytes: DEFAULT_MAX_LOG_BYTES,
            max_backups: DEFAULT_MAX_LOG_BACKUPS,
            debug_enabled,
            recent: VecDeque::with_capacity(MAX_RECENT_LOG_LINES),
        }
    }

    pub fn with_limits(mut self, max_bytes: u64, max_backups: usize) -> Self {
        self.max_bytes = max_bytes.max(4096);
        self.max_backups = max_backups.min(10);
        self
    }

    pub fn set_debug_enabled(&mut self, enabled: bool) {
        self.debug_enabled = enabled;
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    pub fn recent_lines(&self, limit: usize) -> Vec<String> {
        let take = limit.min(self.recent.len());
        self.recent
            .iter()
            .skip(self.recent.len().saturating_sub(take))
            .cloned()
            .collect()
    }

    pub fn info(&mut self, component: &str, message: &str) {
        self.log_line("INFO", component, message);
    }

    pub fn warn(&mut self, component: &str, message: &str) {
        self.log_line("WARN", component, message);
    }

    pub fn error(&mut self, component: &str, message: &str) {
        self.log_line("ERROR", component, message);
    }

    pub fn debug(&mut self, component: &str, message: &str) {
        if self.debug_enabled {
            self.log_line("DEBUG", component, message);
        }
    }

    /// Record a structured transport lifecycle diagnostic entry matching BitChat's
    /// redacted diagnostic schema (never logs private keys, tokens, or message bodies).
    #[allow(clippy::too_many_arguments)]
    pub fn log_transport_diagnostic(
        &mut self,
        operation: &str,
        stage: &str,
        result: &str,
        requested_transport: Option<&str>,
        previous_transport: Option<&str>,
        active_transport: Option<&str>,
        error_code: Option<i64>,
        details: Option<&str>,
    ) {
        let mut parts = vec![
            format!(
                "[{}] stage={stage} result={result}",
                operation.to_uppercase()
            ),
            format!("os={}", std::env::consts::OS),
        ];
        if let Some(req) = requested_transport {
            parts.push(format!("requested={req}"));
        }
        if let Some(prev) = previous_transport {
            parts.push(format!("previous={prev}"));
        }
        if let Some(act) = active_transport {
            parts.push(format!("active={act}"));
        }
        if let Some(code) = error_code {
            parts.push(format!("error_code={code}"));
        }
        if let Some(det) = details {
            parts.push(format!("details={det}"));
        }
        let line = format!("DIAGNOSTIC: {}", parts.join(" | "));
        if matches!(result, "FAILED" | "ERROR" | "ABORTED") {
            self.warn("transport.diagnostic", &line);
        } else {
            self.info("transport.diagnostic", &line);
        }
    }

    fn log_line(&mut self, level: &str, component: &str, raw_message: &str) {
        let sanitized = sanitize_terminal_text(&sanitize_text(raw_message), false);
        let clean_comp: String = component
            .chars()
            .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.'))
            .take(32)
            .collect();
        let ts = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0);
        let line = format!("[{ts}] [{level}] [{clean_comp}] {}", sanitized.trim());

        if self.recent.len() >= MAX_RECENT_LOG_LINES {
            self.recent.pop_front();
        }
        self.recent.push_back(line.clone());

        let _ = self.append_line(&line);
    }

    fn append_line(&self, line: &str) -> std::io::Result<()> {
        if let Ok(meta) = fs::symlink_metadata(&self.path) {
            if meta.file_type().is_symlink() {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::PermissionDenied,
                    "Refusing to append log to symbolic link",
                ));
            }
        }
        if let Some(parent) = self.path.parent() {
            fs::create_dir_all(parent)?;
        }
        self.rotate_if_needed()?;
        let mut opts = OpenOptions::new();
        opts.create(true).append(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            opts.mode(0o600);
        }
        let mut file = opts.open(&self.path)?;
        writeln!(file, "{line}")?;
        file.flush()?;
        Ok(())
    }

    fn rotate_if_needed(&self) -> std::io::Result<()> {
        let Ok(meta) = fs::metadata(&self.path) else {
            return Ok(());
        };
        if meta.len() < self.max_bytes {
            return Ok(());
        }
        for idx in (1..=self.max_backups).rev() {
            let older = self.backup_path(idx);
            if idx == self.max_backups {
                let _ = fs::remove_file(&older);
            }
            if idx > 1 {
                let prev = self.backup_path(idx - 1);
                if prev.exists() {
                    let _ = fs::rename(&prev, &older);
                }
            } else if self.path.exists() {
                let _ = fs::rename(&self.path, &older);
            }
        }
        Ok(())
    }

    fn backup_path(&self, index: usize) -> PathBuf {
        let name = self
            .path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("bitchat.log");
        self.path.with_file_name(format!("{name}.{index}"))
    }
}
