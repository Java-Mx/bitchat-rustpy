//! Wire-compatible BitChat LAN UDP discovery protocol (`serde`/`serde_json`),
//! strict validation with rejection categorization, simultaneous connection
//! arbitration, and per-IP sliding-window rate limiting.

use std::collections::{HashMap, VecDeque};

#[cfg(feature = "python")]
use pyo3::prelude::*;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::errors::CoreError;

pub const DEFAULT_DISCOVERY_PORT: u16 = 41234;
pub const DEFAULT_TCP_PORT: u16 = 41235;
pub const DISCOVERY_MAGIC: &str = "BC_DISC_V1";
pub const DISCOVERY_PROTOCOL_VERSION: u8 = 1;
pub const MAX_DISCOVERY_PACKET_SIZE: usize = 1024;
pub const MAX_DISCOVERY_RATE_PER_IP: usize = 10;

/// Explicit rejection category for malformed or disallowed discovery datagrams.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum DiscoveryRejectReason {
    Empty,
    Oversized,
    InvalidUtf8,
    InvalidJson,
    InvalidProtocolOrVersion,
    InvalidPeerId,
    InvalidPort,
    RateLimited,
    LoopbackSource,
}

impl DiscoveryRejectReason {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Empty => "empty",
            Self::Oversized => "oversized",
            Self::InvalidUtf8 => "invalid_utf8",
            Self::InvalidJson => "invalid_json",
            Self::InvalidProtocolOrVersion => "invalid_protocol_or_version",
            Self::InvalidPeerId => "invalid_peer_id",
            Self::InvalidPort => "invalid_port",
            Self::RateLimited => "rate_limited",
            Self::LoopbackSource => "loopback_source",
        }
    }
}

/// Canonical wire-compatible BitChat LAN discovery beacon payload (v0.4.0+).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiscoveryPayload {
    pub protocol: String,
    pub version: u8,
    pub transport: String,
    pub peer_id: String,
    pub nickname: String,
    pub port: u16,
    #[serde(default)]
    pub ssid: String,
    #[serde(default)]
    pub instance_id: String,
}

/// Validated decoded discovery beacon fields.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DecodedDiscoveryBeacon {
    pub peer_id: String,
    pub port: u16,
    pub nickname: String,
    pub ssid: String,
    pub instance_id: String,
    pub protocol_version: u8,
}

pub fn is_valid_hex_range(s: &str, min_len: usize, max_len: usize) -> bool {
    let trimmed = s.trim();
    (min_len..=max_len).contains(&trimmed.len()) && trimmed.bytes().all(|b| b.is_ascii_hexdigit())
}

/// Serialize a canonical BitChat discovery beacon using structured `serde_json`.
#[allow(clippy::too_many_arguments)]
pub fn encode_discovery_beacon(
    peer_id: &str,
    tcp_port: i64,
    nickname: &str,
    instance_id: &str,
    protocol_version: i64,
    ssid: &str,
    protocol: &str,
    transport: &str,
) -> Result<Vec<u8>, CoreError> {
    if !is_valid_hex_range(peer_id, 8, 64) {
        return Err(CoreError::value_err(format!(
            "Invalid peer_id hex: '{}'",
            peer_id
        )));
    }
    if !(1..=65535).contains(&tcp_port) {
        return Err(CoreError::value_err(format!(
            "Invalid TCP port: {}",
            tcp_port
        )));
    }
    if !(1..=255).contains(&protocol_version) {
        return Err(CoreError::value_err(format!(
            "Invalid protocol_version: {}",
            protocol_version
        )));
    }
    if !instance_id.is_empty() && !is_valid_hex_range(instance_id, 1, 32) {
        return Err(CoreError::value_err(format!(
            "Invalid instance_id hex: '{}'",
            instance_id
        )));
    }

    let payload = DiscoveryPayload {
        protocol: protocol.to_string(),
        version: protocol_version as u8,
        transport: transport.to_string(),
        peer_id: peer_id.trim().to_string(),
        nickname: nickname.chars().take(32).collect(),
        port: tcp_port as u16,
        ssid: ssid.chars().take(64).collect(),
        instance_id: instance_id.trim().chars().take(32).collect(),
    };

    let raw = serde_json::to_vec(&payload)
        .map_err(|e| CoreError::value_err(format!("Failed serializing discovery beacon: {}", e)))?;
    if raw.len() > MAX_DISCOVERY_PACKET_SIZE {
        return Err(CoreError::value_err(format!(
            "Discovery packet exceeds max size {} bytes",
            MAX_DISCOVERY_PACKET_SIZE
        )));
    }
    Ok(raw)
}

/// Decode and strictly validate a BitChat discovery datagram using `serde_json`,
/// returning an explicit `DiscoveryRejectReason` on rejection.
pub fn decode_discovery_beacon_checked(
    data: &[u8],
) -> Result<DecodedDiscoveryBeacon, DiscoveryRejectReason> {
    if data.is_empty() {
        return Err(DiscoveryRejectReason::Empty);
    }
    if data.len() > MAX_DISCOVERY_PACKET_SIZE {
        return Err(DiscoveryRejectReason::Oversized);
    }
    let text = std::str::from_utf8(data).map_err(|_| DiscoveryRejectReason::InvalidUtf8)?;
    let trimmed = text.trim();
    if !trimmed.starts_with('{') || !trimmed.ends_with('}') {
        return Err(DiscoveryRejectReason::InvalidJson);
    }

    let value: Value =
        serde_json::from_str(trimmed).map_err(|_| DiscoveryRejectReason::InvalidJson)?;
    let obj = value
        .as_object()
        .ok_or(DiscoveryRejectReason::InvalidJson)?;

    // Reject boolean or float version values strictly.
    let version = obj
        .get("version")
        .and_then(|v| v.as_i64())
        .ok_or(DiscoveryRejectReason::InvalidProtocolOrVersion)?;
    if version != DISCOVERY_PROTOCOL_VERSION as i64 {
        return Err(DiscoveryRejectReason::InvalidProtocolOrVersion);
    }

    // Support both canonical BitChat DiscoveryPacket schema ("protocol"="bitchat", "transport"="lan")
    // and legacy "magic"="BC_DISC_V1" + "tcp_port".
    let is_canonical = obj.get("protocol").and_then(|v| v.as_str()) == Some("bitchat")
        && obj.get("transport").and_then(|v| v.as_str()) == Some("lan");
    let is_legacy_magic = obj.get("magic").and_then(|v| v.as_str()) == Some(DISCOVERY_MAGIC);
    if !is_canonical && !is_legacy_magic {
        return Err(DiscoveryRejectReason::InvalidProtocolOrVersion);
    }

    let peer_id_raw = obj
        .get("peer_id")
        .and_then(|v| v.as_str())
        .ok_or(DiscoveryRejectReason::InvalidPeerId)?;
    let peer_id = peer_id_raw.trim().to_ascii_lowercase();
    if !is_valid_hex_range(&peer_id, 8, 64) {
        return Err(DiscoveryRejectReason::InvalidPeerId);
    }

    let port_val = if is_canonical {
        let p = obj
            .get("port")
            .and_then(|v| v.as_i64())
            .ok_or(DiscoveryRejectReason::InvalidPort)?;
        if !(1024..=65535).contains(&p) {
            return Err(DiscoveryRejectReason::InvalidPort);
        }
        p as u16
    } else {
        let p = obj
            .get("tcp_port")
            .and_then(|v| v.as_i64())
            .or_else(|| obj.get("port").and_then(|v| v.as_i64()))
            .ok_or(DiscoveryRejectReason::InvalidPort)?;
        if !(1..=65535).contains(&p) {
            return Err(DiscoveryRejectReason::InvalidPort);
        }
        p as u16
    };

    let instance_id_raw = obj
        .get("instance_id")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let instance_id: String = instance_id_raw.trim().chars().take(32).collect();

    let nickname_raw = obj
        .get("nickname")
        .and_then(|v| v.as_str())
        .unwrap_or("Anonymous");
    let nickname_clean = crate::telemetry::sanitize_terminal_text(nickname_raw, false);
    let nickname_trimmed = nickname_clean.trim();
    let nickname: String = if nickname_trimmed.is_empty() {
        "Anonymous".to_string()
    } else {
        nickname_trimmed.chars().take(32).collect()
    };

    let ssid_raw = obj.get("ssid").and_then(|v| v.as_str()).unwrap_or("");
    let ssid_clean = crate::telemetry::sanitize_terminal_text(ssid_raw, false);
    let ssid_trimmed = ssid_clean.trim();
    let ssid: String = if ssid_trimmed.eq_ignore_ascii_case("unavailable") {
        String::new()
    } else {
        ssid_trimmed.chars().take(64).collect()
    };

    Ok(DecodedDiscoveryBeacon {
        peer_id,
        port: port_val,
        nickname,
        ssid,
        instance_id,
        protocol_version: version as u8,
    })
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (peer_id, tcp_port, nickname="", instance_id="", protocol_version=1, ssid="", protocol="bitchat", transport="lan"))]
#[allow(clippy::too_many_arguments)]
pub fn encode_discovery_packet_raw(
    peer_id: &str,
    tcp_port: i64,
    nickname: &str,
    instance_id: &str,
    protocol_version: i64,
    ssid: &str,
    protocol: &str,
    transport: &str,
) -> PyResult<Vec<u8>> {
    encode_discovery_beacon(
        peer_id,
        tcp_port,
        nickname,
        instance_id,
        protocol_version,
        ssid,
        protocol,
        transport,
    )
    .map_err(Into::into)
}

/// Decode and validate a BitChat LAN UDP discovery packet with full fields.
///
/// Returns `Some((peer_id, port, nickname, ssid, instance_id, protocol_version))`
/// or `None` if malformed or invalid.
#[cfg_attr(feature = "python", pyfunction)]
pub fn decode_discovery_packet_full_raw(
    data: &[u8],
) -> Option<(String, u16, String, String, String, u8)> {
    let beacon = decode_discovery_beacon_checked(data).ok()?;
    Some((
        beacon.peer_id,
        beacon.port,
        beacon.nickname,
        beacon.ssid,
        beacon.instance_id,
        beacon.protocol_version,
    ))
}

/// Decode and validate a BitChat UDP discovery packet.
///
/// Returns `Some((peer_id, tcp_port, nickname, instance_id, protocol_version))`
/// or `None` if malformed or invalid.
#[cfg_attr(feature = "python", pyfunction)]
pub fn decode_discovery_packet_raw(data: &[u8]) -> Option<(String, u16, String, String, u8)> {
    let beacon = decode_discovery_beacon_checked(data).ok()?;
    Some((
        beacon.peer_id,
        beacon.port,
        beacon.nickname,
        beacon.instance_id,
        beacon.protocol_version,
    ))
}

/// Deterministic simultaneous connection tie-breaker between two peers.
///
/// Returns:
/// - `"keep_outbound"` if `local_peer_id_hex < remote_peer_id_hex`
/// - `"keep_inbound"` if `local_peer_id_hex > remote_peer_id_hex`
/// - `"same_peer"` if equal
#[cfg_attr(feature = "python", pyfunction)]
pub fn arbitrate_simultaneous_connection(
    local_peer_id_hex: &str,
    remote_peer_id_hex: &str,
) -> &'static str {
    let a = local_peer_id_hex.trim().to_ascii_lowercase();
    let b = remote_peer_id_hex.trim().to_ascii_lowercase();
    if a < b {
        "keep_outbound"
    } else if a > b {
        "keep_inbound"
    } else {
        "same_peer"
    }
}

// ---------------------------------------------------------------------------
// NativeIpRateLimiter
// ---------------------------------------------------------------------------

#[cfg_attr(feature = "python", pyclass(module = "bitchat._bitchat_core"))]
pub struct NativeIpRateLimiter {
    max_events: usize,
    window_seconds: f64,
    max_tracked_ips: usize,
    events: HashMap<String, VecDeque<f64>>,
}

impl NativeIpRateLimiter {
    pub fn new(max_events: usize, window_seconds: f64, max_tracked_ips: usize) -> Self {
        Self {
            max_events: max_events.max(1),
            window_seconds: window_seconds.max(0.001),
            max_tracked_ips: max_tracked_ips.max(16),
            events: HashMap::new(),
        }
    }

    pub fn allow(&mut self, ip: &str, now: f64) -> bool {
        let cutoff = now - self.window_seconds;

        if !self.events.contains_key(ip) && self.events.len() >= self.max_tracked_ips {
            self.events
                .retain(|_, q| q.back().is_some_and(|&last| last >= cutoff));
            if self.events.len() >= self.max_tracked_ips {
                if let Some(first_key) = self.events.keys().next().cloned() {
                    self.events.remove(&first_key);
                }
            }
        }

        let queue = self.events.entry(ip.to_string()).or_default();
        while let Some(&front) = queue.front() {
            if front < cutoff {
                queue.pop_front();
            } else {
                break;
            }
        }

        if queue.len() >= self.max_events {
            return false;
        }
        queue.push_back(now);
        true
    }

    pub fn is_rate_limited(&mut self, ip: &str, now: f64) -> bool {
        if self.events.len() > 256 {
            self.prune(self.window_seconds, now);
        }
        let cutoff = now - self.window_seconds;
        let queue = self.events.entry(ip.to_string()).or_default();
        while let Some(&front) = queue.front() {
            if front < cutoff {
                queue.pop_front();
            } else {
                break;
            }
        }
        if queue.len() >= self.max_events {
            return true;
        }
        queue.push_back(now);
        false
    }

    pub fn prune(&mut self, max_age: f64, now: f64) -> usize {
        let before = self.events.len();
        self.events.retain(|_, timestamps| match timestamps.back() {
            Some(&latest) => now - latest <= max_age,
            None => false,
        });
        before.saturating_sub(self.events.len())
    }

    pub fn contains_ip(&self, ip: &str) -> bool {
        self.events.contains_key(ip)
    }

    pub fn get_ip_timestamps(&self, ip: &str) -> Option<Vec<f64>> {
        self.events.get(ip).map(|q| q.iter().copied().collect())
    }

    pub fn set_ip_timestamps(&mut self, ip: String, timestamps: Vec<f64>) {
        self.events.insert(ip, VecDeque::from(timestamps));
    }

    pub fn remove_ip(&mut self, ip: &str) -> bool {
        self.events.remove(ip).is_some()
    }

    pub fn tracked_ip_count(&self) -> usize {
        self.events.len()
    }

    pub fn clear(&mut self) {
        self.events.clear();
    }
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeIpRateLimiter {
    #[new]
    #[pyo3(signature = (max_events=20, window_seconds=1.0, max_tracked_ips=1024))]
    pub fn py_new(max_events: usize, window_seconds: f64, max_tracked_ips: usize) -> Self {
        Self::new(max_events, window_seconds, max_tracked_ips)
    }

    #[pyo3(name = "allow")]
    pub fn py_allow(&mut self, ip: &str, now: f64) -> bool {
        self.allow(ip, now)
    }

    #[pyo3(name = "is_rate_limited")]
    pub fn py_is_rate_limited(&mut self, ip: &str, now: f64) -> bool {
        self.is_rate_limited(ip, now)
    }

    #[pyo3(name = "prune")]
    pub fn py_prune(&mut self, max_age: f64, now: f64) -> usize {
        self.prune(max_age, now)
    }

    #[pyo3(name = "contains_ip")]
    pub fn py_contains_ip(&self, ip: &str) -> bool {
        self.contains_ip(ip)
    }

    #[pyo3(name = "get_ip_timestamps")]
    pub fn py_get_ip_timestamps(&self, ip: &str) -> Option<Vec<f64>> {
        self.get_ip_timestamps(ip)
    }

    #[pyo3(name = "set_ip_timestamps")]
    pub fn py_set_ip_timestamps(&mut self, ip: String, timestamps: Vec<f64>) {
        self.set_ip_timestamps(ip, timestamps);
    }

    #[pyo3(name = "remove_ip")]
    pub fn py_remove_ip(&mut self, ip: &str) -> bool {
        self.remove_ip(ip)
    }

    #[pyo3(name = "tracked_ip_count")]
    pub fn py_tracked_ip_count(&self) -> usize {
        self.tracked_ip_count()
    }

    #[pyo3(name = "clear")]
    pub fn py_clear(&mut self) {
        self.clear();
    }
}
