//! Native Rust System Telemetry Collector, Classifier, Deduplicator & Sanitized Exporter (v0.4.2).
//!
//! Owns:
//! - System capability & OS/architecture normalization
//! - BLE Central/Peripheral independent role status & degraded-state representation
//! - LAN/Network status normalization
//! - 9-category error classification
//! - Stable-fingerprint diagnostic deduplication with occurrence counters & timestamps
//! - Proportional notification severity
//! - Overall health-state calculation
//! - Sanitized diagnostic report export (redacts private keys, credentials & message bodies)

use std::collections::{HashMap, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use crate::lan::interfaces::enumerate_lan_interfaces_native;

pub const MAX_DIAGNOSTIC_RECORDS: usize = 256;
pub const MAX_TELEMETRY_EVENTS: usize = 256;

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiagnosticCategory {
    Informational,
    Warning,
    DegradedCapability,
    RecoverableError,
    FatalError,
    PlatformRestriction,
    HardwareLimitation,
    PermissionIssue,
    ConfigurationIssue,
}

impl DiagnosticCategory {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Informational => "informational",
            Self::Warning => "warning",
            Self::DegradedCapability => "degraded_capability",
            Self::RecoverableError => "recoverable_error",
            Self::FatalError => "fatal_error",
            Self::PlatformRestriction => "platform_restriction",
            Self::HardwareLimitation => "hardware_limitation",
            Self::PermissionIssue => "permission_issue",
            Self::ConfigurationIssue => "configuration_issue",
        }
    }

    pub const fn notification_severity(self) -> &'static str {
        match self {
            Self::Informational => "none",
            Self::Warning
            | Self::DegradedCapability
            | Self::PlatformRestriction
            | Self::HardwareLimitation
            | Self::ConfigurationIssue => "warning",
            Self::RecoverableError | Self::PermissionIssue | Self::FatalError => "error",
        }
    }

    pub const fn severity_rank(self) -> u8 {
        match self {
            Self::Informational => 0,
            Self::Warning => 1,
            Self::DegradedCapability | Self::PlatformRestriction | Self::HardwareLimitation => 2,
            Self::ConfigurationIssue | Self::RecoverableError | Self::PermissionIssue => 3,
            Self::FatalError => 4,
        }
    }

    pub fn parse(raw: &str) -> Self {
        match raw.trim().to_ascii_lowercase().as_str() {
            "informational" | "info" => Self::Informational,
            "warning" | "warn" => Self::Warning,
            "degraded_capability" | "degraded" => Self::DegradedCapability,
            "recoverable_error" | "recoverable" | "error" => Self::RecoverableError,
            "fatal_error" | "fatal" | "critical" => Self::FatalError,
            "platform_restriction" => Self::PlatformRestriction,
            "hardware_limitation" => Self::HardwareLimitation,
            "permission_issue" | "permission" => Self::PermissionIssue,
            "configuration_issue" | "config" => Self::ConfigurationIssue,
            _ => Self::Warning,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiagnosticEntry {
    pub fingerprint: String,
    pub component: String,
    pub category: DiagnosticCategory,
    pub notification_severity: String,
    pub summary: String,
    pub recommended_action: String,
    pub backend: Option<String>,
    pub stage: Option<String>,
    pub native_error_code: Option<i64>,
    pub hresult: Option<String>,
    pub original_reason: String,
    pub first_seen_at: f64,
    pub last_seen_at: f64,
    pub occurrence_count: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BleTelemetrySummary {
    pub overall_state: String,
    pub headline: String,
    pub roles_line: String,
    pub central_status: String,
    pub peripheral_status: String,
    pub adapter_state: String,
    pub warning_message: Option<String>,
    pub recommended_action: Option<String>,
    pub degraded: bool,
    pub technical_backend: String,
    pub failed_stage: Option<String>,
    pub native_error_code: Option<i64>,
    pub hresult: Option<String>,
    pub original_reason: Option<String>,
}

/// Classify a raw diagnostic error string into category, concise user summary, and recommended action.
pub fn classify_diagnostic(
    component: &str,
    raw_message: &str,
    stage: Option<&str>,
    native_error_code: Option<i64>,
    central_active: bool,
) -> (DiagnosticCategory, String, String) {
    let trimmed = raw_message.trim();
    let lower = trimmed.to_ascii_lowercase();
    let comp_lower = component.trim().to_ascii_lowercase();

    // Windows GATT Service Provider advertising error code 3 / peripheral rejection
    let is_gatt_adv_code3 = (comp_lower == "ble" || comp_lower == "bluetooth")
        && (native_error_code == Some(3)
            || lower.contains("status 3")
            || lower.contains("error code 3")
            || lower.contains("code 3")
            || lower.contains("gatt")
            || lower.contains("peripheral")
            || lower.contains("advertising"));

    if is_gatt_adv_code3 && central_active {
        let summary = if lower.contains("windows")
            || lower.contains("winrt")
            || cfg!(target_os = "windows")
        {
            "Windows could not start GATT advertising. Device discovery may still work in Central mode."
                .to_string()
        } else {
            "BLE Peripheral advertising is unavailable. Device discovery may still work in Central mode."
                .to_string()
        };
        return (
            DiagnosticCategory::DegradedCapability,
            summary,
            "Use Central discovery to connect to advertising peers, update Bluetooth adapter drivers, or switch to LAN transport."
                .to_string(),
        );
    }

    if lower.contains("permission")
        || lower.contains("access denied")
        || lower.contains("unauthorized")
        || lower.contains("polkit")
    {
        return (
            DiagnosticCategory::PermissionIssue,
            format!(
                "{}: permission required ({})",
                component.to_uppercase(),
                truncate_summary(trimmed)
            ),
            "Check OS Bluetooth/network permissions for your user account.".to_string(),
        );
    }

    if lower.contains("not implemented")
        || lower.contains("unsupported on")
        || lower.contains("platform restriction")
        || lower.contains("macos") && lower.contains("peripheral")
    {
        return (
            DiagnosticCategory::PlatformRestriction,
            format!(
                "{}: platform capability restriction ({})",
                component.to_uppercase(),
                truncate_summary(trimmed)
            ),
            "This OS/platform restricts the requested role; use an alternate supported role or LAN transport."
                .to_string(),
        );
    }

    if lower.contains("no adapter")
        || lower.contains("radio off")
        || lower.contains("powered off")
        || lower.contains("hardware")
        || lower.contains("disabled")
    {
        return (
            DiagnosticCategory::HardwareLimitation,
            format!(
                "{}: adapter unavailable or disabled ({})",
                component.to_uppercase(),
                truncate_summary(trimmed)
            ),
            "Enable Bluetooth/network hardware in OS settings or switch to another transport."
                .to_string(),
        );
    }

    if lower.contains("port")
        || lower.contains("config")
        || lower.contains("invalid")
        || lower.contains("firewall")
    {
        return (
            DiagnosticCategory::ConfigurationIssue,
            format!(
                "{}: configuration or firewall issue ({})",
                component.to_uppercase(),
                truncate_summary(trimmed)
            ),
            "Review Network & Connectivity settings or run Firewall Diagnostics.".to_string(),
        );
    }

    if lower.contains("fatal") || lower.contains("panic") || lower.contains("corrupt") {
        return (
            DiagnosticCategory::FatalError,
            format!(
                "{}: critical failure ({})",
                component.to_uppercase(),
                truncate_summary(trimmed)
            ),
            "Export sanitized diagnostics and restart BitChat.".to_string(),
        );
    }

    if stage == Some("peripheral_start") || stage == Some("gatt_advertising") {
        return (
            DiagnosticCategory::DegradedCapability,
            "BLE Peripheral role could not start. Central discovery remains available where supported."
                .to_string(),
            "Retry Bluetooth initialization or switch to LAN transport.".to_string(),
        );
    }

    (
        DiagnosticCategory::RecoverableError,
        format!(
            "{}: {}",
            component.to_uppercase(),
            truncate_summary(if trimmed.is_empty() {
                "transient operation error"
            } else {
                trimmed
            })
        ),
        "Retry the operation or check technical details for diagnostic context.".to_string(),
    )
}

fn truncate_summary(text: &str) -> String {
    let single_line: String = text
        .lines()
        .next()
        .unwrap_or("")
        .trim()
        .chars()
        .take(160)
        .collect();
    if single_line.len() < text.trim().len() {
        format!("{single_line}...")
    } else {
        single_line
    }
}

/// Replace any contiguous run of >=64 ASCII hex digits in `line` (even when
/// attached to `key=` or `token:` without whitespace) with `[REDACTED_HEX_SECRET]`.
fn redact_long_hex_runs(line: &str) -> String {
    let bytes = line.as_bytes();
    let mut out = String::with_capacity(line.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i].is_ascii_hexdigit() {
            let start = i;
            while i < bytes.len() && bytes[i].is_ascii_hexdigit() {
                i += 1;
            }
            if i - start >= 64 {
                out.push_str("[REDACTED_HEX_SECRET]");
            } else {
                out.push_str(&line[start..i]);
            }
        } else {
            // Advance one UTF-8 char safely
            let ch = line[i..].chars().next().unwrap();
            out.push(ch);
            i += ch.len_utf8();
        }
    }
    out
}

/// Strip ANSI/VT100/OSC/CSI terminal escape sequences, dangerous C0/C1 control
/// characters, and Unicode bidirectional (BiDi) spoofing overrides from untrusted
/// peer or diagnostic text before rendering or logging.
///
/// Prevents:
/// - OSC 52 clipboard / window-title injection (`\x1b]...\x07` or `\x1b]...\x1b\\`)
/// - CSI screen clear / cursor repositioning / color spoofing (`\x1b[...m`, `\x9b...`)
/// - Carriage-return (`\r`) line overwriting and BEL/BS spoofing
/// - Unicode RLO (`\u{202E}`) / BiDi isolate visual filename or sender spoofing
pub fn sanitize_terminal_text(input: &str, allow_newlines: bool) -> String {
    let mut out = String::with_capacity(input.len());
    let mut chars = input.chars().peekable();

    while let Some(ch) = chars.next() {
        // 1. Strip ESC-prefixed ANSI / VT100 sequences (CSI, OSC, DCS/APC/PM/SOS, 2-byte)
        if ch == '\x1b' {
            match chars.peek().copied() {
                Some('[') => {
                    chars.next();
                    for c in chars.by_ref() {
                        if ('@'..='~').contains(&c) {
                            break;
                        }
                    }
                }
                Some(']') | Some('P') | Some('_') | Some('^') | Some('X') => {
                    chars.next();
                    while let Some(c) = chars.next() {
                        if c == '\x07' {
                            break;
                        }
                        if c == '\x1b' && chars.peek() == Some(&'\\') {
                            chars.next();
                            break;
                        }
                    }
                }
                Some(_) => {
                    chars.next();
                }
                None => {}
            }
            continue;
        }

        // 2. Strip 8-bit CSI (`\u{009B}`) sequences
        if ch == '\u{009B}' {
            for c in chars.by_ref() {
                if ('@'..='~').contains(&c) {
                    break;
                }
            }
            continue;
        }

        // 3. Strip Unicode BiDi override / embedding / isolate spoofing controls
        if matches!(
            ch,
            '\u{061C}'
                | '\u{200E}'
                | '\u{200F}'
                | '\u{202A}'..='\u{202E}'
                | '\u{2066}'..='\u{2069}'
        ) {
            continue;
        }

        // 4. Handle whitespace & control characters safely
        if ch == '\n' {
            if allow_newlines {
                out.push('\n');
            } else {
                out.push(' ');
            }
            continue;
        }
        if ch == '\r' {
            if allow_newlines && chars.peek() != Some(&'\n') {
                out.push(' ');
            }
            continue;
        }
        if ch == '\t' {
            out.push(' ');
            continue;
        }
        if ch.is_control() {
            continue;
        }

        out.push(ch);
    }

    out
}

/// Redact private keys, credentials, hex secrets, and sensitive fields from any diagnostic string.
pub fn sanitize_text(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for line in input.lines() {
        let hex_redacted = redact_long_hex_runs(line);
        let lower = hex_redacted.to_ascii_lowercase();
        let has_secret_key = lower.contains("private_key")
            || lower.contains("privkey")
            || lower.contains("x25519_private")
            || lower.contains("ed25519_private")
            || lower.contains("shared_secret")
            || lower.contains("secret_key")
            || lower.contains("api_key")
            || lower.contains("access_token")
            || lower.contains("auth_token")
            || lower.contains("password")
            || lower.contains("bearer ")
            || lower.contains("authorization:")
            || lower.contains("cookie:")
            || lower.contains("credential")
            || lower.contains("message_body")
            || lower.contains("plaintext");
        if has_secret_key {
            let earliest_sep = match (hex_redacted.find(':'), hex_redacted.find('=')) {
                (Some(a), Some(b)) => Some(a.min(b)),
                (Some(a), None) => Some(a),
                (None, Some(b)) => Some(b),
                (None, None) => None,
            };
            if let Some(idx) = earliest_sep {
                out.push_str(&hex_redacted[..=idx]);
                out.push_str(" [REDACTED]\n");
                continue;
            }
            out.push_str("[REDACTED_SENSITIVE_LINE]\n");
            continue;
        }
        out.push_str(&hex_redacted);
        out.push('\n');
    }
    out.trim_end_matches('\n').to_string()
}

pub fn compute_diagnostic_fingerprint(
    component: &str,
    category: DiagnosticCategory,
    stage: Option<&str>,
    native_error_code: Option<i64>,
    normalized_reason: &str,
) -> String {
    let mut hasher = Sha256::new();
    hasher.update(component.trim().to_ascii_lowercase().as_bytes());
    hasher.update(b"|");
    hasher.update(category.as_str().as_bytes());
    hasher.update(b"|");
    hasher.update(stage.unwrap_or("").trim().to_ascii_lowercase().as_bytes());
    hasher.update(b"|");
    if let Some(code) = native_error_code {
        hasher.update(code.to_string().as_bytes());
    }
    hasher.update(b"|");
    // Normalize first line so timestamps/instance IDs don't defeat dedup
    let first_line = normalized_reason
        .lines()
        .next()
        .unwrap_or("")
        .trim()
        .to_ascii_lowercase();
    hasher.update(first_line.as_bytes());
    let digest = hasher.finalize();
    let mut hex = String::with_capacity(16);
    for b in &digest[..8] {
        use std::fmt::Write as _;
        let _ = write!(&mut hex, "{b:02x}");
    }
    hex
}

/// Evaluate BLE Central & Peripheral independently to produce an honest, layered summary.
#[allow(clippy::too_many_arguments)]
pub fn evaluate_ble_summary(
    adapter_available: bool,
    adapter_state: &str,
    central_active: bool,
    central_supported: bool,
    peripheral_active: bool,
    peripheral_failed: bool,
    backend_name: &str,
    failed_stage: Option<&str>,
    native_error_code: Option<i64>,
    hresult: Option<&str>,
    raw_error: Option<&str>,
) -> BleTelemetrySummary {
    let radio_off = adapter_available
        && matches!(
            adapter_state.to_ascii_lowercase().as_str(),
            "off" | "disabled"
        );

    let central_status = if central_active {
        "Active".to_string()
    } else if radio_off {
        "Radio Off".to_string()
    } else if !adapter_available {
        "Unavailable".to_string()
    } else if central_supported {
        "Standby".to_string()
    } else {
        "Unsupported".to_string()
    };

    let peripheral_status = if peripheral_active {
        "Active".to_string()
    } else if peripheral_failed {
        "Unavailable".to_string()
    } else if radio_off {
        "Radio Off".to_string()
    } else if !adapter_available {
        "Unavailable".to_string()
    } else {
        "Standby".to_string()
    };

    let (overall_state, headline, degraded, warning_message, recommended_action) =
        if !adapter_available {
            let warn = if peripheral_failed {
                Some(
                    "Bluetooth peripheral unavailable — you can still scan for nearby peers in Central mode once Bluetooth is active."
                        .to_string(),
                )
            } else {
                raw_error.map(|e| truncate_summary(&sanitize_text(e)))
            };
            (
                "unavailable".to_string(),
                "BLE: Unavailable".to_string(),
                false,
                warn,
                Some("Verify Bluetooth hardware is installed and enabled, or switch to LAN transport.".to_string()),
            )
        } else if radio_off {
            (
                "disabled".to_string(),
                "BLE: Radio Disabled".to_string(),
                false,
                Some("Bluetooth radio is currently powered off.".to_string()),
                Some(
                    "Enable Bluetooth in operating system settings and press Retry BLE."
                        .to_string(),
                ),
            )
        } else if central_active && peripheral_active {
            (
                "available".to_string(),
                "BLE: Available".to_string(),
                false,
                None,
                None,
            )
        } else if (central_active || central_supported) && peripheral_failed {
            let warn = if backend_name.to_ascii_lowercase().contains("winrt")
                || backend_name.to_ascii_lowercase().contains("windows")
                || native_error_code == Some(3)
            {
                "Bluetooth peripheral unavailable — Windows could not start GATT advertising. You can still scan and connect in Central mode."
                    .to_string()
            } else {
                "Bluetooth peripheral unavailable — BLE Peripheral advertising could not start. You can still scan and connect in Central mode."
                    .to_string()
            };
            (
                "partially_available".to_string(),
                "BLE: Partially Available".to_string(),
                true,
                Some(warn),
                Some(
                    "Connect to nearby advertising peers in Central mode, check Bluetooth driver GATT peripheral support, or use LAN transport."
                        .to_string(),
                ),
            )
        } else if central_active {
            (
                "partially_available".to_string(),
                "BLE: Partially Available".to_string(),
                true,
                Some(
                    "BLE Central scanning is active; Peripheral advertising is inactive."
                        .to_string(),
                ),
                Some("Peripheral role is on standby or unsupported by this adapter.".to_string()),
            )
        } else {
            (
                "standby".to_string(),
                "BLE: Standby".to_string(),
                false,
                raw_error.map(|e| truncate_summary(&sanitize_text(e))),
                None,
            )
        };

    let roles_line = format!("Central: {central_status}  |  Peripheral: {peripheral_status}");

    BleTelemetrySummary {
        overall_state,
        headline,
        roles_line,
        central_status,
        peripheral_status,
        adapter_state: adapter_state.to_string(),
        warning_message,
        recommended_action,
        degraded,
        technical_backend: backend_name.to_string(),
        failed_stage: failed_stage.map(String::from),
        native_error_code,
        hresult: hresult.map(String::from),
        original_reason: raw_error.map(sanitize_text),
    }
}

/// Authoritative Rust System Telemetry Engine.
#[cfg_attr(feature = "python", pyclass)]
pub struct NativeTelemetryEngine {
    started_at: f64,
    diagnostics: HashMap<String, DiagnosticEntry>,
    diagnostic_order: VecDeque<String>,
    ble_summary: Option<BleTelemetrySummary>,
    counters: HashMap<String, u64>,
    background_task_count: usize,
    selected_transport: String,
    app_state: String,
}

impl NativeTelemetryEngine {
    pub fn new_inner() -> Self {
        Self {
            started_at: now_epoch_secs(),
            diagnostics: HashMap::new(),
            diagnostic_order: VecDeque::with_capacity(MAX_DIAGNOSTIC_RECORDS),
            ble_summary: None,
            counters: HashMap::new(),
            background_task_count: 0,
            selected_transport: "bluetooth".to_string(),
            app_state: "running".to_string(),
        }
    }

    /// Record a diagnostic error/warning with stable fingerprint deduplication.
    /// Returns `(entry, should_notify, is_duplicate)`.
    #[allow(clippy::too_many_arguments)]
    pub fn record_diagnostic_inner(
        &mut self,
        component: &str,
        raw_message: &str,
        category_override: Option<&str>,
        backend: Option<String>,
        stage: Option<String>,
        native_error_code: Option<i64>,
        hresult: Option<String>,
        central_active: bool,
        now_ts: Option<f64>,
    ) -> (DiagnosticEntry, bool, bool) {
        let now = now_ts.unwrap_or_else(now_epoch_secs);
        let sanitized_raw = sanitize_text(raw_message);
        let (auto_cat, summary, rec_action) = classify_diagnostic(
            component,
            &sanitized_raw,
            stage.as_deref(),
            native_error_code,
            central_active,
        );
        let category = category_override
            .map(DiagnosticCategory::parse)
            .unwrap_or(auto_cat);

        let fp = compute_diagnostic_fingerprint(
            component,
            category,
            stage.as_deref(),
            native_error_code,
            &sanitized_raw,
        );

        if let Some(existing) = self.diagnostics.get_mut(&fp) {
            let escalated = category.severity_rank() > existing.category.severity_rank();
            existing.occurrence_count = existing.occurrence_count.saturating_add(1);
            existing.last_seen_at = now;
            if escalated {
                existing.category = category;
                existing.notification_severity = category.notification_severity().to_string();
            }
            return (existing.clone(), escalated, true);
        }

        if self.diagnostics.len() >= MAX_DIAGNOSTIC_RECORDS {
            if let Some(oldest_fp) = self.diagnostic_order.pop_front() {
                self.diagnostics.remove(&oldest_fp);
            }
        }

        let entry = DiagnosticEntry {
            fingerprint: fp.clone(),
            component: component.trim().to_ascii_lowercase(),
            category,
            notification_severity: category.notification_severity().to_string(),
            summary,
            recommended_action: rec_action,
            backend,
            stage,
            native_error_code,
            hresult,
            original_reason: sanitized_raw,
            first_seen_at: now,
            last_seen_at: now,
            occurrence_count: 1,
        };
        self.diagnostics.insert(fp.clone(), entry.clone());
        self.diagnostic_order.push_back(fp);
        let should_notify = entry.notification_severity != "none";
        (entry, should_notify, false)
    }

    pub fn compute_overall_health(&self) -> &'static str {
        let has_fatal = self
            .diagnostics
            .values()
            .any(|d| d.category == DiagnosticCategory::FatalError);
        if has_fatal {
            return "error";
        }
        let has_degraded = self
            .ble_summary
            .as_ref()
            .map(|b| b.degraded)
            .unwrap_or(false)
            || self.diagnostics.values().any(|d| {
                matches!(
                    d.category,
                    DiagnosticCategory::DegradedCapability
                        | DiagnosticCategory::Warning
                        | DiagnosticCategory::RecoverableError
                        | DiagnosticCategory::HardwareLimitation
                        | DiagnosticCategory::PermissionIssue
                        | DiagnosticCategory::ConfigurationIssue
                )
            });
        if has_degraded {
            return "degraded";
        }
        "healthy"
    }

    pub fn export_sanitized_report_json(&self) -> String {
        let interfaces = enumerate_lan_interfaces_native();
        let active_ifaces: Vec<serde_json::Value> = interfaces
            .into_iter()
            .filter(|i| i.is_up && !i.ipv4.is_loopback())
            .map(|i| {
                serde_json::json!({
                    "name": i.name,
                    "kind": i.kind,
                    "ipv4": i.ipv4.to_string(),
                    "prefix_len": i.prefix_len,
                    "is_virtual": i.is_virtual,
                    "is_default_route": i.is_default_route,
                })
            })
            .collect();

        let mut diag_list: Vec<DiagnosticEntry> = self
            .diagnostics
            .values()
            .map(|d| {
                let mut clean = d.clone();
                clean.summary = sanitize_text(&clean.summary);
                clean.original_reason = sanitize_text(&clean.original_reason);
                clean.recommended_action = sanitize_text(&clean.recommended_action);
                clean
            })
            .collect();
        diag_list.sort_by(|a, b| b.last_seen_at.total_cmp(&a.last_seen_at));

        let payload = serde_json::json!({
            "report_schema": "bitchat-sanitized-diagnostics-v1",
            "version": env!("CARGO_PKG_VERSION"),
            "os": std::env::consts::OS,
            "arch": std::env::consts::ARCH,
            "uptime_seconds": (now_epoch_secs() - self.started_at).max(0.0),
            "health": self.compute_overall_health(),
            "selected_transport": self.selected_transport,
            "app_state": self.app_state,
            "background_task_count": self.background_task_count,
            "ble_summary": self.ble_summary,
            "active_lan_interfaces": active_ifaces,
            "counters": self.counters,
            "diagnostics": diag_list,
            "privacy_notice": "Sanitized diagnostic export. Private keys, message contents, credentials, and raw secrets are excluded.",
        });
        serde_json::to_string_pretty(&payload).unwrap_or_else(|_| "{}".to_string())
    }

    pub fn update_runtime_context_inner(
        &mut self,
        selected_transport: &str,
        app_state: &str,
        background_task_count: usize,
    ) {
        self.selected_transport = selected_transport.trim().to_ascii_lowercase();
        self.app_state = app_state.trim().to_ascii_lowercase();
        self.background_task_count = background_task_count;
    }

    pub fn increment_counter_inner(&mut self, name: &str, delta: u64) -> u64 {
        let entry = self.counters.entry(name.to_string()).or_insert(0);
        *entry = entry.saturating_add(delta);
        *entry
    }

    #[allow(clippy::too_many_arguments)]
    pub fn update_ble_status_inner(
        &mut self,
        adapter_available: bool,
        adapter_state: &str,
        central_active: bool,
        central_supported: bool,
        peripheral_active: bool,
        peripheral_failed: bool,
        backend_name: &str,
        failed_stage: Option<&str>,
        native_error_code: Option<i64>,
        hresult: Option<&str>,
        raw_error: Option<&str>,
    ) -> BleTelemetrySummary {
        let summary = evaluate_ble_summary(
            adapter_available,
            adapter_state,
            central_active,
            central_supported,
            peripheral_active,
            peripheral_failed,
            backend_name,
            failed_stage,
            native_error_code,
            hresult,
            raw_error,
        );
        if let Some(err_str) = raw_error {
            if !err_str.trim().is_empty() {
                self.record_diagnostic_inner(
                    "ble",
                    err_str,
                    None,
                    Some(backend_name.to_string()),
                    failed_stage.map(String::from),
                    native_error_code,
                    hresult.map(String::from),
                    central_active,
                    None,
                );
            }
        }
        self.ble_summary = Some(summary.clone());
        summary
    }

    pub fn diagnostics_list(&self) -> Vec<DiagnosticEntry> {
        let mut items: Vec<DiagnosticEntry> = self.diagnostics.values().cloned().collect();
        items.sort_by(|a, b| b.last_seen_at.total_cmp(&a.last_seen_at));
        items
    }

    pub fn ble_summary(&self) -> Option<&BleTelemetrySummary> {
        self.ble_summary.as_ref()
    }

    pub fn counters_snapshot(&self) -> HashMap<String, u64> {
        self.counters.clone()
    }

    pub fn uptime_seconds(&self) -> f64 {
        (now_epoch_secs() - self.started_at).max(0.0)
    }

    pub fn clear_component_diagnostics_inner(&mut self, component: &str) -> usize {
        let comp = component.trim().to_ascii_lowercase();
        let before = self.diagnostics.len();
        self.diagnostics.retain(|_, d| d.component != comp);
        self.diagnostic_order
            .retain(|fp| self.diagnostics.contains_key(fp));
        before - self.diagnostics.len()
    }
}

#[cfg(feature = "python")]
fn diag_to_pydict(py: Python<'_>, d: &DiagnosticEntry) -> PyResult<Py<PyAny>> {
    let out = PyDict::new(py);
    out.set_item("fingerprint", &d.fingerprint)?;
    out.set_item("component", &d.component)?;
    out.set_item("category", d.category.as_str())?;
    out.set_item("notification_severity", &d.notification_severity)?;
    out.set_item("summary", &d.summary)?;
    out.set_item("recommended_action", &d.recommended_action)?;
    out.set_item("backend", d.backend.as_deref())?;
    out.set_item("stage", d.stage.as_deref())?;
    out.set_item("native_error_code", d.native_error_code)?;
    out.set_item("hresult", d.hresult.as_deref())?;
    out.set_item("original_reason", &d.original_reason)?;
    out.set_item("first_seen_at", d.first_seen_at)?;
    out.set_item("last_seen_at", d.last_seen_at)?;
    out.set_item("occurrence_count", d.occurrence_count)?;
    Ok(out.into_any().unbind())
}

#[cfg(feature = "python")]
fn ble_summary_to_pydict(py: Python<'_>, s: &BleTelemetrySummary) -> PyResult<Py<PyAny>> {
    let out = PyDict::new(py);
    out.set_item("overall_state", &s.overall_state)?;
    out.set_item("headline", &s.headline)?;
    out.set_item("roles_line", &s.roles_line)?;
    out.set_item("central_status", &s.central_status)?;
    out.set_item("peripheral_status", &s.peripheral_status)?;
    out.set_item("adapter_state", &s.adapter_state)?;
    out.set_item("warning_message", s.warning_message.as_deref())?;
    out.set_item("recommended_action", s.recommended_action.as_deref())?;
    out.set_item("degraded", s.degraded)?;
    out.set_item("technical_backend", &s.technical_backend)?;
    out.set_item("failed_stage", s.failed_stage.as_deref())?;
    out.set_item("native_error_code", s.native_error_code)?;
    out.set_item("hresult", s.hresult.as_deref())?;
    out.set_item("original_reason", s.original_reason.as_deref())?;
    Ok(out.into_any().unbind())
}

#[cfg(feature = "python")]
#[pyfunction]
pub fn sanitize_diagnostic_text_raw(input: &str) -> String {
    sanitize_text(input)
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeTelemetryEngine {
    #[new]
    pub fn py_new() -> Self {
        Self::new_inner()
    }

    pub fn update_runtime_context(
        &mut self,
        selected_transport: &str,
        app_state: &str,
        background_task_count: usize,
    ) {
        self.selected_transport = selected_transport.trim().to_ascii_lowercase();
        self.app_state = app_state.trim().to_ascii_lowercase();
        self.background_task_count = background_task_count;
    }

    pub fn increment_counter(&mut self, name: &str, delta: u64) -> u64 {
        let entry = self.counters.entry(name.to_string()).or_insert(0);
        *entry = entry.saturating_add(delta);
        *entry
    }

    #[pyo3(signature = (
        adapter_available,
        adapter_state,
        central_active,
        central_supported,
        peripheral_active,
        peripheral_failed,
        backend_name,
        failed_stage=None,
        native_error_code=None,
        hresult=None,
        raw_error=None
    ))]
    #[allow(clippy::too_many_arguments)]
    pub fn update_ble_status(
        &mut self,
        py: Python<'_>,
        adapter_available: bool,
        adapter_state: &str,
        central_active: bool,
        central_supported: bool,
        peripheral_active: bool,
        peripheral_failed: bool,
        backend_name: &str,
        failed_stage: Option<&str>,
        native_error_code: Option<i64>,
        hresult: Option<&str>,
        raw_error: Option<&str>,
    ) -> PyResult<Py<PyAny>> {
        let summary = evaluate_ble_summary(
            adapter_available,
            adapter_state,
            central_active,
            central_supported,
            peripheral_active,
            peripheral_failed,
            backend_name,
            failed_stage,
            native_error_code,
            hresult,
            raw_error,
        );
        if let Some(err_str) = raw_error {
            if !err_str.trim().is_empty() {
                self.record_diagnostic_inner(
                    "ble",
                    err_str,
                    None,
                    Some(backend_name.to_string()),
                    failed_stage.map(String::from),
                    native_error_code,
                    hresult.map(String::from),
                    central_active,
                    None,
                );
            }
        }
        self.ble_summary = Some(summary.clone());
        ble_summary_to_pydict(py, &summary)
    }

    #[pyo3(signature = (
        component,
        raw_message,
        category=None,
        backend=None,
        stage=None,
        native_error_code=None,
        hresult=None,
        central_active=false,
        now_ts=None
    ))]
    #[allow(clippy::too_many_arguments)]
    pub fn record_diagnostic(
        &mut self,
        py: Python<'_>,
        component: &str,
        raw_message: &str,
        category: Option<&str>,
        backend: Option<String>,
        stage: Option<String>,
        native_error_code: Option<i64>,
        hresult: Option<String>,
        central_active: bool,
        now_ts: Option<f64>,
    ) -> PyResult<Py<PyAny>> {
        let (entry, should_notify, is_duplicate) = self.record_diagnostic_inner(
            component,
            raw_message,
            category,
            backend,
            stage,
            native_error_code,
            hresult,
            central_active,
            now_ts,
        );
        let out = PyDict::new(py);
        out.set_item("entry", diag_to_pydict(py, &entry)?)?;
        out.set_item("should_notify", should_notify)?;
        out.set_item("is_duplicate", is_duplicate)?;
        Ok(out.into_any().unbind())
    }

    pub fn get_diagnostics(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let mut items: Vec<&DiagnosticEntry> = self.diagnostics.values().collect();
        items.sort_by(|a, b| b.last_seen_at.total_cmp(&a.last_seen_at));
        let list = PyList::empty(py);
        for item in items {
            list.append(diag_to_pydict(py, item)?)?;
        }
        Ok(list.into_any().unbind())
    }

    pub fn get_overview(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let out = PyDict::new(py);
        out.set_item("version", env!("CARGO_PKG_VERSION"))?;
        out.set_item("os", std::env::consts::OS)?;
        out.set_item("arch", std::env::consts::ARCH)?;
        out.set_item(
            "uptime_seconds",
            (now_epoch_secs() - self.started_at).max(0.0),
        )?;
        out.set_item("health_state", self.compute_overall_health())?;
        out.set_item("selected_transport", &self.selected_transport)?;
        out.set_item("app_state", &self.app_state)?;
        out.set_item("background_task_count", self.background_task_count)?;
        out.set_item("diagnostic_count", self.diagnostics.len())?;
        if let Some(ref ble) = self.ble_summary {
            out.set_item("ble_summary", ble_summary_to_pydict(py, ble)?)?;
        } else {
            out.set_item("ble_summary", py.None())?;
        }
        Ok(out.into_any().unbind())
    }

    pub fn clear_component_diagnostics(&mut self, component: &str) -> usize {
        let comp = component.trim().to_ascii_lowercase();
        let before = self.diagnostics.len();
        self.diagnostics.retain(|_, d| d.component != comp);
        self.diagnostic_order
            .retain(|fp| self.diagnostics.contains_key(fp));
        before - self.diagnostics.len()
    }

    pub fn export_sanitized_report(&self) -> String {
        self.export_sanitized_report_json()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_windows_gatt_error_code_3_classified_as_degraded_central_only() {
        let mut engine = NativeTelemetryEngine::new_inner();
        let summary = evaluate_ble_summary(
            true,
            "On",
            true,
            true,
            false,
            true,
            "Windows WinRT GATT",
            Some("gatt_advertising"),
            Some(3),
            Some("0x80070005"),
            Some("Windows GATT Service Provider advertising error code 3"),
        );
        assert_eq!(summary.overall_state, "partially_available");
        assert_eq!(summary.headline, "BLE: Partially Available");
        assert_eq!(
            summary.roles_line,
            "Central: Active  |  Peripheral: Unavailable"
        );
        assert!(summary.degraded);
        assert!(summary
            .warning_message
            .as_deref()
            .unwrap_or("")
            .contains("Central mode"));

        let (entry1, notify1, dup1) = engine.record_diagnostic_inner(
            "ble",
            "Windows GATT Service Provider advertising error code 3",
            None,
            Some("Windows WinRT GATT".into()),
            Some("gatt_advertising".into()),
            Some(3),
            None,
            true,
            Some(1000.0),
        );
        assert_eq!(entry1.category, DiagnosticCategory::DegradedCapability);
        assert_eq!(entry1.notification_severity, "warning");
        assert!(notify1);
        assert!(!dup1);
        assert_eq!(entry1.occurrence_count, 1);

        // Repeated occurrence is deduplicated and does NOT re-trigger notification
        let (entry2, notify2, dup2) = engine.record_diagnostic_inner(
            "ble",
            "Windows GATT Service Provider advertising error code 3",
            None,
            Some("Windows WinRT GATT".into()),
            Some("gatt_advertising".into()),
            Some(3),
            None,
            true,
            Some(1010.0),
        );
        assert!(dup2);
        assert!(!notify2);
        assert_eq!(entry2.occurrence_count, 2);
        assert_eq!(entry2.last_seen_at, 1010.0);
        assert_eq!(engine.compute_overall_health(), "degraded");
    }

    #[test]
    fn test_sanitized_export_redacts_secrets_and_private_keys() {
        let mut engine = NativeTelemetryEngine::new_inner();
        let secret_hex = "a".repeat(64);
        let inline_hex = "b".repeat(64);
        let raw = format!(
            "x25519_private: {secret_hex}\nnormal diagnostic with leaked key {secret_hex}\ntoken={inline_hex} and auth_token:topsecret"
        );
        engine.record_diagnostic_inner("ble", &raw, None, None, None, None, None, false, None);
        let report = engine.export_sanitized_report_json();
        assert!(!report.contains(&secret_hex));
        assert!(!report.contains(&inline_hex));
        assert!(!report.contains("topsecret"));
        assert!(report.contains("REDACTED"));
        let parsed: serde_json::Value = serde_json::from_str(&report).expect("valid JSON");
        assert_eq!(parsed["report_schema"], "bitchat-sanitized-diagnostics-v1");
    }

    #[test]
    fn test_sanitize_terminal_text_strips_ansi_osc_csi_and_bidi() {
        let evil =
            "Alice\x1b[31m\x1b[2J\x1b]52;c;cHduZWQ=\x07\u{009B}1;1H\u{202E}gpj.exe\r\x07\nBob";
        let single_line = sanitize_terminal_text(evil, false);
        assert!(!single_line.contains('\x1b'));
        assert!(!single_line.contains('\x07'));
        assert!(!single_line.contains('\r'));
        assert!(!single_line.contains('\n'));
        assert!(!single_line.contains('\u{202E}'));
        assert!(!single_line.contains('\u{009B}'));
        assert!(!single_line.contains("cHduZWQ="));
        assert!(single_line.contains("Alice"));
        assert!(single_line.contains("Bob"));

        let multi_line = sanitize_terminal_text("line1\x1b[32m\nline2\u{2066}safe\u{2069}", true);
        assert_eq!(multi_line, "line1\nline2safe");
    }
}
