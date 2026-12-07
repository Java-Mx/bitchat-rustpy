//! Native Rust Connect Manager — Transport selection, connection lifecycle,
//! retry policy, timeout/cancellation handling, and BLE/LAN isolation (v0.4.2).
//!
//! Preserves all Noise XX and peer-key authentication security invariants:
//! - Discovery (`PeerDiscovered`) never transitions directly to `Connected`.
//! - Discovery never marks a peer trusted.
//! - Reaching `Connected` requires passing through `Authenticated`.
//! - A failure in one transport (e.g. BLE) never marks another transport (e.g. LAN) unavailable.

use std::collections::{HashMap, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};

use crate::errors::CoreError;

pub const MAX_CONNECT_EVENTS: usize = 256;
pub const DEFAULT_CONNECT_TIMEOUT_SECS: f64 = 10.0;
pub const DEFAULT_MAX_RETRIES: u32 = 3;
pub const DEFAULT_BASE_RETRY_DELAY_MS: u64 = 500;
pub const MAX_RETRY_DELAY_MS: u64 = 15_000;

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TransportKind {
    Bluetooth,
    Lan,
    Offline,
}

impl TransportKind {
    pub fn parse(raw: &str) -> Result<Self, CoreError> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "bluetooth" | "ble" | "bt" => Ok(Self::Bluetooth),
            "lan" | "wifi" | "wi-fi" | "ethernet" | "network" => Ok(Self::Lan),
            "offline" | "local" => Ok(Self::Offline),
            other => Err(CoreError::validation(format!(
                "Unsupported transport '{other}'. Expected 'bluetooth', 'lan', or 'offline'."
            ))),
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Bluetooth => "bluetooth",
            Self::Lan => "lan",
            Self::Offline => "offline",
        }
    }
}

/// Authoritative 11-state connection lifecycle.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionState {
    Disconnected,
    Scanning,
    PeerDiscovered,
    ConnectionRequested,
    Connecting,
    Handshaking,
    Authenticated,
    Connected,
    Degraded,
    Failed,
    Disconnecting,
}

impl ConnectionState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Disconnected => "disconnected",
            Self::Scanning => "scanning",
            Self::PeerDiscovered => "peer_discovered",
            Self::ConnectionRequested => "connection_requested",
            Self::Connecting => "connecting",
            Self::Handshaking => "handshaking",
            Self::Authenticated => "authenticated",
            Self::Connected => "connected",
            Self::Degraded => "degraded",
            Self::Failed => "failed",
            Self::Disconnecting => "disconnecting",
        }
    }

    pub fn parse(raw: &str) -> Result<Self, CoreError> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "disconnected" => Ok(Self::Disconnected),
            "scanning" | "discovering" => Ok(Self::Scanning),
            "peer_discovered" => Ok(Self::PeerDiscovered),
            "connection_requested" => Ok(Self::ConnectionRequested),
            "connecting" => Ok(Self::Connecting),
            "handshaking" => Ok(Self::Handshaking),
            "authenticated" => Ok(Self::Authenticated),
            "connected" => Ok(Self::Connected),
            "degraded" => Ok(Self::Degraded),
            "failed" => Ok(Self::Failed),
            "disconnecting" => Ok(Self::Disconnecting),
            other => Err(CoreError::validation(format!(
                "Unknown connection state: '{other}'"
            ))),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TransportSlot {
    pub transport: TransportKind,
    pub state: ConnectionState,
    pub available: bool,
    pub degraded: bool,
    pub degraded_reason: Option<String>,
    pub last_error: Option<String>,
    pub last_error_category: Option<String>,
    pub updated_at: f64,
}

impl TransportSlot {
    fn new(transport: TransportKind) -> Self {
        Self {
            transport,
            state: ConnectionState::Disconnected,
            available: true,
            degraded: false,
            degraded_reason: None,
            last_error: None,
            last_error_category: None,
            updated_at: now_epoch_secs(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeerConnectionRecord {
    pub target: String,
    pub peer_id: Option<String>,
    pub transport: TransportKind,
    pub state: ConnectionState,
    pub trusted: bool,
    pub authenticated: bool,
    pub requested_at: f64,
    pub updated_at: f64,
    pub timeout_secs: f64,
    pub retry_count: u32,
    pub max_retries: u32,
    pub next_retry_delay_ms: u64,
    pub last_error: Option<String>,
    pub last_error_category: Option<String>,
    pub cancelled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConnectEvent {
    pub event_type: String,
    pub transport: String,
    pub target: Option<String>,
    pub from_state: Option<String>,
    pub to_state: String,
    pub message: String,
    pub error_category: Option<String>,
    pub timestamp: f64,
}

/// Normalize raw OS / transport errors into consistent categories and user-facing summaries.
pub fn normalize_connect_error(transport: TransportKind, raw_error: &str) -> (String, String) {
    let trimmed = raw_error.trim();
    let lower = trimmed.to_ascii_lowercase();

    if lower.contains("timeout") || lower.contains("timed out") {
        return (
            "timeout".to_string(),
            format!(
                "{} connection timed out: {}",
                transport.as_str().to_uppercase(),
                trimmed
            ),
        );
    }
    if lower.contains("cancel") {
        return (
            "cancelled".to_string(),
            format!(
                "{} connection cancelled.",
                transport.as_str().to_uppercase()
            ),
        );
    }
    if lower.contains("permission")
        || lower.contains("access denied")
        || lower.contains("unauthorized")
    {
        return (
            "permission_issue".to_string(),
            format!(
                "{} permission denied: {}",
                transport.as_str().to_uppercase(),
                trimmed
            ),
        );
    }
    if lower.contains("gatt")
        && (lower.contains("error 3")
            || lower.contains("status 3")
            || lower.contains("code 3")
            || lower.contains("advertising"))
    {
        return (
            "degraded_capability".to_string(),
            "Windows could not start GATT advertising. Device discovery may still work in Central mode."
                .to_string(),
        );
    }
    if lower.contains("radio off")
        || lower.contains("powered off")
        || lower.contains("disabled")
        || lower.contains("no adapter")
        || lower.contains("unavailable")
    {
        return (
            "hardware_limitation".to_string(),
            format!(
                "{} adapter unavailable: {}",
                transport.as_str().to_uppercase(),
                trimmed
            ),
        );
    }
    if lower.contains("firewall") || lower.contains("refused") || lower.contains("unreachable") {
        return (
            "network_error".to_string(),
            format!(
                "{} unreachable: {}",
                transport.as_str().to_uppercase(),
                trimmed
            ),
        );
    }
    if lower.contains("handshake")
        || lower.contains("fingerprint")
        || lower.contains("authentication")
        || lower.contains("noise")
    {
        return (
            "authentication_error".to_string(),
            format!("Secure handshake failed: {trimmed}"),
        );
    }
    (
        "recoverable_error".to_string(),
        if trimmed.is_empty() {
            format!("{} connection failed.", transport.as_str().to_uppercase())
        } else {
            trimmed.to_string()
        },
    )
}

fn is_loopback_target(target: &str) -> bool {
    let trimmed = target.trim();
    if trimmed.is_empty() {
        return false;
    }
    let lower = trimmed.to_ascii_lowercase();
    if lower == "localhost" || lower.starts_with("localhost:") {
        return true;
    }
    // Parse standard SocketAddr (handles 127.0.0.1:41235 and [::1]:41235)
    if let Ok(sock) = lower.parse::<std::net::SocketAddr>() {
        let ip = sock.ip();
        return is_loopback_or_unspecified_ip(ip);
    }
    // Parse raw IP or bracketed IPv6 without port (e.g. ::1, [::1], 127.0.0.2, ::ffff:127.0.0.1)
    let stripped = lower.trim_start_matches('[').trim_end_matches(']');
    if let Ok(ip) = stripped.parse::<std::net::IpAddr>() {
        return is_loopback_or_unspecified_ip(ip);
    }
    // Fallback for IPv4:port where port may be malformed
    if let Some((host, _)) = lower.split_once(':') {
        if let Ok(ip) = host.parse::<std::net::IpAddr>() {
            return is_loopback_or_unspecified_ip(ip);
        }
    }
    false
}

fn is_loopback_or_unspecified_ip(ip: std::net::IpAddr) -> bool {
    if ip.is_loopback() || ip.is_unspecified() {
        return true;
    }
    if let std::net::IpAddr::V6(v6) = ip {
        if let Some(v4) = v6.to_ipv4_mapped() {
            return v4.is_loopback() || v4.is_unspecified();
        }
    }
    false
}

/// Authoritative Rust Connect backend manager.
#[cfg_attr(feature = "python", pyclass)]
pub struct NativeConnectManager {
    selected_transport: TransportKind,
    transports: HashMap<TransportKind, TransportSlot>,
    peers: HashMap<String, PeerConnectionRecord>,
    events: VecDeque<ConnectEvent>,
    local_peer_id: Option<String>,
    local_addresses: Vec<String>,
    allow_loopback: bool,
    default_timeout_secs: f64,
    max_retries: u32,
    base_retry_delay_ms: u64,
}

impl NativeConnectManager {
    pub fn new_inner(
        initial_transport: TransportKind,
        default_timeout_secs: f64,
        max_retries: u32,
    ) -> Self {
        let mut transports = HashMap::new();
        transports.insert(
            TransportKind::Bluetooth,
            TransportSlot::new(TransportKind::Bluetooth),
        );
        transports.insert(TransportKind::Lan, TransportSlot::new(TransportKind::Lan));
        transports.insert(
            TransportKind::Offline,
            TransportSlot::new(TransportKind::Offline),
        );
        Self {
            selected_transport: initial_transport,
            transports,
            peers: HashMap::new(),
            events: VecDeque::with_capacity(MAX_CONNECT_EVENTS),
            local_peer_id: None,
            local_addresses: Vec::new(),
            allow_loopback: false,
            default_timeout_secs: default_timeout_secs.clamp(1.0, 120.0),
            max_retries,
            base_retry_delay_ms: DEFAULT_BASE_RETRY_DELAY_MS,
        }
    }

    fn push_event(&mut self, event: ConnectEvent) {
        if self.events.len() >= MAX_CONNECT_EVENTS {
            self.events.pop_front();
        }
        self.events.push_back(event);
    }

    fn compute_backoff_ms(&self, retry_count: u32) -> u64 {
        let shift = retry_count.min(6);
        let delay = self.base_retry_delay_ms.saturating_mul(1u64 << shift);
        delay.min(MAX_RETRY_DELAY_MS)
    }

    fn normalize_target(target: &str) -> String {
        target.trim().to_string()
    }

    /// Strict security transition guard: cannot mark Connected without passing Authenticated.
    fn validate_peer_transition(
        current: Option<&PeerConnectionRecord>,
        next: ConnectionState,
    ) -> Result<(), CoreError> {
        if next == ConnectionState::Connected {
            let is_auth = current
                .map(|r| {
                    r.authenticated
                        || r.state == ConnectionState::Authenticated
                        || r.state == ConnectionState::Connected
                })
                .unwrap_or(false);
            if !is_auth {
                return Err(CoreError::authentication(
                    "Cannot transition peer to 'connected' before completing Noise XX authentication ('authenticated').",
                ));
            }
        }
        Ok(())
    }

    pub fn select_transport_inner(&mut self, transport: TransportKind) -> Result<(), CoreError> {
        let prev = self.selected_transport;
        self.selected_transport = transport;
        let now = now_epoch_secs();
        let to_state = if transport == TransportKind::Offline {
            if let Some(slot) = self.transports.get_mut(&TransportKind::Offline) {
                slot.state = ConnectionState::Disconnected;
                slot.available = true;
                slot.degraded = false;
                slot.updated_at = now;
            }
            ConnectionState::Disconnected
        } else {
            self.transports
                .get(&transport)
                .map(|s| s.state)
                .unwrap_or(ConnectionState::Disconnected)
        };
        self.push_event(ConnectEvent {
            event_type: "transport_selected".to_string(),
            transport: transport.as_str().to_string(),
            target: None,
            from_state: Some(prev.as_str().to_string()),
            to_state: to_state.as_str().to_string(),
            message: format!("Selected transport: {}", transport.as_str()),
            error_category: None,
            timestamp: now,
        });
        Ok(())
    }

    pub fn update_transport_state_inner(
        &mut self,
        transport: TransportKind,
        state: ConnectionState,
        degraded_reason: Option<String>,
        error: Option<String>,
    ) -> Result<(), CoreError> {
        let now = now_epoch_secs();
        let (err_cat, err_msg) = match error {
            Some(ref raw) if !raw.trim().is_empty() => {
                let (c, m) = normalize_connect_error(transport, raw);
                (Some(c), Some(m))
            }
            _ => (None, None),
        };
        let slot = self
            .transports
            .entry(transport)
            .or_insert_with(|| TransportSlot::new(transport));
        let prev = slot.state;
        slot.state = state;
        slot.updated_at = now;
        match state {
            ConnectionState::Failed => {
                slot.available = false;
                slot.degraded = false;
                slot.degraded_reason = None;
                slot.last_error = err_msg.clone();
                slot.last_error_category = err_cat.clone();
            }
            ConnectionState::Degraded => {
                slot.available = true;
                slot.degraded = true;
                slot.degraded_reason = degraded_reason.or_else(|| err_msg.clone());
                slot.last_error = err_msg.clone();
                slot.last_error_category = err_cat.clone();
            }
            ConnectionState::Scanning
            | ConnectionState::Connected
            | ConnectionState::Authenticated
            | ConnectionState::Connecting
            | ConnectionState::Handshaking => {
                slot.available = true;
                slot.degraded = false;
                slot.degraded_reason = None;
                slot.last_error = None;
                slot.last_error_category = None;
            }
            ConnectionState::Disconnected | ConnectionState::Disconnecting => {
                slot.degraded = false;
                slot.degraded_reason = None;
            }
            ConnectionState::PeerDiscovered | ConnectionState::ConnectionRequested => {
                slot.available = true;
            }
        }
        // Notice: ONLY the specified transport slot is touched; other transports stay isolated!
        let msg = slot
            .degraded_reason
            .clone()
            .or_else(|| slot.last_error.clone())
            .unwrap_or_else(|| {
                format!(
                    "{} state -> {}",
                    transport.as_str().to_uppercase(),
                    state.as_str()
                )
            });
        self.push_event(ConnectEvent {
            event_type: "transport_state_changed".to_string(),
            transport: transport.as_str().to_string(),
            target: None,
            from_state: Some(prev.as_str().to_string()),
            to_state: state.as_str().to_string(),
            message: msg,
            error_category: err_cat,
            timestamp: now,
        });
        Ok(())
    }

    /// Opt-in loopback allowance strictly for local multi-node integration tests.
    /// Production runtime leaves this `false` so localhost connections are rejected.
    pub fn set_allow_loopback(&mut self, allow: bool) {
        self.allow_loopback = allow;
    }

    pub fn validate_connection_request_inner(
        &self,
        target: &str,
        transport: TransportKind,
    ) -> Result<(), CoreError> {
        let clean = Self::normalize_target(target);
        if clean.is_empty() {
            return Err(CoreError::validation(
                "Connection target address or peer ID cannot be empty.",
            ));
        }
        if transport == TransportKind::Offline || self.selected_transport == TransportKind::Offline
        {
            return Err(CoreError::validation(
                "Cannot initiate peer connection while in Offline Mode. Select Bluetooth or LAN first.",
            ));
        }
        if !self.allow_loopback && is_loopback_target(&clean) {
            return Err(CoreError::validation(
                "Cannot connect to local loopback address.",
            ));
        }
        if let Some(ref local_pid) = self.local_peer_id {
            if clean.eq_ignore_ascii_case(local_pid) {
                return Err(CoreError::validation(
                    "Cannot connect to your own local peer ID.",
                ));
            }
        }
        if self
            .local_addresses
            .iter()
            .any(|addr| !addr.is_empty() && addr.eq_ignore_ascii_case(&clean))
        {
            return Err(CoreError::validation(
                "Cannot connect to your own local network address.",
            ));
        }
        if let Some(slot) = self.transports.get(&transport) {
            if !slot.available && slot.state == ConnectionState::Failed {
                return Err(CoreError::validation(format!(
                    "{} transport is currently unavailable ({}). Retry or switch transport.",
                    transport.as_str().to_uppercase(),
                    slot.last_error
                        .as_deref()
                        .unwrap_or("initialization failed")
                )));
            }
        }
        Ok(())
    }

    pub fn record_peer_discovered_inner(
        &mut self,
        target: &str,
        peer_id: Option<String>,
        transport: TransportKind,
    ) -> Result<PeerConnectionRecord, CoreError> {
        let clean = Self::normalize_target(target);
        if clean.is_empty() {
            return Err(CoreError::validation(
                "Discovered peer target cannot be empty.",
            ));
        }
        let now = now_epoch_secs();
        let entry = self
            .peers
            .entry(clean.clone())
            .or_insert_with(|| PeerConnectionRecord {
                target: clean.clone(),
                peer_id: peer_id.clone(),
                transport,
                state: ConnectionState::PeerDiscovered,
                trusted: false, // Discovery NEVER marks a peer trusted
                authenticated: false,
                requested_at: now,
                updated_at: now,
                timeout_secs: self.default_timeout_secs,
                retry_count: 0,
                max_retries: self.max_retries,
                next_retry_delay_ms: self.base_retry_delay_ms,
                last_error: None,
                last_error_category: None,
                cancelled: false,
            });
        // Preserve already-connected/authenticated state if rediscovered; otherwise ensure unauthenticated discovery state.
        if !matches!(
            entry.state,
            ConnectionState::Connecting
                | ConnectionState::Handshaking
                | ConnectionState::Authenticated
                | ConnectionState::Connected
        ) {
            entry.state = ConnectionState::PeerDiscovered;
            entry.trusted = false;
            entry.authenticated = false;
        }
        if peer_id.is_some() && entry.peer_id.is_none() {
            entry.peer_id = peer_id;
        }
        entry.transport = transport;
        entry.updated_at = now;
        let snapshot = entry.clone();

        self.push_event(ConnectEvent {
            event_type: "peer_discovered".to_string(),
            transport: transport.as_str().to_string(),
            target: Some(clean),
            from_state: None,
            to_state: snapshot.state.as_str().to_string(),
            message: "Peer discovered (unauthenticated)".to_string(),
            error_category: None,
            timestamp: now,
        });
        Ok(snapshot)
    }

    pub fn request_connection_inner(
        &mut self,
        target: &str,
        transport: TransportKind,
        timeout_secs: Option<f64>,
    ) -> Result<PeerConnectionRecord, CoreError> {
        self.validate_connection_request_inner(target, transport)?;
        let clean = Self::normalize_target(target);
        let now = now_epoch_secs();
        let timeout = timeout_secs
            .unwrap_or(self.default_timeout_secs)
            .clamp(1.0, 120.0);

        let prev_state = self.peers.get(&clean).map(|r| r.state);
        let retry_count = self
            .peers
            .get(&clean)
            .map(|r| {
                if r.state == ConnectionState::Failed {
                    r.retry_count.saturating_add(1)
                } else {
                    r.retry_count
                }
            })
            .unwrap_or(0);
        let next_delay = self.compute_backoff_ms(retry_count);
        let existing_pid = self.peers.get(&clean).and_then(|r| r.peer_id.clone());

        let rec = PeerConnectionRecord {
            target: clean.clone(),
            peer_id: existing_pid,
            transport,
            state: ConnectionState::ConnectionRequested,
            trusted: false,
            authenticated: false,
            requested_at: now,
            updated_at: now,
            timeout_secs: timeout,
            retry_count,
            max_retries: self.max_retries,
            next_retry_delay_ms: next_delay,
            last_error: None,
            last_error_category: None,
            cancelled: false,
        };
        self.peers.insert(clean.clone(), rec.clone());
        self.push_event(ConnectEvent {
            event_type: "connection_requested".to_string(),
            transport: transport.as_str().to_string(),
            target: Some(clean),
            from_state: prev_state.map(|s| s.as_str().to_string()),
            to_state: ConnectionState::ConnectionRequested.as_str().to_string(),
            message: "Connection requested".to_string(),
            error_category: None,
            timestamp: now,
        });
        Ok(rec)
    }

    pub fn transition_peer_state_inner(
        &mut self,
        target: &str,
        next_state: ConnectionState,
        peer_id: Option<String>,
        error: Option<String>,
    ) -> Result<PeerConnectionRecord, CoreError> {
        let clean = Self::normalize_target(target);
        if clean.is_empty() {
            return Err(CoreError::validation("Peer target cannot be empty."));
        }
        Self::validate_peer_transition(self.peers.get(&clean), next_state)?;
        let now = now_epoch_secs();
        let default_transport = self.selected_transport;
        let default_timeout = self.default_timeout_secs;
        let max_retries = self.max_retries;
        let base_delay = self.base_retry_delay_ms;

        let entry = self
            .peers
            .entry(clean.clone())
            .or_insert_with(|| PeerConnectionRecord {
                target: clean.clone(),
                peer_id: peer_id.clone(),
                transport: default_transport,
                state: ConnectionState::Disconnected,
                trusted: false,
                authenticated: false,
                requested_at: now,
                updated_at: now,
                timeout_secs: default_timeout,
                retry_count: 0,
                max_retries,
                next_retry_delay_ms: base_delay,
                last_error: None,
                last_error_category: None,
                cancelled: false,
            });
        let prev = entry.state;
        let transport = entry.transport;
        entry.state = next_state;
        entry.updated_at = now;
        if let Some(pid) = peer_id {
            if !pid.trim().is_empty() {
                entry.peer_id = Some(pid.trim().to_ascii_lowercase());
            }
        }
        match next_state {
            ConnectionState::Authenticated => {
                entry.authenticated = true;
                entry.last_error = None;
                entry.last_error_category = None;
            }
            ConnectionState::Connected => {
                entry.authenticated = true;
                entry.retry_count = 0;
                entry.last_error = None;
                entry.last_error_category = None;
            }
            ConnectionState::Disconnected | ConnectionState::Disconnecting => {
                entry.authenticated = false;
            }
            ConnectionState::Failed => {
                entry.authenticated = false;
                entry.retry_count = entry.retry_count.saturating_add(1);
                let shift = entry.retry_count.min(6);
                entry.next_retry_delay_ms = base_delay
                    .saturating_mul(1u64 << shift)
                    .min(MAX_RETRY_DELAY_MS);
                if let Some(raw) = error {
                    let (cat, msg) = normalize_connect_error(transport, &raw);
                    entry.last_error = Some(msg);
                    entry.last_error_category = Some(cat);
                }
            }
            _ => {}
        }
        let snapshot = entry.clone();

        self.push_event(ConnectEvent {
            event_type: "peer_state_changed".to_string(),
            transport: transport.as_str().to_string(),
            target: Some(clean),
            from_state: Some(prev.as_str().to_string()),
            to_state: next_state.as_str().to_string(),
            message: snapshot
                .last_error
                .clone()
                .unwrap_or_else(|| format!("Peer state -> {}", next_state.as_str())),
            error_category: snapshot.last_error_category.clone(),
            timestamp: now,
        });
        Ok(snapshot)
    }

    pub fn cancel_connection_inner(&mut self, target: &str) -> Result<bool, CoreError> {
        let clean = Self::normalize_target(target);
        let now = now_epoch_secs();
        if let Some(rec) = self.peers.get_mut(&clean) {
            let prev = rec.state;
            rec.cancelled = true;
            rec.state = ConnectionState::Disconnected;
            rec.authenticated = false;
            rec.updated_at = now;
            rec.last_error = Some("Connection cancelled by user.".to_string());
            rec.last_error_category = Some("cancelled".to_string());
            let transport = rec.transport;
            self.push_event(ConnectEvent {
                event_type: "connection_cancelled".to_string(),
                transport: transport.as_str().to_string(),
                target: Some(clean),
                from_state: Some(prev.as_str().to_string()),
                to_state: ConnectionState::Disconnected.as_str().to_string(),
                message: "Connection cancelled".to_string(),
                error_category: Some("cancelled".to_string()),
                timestamp: now,
            });
            return Ok(true);
        }
        Ok(false)
    }

    pub fn check_timeouts_inner(&mut self, now_ts: f64) -> Vec<String> {
        let mut timed_out = Vec::new();
        let keys: Vec<String> = self.peers.keys().cloned().collect();
        for key in keys {
            let expired = if let Some(rec) = self.peers.get(&key) {
                matches!(
                    rec.state,
                    ConnectionState::ConnectionRequested
                        | ConnectionState::Connecting
                        | ConnectionState::Handshaking
                ) && (now_ts - rec.requested_at) >= rec.timeout_secs
            } else {
                false
            };
            if expired {
                let _ = self.transition_peer_state_inner(
                    &key,
                    ConnectionState::Failed,
                    None,
                    Some("Connection attempt timed out".to_string()),
                );
                timed_out.push(key);
            }
        }
        timed_out
    }

    pub fn should_retry_inner(&self, target: &str) -> (bool, u64) {
        let clean = Self::normalize_target(target);
        match self.peers.get(&clean) {
            Some(rec)
                if !rec.cancelled
                    && rec.state == ConnectionState::Failed
                    && rec.retry_count < rec.max_retries =>
            {
                (true, rec.next_retry_delay_ms)
            }
            _ => (false, 0),
        }
    }

    pub fn set_local_identity_context_inner(
        &mut self,
        local_peer_id: Option<String>,
        local_addresses: Vec<String>,
    ) {
        self.local_peer_id = local_peer_id.map(|s| s.trim().to_ascii_lowercase());
        self.local_addresses = local_addresses
            .into_iter()
            .map(|a| a.trim().to_string())
            .filter(|a| !a.is_empty())
            .collect();
    }

    pub fn selected_transport_kind(&self) -> TransportKind {
        self.selected_transport
    }

    pub fn transport_slot(&self, transport: TransportKind) -> Option<&TransportSlot> {
        self.transports.get(&transport)
    }

    pub fn peer_record(&self, target: &str) -> Option<&PeerConnectionRecord> {
        let clean = Self::normalize_target(target);
        self.peers.get(&clean)
    }

    pub fn drain_events_inner(&mut self) -> Vec<ConnectEvent> {
        self.events.drain(..).collect()
    }
}

#[cfg(feature = "python")]
fn slot_to_pydict(py: Python<'_>, slot: &TransportSlot) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("transport", slot.transport.as_str())?;
    d.set_item("state", slot.state.as_str())?;
    d.set_item("available", slot.available)?;
    d.set_item("degraded", slot.degraded)?;
    d.set_item("degraded_reason", slot.degraded_reason.as_deref())?;
    d.set_item("last_error", slot.last_error.as_deref())?;
    d.set_item("last_error_category", slot.last_error_category.as_deref())?;
    d.set_item("updated_at", slot.updated_at)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
fn peer_rec_to_pydict(py: Python<'_>, rec: &PeerConnectionRecord) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("target", &rec.target)?;
    d.set_item("peer_id", rec.peer_id.as_deref())?;
    d.set_item("transport", rec.transport.as_str())?;
    d.set_item("state", rec.state.as_str())?;
    d.set_item("trusted", rec.trusted)?;
    d.set_item("authenticated", rec.authenticated)?;
    d.set_item("requested_at", rec.requested_at)?;
    d.set_item("updated_at", rec.updated_at)?;
    d.set_item("timeout_secs", rec.timeout_secs)?;
    d.set_item("retry_count", rec.retry_count)?;
    d.set_item("max_retries", rec.max_retries)?;
    d.set_item("next_retry_delay_ms", rec.next_retry_delay_ms)?;
    d.set_item("last_error", rec.last_error.as_deref())?;
    d.set_item("last_error_category", rec.last_error_category.as_deref())?;
    d.set_item("cancelled", rec.cancelled)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
fn event_to_pydict(py: Python<'_>, ev: &ConnectEvent) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("event_type", &ev.event_type)?;
    d.set_item("transport", &ev.transport)?;
    d.set_item("target", ev.target.as_deref())?;
    d.set_item("from_state", ev.from_state.as_deref())?;
    d.set_item("to_state", &ev.to_state)?;
    d.set_item("message", &ev.message)?;
    d.set_item("error_category", ev.error_category.as_deref())?;
    d.set_item("timestamp", ev.timestamp)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeConnectManager {
    #[new]
    #[pyo3(signature = (initial_transport="bluetooth", default_timeout_secs=10.0, max_retries=3))]
    pub fn py_new(
        initial_transport: &str,
        default_timeout_secs: f64,
        max_retries: u32,
    ) -> PyResult<Self> {
        let kind = TransportKind::parse(initial_transport)?;
        Ok(Self::new_inner(kind, default_timeout_secs, max_retries))
    }

    pub fn set_local_identity_context(
        &mut self,
        local_peer_id: Option<String>,
        local_addresses: Vec<String>,
    ) {
        self.local_peer_id = local_peer_id.map(|s| s.trim().to_ascii_lowercase());
        self.local_addresses = local_addresses
            .into_iter()
            .map(|a| a.trim().to_string())
            .filter(|a| !a.is_empty())
            .collect();
    }

    #[getter]
    pub fn selected_transport(&self) -> &'static str {
        self.selected_transport.as_str()
    }

    pub fn select_transport(&mut self, transport: &str) -> PyResult<String> {
        let kind = TransportKind::parse(transport)?;
        self.select_transport_inner(kind)?;
        Ok(kind.as_str().to_string())
    }

    #[pyo3(signature = (transport, state, degraded_reason=None, error=None))]
    pub fn update_transport_state(
        &mut self,
        transport: &str,
        state: &str,
        degraded_reason: Option<String>,
        error: Option<String>,
    ) -> PyResult<()> {
        let kind = TransportKind::parse(transport)?;
        let st = ConnectionState::parse(state)?;
        self.update_transport_state_inner(kind, st, degraded_reason, error)?;
        Ok(())
    }

    pub fn get_transport_status(&self, py: Python<'_>, transport: &str) -> PyResult<Py<PyAny>> {
        let kind = TransportKind::parse(transport)?;
        let slot = self
            .transports
            .get(&kind)
            .ok_or_else(|| CoreError::validation("Transport not registered"))?;
        slot_to_pydict(py, slot)
    }

    pub fn get_all_transport_statuses(&self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let out = PyDict::new(py);
        for kind in [
            TransportKind::Bluetooth,
            TransportKind::Lan,
            TransportKind::Offline,
        ] {
            if let Some(slot) = self.transports.get(&kind) {
                out.set_item(kind.as_str(), slot_to_pydict(py, slot)?)?;
            }
        }
        Ok(out.into_any().unbind())
    }

    pub fn validate_connection_request(&self, target: &str, transport: &str) -> PyResult<bool> {
        let kind = TransportKind::parse(transport)?;
        self.validate_connection_request_inner(target, kind)?;
        Ok(true)
    }

    #[pyo3(signature = (target, transport, peer_id=None))]
    pub fn record_peer_discovered(
        &mut self,
        py: Python<'_>,
        target: &str,
        transport: &str,
        peer_id: Option<String>,
    ) -> PyResult<Py<PyAny>> {
        let kind = TransportKind::parse(transport)?;
        let rec = self.record_peer_discovered_inner(target, peer_id, kind)?;
        peer_rec_to_pydict(py, &rec)
    }

    #[pyo3(signature = (target, transport, timeout_secs=None))]
    pub fn request_connection(
        &mut self,
        py: Python<'_>,
        target: &str,
        transport: &str,
        timeout_secs: Option<f64>,
    ) -> PyResult<Py<PyAny>> {
        let kind = TransportKind::parse(transport)?;
        let rec = self.request_connection_inner(target, kind, timeout_secs)?;
        peer_rec_to_pydict(py, &rec)
    }

    #[pyo3(signature = (target, state, peer_id=None, error=None))]
    pub fn transition_peer_state(
        &mut self,
        py: Python<'_>,
        target: &str,
        state: &str,
        peer_id: Option<String>,
        error: Option<String>,
    ) -> PyResult<Py<PyAny>> {
        let st = ConnectionState::parse(state)?;
        let rec = self.transition_peer_state_inner(target, st, peer_id, error)?;
        peer_rec_to_pydict(py, &rec)
    }

    pub fn cancel_connection(&mut self, target: &str) -> PyResult<bool> {
        Ok(self.cancel_connection_inner(target)?)
    }

    #[pyo3(signature = (now_ts=None))]
    pub fn check_timeouts(&mut self, now_ts: Option<f64>) -> Vec<String> {
        self.check_timeouts_inner(now_ts.unwrap_or_else(now_epoch_secs))
    }

    pub fn should_retry(&self, target: &str) -> (bool, u64) {
        self.should_retry_inner(target)
    }

    pub fn get_peer_state(&self, py: Python<'_>, target: &str) -> PyResult<Option<Py<PyAny>>> {
        let clean = Self::normalize_target(target);
        match self.peers.get(&clean) {
            Some(rec) => Ok(Some(peer_rec_to_pydict(py, rec)?)),
            None => Ok(None),
        }
    }

    pub fn normalize_error(&self, transport: &str, raw_error: &str) -> PyResult<(String, String)> {
        let kind = TransportKind::parse(transport)?;
        Ok(normalize_connect_error(kind, raw_error))
    }

    pub fn drain_events(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        while let Some(ev) = self.events.pop_front() {
            list.append(event_to_pydict(py, &ev)?)?;
        }
        Ok(list.into_any().unbind())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_discovery_never_marks_connected_or_trusted() {
        let mut mgr = NativeConnectManager::new_inner(TransportKind::Bluetooth, 10.0, 3);
        let rec = mgr
            .record_peer_discovered_inner(
                "AA:BB:CC:DD:EE:FF",
                Some("0102030405060708".into()),
                TransportKind::Bluetooth,
            )
            .unwrap();
        assert_eq!(rec.state, ConnectionState::PeerDiscovered);
        assert!(!rec.trusted);
        assert!(!rec.authenticated);

        // Attempting to jump directly from PeerDiscovered -> Connected MUST be rejected
        let err = mgr
            .transition_peer_state_inner(
                "AA:BB:CC:DD:EE:FF",
                ConnectionState::Connected,
                None,
                None,
            )
            .unwrap_err();
        assert_eq!(err.kind.tag(), "AuthenticationError");

        // Proper sequence: Request -> Connecting -> Handshaking -> Authenticated -> Connected
        mgr.request_connection_inner("AA:BB:CC:DD:EE:FF", TransportKind::Bluetooth, Some(5.0))
            .unwrap();
        mgr.transition_peer_state_inner(
            "AA:BB:CC:DD:EE:FF",
            ConnectionState::Connecting,
            None,
            None,
        )
        .unwrap();
        mgr.transition_peer_state_inner(
            "AA:BB:CC:DD:EE:FF",
            ConnectionState::Handshaking,
            None,
            None,
        )
        .unwrap();
        mgr.transition_peer_state_inner(
            "AA:BB:CC:DD:EE:FF",
            ConnectionState::Authenticated,
            Some("0102030405060708".into()),
            None,
        )
        .unwrap();
        let connected = mgr
            .transition_peer_state_inner(
                "AA:BB:CC:DD:EE:FF",
                ConnectionState::Connected,
                None,
                None,
            )
            .unwrap();
        assert_eq!(connected.state, ConnectionState::Connected);
        assert!(connected.authenticated);
    }

    #[test]
    fn test_ble_failure_does_not_affect_lan_availability() {
        let mut mgr = NativeConnectManager::new_inner(TransportKind::Bluetooth, 10.0, 3);
        mgr.update_transport_state_inner(
            TransportKind::Bluetooth,
            ConnectionState::Failed,
            None,
            Some("Bluetooth adapter unavailable".into()),
        )
        .unwrap();

        let ble = mgr.transports.get(&TransportKind::Bluetooth).unwrap();
        let lan = mgr.transports.get(&TransportKind::Lan).unwrap();
        assert!(!ble.available);
        assert_eq!(ble.state, ConnectionState::Failed);
        assert!(lan.available);
        assert_eq!(lan.state, ConnectionState::Disconnected);

        // Selecting LAN and requesting a LAN connection succeeds cleanly
        mgr.select_transport_inner(TransportKind::Lan).unwrap();
        let req = mgr
            .request_connection_inner("192.168.1.50:41235", TransportKind::Lan, Some(5.0))
            .unwrap();
        assert_eq!(req.state, ConnectionState::ConnectionRequested);
    }

    #[test]
    fn test_timeout_retry_policy_and_cancellation() {
        let mut mgr = NativeConnectManager::new_inner(TransportKind::Lan, 5.0, 2);
        let rec = mgr
            .request_connection_inner("192.168.1.42:41235", TransportKind::Lan, Some(5.0))
            .unwrap();
        let expired = mgr.check_timeouts_inner(rec.requested_at + 6.0);
        assert_eq!(expired, vec!["192.168.1.42:41235".to_string()]);

        let (can_retry, delay_ms) = mgr.should_retry_inner("192.168.1.42:41235");
        assert!(can_retry);
        assert!(delay_ms >= DEFAULT_BASE_RETRY_DELAY_MS);

        assert!(mgr.cancel_connection_inner("192.168.1.42:41235").unwrap());
        let (can_retry_after_cancel, _) = mgr.should_retry_inner("192.168.1.42:41235");
        assert!(!can_retry_after_cancel);
    }

    #[test]
    fn test_offline_and_self_loopback_rejected() {
        let mut mgr = NativeConnectManager::new_inner(TransportKind::Offline, 10.0, 3);
        assert!(mgr
            .validate_connection_request_inner("192.168.1.20:41235", TransportKind::Lan)
            .is_err());

        mgr.select_transport_inner(TransportKind::Lan).unwrap();
        mgr.set_local_identity_context_inner(
            Some("aabbccddeeff0011".into()),
            vec!["192.168.1.10".into()],
        );
        assert!(mgr
            .validate_connection_request_inner("127.0.0.1:41235", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("127.0.0.2:41235", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("::1", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("[::1]:41235", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("::ffff:127.0.0.1", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("0.0.0.0:41235", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("aabbccddeeff0011", TransportKind::Lan)
            .is_err());
        assert!(mgr
            .validate_connection_request_inner("192.168.1.10", TransportKind::Lan)
            .is_err());
    }
}
