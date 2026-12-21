//! Native Rust BLE GATT connection state machine, bounded write/notification
//! queues, MTU chunking, and authoritative peer/connection registry.

use std::collections::{HashMap, HashSet, VecDeque};

#[cfg(feature = "python")]
use pyo3::prelude::*;

use crate::ble::advertisement::compute_ble_write_chunk_size;
use crate::ble::types::{
    now_unix_seconds, BleDiscoveredPeer, BleWriteMode, MAX_BUFFERED_NOTIFICATIONS,
    MAX_DISCOVERED_PEERS, MAX_PENDING_WRITES, MIN_BLE_MTU,
};

/// Deterministic BLE GATT connection & subscription state machine with bounded
/// early-notification buffering and bounded outbound write queue.
#[cfg_attr(feature = "python", pyclass(module = "bitchat._bitchat_core"))]
pub struct NativeBleConnectionEngine {
    address: String,
    state: String,
    mtu: usize,
    write_mode: BleWriteMode,
    pending_notifications: VecDeque<Vec<u8>>,
    pending_writes: VecDeque<Vec<u8>>,
    server_clients: HashSet<String>,
    max_clients: usize,
    reconnect_attempts: u32,
    notifications_buffered_total: u64,
    writes_dropped_total: u64,
    last_error: Option<String>,
}

impl NativeBleConnectionEngine {
    pub fn new(address: &str, mtu: usize, max_clients: usize) -> Self {
        Self {
            address: address.to_string(),
            state: "disconnected".to_string(),
            mtu: mtu.max(MIN_BLE_MTU),
            write_mode: BleWriteMode::WriteWithoutResponse,
            pending_notifications: VecDeque::new(),
            pending_writes: VecDeque::new(),
            server_clients: HashSet::new(),
            max_clients: max_clients.max(1),
            reconnect_attempts: 0,
            notifications_buffered_total: 0,
            writes_dropped_total: 0,
            last_error: None,
        }
    }

    pub fn address(&self) -> &str {
        &self.address
    }

    pub fn state(&self) -> &str {
        &self.state
    }

    pub fn set_state(&mut self, state: &str) {
        self.state = state.to_ascii_lowercase();
        if self.state == "disconnected" || self.state == "failed" {
            self.pending_notifications.clear();
            self.pending_writes.clear();
        } else if self.state == "ready" {
            self.reconnect_attempts = 0;
            self.last_error = None;
        }
    }

    pub fn mtu(&self) -> usize {
        self.mtu
    }

    pub fn set_mtu(&mut self, mtu: usize) {
        self.mtu = mtu.max(MIN_BLE_MTU);
    }

    pub fn write_mode(&self) -> &'static str {
        self.write_mode.as_str()
    }

    pub fn set_write_mode(&mut self, mode: &str) {
        self.write_mode = if mode.eq_ignore_ascii_case("write-with-response")
            || mode.eq_ignore_ascii_case("write")
        {
            BleWriteMode::WriteWithResponse
        } else {
            BleWriteMode::WriteWithoutResponse
        };
    }

    pub fn max_write_chunk_size(&self) -> usize {
        compute_ble_write_chunk_size(self.mtu)
    }

    pub fn chunk_payload(&self, data: &[u8]) -> Vec<Vec<u8>> {
        if data.is_empty() {
            return Vec::new();
        }
        let chunk_size = self.max_write_chunk_size();
        data.chunks(chunk_size).map(|c| c.to_vec()).collect()
    }

    pub fn enqueue_write(&mut self, data: &[u8]) -> bool {
        if data.is_empty() {
            return false;
        }
        if self.pending_writes.len() >= MAX_PENDING_WRITES {
            self.writes_dropped_total = self.writes_dropped_total.saturating_add(1);
            return false;
        }
        self.pending_writes.push_back(data.to_vec());
        true
    }

    pub fn dequeue_write(&mut self) -> Option<Vec<u8>> {
        self.pending_writes.pop_front()
    }

    pub fn pending_write_count(&self) -> usize {
        self.pending_writes.len()
    }

    pub fn record_reconnect_attempt(&mut self, reason: &str) -> u32 {
        self.reconnect_attempts = self.reconnect_attempts.saturating_add(1);
        self.last_error = Some(reason.to_string());
        self.reconnect_attempts
    }

    pub fn reconnect_attempts(&self) -> u32 {
        self.reconnect_attempts
    }

    pub fn notifications_buffered_total(&self) -> u64 {
        self.notifications_buffered_total
    }

    pub fn writes_dropped_total(&self) -> u64 {
        self.writes_dropped_total
    }

    pub fn last_error(&self) -> Option<String> {
        self.last_error.clone()
    }

    pub fn on_notification(&mut self, data: &[u8]) -> Option<Vec<u8>> {
        if data.is_empty() {
            return None;
        }
        match self.state.as_str() {
            "ready" => Some(data.to_vec()),
            "subscribing" | "discovering" => {
                if self.pending_notifications.len() >= MAX_BUFFERED_NOTIFICATIONS {
                    self.pending_notifications.pop_front();
                }
                self.pending_notifications.push_back(data.to_vec());
                self.notifications_buffered_total =
                    self.notifications_buffered_total.saturating_add(1);
                None
            }
            _ => None,
        }
    }

    pub fn mark_ready_and_drain(&mut self) -> Vec<Vec<u8>> {
        self.state = "ready".to_string();
        self.reconnect_attempts = 0;
        self.pending_notifications.drain(..).collect()
    }

    pub fn buffered_notification_count(&self) -> usize {
        self.pending_notifications.len()
    }

    pub fn register_server_client(&mut self, client_address: &str) -> bool {
        let addr = client_address.trim();
        if addr.is_empty() {
            return false;
        }
        if !self.server_clients.contains(addr) && self.server_clients.len() >= self.max_clients {
            return false;
        }
        self.server_clients.insert(addr.to_string())
    }

    pub fn unregister_server_client(&mut self, client_address: &str) -> bool {
        self.server_clients.remove(client_address.trim())
    }

    pub fn is_server_client(&self, client_address: &str) -> bool {
        self.server_clients.contains(client_address.trim())
    }

    pub fn server_clients(&self) -> Vec<String> {
        let mut out: Vec<String> = self.server_clients.iter().cloned().collect();
        out.sort();
        out
    }

    pub fn clear_server_clients(&mut self) {
        self.server_clients.clear();
    }
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeBleConnectionEngine {
    #[new]
    #[pyo3(signature = (address="", mtu=185, max_clients=32))]
    pub fn py_new(address: &str, mtu: usize, max_clients: usize) -> Self {
        Self::new(address, mtu, max_clients)
    }

    #[getter]
    #[pyo3(name = "address")]
    pub fn py_address(&self) -> &str {
        self.address()
    }

    #[getter]
    #[pyo3(name = "state")]
    pub fn py_state(&self) -> &str {
        self.state()
    }

    #[pyo3(name = "set_state")]
    pub fn py_set_state(&mut self, state: &str) {
        self.set_state(state);
    }

    #[getter]
    #[pyo3(name = "mtu")]
    pub fn py_mtu(&self) -> usize {
        self.mtu()
    }

    #[setter]
    #[pyo3(name = "mtu")]
    pub fn py_set_mtu(&mut self, mtu: usize) {
        self.set_mtu(mtu);
    }

    #[getter]
    #[pyo3(name = "write_mode")]
    pub fn py_write_mode(&self) -> &'static str {
        self.write_mode()
    }

    #[pyo3(name = "set_write_mode")]
    pub fn py_set_write_mode(&mut self, mode: &str) {
        self.set_write_mode(mode);
    }

    #[pyo3(name = "max_write_chunk_size")]
    pub fn py_max_write_chunk_size(&self) -> usize {
        self.max_write_chunk_size()
    }

    #[pyo3(name = "chunk_payload")]
    pub fn py_chunk_payload(&self, data: &[u8]) -> Vec<Vec<u8>> {
        self.chunk_payload(data)
    }

    #[pyo3(name = "enqueue_write")]
    pub fn py_enqueue_write(&mut self, data: &[u8]) -> bool {
        self.enqueue_write(data)
    }

    #[pyo3(name = "dequeue_write")]
    pub fn py_dequeue_write(&mut self) -> Option<Vec<u8>> {
        self.dequeue_write()
    }

    #[pyo3(name = "pending_write_count")]
    pub fn py_pending_write_count(&self) -> usize {
        self.pending_write_count()
    }

    #[pyo3(name = "record_reconnect_attempt")]
    pub fn py_record_reconnect_attempt(&mut self, reason: &str) -> u32 {
        self.record_reconnect_attempt(reason)
    }

    #[getter]
    #[pyo3(name = "reconnect_attempts")]
    pub fn py_reconnect_attempts(&self) -> u32 {
        self.reconnect_attempts()
    }

    #[getter]
    #[pyo3(name = "notifications_buffered_total")]
    pub fn py_notifications_buffered_total(&self) -> u64 {
        self.notifications_buffered_total()
    }

    #[getter]
    #[pyo3(name = "writes_dropped_total")]
    pub fn py_writes_dropped_total(&self) -> u64 {
        self.writes_dropped_total()
    }

    #[getter]
    #[pyo3(name = "last_error")]
    pub fn py_last_error(&self) -> Option<String> {
        self.last_error()
    }

    #[pyo3(name = "on_notification")]
    pub fn py_on_notification(&mut self, data: &[u8]) -> Option<Vec<u8>> {
        self.on_notification(data)
    }

    #[pyo3(name = "mark_ready_and_drain")]
    pub fn py_mark_ready_and_drain(&mut self) -> Vec<Vec<u8>> {
        self.mark_ready_and_drain()
    }

    #[pyo3(name = "buffered_notification_count")]
    pub fn py_buffered_notification_count(&self) -> usize {
        self.buffered_notification_count()
    }

    #[pyo3(name = "register_server_client")]
    pub fn py_register_server_client(&mut self, client_address: &str) -> bool {
        self.register_server_client(client_address)
    }

    #[pyo3(name = "unregister_server_client")]
    pub fn py_unregister_server_client(&mut self, client_address: &str) -> bool {
        self.unregister_server_client(client_address)
    }

    #[pyo3(name = "is_server_client")]
    pub fn py_is_server_client(&self, client_address: &str) -> bool {
        self.is_server_client(client_address)
    }

    #[pyo3(name = "server_clients")]
    pub fn py_server_clients(&self) -> Vec<String> {
        self.server_clients()
    }

    #[pyo3(name = "clear_server_clients")]
    pub fn py_clear_server_clients(&mut self) {
        self.clear_server_clients();
    }
}

/// Authoritative Rust registry tracking discovered peers, active central links,
/// and inbound peripheral subscribers.
#[derive(Debug, Default)]
pub struct BlePeerRegistry {
    pub discovered: HashMap<String, BleDiscoveredPeer>,
    pub peer_id_to_address: HashMap<String, String>,
    pub address_to_peer_id: HashMap<String, String>,
    pub connected_central: HashMap<String, (usize, BleWriteMode)>,
    pub server_clients: HashMap<String, usize>,
}

impl BlePeerRegistry {
    pub fn upsert_discovered(&mut self, peer: BleDiscoveredPeer) {
        let key = peer.address.clone();
        if !self.discovered.contains_key(&key) && self.discovered.len() >= MAX_DISCOVERED_PEERS {
            // Evict oldest discovered peer not currently connected.
            if let Some(oldest_key) = self
                .discovered
                .iter()
                .filter(|(addr, _)| !self.connected_central.contains_key(*addr))
                .min_by(|a, b| a.1.last_seen.total_cmp(&b.1.last_seen))
                .map(|(k, _)| k.clone())
            {
                self.discovered.remove(&oldest_key);
            }
        }
        if let Some(pid) = &peer.peer_id {
            let pid_lower = pid.to_ascii_lowercase();
            self.peer_id_to_address
                .insert(pid_lower.clone(), key.clone());
            self.address_to_peer_id.insert(key.clone(), pid_lower);
        }
        self.discovered.insert(key, peer);
    }

    pub fn prune_stale_discovered(&mut self, max_age_seconds: f64) -> usize {
        let cutoff = now_unix_seconds() - max_age_seconds;
        let stale_keys: Vec<String> = self
            .discovered
            .iter()
            .filter(|(addr, peer)| {
                peer.last_seen < cutoff && !self.connected_central.contains_key(*addr)
            })
            .map(|(k, _)| k.clone())
            .collect();
        let count = stale_keys.len();
        for key in stale_keys {
            self.discovered.remove(&key);
        }
        count
    }

    pub fn resolve_address(&self, peer_id_or_addr: &str) -> Option<String> {
        let clean = peer_id_or_addr.trim().to_ascii_lowercase();
        if let Some(addr) = self.peer_id_to_address.get(&clean) {
            return Some(addr.clone());
        }
        for (pid, addr) in &self.peer_id_to_address {
            if pid.starts_with(&clean) {
                return Some(addr.clone());
            }
        }
        for addr in self.discovered.keys() {
            if addr.eq_ignore_ascii_case(peer_id_or_addr.trim()) {
                return Some(addr.clone());
            }
        }
        None
    }

    pub fn clear(&mut self) {
        self.discovered.clear();
        self.peer_id_to_address.clear();
        self.address_to_peer_id.clear();
        self.connected_central.clear();
        self.server_clients.clear();
    }
}
