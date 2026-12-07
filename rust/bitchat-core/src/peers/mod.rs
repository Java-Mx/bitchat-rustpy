//! Native Rust Peer Registry & Lifecycle Manager (v0.4.2).
//!
//! Owns authoritative peer records, 8-state peer lifecycle, freshness/expiration,
//! duplicate handling, endpoint migration, BLE/LAN transport association without
//! cross-identity merging, self-peer filtering, trust state, and peer events.

use std::collections::{HashMap, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};
use serde::{Deserialize, Serialize};

use crate::errors::CoreError;

pub const MAX_PEER_EVENTS: usize = 256;
pub const MAX_REGISTERED_PEERS: usize = 512;
pub const DEFAULT_STALE_AFTER_SECS: f64 = 45.0;
pub const DEFAULT_EXPIRE_AFTER_SECS: f64 = 180.0;

fn now_epoch_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PeerLifecycleState {
    DiscoveredUnauthenticated,
    Connecting,
    Authenticated,
    Connected,
    Stale,
    Disconnected,
    Unavailable,
    Blocked,
}

impl PeerLifecycleState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::DiscoveredUnauthenticated => "discovered_unauthenticated",
            Self::Connecting => "connecting",
            Self::Authenticated => "authenticated",
            Self::Connected => "connected",
            Self::Stale => "stale",
            Self::Disconnected => "disconnected",
            Self::Unavailable => "unavailable",
            Self::Blocked => "blocked",
        }
    }

    pub fn parse(raw: &str) -> Result<Self, CoreError> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "discovered" | "discovered_unauthenticated" => Ok(Self::DiscoveredUnauthenticated),
            "connecting" => Ok(Self::Connecting),
            "authenticated" => Ok(Self::Authenticated),
            "connected" => Ok(Self::Connected),
            "stale" => Ok(Self::Stale),
            "disconnected" => Ok(Self::Disconnected),
            "unavailable" => Ok(Self::Unavailable),
            "blocked" => Ok(Self::Blocked),
            other => Err(CoreError::peer(format!("Unknown peer state: '{other}'"))),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrustState {
    Unverified,
    TofuTrusted,
    Verified,
    FingerprintMismatch,
    Blocked,
}

impl TrustState {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Unverified => "unverified",
            Self::TofuTrusted => "tofu_trusted",
            Self::Verified => "verified",
            Self::FingerprintMismatch => "fingerprint_mismatch",
            Self::Blocked => "blocked",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeerRecord {
    pub record_key: String,
    pub peer_id: Option<String>,
    pub nickname: String,
    pub address: String,
    pub transport: String,
    pub state: PeerLifecycleState,
    pub trust_state: TrustState,
    pub fingerprint: Option<String>,
    pub rssi: Option<i32>,
    pub first_seen_at: f64,
    pub last_seen_at: f64,
    pub connected_at: Option<f64>,
    pub authenticated: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeerRegistryEvent {
    pub event_type: String,
    pub record_key: String,
    pub peer_id: Option<String>,
    pub address: String,
    pub transport: String,
    pub state: String,
    pub message: String,
    pub timestamp: f64,
}

fn normalize_transport(raw: &str) -> Result<String, CoreError> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "bluetooth" | "ble" | "bt" => Ok("bluetooth".to_string()),
        "lan" | "wifi" | "wi-fi" | "ethernet" => Ok("lan".to_string()),
        other => Err(CoreError::peer(format!(
            "Unsupported peer transport '{other}'."
        ))),
    }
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

fn is_loopback_addr(addr: &str) -> bool {
    let trimmed = addr.trim();
    if trimmed.is_empty() {
        return false;
    }
    let lower = trimmed.to_ascii_lowercase();
    if lower == "localhost" || lower.starts_with("localhost:") {
        return true;
    }
    if let Ok(sock) = lower.parse::<std::net::SocketAddr>() {
        return is_loopback_or_unspecified_ip(sock.ip());
    }
    let stripped = lower.trim_start_matches('[').trim_end_matches(']');
    if let Ok(ip) = stripped.parse::<std::net::IpAddr>() {
        return is_loopback_or_unspecified_ip(ip);
    }
    if let Some((host, _)) = lower.split_once(':') {
        if let Ok(ip) = host.parse::<std::net::IpAddr>() {
            return is_loopback_or_unspecified_ip(ip);
        }
    }
    false
}

/// Authoritative Rust Peer Registry.
#[cfg_attr(feature = "python", pyclass)]
pub struct NativePeerRegistry {
    local_peer_id: Option<String>,
    local_nickname: Option<String>,
    local_addresses: Vec<String>,
    allow_loopback: bool,
    records: HashMap<String, PeerRecord>,
    blocked_ids: HashMap<String, String>,
    events: VecDeque<PeerRegistryEvent>,
}

impl NativePeerRegistry {
    pub fn new_inner() -> Self {
        Self {
            local_peer_id: None,
            local_nickname: None,
            local_addresses: Vec::new(),
            allow_loopback: false,
            records: HashMap::new(),
            blocked_ids: HashMap::new(),
            events: VecDeque::with_capacity(MAX_PEER_EVENTS),
        }
    }

    fn make_key(transport: &str, address: &str) -> String {
        format!("{}::{}", transport, address.trim().to_ascii_lowercase())
    }

    fn push_event(&mut self, ev: PeerRegistryEvent) {
        if self.events.len() >= MAX_PEER_EVENTS {
            self.events.pop_front();
        }
        self.events.push_back(ev);
    }

    /// Opt-in loopback allowance strictly for local multi-node integration tests.
    /// Production runtime leaves this `false` so localhost peers are filtered out.
    pub fn set_allow_loopback(&mut self, allow: bool) {
        self.allow_loopback = allow;
    }

    fn is_self_peer(&self, address: &str, peer_id: Option<&str>, nickname: Option<&str>) -> bool {
        let clean_addr = address.trim();
        if !self.allow_loopback && is_loopback_addr(clean_addr) {
            return true;
        }
        if self
            .local_addresses
            .iter()
            .any(|a| !a.is_empty() && a.eq_ignore_ascii_case(clean_addr))
        {
            return true;
        }
        if let (Some(local_pid), Some(pid)) = (self.local_peer_id.as_deref(), peer_id) {
            if !pid.trim().is_empty() && local_pid.eq_ignore_ascii_case(pid.trim()) {
                return true;
            }
        }
        if let (Some(local_nick), Some(nick)) = (self.local_nickname.as_deref(), nickname) {
            if !local_nick.eq_ignore_ascii_case("anonymous")
                && !nick.trim().is_empty()
                && local_nick.eq_ignore_ascii_case(nick.trim())
                && peer_id.is_none()
            {
                return true;
            }
        }
        false
    }

    fn is_blocked_identity(&self, address: &str, peer_id: Option<&str>) -> bool {
        let addr_key = address.trim().to_ascii_lowercase();
        if self.blocked_ids.contains_key(&addr_key) {
            return true;
        }
        if let Some(pid) = peer_id {
            let pid_key = pid.trim().to_ascii_lowercase();
            if !pid_key.is_empty() && self.blocked_ids.contains_key(&pid_key) {
                return true;
            }
        }
        false
    }

    fn evict_oldest_unconnected_if_full(&mut self) {
        if self.records.len() < MAX_REGISTERED_PEERS {
            return;
        }
        let victim = self
            .records
            .iter()
            .filter(|(_, r)| {
                !matches!(
                    r.state,
                    PeerLifecycleState::Connected | PeerLifecycleState::Authenticated
                )
            })
            .min_by(|(_, a), (_, b)| a.last_seen_at.total_cmp(&b.last_seen_at))
            .map(|(k, _)| k.clone());
        if let Some(k) = victim {
            self.records.remove(&k);
        }
    }

    /// Record or update a discovered peer. Discovery NEVER marks a peer trusted or connected.
    pub fn upsert_discovered_inner(
        &mut self,
        address: &str,
        transport: &str,
        peer_id: Option<String>,
        nickname: Option<String>,
        rssi: Option<i32>,
        now_ts: Option<f64>,
    ) -> Result<Option<PeerRecord>, CoreError> {
        let clean_addr = address.trim();
        if clean_addr.is_empty() {
            return Err(CoreError::peer("Peer address cannot be empty."));
        }
        let norm_transport = normalize_transport(transport)?;
        let clean_pid = peer_id
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty());
        let clean_nick = nickname
            .map(|s| s.trim().chars().take(32).collect::<String>())
            .filter(|s| !s.is_empty());

        if self.is_self_peer(clean_addr, clean_pid.as_deref(), clean_nick.as_deref()) {
            return Ok(None);
        }

        let now = now_ts.unwrap_or_else(now_epoch_secs);
        let key = Self::make_key(&norm_transport, clean_addr);
        let blocked = self.is_blocked_identity(clean_addr, clean_pid.as_deref());

        // Prevent merging unrelated identities at the same endpoint
        if let Some(existing) = self.records.get(&key) {
            if let (Some(existing_pid), Some(incoming_pid)) = (&existing.peer_id, &clean_pid) {
                if existing_pid != incoming_pid && existing.authenticated {
                    return Err(CoreError::authentication(format!(
                        "Identity collision at {clean_addr}: authenticated peer '{existing_pid}' cannot be overwritten by unauthenticated discovery '{incoming_pid}'."
                    )));
                }
            }
        } else {
            self.evict_oldest_unconnected_if_full();
        }

        let is_new = !self.records.contains_key(&key);
        let display_nick = clean_nick.unwrap_or_else(|| {
            clean_pid
                .as_deref()
                .map(|p| p.chars().take(8).collect())
                .unwrap_or_else(|| "Unknown".to_string())
        });

        let entry = self
            .records
            .entry(key.clone())
            .or_insert_with(|| PeerRecord {
                record_key: key.clone(),
                peer_id: clean_pid.clone(),
                nickname: display_nick.clone(),
                address: clean_addr.to_string(),
                transport: norm_transport.clone(),
                state: if blocked {
                    PeerLifecycleState::Blocked
                } else {
                    PeerLifecycleState::DiscoveredUnauthenticated
                },
                trust_state: if blocked {
                    TrustState::Blocked
                } else {
                    TrustState::Unverified
                },
                fingerprint: None,
                rssi,
                first_seen_at: now,
                last_seen_at: now,
                connected_at: None,
                authenticated: false,
            });

        entry.last_seen_at = now;
        if rssi.is_some() {
            entry.rssi = rssi;
        }
        if !entry.authenticated {
            if display_nick != "Unknown" {
                entry.nickname = display_nick;
            }
            if clean_pid.is_some() && entry.peer_id.is_none() {
                entry.peer_id = clean_pid;
            }
            if blocked {
                entry.state = PeerLifecycleState::Blocked;
                entry.trust_state = TrustState::Blocked;
            } else if matches!(
                entry.state,
                PeerLifecycleState::Stale
                    | PeerLifecycleState::Disconnected
                    | PeerLifecycleState::Unavailable
            ) {
                entry.state = PeerLifecycleState::DiscoveredUnauthenticated;
            }
        }
        let snapshot = entry.clone();

        self.push_event(PeerRegistryEvent {
            event_type: if is_new {
                "peer_discovered".to_string()
            } else {
                "peer_updated".to_string()
            },
            record_key: key,
            peer_id: snapshot.peer_id.clone(),
            address: snapshot.address.clone(),
            transport: snapshot.transport.clone(),
            state: snapshot.state.as_str().to_string(),
            message: if is_new {
                format!("Discovered {} ({})", snapshot.nickname, snapshot.address)
            } else {
                format!("Refreshed {}", snapshot.address)
            },
            timestamp: now,
        });

        Ok(Some(snapshot))
    }

    pub fn mark_connecting_inner(
        &mut self,
        address: &str,
        transport: &str,
    ) -> Result<PeerRecord, CoreError> {
        let norm_transport = normalize_transport(transport)?;
        let clean_addr = address.trim();
        if clean_addr.is_empty() {
            return Err(CoreError::peer("Target address cannot be empty."));
        }
        if self.is_self_peer(clean_addr, None, None) {
            return Err(CoreError::peer("Cannot connect to local device."));
        }
        if self.is_blocked_identity(clean_addr, None) {
            return Err(CoreError::peer(format!("Peer '{clean_addr}' is blocked.")));
        }
        let now = now_epoch_secs();
        let key = Self::make_key(&norm_transport, clean_addr);
        let entry = self
            .records
            .entry(key.clone())
            .or_insert_with(|| PeerRecord {
                record_key: key.clone(),
                peer_id: None,
                nickname: clean_addr.chars().take(12).collect(),
                address: clean_addr.to_string(),
                transport: norm_transport.clone(),
                state: PeerLifecycleState::Connecting,
                trust_state: TrustState::Unverified,
                fingerprint: None,
                rssi: None,
                first_seen_at: now,
                last_seen_at: now,
                connected_at: None,
                authenticated: false,
            });
        if entry.state == PeerLifecycleState::Blocked {
            return Err(CoreError::peer(format!("Peer '{clean_addr}' is blocked.")));
        }
        entry.state = PeerLifecycleState::Connecting;
        entry.last_seen_at = now;
        let snap = entry.clone();
        self.push_event(PeerRegistryEvent {
            event_type: "peer_connecting".to_string(),
            record_key: key,
            peer_id: snap.peer_id.clone(),
            address: snap.address.clone(),
            transport: norm_transport,
            state: snap.state.as_str().to_string(),
            message: format!("Connecting to {}", snap.address),
            timestamp: now,
        });
        Ok(snap)
    }

    #[allow(clippy::too_many_arguments)]
    pub fn mark_authenticated_and_connected_inner(
        &mut self,
        address: &str,
        transport: &str,
        peer_id: &str,
        fingerprint: &str,
        nickname: Option<String>,
        trust_verified: bool,
        fingerprint_mismatch: bool,
    ) -> Result<PeerRecord, CoreError> {
        let norm_transport = normalize_transport(transport)?;
        let clean_addr = address.trim();
        let clean_pid = peer_id.trim().to_ascii_lowercase();
        let clean_fp = fingerprint.trim().to_ascii_lowercase();
        if clean_addr.is_empty() || clean_pid.is_empty() || clean_fp.is_empty() {
            return Err(CoreError::authentication(
                "Authenticated peer requires non-empty address, peer_id, and fingerprint.",
            ));
        }
        if self.is_self_peer(clean_addr, Some(&clean_pid), None) {
            return Err(CoreError::peer(
                "Cannot authenticate local device as remote peer.",
            ));
        }
        if self.is_blocked_identity(clean_addr, Some(&clean_pid)) {
            return Err(CoreError::peer(format!("Peer '{clean_pid}' is blocked.")));
        }

        let now = now_epoch_secs();
        let key = Self::make_key(&norm_transport, clean_addr);
        let entry = self
            .records
            .entry(key.clone())
            .or_insert_with(|| PeerRecord {
                record_key: key.clone(),
                peer_id: Some(clean_pid.clone()),
                nickname: nickname
                    .clone()
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or_else(|| clean_pid.chars().take(8).collect()),
                address: clean_addr.to_string(),
                transport: norm_transport.clone(),
                state: PeerLifecycleState::Connected,
                trust_state: TrustState::Unverified,
                fingerprint: Some(clean_fp.clone()),
                rssi: None,
                first_seen_at: now,
                last_seen_at: now,
                connected_at: Some(now),
                authenticated: true,
            });

        if fingerprint_mismatch {
            entry.trust_state = TrustState::FingerprintMismatch;
            entry.authenticated = false;
            entry.state = PeerLifecycleState::Disconnected;
            let snap = entry.clone();
            self.push_event(PeerRegistryEvent {
                event_type: "fingerprint_mismatch".to_string(),
                record_key: key,
                peer_id: Some(clean_pid),
                address: snap.address.clone(),
                transport: norm_transport,
                state: snap.state.as_str().to_string(),
                message: "TOFU fingerprint mismatch detected; connection rejected.".to_string(),
                timestamp: now,
            });
            return Err(CoreError::authentication(
                "Peer fingerprint mismatch (potential MitM spoofing).",
            ));
        }

        entry.peer_id = Some(clean_pid.clone());
        if let Some(nick) = nickname
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
        {
            entry.nickname = nick.chars().take(32).collect();
        }
        entry.fingerprint = Some(clean_fp);
        entry.authenticated = true;
        entry.state = PeerLifecycleState::Connected;
        entry.trust_state = if trust_verified {
            TrustState::Verified
        } else {
            TrustState::TofuTrusted
        };
        entry.connected_at = Some(now);
        entry.last_seen_at = now;
        let snap = entry.clone();

        self.push_event(PeerRegistryEvent {
            event_type: "peer_connected".to_string(),
            record_key: key,
            peer_id: Some(clean_pid),
            address: snap.address.clone(),
            transport: norm_transport,
            state: snap.state.as_str().to_string(),
            message: format!("Authenticated & connected to {}", snap.nickname),
            timestamp: now,
        });
        Ok(snap)
    }

    /// Migrate a known peer's endpoint address on a specific transport without merging unrelated identities.
    pub fn update_endpoint_inner(
        &mut self,
        peer_id: &str,
        transport: &str,
        new_address: &str,
    ) -> Result<PeerRecord, CoreError> {
        let norm_transport = normalize_transport(transport)?;
        let clean_pid = peer_id.trim().to_ascii_lowercase();
        let clean_addr = new_address.trim();
        if clean_pid.is_empty() || clean_addr.is_empty() {
            return Err(CoreError::peer(
                "Endpoint migration requires non-empty peer_id and new_address.",
            ));
        }
        if self.is_self_peer(clean_addr, Some(&clean_pid), None) {
            return Err(CoreError::peer(
                "Cannot migrate peer endpoint to local address.",
            ));
        }

        let old_key = self
            .records
            .iter()
            .find(|(_, r)| {
                r.transport == norm_transport && r.peer_id.as_deref() == Some(clean_pid.as_str())
            })
            .map(|(k, _)| k.clone())
            .ok_or_else(|| {
                CoreError::peer(format!(
                    "No peer record found for '{clean_pid}' on transport '{norm_transport}'."
                ))
            })?;

        let new_key = Self::make_key(&norm_transport, clean_addr);
        if new_key != old_key {
            if let Some(occupant) = self.records.get(&new_key) {
                if occupant.peer_id.as_deref() != Some(clean_pid.as_str()) {
                    return Err(CoreError::peer(format!(
                        "Endpoint '{clean_addr}' already belongs to a different peer identity."
                    )));
                }
            }
        }

        let mut rec = self.records.remove(&old_key).unwrap();
        let now = now_epoch_secs();
        rec.record_key = new_key.clone();
        rec.address = clean_addr.to_string();
        rec.last_seen_at = now;
        let snap = rec.clone();
        self.records.insert(new_key.clone(), rec);

        self.push_event(PeerRegistryEvent {
            event_type: "endpoint_migrated".to_string(),
            record_key: new_key,
            peer_id: Some(clean_pid),
            address: clean_addr.to_string(),
            transport: norm_transport,
            state: snap.state.as_str().to_string(),
            message: format!("Migrated peer endpoint to {clean_addr}"),
            timestamp: now,
        });
        Ok(snap)
    }

    pub fn mark_disconnected_inner(
        &mut self,
        target: &str,
        transport: Option<&str>,
    ) -> Result<bool, CoreError> {
        let clean = target.trim();
        let norm_t = match transport {
            Some(t) => Some(normalize_transport(t)?),
            None => None,
        };
        let now = now_epoch_secs();
        let matching_keys: Vec<String> = self
            .records
            .iter()
            .filter(|(_, r)| {
                let transport_ok = norm_t.as_deref().map(|t| r.transport == t).unwrap_or(true);
                let target_ok = r.address.eq_ignore_ascii_case(clean)
                    || r.peer_id
                        .as_deref()
                        .map(|p| p.eq_ignore_ascii_case(clean))
                        .unwrap_or(false);
                transport_ok && target_ok
            })
            .map(|(k, _)| k.clone())
            .collect();

        if matching_keys.is_empty() {
            return Ok(false);
        }
        for key in matching_keys {
            if let Some(rec) = self.records.get_mut(&key) {
                rec.state = PeerLifecycleState::Disconnected;
                rec.authenticated = false;
                rec.connected_at = None;
                rec.last_seen_at = now;
                let ev = PeerRegistryEvent {
                    event_type: "peer_disconnected".to_string(),
                    record_key: key,
                    peer_id: rec.peer_id.clone(),
                    address: rec.address.clone(),
                    transport: rec.transport.clone(),
                    state: rec.state.as_str().to_string(),
                    message: format!("Disconnected {}", rec.nickname),
                    timestamp: now,
                };
                self.push_event(ev);
            }
        }
        Ok(true)
    }

    pub fn expire_stale_inner(
        &mut self,
        now_ts: f64,
        stale_after_secs: f64,
        expire_after_secs: f64,
    ) -> (usize, usize) {
        let mut marked_stale = 0usize;
        let mut expired_keys = Vec::new();

        for (key, rec) in &mut self.records {
            if matches!(
                rec.state,
                PeerLifecycleState::Connected
                    | PeerLifecycleState::Authenticated
                    | PeerLifecycleState::Connecting
                    | PeerLifecycleState::Blocked
            ) {
                continue;
            }
            let age = now_ts - rec.last_seen_at;
            if age >= expire_after_secs {
                expired_keys.push(key.clone());
            } else if age >= stale_after_secs && rec.state != PeerLifecycleState::Stale {
                rec.state = PeerLifecycleState::Stale;
                marked_stale += 1;
            }
        }

        let expired_count = expired_keys.len();
        for key in expired_keys {
            if let Some(rec) = self.records.remove(&key) {
                self.push_event(PeerRegistryEvent {
                    event_type: "peer_expired".to_string(),
                    record_key: key,
                    peer_id: rec.peer_id,
                    address: rec.address,
                    transport: rec.transport,
                    state: PeerLifecycleState::Unavailable.as_str().to_string(),
                    message: "Peer expired due to inactivity.".to_string(),
                    timestamp: now_ts,
                });
            }
        }
        (marked_stale, expired_count)
    }

    pub fn block_peer_inner(
        &mut self,
        identifier: &str,
        reason: Option<String>,
    ) -> Result<(), CoreError> {
        let clean = identifier.trim().to_ascii_lowercase();
        if clean.is_empty() {
            return Err(CoreError::peer("Cannot block empty peer identifier."));
        }
        let reason_str = reason.unwrap_or_else(|| "Blocked by user".to_string());
        self.blocked_ids.insert(clean.clone(), reason_str.clone());
        let now = now_epoch_secs();
        let keys: Vec<String> = self
            .records
            .iter()
            .filter(|(_, r)| {
                r.address.eq_ignore_ascii_case(&clean)
                    || r.peer_id
                        .as_deref()
                        .map(|p| p.eq_ignore_ascii_case(&clean))
                        .unwrap_or(false)
            })
            .map(|(k, _)| k.clone())
            .collect();
        for key in keys {
            if let Some(rec) = self.records.get_mut(&key) {
                rec.state = PeerLifecycleState::Blocked;
                rec.trust_state = TrustState::Blocked;
                rec.authenticated = false;
                rec.connected_at = None;
                let ev = PeerRegistryEvent {
                    event_type: "peer_blocked".to_string(),
                    record_key: key,
                    peer_id: rec.peer_id.clone(),
                    address: rec.address.clone(),
                    transport: rec.transport.clone(),
                    state: PeerLifecycleState::Blocked.as_str().to_string(),
                    message: reason_str.clone(),
                    timestamp: now,
                };
                self.push_event(ev);
            }
        }
        Ok(())
    }

    pub fn unblock_peer_inner(&mut self, identifier: &str) -> bool {
        let clean = identifier.trim().to_ascii_lowercase();
        let removed = self.blocked_ids.remove(&clean).is_some();
        for rec in self.records.values_mut() {
            if rec.state == PeerLifecycleState::Blocked
                && (rec.address.eq_ignore_ascii_case(&clean)
                    || rec
                        .peer_id
                        .as_deref()
                        .map(|p| p.eq_ignore_ascii_case(&clean))
                        .unwrap_or(false))
            {
                rec.state = PeerLifecycleState::Disconnected;
                rec.trust_state = TrustState::Unverified;
            }
        }
        removed
    }

    pub fn list_peers_inner(&self, transport_filter: Option<&str>) -> Vec<PeerRecord> {
        let mut items: Vec<PeerRecord> = self
            .records
            .values()
            .filter(|r| match transport_filter {
                Some(t) => r.transport.eq_ignore_ascii_case(t),
                None => true,
            })
            .cloned()
            .collect();
        // Deterministic ordering: Connected/Authenticated first, then Connecting, then Discovered, then Stale/Disconnected/Blocked
        items.sort_by(|a, b| {
            let rank = |s: PeerLifecycleState| -> u8 {
                match s {
                    PeerLifecycleState::Connected => 0,
                    PeerLifecycleState::Authenticated => 1,
                    PeerLifecycleState::Connecting => 2,
                    PeerLifecycleState::DiscoveredUnauthenticated => 3,
                    PeerLifecycleState::Stale => 4,
                    PeerLifecycleState::Disconnected => 5,
                    PeerLifecycleState::Unavailable => 6,
                    PeerLifecycleState::Blocked => 7,
                }
            };
            rank(a.state)
                .cmp(&rank(b.state))
                .then_with(|| a.address.cmp(&b.address))
        });
        items
    }

    pub fn set_local_identity_inner(
        &mut self,
        local_peer_id: Option<String>,
        local_nickname: Option<String>,
        local_addresses: Option<Vec<String>>,
    ) {
        self.local_peer_id = local_peer_id
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty());
        self.local_nickname = local_nickname
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());
        self.local_addresses = local_addresses
            .unwrap_or_default()
            .into_iter()
            .map(|a| a.trim().to_string())
            .filter(|a| !a.is_empty())
            .collect();
    }

    pub fn clear_transport_inner(&mut self, transport: &str) -> Result<usize, CoreError> {
        let norm = normalize_transport(transport)?;
        let before = self.records.len();
        self.records.retain(|_, r| r.transport != norm);
        Ok(before - self.records.len())
    }

    pub fn remove_peer_inner(&mut self, address: &str, transport: &str) -> Result<bool, CoreError> {
        let norm = normalize_transport(transport)?;
        let key = Self::make_key(&norm, address);
        Ok(self.records.remove(&key).is_some())
    }
}

#[cfg(feature = "python")]
fn peer_to_pydict(py: Python<'_>, r: &PeerRecord) -> PyResult<Py<PyAny>> {
    let d = PyDict::new(py);
    d.set_item("record_key", &r.record_key)?;
    d.set_item("peer_id", r.peer_id.as_deref())?;
    d.set_item("nickname", &r.nickname)?;
    d.set_item("address", &r.address)?;
    d.set_item("transport", &r.transport)?;
    d.set_item("state", r.state.as_str())?;
    d.set_item("trust_state", r.trust_state.as_str())?;
    d.set_item("fingerprint", r.fingerprint.as_deref())?;
    d.set_item("rssi", r.rssi)?;
    d.set_item("first_seen_at", r.first_seen_at)?;
    d.set_item("last_seen_at", r.last_seen_at)?;
    d.set_item("connected_at", r.connected_at)?;
    d.set_item("authenticated", r.authenticated)?;
    Ok(d.into_any().unbind())
}

#[cfg(feature = "python")]
#[pymethods]
impl NativePeerRegistry {
    #[new]
    pub fn py_new() -> Self {
        Self::new_inner()
    }

    #[pyo3(signature = (local_peer_id=None, local_nickname=None, local_addresses=None))]
    pub fn set_local_identity(
        &mut self,
        local_peer_id: Option<String>,
        local_nickname: Option<String>,
        local_addresses: Option<Vec<String>>,
    ) {
        self.local_peer_id = local_peer_id
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty());
        self.local_nickname = local_nickname
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());
        self.local_addresses = local_addresses
            .unwrap_or_default()
            .into_iter()
            .map(|a| a.trim().to_string())
            .filter(|a| !a.is_empty())
            .collect();
    }

    #[pyo3(signature = (address, transport, peer_id=None, nickname=None, rssi=None, now_ts=None))]
    #[allow(clippy::too_many_arguments)]
    pub fn upsert_discovered(
        &mut self,
        py: Python<'_>,
        address: &str,
        transport: &str,
        peer_id: Option<String>,
        nickname: Option<String>,
        rssi: Option<i32>,
        now_ts: Option<f64>,
    ) -> PyResult<Option<Py<PyAny>>> {
        match self.upsert_discovered_inner(address, transport, peer_id, nickname, rssi, now_ts)? {
            Some(rec) => Ok(Some(peer_to_pydict(py, &rec)?)),
            None => Ok(None),
        }
    }

    pub fn mark_connecting(
        &mut self,
        py: Python<'_>,
        address: &str,
        transport: &str,
    ) -> PyResult<Py<PyAny>> {
        let rec = self.mark_connecting_inner(address, transport)?;
        peer_to_pydict(py, &rec)
    }

    #[pyo3(signature = (address, transport, peer_id, fingerprint, nickname=None, trust_verified=false, fingerprint_mismatch=false))]
    #[allow(clippy::too_many_arguments)]
    pub fn mark_authenticated_and_connected(
        &mut self,
        py: Python<'_>,
        address: &str,
        transport: &str,
        peer_id: &str,
        fingerprint: &str,
        nickname: Option<String>,
        trust_verified: bool,
        fingerprint_mismatch: bool,
    ) -> PyResult<Py<PyAny>> {
        let rec = self.mark_authenticated_and_connected_inner(
            address,
            transport,
            peer_id,
            fingerprint,
            nickname,
            trust_verified,
            fingerprint_mismatch,
        )?;
        peer_to_pydict(py, &rec)
    }

    pub fn update_endpoint(
        &mut self,
        py: Python<'_>,
        peer_id: &str,
        transport: &str,
        new_address: &str,
    ) -> PyResult<Py<PyAny>> {
        let rec = self.update_endpoint_inner(peer_id, transport, new_address)?;
        peer_to_pydict(py, &rec)
    }

    #[pyo3(signature = (target, transport=None))]
    pub fn mark_disconnected(&mut self, target: &str, transport: Option<&str>) -> PyResult<bool> {
        Ok(self.mark_disconnected_inner(target, transport)?)
    }

    #[pyo3(signature = (now_ts=None, stale_after_secs=45.0, expire_after_secs=180.0))]
    pub fn expire_stale(
        &mut self,
        now_ts: Option<f64>,
        stale_after_secs: f64,
        expire_after_secs: f64,
    ) -> (usize, usize) {
        self.expire_stale_inner(
            now_ts.unwrap_or_else(now_epoch_secs),
            stale_after_secs,
            expire_after_secs,
        )
    }

    #[pyo3(signature = (identifier, reason=None))]
    pub fn block_peer(&mut self, identifier: &str, reason: Option<String>) -> PyResult<()> {
        self.block_peer_inner(identifier, reason)?;
        Ok(())
    }

    pub fn unblock_peer(&mut self, identifier: &str) -> bool {
        self.unblock_peer_inner(identifier)
    }

    #[pyo3(signature = (transport=None))]
    pub fn list_peers(&self, py: Python<'_>, transport: Option<&str>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        for rec in self.list_peers_inner(transport) {
            list.append(peer_to_pydict(py, &rec)?)?;
        }
        Ok(list.into_any().unbind())
    }

    pub fn remove_peer(&mut self, address: &str, transport: &str) -> PyResult<bool> {
        let norm = normalize_transport(transport)?;
        let key = Self::make_key(&norm, address);
        Ok(self.records.remove(&key).is_some())
    }

    pub fn clear_transport(&mut self, transport: &str) -> PyResult<usize> {
        let norm = normalize_transport(transport)?;
        let before = self.records.len();
        self.records.retain(|_, r| r.transport != norm);
        Ok(before - self.records.len())
    }

    pub fn drain_events(&mut self, py: Python<'_>) -> PyResult<Py<PyAny>> {
        let list = PyList::empty(py);
        while let Some(ev) = self.events.pop_front() {
            let d = PyDict::new(py);
            d.set_item("event_type", ev.event_type)?;
            d.set_item("record_key", ev.record_key)?;
            d.set_item("peer_id", ev.peer_id)?;
            d.set_item("address", ev.address)?;
            d.set_item("transport", ev.transport)?;
            d.set_item("state", ev.state)?;
            d.set_item("message", ev.message)?;
            d.set_item("timestamp", ev.timestamp)?;
            list.append(d)?;
        }
        Ok(list.into_any().unbind())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_discovery_unauthenticated_and_duplicate_dedup() {
        let mut reg = NativePeerRegistry::new_inner();
        reg.set_local_identity_inner(
            Some("1111111111111111".into()),
            Some("LocalUser".into()),
            Some(vec!["192.168.1.5".into()]),
        );

        // Self-peer & loopback must be filtered out
        assert!(reg
            .upsert_discovered_inner("127.0.0.1:41235", "lan", None, None, None, Some(100.0))
            .unwrap()
            .is_none());
        assert!(reg
            .upsert_discovered_inner(
                "192.168.1.20:41235",
                "lan",
                Some("1111111111111111".into()),
                None,
                None,
                Some(100.0)
            )
            .unwrap()
            .is_none());

        let r1 = reg
            .upsert_discovered_inner(
                "AA:BB:CC:DD:EE:01",
                "bluetooth",
                Some("2222222222222222".into()),
                Some("Bob".into()),
                Some(-65),
                Some(100.0),
            )
            .unwrap()
            .unwrap();
        assert_eq!(r1.state, PeerLifecycleState::DiscoveredUnauthenticated);
        assert_eq!(r1.trust_state, TrustState::Unverified);
        assert!(!r1.authenticated);

        // Duplicate advertisement updates in-place (no duplicate row)
        reg.upsert_discovered_inner(
            "AA:BB:CC:DD:EE:01",
            "bluetooth",
            Some("2222222222222222".into()),
            Some("Bob".into()),
            Some(-58),
            Some(105.0),
        )
        .unwrap();
        assert_eq!(reg.list_peers_inner(None).len(), 1);
        assert_eq!(reg.list_peers_inner(None)[0].rssi, Some(-58));
    }

    #[test]
    fn test_ble_and_lan_records_independent_and_endpoint_migration() {
        let mut reg = NativePeerRegistry::new_inner();
        reg.mark_authenticated_and_connected_inner(
            "AA:BB:CC:DD:EE:02",
            "bluetooth",
            "3333333333333333",
            "fp_ble_3333",
            Some("Carol".into()),
            false,
            false,
        )
        .unwrap();
        reg.mark_authenticated_and_connected_inner(
            "192.168.1.33:41235",
            "lan",
            "3333333333333333",
            "fp_ble_3333",
            Some("Carol".into()),
            true,
            false,
        )
        .unwrap();
        assert_eq!(reg.list_peers_inner(None).len(), 2);

        // Migrate LAN endpoint when DHCP changes IP
        let migrated = reg
            .update_endpoint_inner("3333333333333333", "lan", "192.168.1.99:41235")
            .unwrap();
        assert_eq!(migrated.address, "192.168.1.99:41235");
        assert_eq!(reg.list_peers_inner(Some("lan")).len(), 1);
    }

    #[test]
    fn test_expiration_and_blocking() {
        let mut reg = NativePeerRegistry::new_inner();
        reg.upsert_discovered_inner(
            "192.168.1.77:41235",
            "lan",
            Some("4444444444444444".into()),
            Some("Dave".into()),
            None,
            Some(100.0),
        )
        .unwrap();

        let (stale, expired) = reg.expire_stale_inner(150.0, 45.0, 180.0);
        assert_eq!(stale, 1);
        assert_eq!(expired, 0);
        assert_eq!(
            reg.list_peers_inner(None)[0].state,
            PeerLifecycleState::Stale
        );

        let (_, expired2) = reg.expire_stale_inner(300.0, 45.0, 180.0);
        assert_eq!(expired2, 1);
        assert!(reg.list_peers_inner(None).is_empty());

        // Block enforcement
        reg.block_peer_inner("5555555555555555", Some("Spam".into()))
            .unwrap();
        assert!(reg
            .mark_authenticated_and_connected_inner(
                "192.168.1.88:41235",
                "lan",
                "5555555555555555",
                "fp_5555",
                None,
                false,
                false,
            )
            .is_err());

        // IPv6 & non-.1 IPv4 loopback addresses must be rejected as self-peers
        for loopback in ["::1", "[::1]:41235", "127.0.0.2:41235", "::ffff:127.0.0.1"] {
            assert!(reg
                .upsert_discovered_inner(loopback, "lan", None, None, None, Some(400.0))
                .unwrap()
                .is_none());
            assert!(reg.mark_connecting_inner(loopback, "lan").is_err());
        }
    }
}
