//! Single authoritative native Rust/Tokio LAN Transport & Discovery Manager.
//!
//! Owns the full active LAN networking lifecycle across Windows, Linux, and macOS:
//! - Single shared multi-thread Tokio runtime (never created per operation)
//! - Platform-correct UDP discovery listener (`0.0.0.0:41234` default)
//! - Per-interface bound UDP broadcast sender using actual OS subnet prefixes
//! - Async Tokio TCP listener (`0.0.0.0:41235` default) & framed peer connections
//! - Deterministic simultaneous connection arbitration, connection/frame caps,
//!   timeouts, bounded event queue, and real-time runtime telemetry.

use std::collections::{HashMap, HashSet, VecDeque};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyBytes, PyDict, PyList};
use socket2::{Domain, Protocol, SockAddr, SockRef, Socket, TcpKeepalive, Type};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UdpSocket};
use tokio::runtime::Runtime;
use tokio::sync::{mpsc, watch};
use tokio::task::JoinHandle;

use crate::errors::CoreError;
use crate::framing::{encode_frame_vec, FRAME_MAGIC, HEADER_SIZE, MAX_FRAME_SIZE};
use crate::lan::interfaces::{
    compute_subnet_broadcast_ip, enumerate_lan_interfaces_native, NativeLanInterface,
};
use crate::lan::protocol::{
    arbitrate_simultaneous_connection, decode_discovery_beacon_checked, encode_discovery_beacon,
    DiscoveryRejectReason, NativeIpRateLimiter, MAX_DISCOVERY_RATE_PER_IP,
};
#[cfg(feature = "python")]
use crate::lan::protocol::{DEFAULT_DISCOVERY_PORT, DEFAULT_TCP_PORT};

pub const DEFAULT_MAX_CONNECTIONS: usize = 32;
pub const MAX_DISCOVERED_PEERS: usize = 256;
pub const MAX_LAN_EVENTS: usize = 1024;
pub const DEFAULT_BROADCAST_INTERVAL_SECS: f64 = 3.0;
pub const DEFAULT_PEER_TTL_SECS: f64 = 30.0;
pub const DEFAULT_READ_TIMEOUT_SECS: f64 = 120.0;
pub const DEFAULT_WRITE_TIMEOUT_SECS: f64 = 5.0;
pub const CONNECTION_WRITE_QUEUE_CAP: usize = 64;

#[cfg(feature = "python")]
type PyLanEventTuple = (String, String, String, Option<Py<PyBytes>>);

/// Pure-Rust real-time LAN transport telemetry snapshot.
#[derive(Debug, Clone)]
pub struct LanTelemetrySnapshot {
    pub is_running: bool,
    pub engine_state: String,
    pub status_summary: String,
    pub last_error: Option<String>,
    pub tcp_listener_active: bool,
    pub tcp_bind_address: String,
    pub listening_port: u16,
    pub udp_listener_active: bool,
    pub udp_broadcasting_active: bool,
    pub udp_bind_address: String,
    pub discovery_port: u16,
    pub selected_interface: String,
    pub selected_interface_description: String,
    pub selected_ip: String,
    pub selected_prefix_len: Option<u8>,
    pub selected_reason: String,
    pub broadcast_targets: Vec<String>,
    pub outbound_beacons_sent: u64,
    pub outbound_sends_succeeded: u64,
    pub outbound_sends_failed: u64,
    pub last_send_error: Option<String>,
    pub inbound_datagrams: u64,
    pub valid_discovery_packets: u64,
    pub invalid_or_rejected_packets: u64,
    pub discovered_peers_count: usize,
    pub connected_peers_count: usize,
    pub tcp_frames_received: u64,
    pub tcp_frames_sent: u64,
}

#[derive(Debug, Clone)]
struct BroadcastPlanEntry {
    source_ip: Ipv4Addr,
    directed_broadcast: Option<Ipv4Addr>,
    iface_name: String,
    is_virtual: bool,
}

static LAN_TOKIO_RT: OnceLock<Runtime> = OnceLock::new();

pub fn lan_runtime() -> Result<&'static Runtime, CoreError> {
    if let Some(rt) = LAN_TOKIO_RT.get() {
        return Ok(rt);
    }
    let rt = tokio::runtime::Builder::new_multi_thread()
        .worker_threads(2)
        .thread_name("bitchat-lan-rt")
        .enable_all()
        .build()
        .map_err(|e| CoreError::value_err(format!("Failed creating LAN Tokio runtime: {}", e)))?;
    let _ = LAN_TOKIO_RT.set(rt);
    LAN_TOKIO_RT
        .get()
        .ok_or_else(|| CoreError::value_err("LAN Tokio runtime initialization race"))
}

fn now_unix_seconds() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

fn generate_instance_id_hex() -> String {
    use rand::RngCore;
    let mut bytes = [0u8; 8];
    rand::rngs::OsRng.fill_bytes(&mut bytes);
    let mut hex = String::with_capacity(16);
    for b in bytes {
        use std::fmt::Write;
        let _ = write!(&mut hex, "{:02x}", b);
    }
    hex
}

fn normalize_ip_str(raw: &str) -> String {
    let trimmed = raw.trim();
    if let Ok(sa) = trimmed.parse::<SocketAddr>() {
        return sa.ip().to_string();
    }
    if let Some((ip, _port)) = trimmed.split_once(':') {
        if !ip.contains(':') {
            return ip.trim().to_string();
        }
    }
    trimmed.to_string()
}

fn is_loopback_ip_str(ip: &str) -> bool {
    let clean = ip.trim().to_ascii_lowercase();
    clean.starts_with("127.") || clean == "localhost" || clean == "::1"
}

fn configure_tcp_socket_options(stream: &TcpStream) {
    let _ = stream.set_nodelay(true);
    let sock_ref = SockRef::from(stream);
    let keepalive = TcpKeepalive::new()
        .with_time(Duration::from_secs(30))
        .with_interval(Duration::from_secs(10));
    let _ = sock_ref.set_tcp_keepalive(&keepalive);
}

/// Create a platform-correct UDP discovery listener socket.
///
/// - On Windows: sets `SO_EXCLUSIVEADDRUSE` (and does NOT set `SO_REUSEADDR`)
///   so bind conflicts are detected truthfully and another process cannot
///   silently hijack port `41234`.
/// - On Unix (Linux / macOS): does NOT set `SO_REUSEADDR` or `SO_REUSEPORT`
///   (UDP sockets have no `TIME_WAIT` state), preventing port hijacking and
///   ensuring bind conflicts are consistently detected across all platforms.
fn bind_udp_listener_socket(bind_host: &str, port: u16) -> Result<UdpSocket, std::io::Error> {
    let ip: Ipv4Addr = bind_host.parse().unwrap_or(Ipv4Addr::UNSPECIFIED);
    let addr = SocketAddr::new(IpAddr::V4(ip), port);

    let sock = Socket::new(Domain::IPV4, Type::DGRAM, Some(Protocol::UDP))?;

    #[cfg(target_os = "windows")]
    {
        sock.set_reuse_address(false)?;
        // Explicitly enable SO_EXCLUSIVEADDRUSE on Windows to prevent silent port hijacking.
        use std::os::windows::io::AsRawSocket;
        use windows::Win32::Networking::WinSock::{
            setsockopt, SOCKET, SOL_SOCKET, SO_EXCLUSIVEADDRUSE,
        };
        let raw = sock.as_raw_socket() as usize;
        let optval: i32 = 1;
        let bytes = optval.to_ne_bytes();
        let _ = unsafe { setsockopt(SOCKET(raw), SOL_SOCKET, SO_EXCLUSIVEADDRUSE, Some(&bytes)) };
    }

    #[cfg(unix)]
    {
        sock.set_reuse_address(false)?;
    }

    sock.set_broadcast(true)?;
    sock.set_nonblocking(true)?;
    sock.bind(&SockAddr::from(addr))?;

    let std_sock: std::net::UdpSocket = sock.into();
    UdpSocket::from_std(std_sock)
}

/// Create a UDP sender socket bound to a specific local IPv4 interface address
/// with `SO_BROADCAST` enabled. Binding to the interface IP forces Windows,
/// Linux, and macOS to emit both directed broadcasts and `255.255.255.255` out
/// that specific physical adapter rather than an unintended default route.
fn bind_udp_sender_socket(source_ip: Ipv4Addr) -> Result<UdpSocket, std::io::Error> {
    let sock = Socket::new(Domain::IPV4, Type::DGRAM, Some(Protocol::UDP))?;
    sock.set_broadcast(true)?;
    sock.set_nonblocking(true)?;
    let bind_addr = SocketAddr::new(IpAddr::V4(source_ip), 0);
    sock.bind(&SockAddr::from(bind_addr))?;
    let std_sock: std::net::UdpSocket = sock.into();
    UdpSocket::from_std(std_sock)
}

/// Discovered LAN peer record owned by the native runtime.
#[derive(Debug, Clone)]
pub struct NativeLanPeer {
    pub address: String,
    pub ip: String,
    pub port: u16,
    pub peer_id: String,
    pub nickname: String,
    pub ssid: String,
    pub instance_id: String,
    pub last_seen: f64,
}

/// Queued native LAN transport event delivered to Python.
#[derive(Debug, Clone)]
pub struct LanRuntimeEvent {
    pub event_type: String,
    pub peer_address: String,
    pub detail_json: String,
    pub payload: Option<Vec<u8>>,
}

struct PeerConnectionEntry {
    address: String,
    is_inbound: bool,
    peer_id: Option<String>,
    writer_tx: mpsc::Sender<Vec<u8>>,
    cancel_tx: watch::Sender<bool>,
}

#[derive(Debug, Default, Clone)]
struct LanTelemetryCounters {
    outbound_beacons_sent: u64,
    outbound_sends_succeeded: u64,
    outbound_sends_failed: u64,
    last_send_error: Option<String>,
    last_successful_beacon_at: Option<f64>,
    inbound_datagrams: u64,
    valid_discovery_packets: u64,
    invalid_or_rejected_packets: u64,
    self_beacons_ignored: u64,
    rejection_reasons: HashMap<String, u64>,
    rate_limit_events: u64,
    last_peer_discovery_at: Option<f64>,
    dropped_events: u64,
    tcp_connections_accepted: u64,
    tcp_connections_initiated: u64,
    tcp_frames_received: u64,
    tcp_frames_sent: u64,
    tcp_framing_errors: u64,
}

struct SharedLanState {
    local_peer_id: String,
    local_nickname: String,
    local_ssid: String,
    instance_id: String,
    previous_peer_ids: HashSet<String>,

    bind_host: String,
    configured_tcp_port: u16,
    configured_discovery_port: u16,
    allow_ephemeral_tcp_fallback: bool,
    allow_loopback_discovery: bool,
    broadcast_interval_secs: f64,
    peer_ttl_secs: f64,
    read_timeout_secs: f64,
    max_connections: usize,

    is_running: bool,
    engine_state: String,
    last_error: Option<String>,

    tcp_listening: bool,
    tcp_bind_address: String,
    bound_tcp_port: u16,

    udp_listening: bool,
    udp_broadcasting: bool,
    udp_bind_address: String,
    bound_discovery_port: u16,

    interfaces: Vec<NativeLanInterface>,
    local_ipv4_set: HashSet<String>,
    selected_interface_name: String,
    selected_interface_description: String,
    selected_ip: String,
    selected_prefix_len: Option<u8>,
    selected_reason: String,
    broadcast_targets: Vec<String>,
    interface_broadcast_plan: Vec<BroadcastPlanEntry>,

    rate_limiter: NativeIpRateLimiter,
    discovered_peers: HashMap<String, NativeLanPeer>,
    connections: HashMap<String, PeerConnectionEntry>,
    events: VecDeque<LanRuntimeEvent>,
    telemetry: LanTelemetryCounters,
}

impl SharedLanState {
    #[allow(clippy::too_many_arguments)]
    fn new(
        local_peer_id: String,
        local_nickname: String,
        tcp_port: u16,
        discovery_port: u16,
        bind_host: String,
        max_connections: usize,
        broadcast_interval_secs: f64,
        allow_ephemeral_tcp_fallback: bool,
        allow_loopback_discovery: bool,
        instance_id: String,
    ) -> Self {
        Self {
            local_peer_id: local_peer_id.trim().to_ascii_lowercase(),
            local_nickname,
            local_ssid: String::new(),
            instance_id,
            previous_peer_ids: HashSet::new(),
            bind_host,
            configured_tcp_port: tcp_port,
            configured_discovery_port: discovery_port,
            allow_ephemeral_tcp_fallback,
            allow_loopback_discovery,
            broadcast_interval_secs: broadcast_interval_secs.max(0.05),
            peer_ttl_secs: DEFAULT_PEER_TTL_SECS,
            read_timeout_secs: DEFAULT_READ_TIMEOUT_SECS,
            max_connections: max_connections.max(1),
            is_running: false,
            engine_state: "offline".to_string(),
            last_error: None,
            tcp_listening: false,
            tcp_bind_address: String::new(),
            bound_tcp_port: 0,
            udp_listening: false,
            udp_broadcasting: false,
            udp_bind_address: String::new(),
            bound_discovery_port: 0,
            interfaces: Vec::new(),
            local_ipv4_set: HashSet::new(),
            selected_interface_name: "Unavailable".to_string(),
            selected_interface_description: "Unavailable".to_string(),
            selected_ip: String::new(),
            selected_prefix_len: None,
            selected_reason: "not_initialized".to_string(),
            broadcast_targets: Vec::new(),
            interface_broadcast_plan: Vec::new(),
            rate_limiter: NativeIpRateLimiter::new(MAX_DISCOVERY_RATE_PER_IP, 1.0, 4096),
            discovered_peers: HashMap::new(),
            connections: HashMap::new(),
            events: VecDeque::with_capacity(128),
            telemetry: LanTelemetryCounters::default(),
        }
    }

    fn push_event(
        &mut self,
        event_type: &str,
        peer_address: impl Into<String>,
        detail_json: impl Into<String>,
        payload: Option<Vec<u8>>,
    ) {
        if self.events.len() >= MAX_LAN_EVENTS {
            self.events.pop_front();
            self.telemetry.dropped_events += 1;
        }
        self.events.push_back(LanRuntimeEvent {
            event_type: event_type.to_string(),
            peer_address: peer_address.into(),
            detail_json: detail_json.into(),
            payload,
        });
    }

    fn record_rejection(&mut self, reason: DiscoveryRejectReason) {
        self.telemetry.invalid_or_rejected_packets += 1;
        *self
            .telemetry
            .rejection_reasons
            .entry(reason.as_str().to_string())
            .or_insert(0) += 1;
    }

    fn apply_interfaces(&mut self, ifaces: Vec<NativeLanInterface>, emit_change_event: bool) {
        let prev_ip = self.selected_ip.clone();
        let prev_iface = self.selected_interface_name.clone();
        let prev_targets = self.broadcast_targets.clone();

        let mut local_ips = HashSet::new();
        local_ips.insert("127.0.0.1".to_string());
        local_ips.insert("0.0.0.0".to_string());

        let mut plan: Vec<BroadcastPlanEntry> = Vec::new();
        let mut target_labels: Vec<String> = Vec::new();
        let mut seen_target_addrs: HashSet<String> = HashSet::new();

        for iface in &ifaces {
            local_ips.insert(iface.ipv4.to_string());
            if !iface.is_up
                || iface.ipv4.is_loopback()
                || iface.ipv4.is_link_local()
                || iface.ipv4.is_unspecified()
                || iface.ipv4.is_multicast()
            {
                continue;
            }
            let directed = iface
                .prefix_len
                .and_then(|p| compute_subnet_broadcast_ip(iface.ipv4, p));
            plan.push(BroadcastPlanEntry {
                source_ip: iface.ipv4,
                directed_broadcast: directed,
                iface_name: iface.name.clone(),
                is_virtual: iface.is_virtual,
            });
            if let Some(bcast) = directed {
                let s = bcast.to_string();
                if seen_target_addrs.insert(s.clone()) {
                    target_labels.push(s);
                }
            }
        }

        if !plan.is_empty() && seen_target_addrs.insert("255.255.255.255".to_string()) {
            target_labels.push("255.255.255.255".to_string());
        }

        if let Some(best) = ifaces.iter().find(|i| {
            i.is_up && !i.ipv4.is_loopback() && !i.ipv4.is_link_local() && !i.ipv4.is_unspecified()
        }) {
            self.selected_interface_name = best.name.clone();
            self.selected_interface_description = best.description.clone();
            self.selected_ip = best.ipv4.to_string();
            self.selected_prefix_len = best.prefix_len;
            self.selected_reason = best.selection_reason.clone();
        } else {
            self.selected_interface_name = "Unavailable".to_string();
            self.selected_interface_description = "Unavailable".to_string();
            self.selected_ip = String::new();
            self.selected_prefix_len = None;
            self.selected_reason = "no_usable_ipv4_interface".to_string();
        }

        self.interfaces = ifaces;
        self.local_ipv4_set = local_ips;
        self.interface_broadcast_plan = plan;
        self.broadcast_targets = target_labels;

        if emit_change_event
            && (prev_ip != self.selected_ip
                || prev_iface != self.selected_interface_name
                || prev_targets != self.broadcast_targets)
        {
            let detail = serde_json::json!({
                "interface": self.selected_interface_name,
                "ip": self.selected_ip,
                "prefix_len": self.selected_prefix_len,
                "broadcast_targets": self.broadcast_targets,
            })
            .to_string();
            self.push_event("network_interface_changed", "", detail, None);
        }
    }

    fn is_local_ip_str(&self, ip: &str) -> bool {
        let clean = ip.trim().to_ascii_lowercase();
        if clean.is_empty()
            || clean.starts_with("127.")
            || clean == "localhost"
            || clean == "::1"
            || clean == "0.0.0.0"
        {
            return true;
        }
        self.local_ipv4_set.contains(&clean)
    }

    fn process_incoming_discovery(&mut self, data: &[u8], raw_sender_ip: &str) {
        self.telemetry.inbound_datagrams += 1;
        let sender_ip = normalize_ip_str(raw_sender_ip);
        let now = now_unix_seconds();

        if !self.rate_limiter.allow(&sender_ip, now) {
            self.telemetry.rate_limit_events += 1;
            self.record_rejection(DiscoveryRejectReason::RateLimited);
            let detail = serde_json::json!({
                "source_ip": sender_ip,
                "limit_per_sec": MAX_DISCOVERY_RATE_PER_IP,
            })
            .to_string();
            self.push_event("rate_limit_triggered", sender_ip, detail, None);
            return;
        }

        let beacon = match decode_discovery_beacon_checked(data) {
            Ok(b) => b,
            Err(reason) => {
                self.record_rejection(reason);
                return;
            }
        };

        // Ignore own beacons (matching peer_id, retired peer_id, instance_id,
        // or own local IP + own bound TCP port).
        if beacon.peer_id == self.local_peer_id
            || self.previous_peer_ids.contains(&beacon.peer_id)
            || (!self.instance_id.is_empty()
                && !beacon.instance_id.is_empty()
                && beacon.instance_id == self.instance_id)
            || (self.bound_tcp_port > 0
                && beacon.port == self.bound_tcp_port
                && self.is_local_ip_str(&sender_ip))
        {
            self.telemetry.self_beacons_ignored += 1;
            return;
        }

        if !self.allow_loopback_discovery && is_loopback_ip_str(&sender_ip) {
            self.record_rejection(DiscoveryRejectReason::LoopbackSource);
            return;
        }

        self.telemetry.valid_discovery_packets += 1;
        self.telemetry.last_peer_discovery_at = Some(now);

        let endpoint = format!("{}:{}", sender_ip, beacon.port);

        // Same canonical peer already registered under a different endpoint?
        let prior_keys: Vec<String> = self
            .discovered_peers
            .iter()
            .filter(|(k, p)| p.peer_id == beacon.peer_id && *k != &endpoint)
            .map(|(k, _)| k.clone())
            .collect();

        if let Some(prior_key) = prior_keys.first().cloned() {
            if let Some(prior) = self.discovered_peers.get(&prior_key).cloned() {
                let restarted_on_new_port = prior.ip == sender_ip;
                let prior_is_stale = (now - prior.last_seen) > 2.0 * self.broadcast_interval_secs;
                if restarted_on_new_port || prior_is_stale {
                    for stale_k in prior_keys {
                        self.discovered_peers.remove(&stale_k);
                    }
                    let updated = NativeLanPeer {
                        address: endpoint.clone(),
                        ip: sender_ip,
                        port: beacon.port,
                        peer_id: beacon.peer_id,
                        nickname: beacon.nickname,
                        ssid: beacon.ssid,
                        instance_id: beacon.instance_id,
                        last_seen: now,
                    };
                    let detail = peer_to_json(&updated);
                    self.discovered_peers.insert(endpoint.clone(), updated);
                    self.push_event("peer_updated", endpoint, detail, None);
                    return;
                }
                if let Some(existing_mut) = self.discovered_peers.get_mut(&prior_key) {
                    existing_mut.last_seen = now;
                    if existing_mut.nickname != beacon.nickname || existing_mut.ssid != beacon.ssid
                    {
                        existing_mut.nickname = beacon.nickname;
                        existing_mut.ssid = beacon.ssid;
                        let detail = peer_to_json(existing_mut);
                        let addr = existing_mut.address.clone();
                        self.push_event("peer_updated", addr, detail, None);
                    }
                }
                return;
            }
        }

        if let Some(existing) = self.discovered_peers.get_mut(&endpoint) {
            if existing.peer_id == beacon.peer_id {
                existing.last_seen = now;
                if existing.nickname != beacon.nickname || existing.ssid != beacon.ssid {
                    existing.nickname = beacon.nickname;
                    existing.ssid = beacon.ssid;
                    let detail = peer_to_json(existing);
                    self.push_event("peer_updated", endpoint, detail, None);
                }
                return;
            }
        }

        // Enforce bounded peer cache (evict oldest entry if at capacity).
        if self.discovered_peers.len() >= MAX_DISCOVERED_PEERS {
            if let Some(oldest_key) = self
                .discovered_peers
                .iter()
                .min_by(|a, b| {
                    a.1.last_seen
                        .partial_cmp(&b.1.last_seen)
                        .unwrap_or(std::cmp::Ordering::Equal)
                })
                .map(|(k, _)| k.clone())
            {
                self.discovered_peers.remove(&oldest_key);
            }
        }

        let peer = NativeLanPeer {
            address: endpoint.clone(),
            ip: sender_ip,
            port: beacon.port,
            peer_id: beacon.peer_id,
            nickname: beacon.nickname,
            ssid: beacon.ssid,
            instance_id: beacon.instance_id,
            last_seen: now,
        };
        let detail = peer_to_json(&peer);
        self.discovered_peers.insert(endpoint.clone(), peer);
        if self.engine_state == "scanning" {
            self.engine_state = "peer_found".to_string();
        }
        self.push_event("peer_discovered", endpoint, detail, None);
    }

    fn prune_stale_peers_locked(&mut self, max_age: f64, now: f64) -> Vec<String> {
        self.rate_limiter.prune(1.0, now);
        let stale: Vec<(String, String)> = self
            .discovered_peers
            .iter()
            .filter(|(_, p)| (now - p.last_seen) > max_age)
            .map(|(k, p)| (k.clone(), p.peer_id.clone()))
            .collect();
        let mut removed = Vec::with_capacity(stale.len());
        for (addr, peer_id) in stale {
            self.discovered_peers.remove(&addr);
            let detail = serde_json::json!({
                "address": addr,
                "peer_id": peer_id,
            })
            .to_string();
            self.push_event("peer_lost", addr.clone(), detail, None);
            removed.push(addr);
        }
        removed
    }

    fn find_existing_connection_addr(&self, address: &str) -> Option<String> {
        if self.connections.contains_key(address) {
            return Some(address.to_string());
        }
        let target_peer_id = self
            .discovered_peers
            .get(address)
            .map(|p| p.peer_id.as_str());
        if let Some(pid) = target_peer_id {
            for (addr, entry) in &self.connections {
                if entry.peer_id.as_deref() == Some(pid) {
                    return Some(addr.clone());
                }
            }
        }
        let target_ip = normalize_ip_str(address);
        if !target_ip.starts_with("127.") {
            for addr in self.connections.keys() {
                if normalize_ip_str(addr) == target_ip {
                    return Some(addr.clone());
                }
            }
        }
        None
    }

    fn honest_status_label(&self) -> String {
        if !self.is_running {
            return "LAN: Stopped".to_string();
        }
        if self.last_error.is_some() && !self.udp_listening {
            return "LAN: Error".to_string();
        }
        if !self.udp_listening {
            return "UDP Listener: Inactive".to_string();
        }
        if !self.connections.is_empty() || !self.discovered_peers.is_empty() {
            return "LAN: Operational".to_string();
        }
        if self.telemetry.outbound_sends_succeeded == 0 && self.telemetry.outbound_sends_failed > 0
        {
            return "UDP Discovery: Send Failed".to_string();
        }
        if self.telemetry.outbound_beacons_sent > 0 && self.telemetry.valid_discovery_packets == 0 {
            return "LAN Peer Discovery: No Incoming Packets".to_string();
        }
        if self.telemetry.outbound_beacons_sent > 0 {
            return "UDP Discovery: Sending".to_string();
        }
        "UDP Listener: Active".to_string()
    }
}

fn peer_to_json(peer: &NativeLanPeer) -> String {
    serde_json::json!({
        "address": peer.address,
        "ip": peer.ip,
        "port": peer.port,
        "peer_id": peer.peer_id,
        "nickname": peer.nickname,
        "ssid": peer.ssid,
        "instance_id": peer.instance_id,
        "last_seen": peer.last_seen,
    })
    .to_string()
}

/// Extract sender_id hex from a raw BitChat binary packet header if valid.
/// BitChat wire header: byte 0 = version, byte 1 = msg_type, byte 2 = ttl,
/// bytes 3..11 = timestamp, byte 11 = flags, bytes 12..14 = payload_len,
/// bytes 14..22 = sender_id (8 bytes).
fn extract_bitchat_sender_id_hex(raw: &[u8]) -> Option<String> {
    if raw.len() < 22 {
        return None;
    }
    let sender = &raw[14..22];
    let mut hex = String::with_capacity(16);
    for b in sender {
        use std::fmt::Write;
        let _ = write!(&mut hex, "{:02x}", b);
    }
    Some(hex)
}

/// Transmit one discovery beacon round across all active usable IPv4 interfaces
/// using per-interface bound UDP sockets (actual directed subnet broadcast +
/// global `255.255.255.255` on physical interfaces).
async fn transmit_broadcast_round(state: &Arc<Mutex<SharedLanState>>) -> usize {
    let needs_iface_refresh = state
        .lock()
        .map(|st| {
            st.is_running
                && st.udp_broadcasting
                && st.bound_tcp_port > 0
                && st.bound_discovery_port > 0
                && st.interface_broadcast_plan.is_empty()
        })
        .unwrap_or(false);

    if needs_iface_refresh {
        if let Ok(ifaces) = tokio::task::spawn_blocking(enumerate_lan_interfaces_native).await {
            if let Ok(mut st) = state.lock() {
                st.apply_interfaces(ifaces, true);
            }
        }
    }

    let (beacon_bytes, discovery_port, plan) = {
        let mut st = match state.lock() {
            Ok(g) => g,
            Err(_) => return 0,
        };
        if !st.is_running
            || !st.udp_broadcasting
            || st.bound_tcp_port == 0
            || st.bound_discovery_port == 0
        {
            return 0;
        }
        let raw = match encode_discovery_beacon(
            &st.local_peer_id,
            st.bound_tcp_port as i64,
            &st.local_nickname,
            &st.instance_id,
            1,
            &st.local_ssid,
            "bitchat",
            "lan",
        ) {
            Ok(b) => b,
            Err(e) => {
                st.telemetry.outbound_sends_failed += 1;
                st.telemetry.last_send_error = Some(e.message.clone());
                st.last_error = Some(format!("Discovery beacon encoding failed: {}", e.message));
                return 0;
            }
        };
        st.telemetry.outbound_beacons_sent += 1;
        (
            raw,
            st.bound_discovery_port,
            st.interface_broadcast_plan.clone(),
        )
    };

    let has_physical = plan.iter().any(|e| !e.is_virtual);
    let mut sent_ok = 0usize;
    let mut sent_err = 0usize;
    let mut last_err: Option<String> = None;

    if plan.is_empty() {
        // Fallback: no enumerated usable interface; attempt single unbound global broadcast
        // and report transparently if it fails.
        match bind_udp_sender_socket(Ipv4Addr::UNSPECIFIED) {
            Ok(sock) => {
                let dest = SocketAddr::new(IpAddr::V4(Ipv4Addr::BROADCAST), discovery_port);
                match sock.send_to(&beacon_bytes, dest).await {
                    Ok(_) => sent_ok += 1,
                    Err(e) => {
                        sent_err += 1;
                        last_err = Some(format!("UDP send to {}: {}", dest, e));
                    }
                }
            }
            Err(e) => {
                sent_err += 1;
                last_err = Some(format!("UDP sender bind failed: {}", e));
            }
        }
    } else {
        let mut sent_global_from_primary = false;
        for entry in plan {
            let source_ip = entry.source_ip;
            let directed_bcast = entry.directed_broadcast;
            let iface_name = entry.iface_name;
            let is_virtual = entry.is_virtual;
            let sock = match bind_udp_sender_socket(source_ip) {
                Ok(s) => s,
                Err(e) => {
                    sent_err += 1;
                    last_err = Some(format!(
                        "UDP sender bind on {} ({}): {}",
                        source_ip, iface_name, e
                    ));
                    continue;
                }
            };

            // 1. Send to the interface's exact directed subnet broadcast address.
            if let Some(bcast_ip) = directed_bcast {
                let dest = SocketAddr::new(IpAddr::V4(bcast_ip), discovery_port);
                match sock.send_to(&beacon_bytes, dest).await {
                    Ok(_) => sent_ok += 1,
                    Err(e) => {
                        sent_err += 1;
                        last_err = Some(format!(
                            "UDP send via {} ({}) -> {}: {}",
                            source_ip, iface_name, dest, e
                        ));
                    }
                }
            }

            // 2. Also send to global 255.255.255.255 from physical (or primary) interface-bound sockets.
            if (!is_virtual) || (!has_physical && !sent_global_from_primary) {
                sent_global_from_primary = true;
                let dest = SocketAddr::new(IpAddr::V4(Ipv4Addr::BROADCAST), discovery_port);
                match sock.send_to(&beacon_bytes, dest).await {
                    Ok(_) => sent_ok += 1,
                    Err(e) => {
                        sent_err += 1;
                        last_err = Some(format!(
                            "UDP global broadcast via {} ({}): {}",
                            source_ip, iface_name, e
                        ));
                    }
                }
            }
        }
    }

    if let Ok(mut st) = state.lock() {
        st.telemetry.outbound_sends_succeeded += sent_ok as u64;
        st.telemetry.outbound_sends_failed += sent_err as u64;
        if sent_ok > 0 {
            st.telemetry.last_successful_beacon_at = Some(now_unix_seconds());
            st.telemetry.last_send_error = last_err;
            st.last_error = None;
        } else {
            let msg = last_err
                .unwrap_or_else(|| "No UDP discovery broadcast target was reachable.".to_string());
            st.telemetry.last_send_error = Some(msg.clone());
            st.last_error = Some(msg);
        }
    }

    sent_ok
}

struct PeerConnectionIo {
    reader: tokio::net::tcp::OwnedReadHalf,
    writer: tokio::net::tcp::OwnedWriteHalf,
    writer_rx: mpsc::Receiver<Vec<u8>>,
    cancel_rx_read: watch::Receiver<bool>,
    cancel_rx_write: watch::Receiver<bool>,
    cancel_tx: watch::Sender<bool>,
}

struct PreparedPeerConnection {
    entry: PeerConnectionEntry,
    io: PeerConnectionIo,
}

/// Prepare TCP stream halves and channels BEFORE acquiring `SharedLanState` lock
/// so callers can insert `entry` into `st.connections` and push
/// `connection_established` BEFORE spawning reader/writer Tokio tasks.
///
/// This eliminates both out-of-order `message_received` events and zombie
/// connection leaks when a remote peer closes immediately after connect.
fn prepare_peer_connection(
    stream: TcpStream,
    peer_address: String,
    is_inbound: bool,
    peer_id: Option<String>,
) -> PreparedPeerConnection {
    configure_tcp_socket_options(&stream);
    let (reader, writer) = stream.into_split();
    let (writer_tx, writer_rx) = mpsc::channel::<Vec<u8>>(CONNECTION_WRITE_QUEUE_CAP);
    let (cancel_tx, cancel_rx_read) = watch::channel(false);
    let cancel_rx_write = cancel_tx.subscribe();
    let cancel_tx_for_tasks = cancel_tx.clone();

    PreparedPeerConnection {
        entry: PeerConnectionEntry {
            address: peer_address,
            is_inbound,
            peer_id,
            writer_tx,
            cancel_tx,
        },
        io: PeerConnectionIo {
            reader,
            writer,
            writer_rx,
            cancel_rx_read,
            cancel_rx_write,
            cancel_tx: cancel_tx_for_tasks,
        },
    }
}

fn spawn_prepared_peer_tasks(
    state: Arc<Mutex<SharedLanState>>,
    peer_tasks: &Arc<Mutex<Vec<JoinHandle<()>>>>,
    io: PeerConnectionIo,
    peer_address: String,
    is_inbound: bool,
    read_timeout_secs: f64,
    mut global_shutdown: watch::Receiver<bool>,
) {
    let PeerConnectionIo {
        mut reader,
        mut writer,
        mut writer_rx,
        mut cancel_rx_read,
        mut cancel_rx_write,
        cancel_tx,
    } = io;
    let state_write = Arc::clone(&state);
    let addr_write = peer_address.clone();
    let mut global_shutdown_write = global_shutdown.clone();
    let cancel_tx_from_write = cancel_tx.clone();

    let write_handle = tokio::spawn(async move {
        let write_timeout = Duration::from_secs_f64(DEFAULT_WRITE_TIMEOUT_SECS);
        loop {
            tokio::select! {
                _ = cancel_rx_write.changed() => {
                    if *cancel_rx_write.borrow() {
                        break;
                    }
                }
                _ = global_shutdown_write.changed() => {
                    if *global_shutdown_write.borrow() {
                        break;
                    }
                }
                maybe_payload = writer_rx.recv() => {
                    let Some(payload) = maybe_payload else {
                        break;
                    };
                    let frame = match encode_frame_vec(&payload, MAX_FRAME_SIZE) {
                        Ok(f) => f,
                        Err(_) => continue,
                    };
                    let write_res = tokio::time::timeout(write_timeout, async {
                        writer.write_all(&frame).await?;
                        writer.flush().await
                    }).await;
                    match write_res {
                        Ok(Ok(())) => {
                            if let Ok(mut st) = state_write.lock() {
                                st.telemetry.tcp_frames_sent += 1;
                            }
                        }
                        _ => {
                            let _ = cancel_tx_from_write.send(true);
                            break;
                        }
                    }
                }
            }
        }
        let _ = writer.shutdown().await;
        let _ = addr_write;
    });

    let state_read = Arc::clone(&state);
    let addr_read = peer_address;
    let cancel_tx_cleanup = cancel_tx;
    let read_handle = tokio::spawn(async move {
        let read_timeout = Duration::from_secs_f64(read_timeout_secs.max(1.0));
        let mut header = [0u8; HEADER_SIZE];

        loop {
            let header_read = tokio::select! {
                _ = cancel_rx_read.changed() => {
                    if *cancel_rx_read.borrow() {
                        break;
                    }
                    continue;
                }
                _ = global_shutdown.changed() => {
                    if *global_shutdown.borrow() {
                        break;
                    }
                    continue;
                }
                res = tokio::time::timeout(read_timeout, reader.read_exact(&mut header)) => res,
            };

            match header_read {
                Ok(Ok(_)) => {}
                Ok(Err(_)) | Err(_) => break,
            }

            if header[0..4] != FRAME_MAGIC {
                if let Ok(mut st) = state_read.lock() {
                    st.telemetry.tcp_framing_errors += 1;
                    let detail = serde_json::json!({
                        "stage": "tcp_frame_magic",
                        "message": "Invalid stream framing magic; closing connection",
                    })
                    .to_string();
                    st.push_event("transport_error", addr_read.clone(), detail, None);
                }
                break;
            }

            // Validate claimed frame length BEFORE allocating!
            let length = u32::from_be_bytes([header[4], header[5], header[6], header[7]]) as usize;
            if length > MAX_FRAME_SIZE {
                if let Ok(mut st) = state_read.lock() {
                    st.telemetry.tcp_framing_errors += 1;
                    let detail = serde_json::json!({
                        "stage": "tcp_frame_size",
                        "message": format!("Frame length {} exceeds maximum {}", length, MAX_FRAME_SIZE),
                    })
                    .to_string();
                    st.push_event("transport_error", addr_read.clone(), detail, None);
                }
                break;
            }

            let mut body = vec![0u8; length];
            if length > 0 {
                let body_read = tokio::select! {
                    _ = cancel_rx_read.changed() => {
                        if *cancel_rx_read.borrow() {
                            break;
                        }
                        continue;
                    }
                    _ = global_shutdown.changed() => {
                        if *global_shutdown.borrow() {
                            break;
                        }
                        continue;
                    }
                    res = tokio::time::timeout(read_timeout, reader.read_exact(&mut body)) => res,
                };
                match body_read {
                    Ok(Ok(_)) => {}
                    Ok(Err(_)) | Err(_) => break,
                }
            }

            if let Ok(mut st) = state_read.lock() {
                st.telemetry.tcp_frames_received += 1;

                // Packet-driven simultaneous connection arbitration by canonical sender_id.
                if let Some(sender_hex) = extract_bitchat_sender_id_hex(&body) {
                    if let Some(entry) = st.connections.get_mut(&addr_read) {
                        entry.peer_id = Some(sender_hex.clone());
                    }

                    // Check if another active connection already belongs to the same peer_id.
                    let duplicate_info = st
                        .connections
                        .iter()
                        .find(|(k, e)| {
                            *k != &addr_read && e.peer_id.as_deref() == Some(sender_hex.as_str())
                        })
                        .map(|(k, e)| (k.clone(), e.is_inbound));

                    if let Some((other_addr, other_is_inbound)) = duplicate_info {
                        let keep_outbound =
                            arbitrate_simultaneous_connection(&st.local_peer_id, &sender_hex)
                                == "keep_outbound";
                        let drop_addr = if keep_outbound {
                            if !other_is_inbound {
                                addr_read.clone()
                            } else if !is_inbound {
                                other_addr
                            } else {
                                addr_read.clone()
                            }
                        } else if other_is_inbound {
                            addr_read.clone()
                        } else if is_inbound {
                            other_addr
                        } else {
                            addr_read.clone()
                        };

                        if let Some(removed) = st.connections.remove(&drop_addr) {
                            let _ = removed.cancel_tx.send(true);
                            st.push_event("peer_disconnected", drop_addr.clone(), "{}", None);
                            if drop_addr == addr_read {
                                break;
                            }
                        }
                    }
                }

                st.push_event("message_received", addr_read.clone(), "{}", Some(body));
            }
        }

        let _ = cancel_tx_cleanup.send(true);
        if let Ok(mut st) = state_read.lock() {
            if st.connections.remove(&addr_read).is_some() {
                if st.connections.is_empty() && st.is_running {
                    st.engine_state = if st.udp_listening {
                        "scanning".to_string()
                    } else {
                        "ready".to_string()
                    };
                }
                st.push_event("peer_disconnected", addr_read, "{}", None);
            }
        }
    });

    if let Ok(mut tasks) = peer_tasks.lock() {
        tasks.retain(|h| !h.is_finished());
        tasks.push(write_handle);
        tasks.push(read_handle);
    }
}

/// Authoritative Native Rust/Tokio LAN Transport Manager.
#[cfg_attr(feature = "python", pyclass(module = "bitchat._bitchat_core"))]
pub struct NativeLanTransportManager {
    state: Arc<Mutex<SharedLanState>>,
    shutdown_tx: Mutex<Option<watch::Sender<bool>>>,
    discovery_shutdown_tx: Mutex<Option<watch::Sender<bool>>>,
    bg_tasks: Mutex<Vec<JoinHandle<()>>>,
    peer_tasks: Arc<Mutex<Vec<JoinHandle<()>>>>,
    discovery_tasks: Mutex<Vec<JoinHandle<()>>>,
}

fn await_aborted_tasks(handles: Vec<JoinHandle<()>>) {
    if handles.is_empty() {
        return;
    }
    for handle in &handles {
        handle.abort();
    }
    // Wait briefly for aborted tasks to finish dropping their sockets so an
    // immediate restart never races on SO_EXCLUSIVEADDRUSE / EADDRINUSE.
    // Guard against nested block_on if invoked from Drop inside a Tokio task.
    if tokio::runtime::Handle::try_current().is_err() {
        if let Ok(rt) = lan_runtime() {
            rt.block_on(async move {
                let _ = tokio::time::timeout(Duration::from_millis(500), async move {
                    for handle in handles {
                        let _ = handle.await;
                    }
                })
                .await;
            });
        }
    }
}

impl NativeLanTransportManager {
    fn stop_discovery_internal(&self) {
        if let Ok(mut tx_slot) = self.discovery_shutdown_tx.lock() {
            if let Some(tx) = tx_slot.take() {
                let _ = tx.send(true);
            }
        }
        let handles: Vec<JoinHandle<()>> = self
            .discovery_tasks
            .lock()
            .map(|mut tasks| tasks.drain(..).collect())
            .unwrap_or_default();
        await_aborted_tasks(handles);

        if let Ok(mut st) = self.state.lock() {
            let was_active = st.udp_listening || st.udp_broadcasting;
            st.udp_listening = false;
            st.udp_broadcasting = false;
            st.udp_bind_address.clear();
            st.bound_discovery_port = 0;
            st.discovered_peers.clear();
            if was_active {
                st.push_event("discovery_stopped", "", "{}", None);
            }
            if st.is_running && st.connections.is_empty() {
                st.engine_state = "ready".to_string();
            }
        }
    }

    fn stop_all_internal(&self) {
        self.stop_discovery_internal();

        if let Ok(mut tx_slot) = self.shutdown_tx.lock() {
            if let Some(tx) = tx_slot.take() {
                let _ = tx.send(true);
            }
        }
        let mut handles: Vec<JoinHandle<()>> = self
            .bg_tasks
            .lock()
            .map(|mut tasks| tasks.drain(..).collect())
            .unwrap_or_default();
        if let Ok(mut ptasks) = self.peer_tasks.lock() {
            handles.extend(ptasks.drain(..));
        }

        if let Ok(mut st) = self.state.lock() {
            let conns: Vec<(String, PeerConnectionEntry)> = st.connections.drain().collect();
            for (_addr, entry) in conns {
                let _ = entry.cancel_tx.send(true);
            }
            st.is_running = false;
            st.tcp_listening = false;
            st.tcp_bind_address.clear();
            st.bound_tcp_port = 0;
            st.udp_listening = false;
            st.udp_broadcasting = false;
            st.udp_bind_address.clear();
            st.bound_discovery_port = 0;
            st.discovered_peers.clear();
            st.engine_state = "offline".to_string();
        }
        await_aborted_tasks(handles);
    }

    fn start_discovery_internal(&self) -> Result<u16, CoreError> {
        let rt = lan_runtime()?;

        // Enumerate OS interfaces outside `state.lock()`.
        let fresh_ifaces = enumerate_lan_interfaces_native();
        let (bind_host, desired_port, interval_secs, peer_ttl_secs) = {
            let mut st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            if st.udp_listening {
                return Ok(st.bound_discovery_port);
            }
            st.apply_interfaces(fresh_ifaces, false);
            (
                st.bind_host.clone(),
                st.configured_discovery_port,
                st.broadcast_interval_secs,
                st.peer_ttl_secs,
            )
        };

        let listener_sock = rt
            .block_on(async { bind_udp_listener_socket(&bind_host, desired_port) })
            .map_err(|e| {
                if let Ok(mut st) = self.state.lock() {
                    let msg = format!(
                        "Could not bind UDP discovery listen socket on {}:{}: {}",
                        bind_host, desired_port, e
                    );
                    st.last_error = Some(msg.clone());
                    let detail = serde_json::json!({
                        "stage": "udp_discovery_bind",
                        "port": desired_port,
                        "message": msg,
                    })
                    .to_string();
                    st.push_event("transport_error", "", detail, None);
                }
                CoreError::value_err(format!(
                    "Could not bind UDP discovery listen socket on port {}: {}",
                    desired_port, e
                ))
            })?;

        let local_addr = listener_sock
            .local_addr()
            .map_err(|e| CoreError::value_err(format!("UDP local_addr failed: {}", e)))?;
        let actual_port = local_addr.port();

        let (disc_tx, mut disc_rx_listen) = watch::channel(false);
        let mut disc_rx_bcast = disc_tx.subscribe();
        if let Ok(mut slot) = self.discovery_shutdown_tx.lock() {
            *slot = Some(disc_tx);
        }

        if let Ok(mut st) = self.state.lock() {
            st.udp_listening = true;
            st.udp_broadcasting = true;
            st.udp_bind_address = local_addr.to_string();
            st.bound_discovery_port = actual_port;
            st.last_error = None;
            if st.connections.is_empty() {
                st.engine_state = "scanning".to_string();
            }
            let detail = serde_json::json!({
                "bind_address": local_addr.to_string(),
                "port": actual_port,
                "broadcast_targets": st.broadcast_targets,
            })
            .to_string();
            st.push_event("discovery_started", "", detail, None);
        }

        // Spawn UDP discovery receive loop
        let state_listen = Arc::clone(&self.state);
        let listen_handle = rt.spawn(async move {
            let mut buf = vec![0u8; 2048];
            loop {
                tokio::select! {
                    _ = disc_rx_listen.changed() => {
                        if *disc_rx_listen.borrow() {
                            break;
                        }
                    }
                    recv = listener_sock.recv_from(&mut buf) => {
                        match recv {
                            Ok((n, src)) => {
                                if let Ok(mut st) = state_listen.lock() {
                                    st.process_incoming_discovery(&buf[..n], &src.ip().to_string());
                                }
                            }
                            Err(e) => {
                                // Windows WSAEMSGSIZE (10040): datagram larger than receive buffer
                                if e.raw_os_error() == Some(10040) {
                                    if let Ok(mut st) = state_listen.lock() {
                                        st.telemetry.inbound_datagrams += 1;
                                        st.record_rejection(DiscoveryRejectReason::Oversized);
                                    }
                                    continue;
                                }
                                if e.kind() != std::io::ErrorKind::WouldBlock
                                    && e.kind() != std::io::ErrorKind::Interrupted
                                {
                                    if let Ok(mut st) = state_listen.lock() {
                                        st.last_error = Some(format!("UDP discovery recv_from error: {}", e));
                                    }
                                    tokio::time::sleep(Duration::from_millis(50)).await;
                                }
                            }
                        }
                    }
                }
            }
        });

        // Spawn periodic UDP broadcast + stale-peer pruning + interface monitor loop
        let state_bcast = Arc::clone(&self.state);
        let bcast_handle = rt.spawn(async move {
            // Immediate initial beacon
            let _ = transmit_broadcast_round(&state_bcast).await;

            let mut ticks_since_iface_refresh: u32 = 0;
            loop {
                let sleep_secs = state_bcast
                    .lock()
                    .map(|s| s.broadcast_interval_secs)
                    .unwrap_or(interval_secs)
                    .max(0.05);
                tokio::select! {
                    _ = disc_rx_bcast.changed() => {
                        if *disc_rx_bcast.borrow() {
                            break;
                        }
                    }
                    _ = tokio::time::sleep(Duration::from_secs_f64(sleep_secs)) => {
                        ticks_since_iface_refresh = ticks_since_iface_refresh.wrapping_add(1);
                        if ticks_since_iface_refresh.is_multiple_of(3) {
                            if let Ok(ifaces) =
                                tokio::task::spawn_blocking(enumerate_lan_interfaces_native).await
                            {
                                if let Ok(mut st) = state_bcast.lock() {
                                    st.apply_interfaces(ifaces, true);
                                }
                            }
                        }
                        let _ = transmit_broadcast_round(&state_bcast).await;
                        if let Ok(mut st) = state_bcast.lock() {
                            let now = now_unix_seconds();
                            st.prune_stale_peers_locked(peer_ttl_secs, now);
                        }
                    }
                }
            }
        });

        if let Ok(mut tasks) = self.discovery_tasks.lock() {
            tasks.push(listen_handle);
            tasks.push(bcast_handle);
        }

        Ok(actual_port)
    }

    #[allow(clippy::too_many_arguments)]
    pub fn new(
        local_peer_id: &str,
        local_nickname: &str,
        tcp_port: u16,
        discovery_port: u16,
        bind_host: &str,
        max_connections: usize,
        broadcast_interval: f64,
        allow_ephemeral_tcp_fallback: bool,
        allow_loopback_discovery: bool,
        instance_id: &str,
    ) -> Self {
        let resolved_inst = if instance_id.trim().is_empty() {
            generate_instance_id_hex()
        } else {
            instance_id.trim().chars().take(32).collect()
        };
        Self {
            state: Arc::new(Mutex::new(SharedLanState::new(
                local_peer_id.to_string(),
                local_nickname.to_string(),
                tcp_port,
                discovery_port,
                bind_host.to_string(),
                max_connections,
                broadcast_interval,
                allow_ephemeral_tcp_fallback,
                allow_loopback_discovery,
                resolved_inst,
            ))),
            shutdown_tx: Mutex::new(None),
            discovery_shutdown_tx: Mutex::new(None),
            bg_tasks: Mutex::new(Vec::new()),
            peer_tasks: Arc::new(Mutex::new(Vec::new())),
            discovery_tasks: Mutex::new(Vec::new()),
        }
    }

    /// Start the TCP listener and UDP discovery engine inside the native Tokio runtime (pure Rust).
    pub fn start_sync(&self) -> Result<(u16, u16), CoreError> {
        let rt = lan_runtime()?;

        let fresh_ifaces = enumerate_lan_interfaces_native();
        let (bind_host, desired_tcp_port, allow_fallback, read_timeout_secs, max_connections) = {
            let mut st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            if st.is_running {
                return Ok((st.bound_tcp_port, st.bound_discovery_port));
            }
            st.engine_state = "checking".to_string();
            st.last_error = None;
            st.apply_interfaces(fresh_ifaces, false);
            (
                st.bind_host.clone(),
                st.configured_tcp_port,
                st.allow_ephemeral_tcp_fallback,
                st.read_timeout_secs,
                st.max_connections,
            )
        };

        // 1. Bind TCP listener
        let tcp_listener = rt
            .block_on(async {
                let primary = format!("{}:{}", bind_host, desired_tcp_port);
                match TcpListener::bind(&primary).await {
                    Ok(l) => Ok(l),
                    Err(e) if allow_fallback && desired_tcp_port != 0 => {
                        let fallback = format!("{}:0", bind_host);
                        TcpListener::bind(&fallback).await.map_err(|_| e)
                    }
                    Err(e) => Err(e),
                }
            })
            .map_err(|e| {
                if let Ok(mut st) = self.state.lock() {
                    let msg = format!(
                        "Could not bind TCP LAN listener on {}:{}: {}",
                        bind_host, desired_tcp_port, e
                    );
                    st.last_error = Some(msg.clone());
                    st.engine_state = "error".to_string();
                    let detail = serde_json::json!({
                        "stage": "tcp_server_listen",
                        "port": desired_tcp_port,
                        "message": msg,
                    })
                    .to_string();
                    st.push_event("transport_error", "", detail, None);
                }
                CoreError::value_err(format!("LAN TCP listener failed: {}", e))
            })?;

        let tcp_local_addr = tcp_listener
            .local_addr()
            .map_err(|e| CoreError::value_err(format!("TCP local_addr failed: {}", e)))?;
        let bound_tcp_port = tcp_local_addr.port();

        let (shutdown_tx, mut shutdown_rx) = watch::channel(false);
        if let Ok(mut slot) = self.shutdown_tx.lock() {
            *slot = Some(shutdown_tx);
        }

        if let Ok(mut st) = self.state.lock() {
            st.is_running = true;
            st.tcp_listening = true;
            st.tcp_bind_address = tcp_local_addr.to_string();
            st.bound_tcp_port = bound_tcp_port;
        }

        // 2. Spawn TCP accept loop
        let state_accept = Arc::clone(&self.state);
        let peer_tasks_accept = Arc::clone(&self.peer_tasks);
        let shutdown_rx_children = shutdown_rx.clone();
        let accept_handle = rt.spawn(async move {
            loop {
                tokio::select! {
                    _ = shutdown_rx.changed() => {
                        if *shutdown_rx.borrow() {
                            break;
                        }
                    }
                    accepted = tcp_listener.accept() => {
                        let Ok((stream, remote_addr)) = accepted else {
                            tokio::time::sleep(Duration::from_millis(50)).await;
                            continue;
                        };
                        let peer_addr = remote_addr.to_string();
                        let prepared = prepare_peer_connection(
                            stream,
                            peer_addr.clone(),
                            true,
                            None,
                        );

                        let accepted_for_io = if let Ok(mut st) = state_accept.lock() {
                            let mut should_accept = true;
                            if !st.is_running || st.connections.len() >= max_connections {
                                should_accept = false;
                            } else if let Some(existing_addr) = st.find_existing_connection_addr(&peer_addr) {
                                let existing_inbound = st
                                    .connections
                                    .get(&existing_addr)
                                    .map(|e| e.is_inbound)
                                    .unwrap_or(false);
                                if existing_inbound {
                                    should_accept = false;
                                } else {
                                    let remote_id = st
                                        .connections
                                        .get(&existing_addr)
                                        .and_then(|e| e.peer_id.clone())
                                        .or_else(|| {
                                            let ip = normalize_ip_str(&peer_addr);
                                            st.discovered_peers
                                                .values()
                                                .find(|p| p.ip == ip)
                                                .map(|p| p.peer_id.clone())
                                        })
                                        .unwrap_or_else(|| peer_addr.clone());

                                    let keep_outbound = arbitrate_simultaneous_connection(
                                        &st.local_peer_id,
                                        &remote_id,
                                    ) == "keep_outbound";
                                    if keep_outbound {
                                        should_accept = false;
                                    } else if let Some(removed) = st.connections.remove(&existing_addr) {
                                        let _ = removed.cancel_tx.send(true);
                                        st.push_event("peer_disconnected", existing_addr, "{}", None);
                                    }
                                }
                            }

                            if should_accept {
                                let PreparedPeerConnection { entry, io } = prepared;
                                st.connections.insert(peer_addr.clone(), entry);
                                st.telemetry.tcp_connections_accepted += 1;
                                st.engine_state = "connected".to_string();
                                let detail = serde_json::json!({
                                    "address": peer_addr,
                                    "inbound": true,
                                })
                                .to_string();
                                st.push_event("connection_established", peer_addr.clone(), detail, None);
                                Some(io)
                            } else {
                                drop(prepared);
                                None
                            }
                        } else {
                            drop(prepared);
                            None
                        };

                        if let Some(io) = accepted_for_io {
                            spawn_prepared_peer_tasks(
                                Arc::clone(&state_accept),
                                &peer_tasks_accept,
                                io,
                                peer_addr,
                                true,
                                read_timeout_secs,
                                shutdown_rx_children.clone(),
                            );
                        }
                    }
                }
            }
        });

        if let Ok(mut tasks) = self.bg_tasks.lock() {
            tasks.push(accept_handle);
        }

        // 3. Start UDP discovery
        match self.start_discovery_internal() {
            Ok(bound_udp_port) => Ok((bound_tcp_port, bound_udp_port)),
            Err(e) => {
                self.stop_all_internal();
                if let Ok(mut st) = self.state.lock() {
                    st.engine_state = "error".to_string();
                    st.last_error = Some(e.message.clone());
                }
                Err(e)
            }
        }
    }

    pub fn stop_sync(&self) {
        self.stop_all_internal();
    }

    pub fn start_discovery_sync(&self) -> Result<u16, CoreError> {
        self.start_discovery_internal()
    }

    pub fn stop_discovery_sync(&self) {
        self.stop_discovery_internal();
    }

    pub fn update_identity(&self, peer_id: &str, nickname: &str, ssid: &str) {
        if let Ok(mut st) = self.state.lock() {
            let new_pid = peer_id.trim().to_ascii_lowercase();
            if new_pid != st.local_peer_id {
                if !st.local_peer_id.is_empty() {
                    let old = st.local_peer_id.clone();
                    st.previous_peer_ids.insert(old);
                }
                st.discovered_peers.clear();
            }
            st.local_peer_id = new_pid;
            st.local_nickname = nickname.to_string();
            if !ssid.is_empty() {
                st.local_ssid = if ssid.eq_ignore_ascii_case("unavailable") {
                    String::new()
                } else {
                    ssid.to_string()
                };
            }
        }
    }

    pub fn set_broadcast_interval(&self, interval_seconds: f64) {
        if let Ok(mut st) = self.state.lock() {
            st.broadcast_interval_secs = interval_seconds.max(0.05);
        }
    }

    pub fn send_broadcast_now_sync(&self) -> Result<usize, CoreError> {
        let rt = lan_runtime()?;
        Ok(rt.block_on(transmit_broadcast_round(&self.state)))
    }

    pub fn send_beacon_to_sync(
        &self,
        target_ip: &str,
        target_port: u16,
    ) -> Result<bool, CoreError> {
        let dest_str = format!("{}:{}", target_ip.trim(), target_port);
        let dest: SocketAddr = dest_str
            .parse()
            .map_err(|_| CoreError::value_err(format!("Invalid target address: {}", dest_str)))?;
        let rt = lan_runtime()?;
        let (raw, source_ip) = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let tcp_port = if st.bound_tcp_port > 0 {
                st.bound_tcp_port
            } else {
                st.configured_tcp_port
            };
            let bytes = encode_discovery_beacon(
                &st.local_peer_id,
                tcp_port as i64,
                &st.local_nickname,
                &st.instance_id,
                1,
                &st.local_ssid,
                "bitchat",
                "lan",
            )?;
            let src = if dest.ip().is_loopback() {
                Ipv4Addr::UNSPECIFIED
            } else {
                st.selected_ip
                    .parse::<Ipv4Addr>()
                    .unwrap_or(Ipv4Addr::UNSPECIFIED)
            };
            (bytes, src)
        };
        rt.block_on(async move {
            let sock = bind_udp_sender_socket(source_ip)
                .or_else(|_| bind_udp_sender_socket(Ipv4Addr::UNSPECIFIED))
                .map_err(|e| CoreError::value_err(format!("UDP sender bind failed: {}", e)))?;
            sock.send_to(&raw, dest)
                .await
                .map_err(|e| CoreError::value_err(format!("UDP send_to {} failed: {}", dest, e)))?;
            Ok(true)
        })
    }

    pub fn connect_peer_sync(&self, address: &str, timeout_ms: u64) -> Result<String, CoreError> {
        let addr_clean = address.trim().to_string();
        let state = Arc::clone(&self.state);
        let global_rx = self
            .shutdown_tx
            .lock()
            .ok()
            .and_then(|g| g.as_ref().map(|tx| tx.subscribe()));
        let rt = lan_runtime()?;

        let (read_timeout_secs, max_connections, parsed_addr) = {
            let mut st = state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            if !st.is_running {
                return Err(CoreError::value_err(
                    "Connection failed: LAN transport is not running",
                ));
            }

            let (host_part, port_num) = if let Some((h, p)) = addr_clean.split_once(':') {
                let parsed_p = p.parse::<u16>().map_err(|_| {
                    CoreError::value_err(format!(
                        "Invalid peer address '{}' (expected host:port)",
                        addr_clean
                    ))
                })?;
                (h.trim().to_string(), parsed_p)
            } else {
                return Err(CoreError::value_err(format!(
                    "Invalid peer address '{}' (expected host:port)",
                    addr_clean
                )));
            };

            if st.bound_tcp_port > 0
                && port_num == st.bound_tcp_port
                && st.is_local_ip_str(&host_part)
            {
                return Err(CoreError::value_err(format!(
                    "Cannot connect to local listening endpoint: {}",
                    addr_clean
                )));
            }

            if let Some(existing_addr) = st.find_existing_connection_addr(&addr_clean) {
                st.engine_state = "connected".to_string();
                return Ok(existing_addr);
            }

            if st.connections.len() >= st.max_connections {
                return Err(CoreError::value_err("Maximum LAN connection limit reached"));
            }

            let detail = serde_json::json!({ "address": addr_clean }).to_string();
            st.push_event("connection_requested", addr_clean.clone(), detail, None);
            (
                st.read_timeout_secs,
                st.max_connections,
                format!("{}:{}", host_part, port_num),
            )
        };

        let timeout = Duration::from_millis(timeout_ms.max(100));
        let stream = rt
            .block_on(async {
                tokio::time::timeout(timeout, TcpStream::connect(&parsed_addr)).await
            })
            .map_err(|_| {
                if let Ok(mut st) = state.lock() {
                    let detail = serde_json::json!({
                        "address": parsed_addr,
                        "reason": "timeout",
                    })
                    .to_string();
                    st.push_event("connection_failed", parsed_addr.clone(), detail, None);
                }
                CoreError::value_err(format!("TCP connect timed out to {}", parsed_addr))
            })?
            .map_err(|e| {
                if let Ok(mut st) = state.lock() {
                    let detail = serde_json::json!({
                        "address": parsed_addr,
                        "reason": e.to_string(),
                    })
                    .to_string();
                    st.push_event("connection_failed", parsed_addr.clone(), detail, None);
                }
                CoreError::value_err(format!("TCP connect failed to {}: {}", parsed_addr, e))
            })?;

        let shutdown_rx = global_rx.unwrap_or_else(|| {
            let (_tx, rx) = watch::channel(false);
            rx
        });

        let prepared = prepare_peer_connection(stream, parsed_addr.clone(), false, None);

        let io_parts = {
            let mut st = state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            if !st.is_running {
                drop(prepared);
                return Err(CoreError::value_err(
                    "Connection failed: LAN transport is not running",
                ));
            }
            if let Some(existing_addr) = st.find_existing_connection_addr(&parsed_addr) {
                let existing_inbound = st
                    .connections
                    .get(&existing_addr)
                    .map(|e| e.is_inbound)
                    .unwrap_or(false);
                if !existing_inbound {
                    drop(prepared);
                    st.engine_state = "connected".to_string();
                    return Ok(existing_addr);
                }
                let remote_id = st
                    .connections
                    .get(&existing_addr)
                    .and_then(|e| e.peer_id.clone())
                    .or_else(|| {
                        st.discovered_peers
                            .get(&parsed_addr)
                            .map(|p| p.peer_id.clone())
                    })
                    .unwrap_or_else(|| parsed_addr.clone());
                let keep_outbound =
                    arbitrate_simultaneous_connection(&st.local_peer_id, &remote_id)
                        == "keep_outbound";
                if !keep_outbound {
                    drop(prepared);
                    st.engine_state = "connected".to_string();
                    return Ok(existing_addr);
                }
                if let Some(removed) = st.connections.remove(&existing_addr) {
                    let _ = removed.cancel_tx.send(true);
                    st.push_event("peer_disconnected", existing_addr, "{}", None);
                }
            }
            if st.connections.len() >= max_connections {
                drop(prepared);
                return Err(CoreError::value_err("Maximum LAN connection limit reached"));
            }

            let PreparedPeerConnection { mut entry, io } = prepared;
            if let Some(disc) = st.discovered_peers.get(&parsed_addr) {
                entry.peer_id = Some(disc.peer_id.clone());
            }
            st.connections.insert(parsed_addr.clone(), entry);
            st.telemetry.tcp_connections_initiated += 1;
            st.engine_state = "connected".to_string();
            let detail = serde_json::json!({
                "address": parsed_addr,
                "inbound": false,
            })
            .to_string();
            st.push_event("connection_established", parsed_addr.clone(), detail, None);
            io
        };

        let _rt_guard = rt.enter();
        spawn_prepared_peer_tasks(
            Arc::clone(&state),
            &self.peer_tasks,
            io_parts,
            parsed_addr.clone(),
            false,
            read_timeout_secs,
            shutdown_rx,
        );

        Ok(parsed_addr)
    }

    pub fn disconnect_peer_sync(&self, address: &str) -> bool {
        let addr = address.trim().to_string();
        if let Ok(mut st) = self.state.lock() {
            let resolved = st.find_existing_connection_addr(&addr).unwrap_or(addr);
            if let Some(entry) = st.connections.remove(&resolved) {
                let _ = entry.cancel_tx.send(true);
                if st.connections.is_empty() && st.is_running {
                    st.engine_state = if st.udp_listening {
                        "scanning".to_string()
                    } else {
                        "ready".to_string()
                    };
                }
                st.push_event("peer_disconnected", resolved, "{}", None);
                return true;
            }
        }
        false
    }

    /// Attempt a non-blocking bounded enqueue of `payload` to `address`.
    ///
    /// Returns `Ok(true)` if enqueued immediately, `Ok(false)` if the bounded
    /// per-connection write queue is temporarily full (caller should fall back
    /// to blocking `send_payload_sync` on a worker thread), or `Err(...)` if
    /// disconnected/oversized.
    pub fn try_send_payload_sync(&self, address: &str, payload: &[u8]) -> Result<bool, CoreError> {
        if payload.len() > MAX_FRAME_SIZE {
            return Err(CoreError::framing(format!(
                "Payload length {} exceeds maximum frame size {}",
                payload.len(),
                MAX_FRAME_SIZE
            )));
        }
        let addr = address.trim().to_string();
        let bytes = payload.to_vec();
        let tx = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let resolved = st.find_existing_connection_addr(&addr).ok_or_else(|| {
                CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
            })?;
            st.connections
                .get(&resolved)
                .map(|e| e.writer_tx.clone())
                .ok_or_else(|| {
                    CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
                })?
        };
        match tx.try_send(bytes) {
            Ok(()) => Ok(true),
            Err(mpsc::error::TrySendError::Full(_)) => Ok(false),
            Err(mpsc::error::TrySendError::Closed(_)) => {
                Err(CoreError::framing("TCP connection closed"))
            }
        }
    }

    pub fn send_payload_sync(&self, address: &str, payload: &[u8]) -> Result<(), CoreError> {
        if payload.len() > MAX_FRAME_SIZE {
            return Err(CoreError::framing(format!(
                "Payload length {} exceeds maximum frame size {}",
                payload.len(),
                MAX_FRAME_SIZE
            )));
        }
        let addr = address.trim().to_string();
        let bytes = payload.to_vec();
        let tx = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let resolved = st.find_existing_connection_addr(&addr).ok_or_else(|| {
                CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
            })?;
            st.connections
                .get(&resolved)
                .map(|e| e.writer_tx.clone())
                .ok_or_else(|| {
                    CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
                })?
        };
        // Fast path: non-blocking bounded enqueue avoids Tokio rt.block_on overhead.
        let bytes = match tx.try_send(bytes) {
            Ok(()) => return Ok(()),
            Err(mpsc::error::TrySendError::Full(returned)) => returned,
            Err(mpsc::error::TrySendError::Closed(_)) => {
                return Err(CoreError::framing("TCP connection closed"));
            }
        };
        let rt = lan_runtime()?;
        rt.block_on(async move {
            tokio::time::timeout(Duration::from_secs(5), tx.send(bytes))
                .await
                .map_err(|_| CoreError::framing("TCP send queue timed out"))?
                .map_err(|_| CoreError::framing("TCP connection closed"))
        })
    }

    pub fn broadcast_payload_sync(
        &self,
        payload: &[u8],
        exclude_address: Option<&str>,
    ) -> Result<usize, CoreError> {
        if payload.len() > MAX_FRAME_SIZE {
            return Err(CoreError::framing(format!(
                "Payload length {} exceeds maximum frame size {}",
                payload.len(),
                MAX_FRAME_SIZE
            )));
        }
        let exclude = exclude_address.map(|s| s.trim().to_string());
        let senders: Vec<mpsc::Sender<Vec<u8>>> = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let exclude_resolved = exclude
                .as_deref()
                .and_then(|ex| st.find_existing_connection_addr(ex));
            let mut seen_peers: HashSet<String> = HashSet::new();
            let mut out = Vec::new();
            for (addr, entry) in &st.connections {
                if let Some(ref ex) = exclude {
                    if addr == ex || &entry.address == ex {
                        continue;
                    }
                }
                if let Some(ref ex_res) = exclude_resolved {
                    if addr == ex_res {
                        continue;
                    }
                }
                let dedup_key = entry
                    .peer_id
                    .as_ref()
                    .map(|p| format!("peer:{}", p))
                    .unwrap_or_else(|| format!("addr:{}", addr));
                if seen_peers.insert(dedup_key) {
                    out.push(entry.writer_tx.clone());
                }
            }
            out
        };

        let mut ok = 0usize;
        for tx in senders {
            if tx.try_send(payload.to_vec()).is_ok() {
                ok += 1;
            }
        }
        Ok(ok)
    }

    pub fn drain_events_rust(&self, max_events: usize) -> Vec<LanRuntimeEvent> {
        let mut out = Vec::new();
        if let Ok(mut st) = self.state.lock() {
            let cap = max_events.clamp(1, MAX_LAN_EVENTS);
            while out.len() < cap {
                if let Some(ev) = st.events.pop_front() {
                    out.push(ev);
                } else {
                    break;
                }
            }
        }
        out
    }

    pub fn prune_stale_peers(&self, max_age: f64) -> Vec<String> {
        if let Ok(mut st) = self.state.lock() {
            let now = now_unix_seconds();
            return st.prune_stale_peers_locked(max_age, now);
        }
        Vec::new()
    }

    pub fn clear_discovered_peers(&self) {
        if let Ok(mut st) = self.state.lock() {
            st.discovered_peers.clear();
        }
    }

    pub fn refresh_interfaces_sync(&self) {
        let fresh_ifaces = enumerate_lan_interfaces_native();
        if let Ok(mut st) = self.state.lock() {
            st.apply_interfaces(fresh_ifaces, true);
        }
    }

    pub fn inject_discovery_datagram(&self, data: &[u8], sender_ip: &str) {
        if let Ok(mut st) = self.state.lock() {
            st.process_incoming_discovery(data, sender_ip);
        }
    }

    pub fn is_running(&self) -> bool {
        self.state.lock().map(|s| s.is_running).unwrap_or(false)
    }

    pub fn is_tcp_listening(&self) -> bool {
        self.state.lock().map(|s| s.tcp_listening).unwrap_or(false)
    }

    pub fn is_udp_listening(&self) -> bool {
        self.state.lock().map(|s| s.udp_listening).unwrap_or(false)
    }

    pub fn is_udp_broadcasting(&self) -> bool {
        self.state
            .lock()
            .map(|s| s.udp_broadcasting)
            .unwrap_or(false)
    }

    pub fn bound_tcp_port(&self) -> u16 {
        self.state.lock().map(|s| s.bound_tcp_port).unwrap_or(0)
    }

    pub fn bound_discovery_port(&self) -> u16 {
        self.state
            .lock()
            .map(|s| s.bound_discovery_port)
            .unwrap_or(0)
    }

    pub fn connected_peers(&self) -> Vec<String> {
        self.state
            .lock()
            .map(|s| s.connections.keys().cloned().collect())
            .unwrap_or_default()
    }

    pub fn is_inbound_connection(&self, address: &str) -> bool {
        self.state
            .lock()
            .ok()
            .and_then(|s| s.connections.get(address).map(|e| e.is_inbound))
            .unwrap_or(false)
    }

    pub fn discovered_peers_list(&self) -> Vec<NativeLanPeer> {
        self.state
            .lock()
            .map(|s| s.discovered_peers.values().cloned().collect())
            .unwrap_or_default()
    }

    pub fn telemetry_snapshot(&self) -> LanTelemetrySnapshot {
        let Ok(st) = self.state.lock() else {
            return LanTelemetrySnapshot {
                is_running: false,
                engine_state: "error".to_string(),
                status_summary: "LAN: State Lock Poisoned".to_string(),
                last_error: Some("LAN state lock poisoned".to_string()),
                tcp_listener_active: false,
                tcp_bind_address: String::new(),
                listening_port: 0,
                udp_listener_active: false,
                udp_broadcasting_active: false,
                udp_bind_address: String::new(),
                discovery_port: 0,
                selected_interface: "Unavailable".to_string(),
                selected_interface_description: "Unavailable".to_string(),
                selected_ip: String::new(),
                selected_prefix_len: None,
                selected_reason: "error".to_string(),
                broadcast_targets: Vec::new(),
                outbound_beacons_sent: 0,
                outbound_sends_succeeded: 0,
                outbound_sends_failed: 0,
                last_send_error: None,
                inbound_datagrams: 0,
                valid_discovery_packets: 0,
                invalid_or_rejected_packets: 0,
                discovered_peers_count: 0,
                connected_peers_count: 0,
                tcp_frames_received: 0,
                tcp_frames_sent: 0,
            };
        };
        LanTelemetrySnapshot {
            is_running: st.is_running,
            engine_state: st.engine_state.clone(),
            status_summary: st.honest_status_label(),
            last_error: st.last_error.clone(),
            tcp_listener_active: st.tcp_listening,
            tcp_bind_address: st.tcp_bind_address.clone(),
            listening_port: st.bound_tcp_port,
            udp_listener_active: st.udp_listening,
            udp_broadcasting_active: st.udp_broadcasting,
            udp_bind_address: st.udp_bind_address.clone(),
            discovery_port: st.bound_discovery_port,
            selected_interface: st.selected_interface_name.clone(),
            selected_interface_description: st.selected_interface_description.clone(),
            selected_ip: st.selected_ip.clone(),
            selected_prefix_len: st.selected_prefix_len,
            selected_reason: st.selected_reason.clone(),
            broadcast_targets: st.broadcast_targets.clone(),
            outbound_beacons_sent: st.telemetry.outbound_beacons_sent,
            outbound_sends_succeeded: st.telemetry.outbound_sends_succeeded,
            outbound_sends_failed: st.telemetry.outbound_sends_failed,
            last_send_error: st.telemetry.last_send_error.clone(),
            inbound_datagrams: st.telemetry.inbound_datagrams,
            valid_discovery_packets: st.telemetry.valid_discovery_packets,
            invalid_or_rejected_packets: st.telemetry.invalid_or_rejected_packets,
            discovered_peers_count: st.discovered_peers.len(),
            connected_peers_count: st.connections.len(),
            tcp_frames_received: st.telemetry.tcp_frames_received,
            tcp_frames_sent: st.telemetry.tcp_frames_sent,
        }
    }
}

impl Drop for NativeLanTransportManager {
    fn drop(&mut self) {
        self.stop_all_internal();
    }
}

#[cfg(test)]
impl NativeLanTransportManager {
    pub(crate) fn start_discovery_for_test(&self) -> Result<u16, CoreError> {
        if let Ok(mut st) = self.state.lock() {
            st.is_running = true;
            st.bound_tcp_port = 41235;
        }
        self.start_discovery_internal()
    }

    pub(crate) fn stop_for_test(&self) {
        self.stop_all_internal();
    }

    pub(crate) fn status_label_for_test(&self) -> String {
        self.state
            .lock()
            .map(|s| s.honest_status_label())
            .unwrap_or_default()
    }

    pub(crate) fn set_active_udp_without_peers_for_test(&self) {
        if let Ok(mut st) = self.state.lock() {
            st.is_running = true;
            st.udp_listening = true;
            st.udp_broadcasting = true;
            st.discovered_peers.clear();
            st.connections.clear();
            st.telemetry.outbound_sends_succeeded = 0;
        }
    }

    pub(crate) fn record_failed_send_for_test(&self) {
        if let Ok(mut st) = self.state.lock() {
            st.telemetry.outbound_beacons_sent += 1;
            st.telemetry.outbound_sends_failed += 1;
        }
    }

    pub(crate) fn snapshot_counts_for_test(&self) -> (usize, usize, u64) {
        self.state
            .lock()
            .map(|s| {
                (
                    s.discovered_peers.len(),
                    s.events.len(),
                    s.telemetry.dropped_events,
                )
            })
            .unwrap_or((0, 0, 0))
    }
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeLanTransportManager {
    #[new]
    #[pyo3(signature = (
        local_peer_id,
        local_nickname="Anonymous",
        tcp_port=DEFAULT_TCP_PORT,
        discovery_port=DEFAULT_DISCOVERY_PORT,
        bind_host="0.0.0.0",
        max_connections=DEFAULT_MAX_CONNECTIONS,
        broadcast_interval=DEFAULT_BROADCAST_INTERVAL_SECS,
        allow_ephemeral_tcp_fallback=true,
        allow_loopback_discovery=false,
        instance_id=""
    ))]
    #[allow(clippy::too_many_arguments)]
    pub fn py_new(
        local_peer_id: &str,
        local_nickname: &str,
        tcp_port: u16,
        discovery_port: u16,
        bind_host: &str,
        max_connections: usize,
        broadcast_interval: f64,
        allow_ephemeral_tcp_fallback: bool,
        allow_loopback_discovery: bool,
        instance_id: &str,
    ) -> Self {
        Self::new(
            local_peer_id,
            local_nickname,
            tcp_port,
            discovery_port,
            bind_host,
            max_connections,
            broadcast_interval,
            allow_ephemeral_tcp_fallback,
            allow_loopback_discovery,
            instance_id,
        )
    }

    /// Start the TCP listener and UDP discovery engine inside the native Tokio runtime.
    pub fn start(&self, py: Python<'_>) -> PyResult<(u16, u16)> {
        py.detach(|| self.start_sync()).map_err(Into::into)
    }

    /// Stop discovery, TCP listener, and all active peer connections cleanly.
    pub fn stop(&self, py: Python<'_>) {
        py.detach(|| self.stop_sync());
    }

    /// Start UDP discovery if currently stopped.
    pub fn start_discovery(&self, py: Python<'_>) -> PyResult<u16> {
        py.detach(|| self.start_discovery_sync())
            .map_err(Into::into)
    }

    /// Stop UDP discovery without tearing down the TCP listener.
    pub fn stop_discovery(&self, py: Python<'_>) {
        py.detach(|| self.stop_discovery_sync());
    }

    /// Update local peer identity metadata advertised in outgoing beacons.
    #[pyo3(name = "update_identity", signature = (peer_id, nickname, ssid=""))]
    pub fn py_update_identity(&self, peer_id: &str, nickname: &str, ssid: &str) {
        self.update_identity(peer_id, nickname, ssid);
    }

    /// Adjust the periodic UDP broadcast interval in seconds.
    #[pyo3(name = "set_broadcast_interval")]
    pub fn py_set_broadcast_interval(&self, interval_seconds: f64) {
        self.set_broadcast_interval(interval_seconds);
    }

    /// Trigger an immediate per-interface UDP discovery broadcast round.
    pub fn send_broadcast_now(&self, py: Python<'_>) -> PyResult<usize> {
        py.detach(|| self.send_broadcast_now_sync())
            .map_err(Into::into)
    }

    /// Send a single discovery beacon directly to `(target_ip, target_port)` using
    /// the native Tokio UDP sender (useful for direct unicast discovery & tests).
    pub fn send_beacon_to(
        &self,
        py: Python<'_>,
        target_ip: &str,
        target_port: u16,
    ) -> PyResult<bool> {
        py.detach(|| self.send_beacon_to_sync(target_ip, target_port))
            .map_err(Into::into)
    }

    /// Establish an outbound framed TCP connection to `address` (`"ip:port"`).
    #[pyo3(signature = (address, timeout_ms=10000))]
    pub fn connect_peer(&self, py: Python<'_>, address: &str, timeout_ms: u64) -> PyResult<String> {
        py.detach(|| self.connect_peer_sync(address, timeout_ms))
            .map_err(Into::into)
    }

    /// Disconnect an active TCP peer connection cleanly.
    pub fn disconnect_peer(&self, py: Python<'_>, address: &str) -> bool {
        py.detach(|| self.disconnect_peer_sync(address))
    }

    /// Non-blocking bounded enqueue of an encoded BitChat packet payload.
    /// Returns `True` if enqueued immediately, `False` if the peer write queue is full.
    pub fn try_send_payload(&self, address: &str, payload: &[u8]) -> PyResult<bool> {
        self.try_send_payload_sync(address, payload)
            .map_err(Into::into)
    }

    /// Send an already-encoded BitChat packet payload over an active TCP connection.
    pub fn send_payload(&self, py: Python<'_>, address: &str, payload: &[u8]) -> PyResult<()> {
        py.detach(|| self.send_payload_sync(address, payload))
            .map_err(Into::into)
    }

    /// Broadcast an encoded BitChat packet payload to all active connected peers,
    /// optionally excluding `exclude_address`.
    #[pyo3(signature = (payload, exclude_address=None))]
    pub fn broadcast_payload(
        &self,
        py: Python<'_>,
        payload: &[u8],
        exclude_address: Option<&str>,
    ) -> PyResult<usize> {
        py.detach(|| self.broadcast_payload_sync(payload, exclude_address))
            .map_err(Into::into)
    }

    /// Drain up to `max_events` queued native LAN events without blocking.
    ///
    /// Returns list of `(event_type, peer_address, detail_json, payload_bytes | None)`.
    #[pyo3(signature = (max_events=128))]
    pub fn drain_events(
        &self,
        py: Python<'_>,
        max_events: usize,
    ) -> PyResult<Vec<PyLanEventTuple>> {
        let raw_events = py.detach(|| self.drain_events_rust(max_events));
        let mut py_events = Vec::with_capacity(raw_events.len());
        for ev in raw_events {
            let payload_obj = ev.payload.map(|b| PyBytes::new(py, &b).unbind());
            py_events.push((ev.event_type, ev.peer_address, ev.detail_json, payload_obj));
        }
        Ok(py_events)
    }

    /// Prune stale discovered peers older than `max_age` seconds.
    #[pyo3(name = "prune_stale_peers", signature = (max_age=DEFAULT_PEER_TTL_SECS))]
    pub fn py_prune_stale_peers(&self, max_age: f64) -> Vec<String> {
        self.prune_stale_peers(max_age)
    }

    /// Clear discovered peer cache.
    #[pyo3(name = "clear_discovered_peers")]
    pub fn py_clear_discovered_peers(&self) {
        self.clear_discovered_peers();
    }

    /// Refresh OS interface enumeration immediately.
    pub fn refresh_interfaces(&self, py: Python<'_>) {
        py.detach(|| self.refresh_interfaces_sync());
    }

    /// Process a raw UDP discovery datagram directly (for unit/security testing).
    #[pyo3(name = "inject_discovery_datagram")]
    pub fn py_inject_discovery_datagram(&self, data: &[u8], sender_ip: &str) {
        self.inject_discovery_datagram(data, sender_ip);
    }

    #[pyo3(name = "is_running")]
    pub fn py_is_running(&self) -> bool {
        self.is_running()
    }

    #[pyo3(name = "is_tcp_listening")]
    pub fn py_is_tcp_listening(&self) -> bool {
        self.is_tcp_listening()
    }

    #[pyo3(name = "is_udp_listening")]
    pub fn py_is_udp_listening(&self) -> bool {
        self.is_udp_listening()
    }

    #[pyo3(name = "is_udp_broadcasting")]
    pub fn py_is_udp_broadcasting(&self) -> bool {
        self.is_udp_broadcasting()
    }

    #[pyo3(name = "bound_tcp_port")]
    pub fn py_bound_tcp_port(&self) -> u16 {
        self.bound_tcp_port()
    }

    #[pyo3(name = "bound_discovery_port")]
    pub fn py_bound_discovery_port(&self) -> u16 {
        self.bound_discovery_port()
    }

    #[pyo3(name = "connected_peers")]
    pub fn py_connected_peers(&self) -> Vec<String> {
        self.connected_peers()
    }

    #[pyo3(name = "is_inbound_connection")]
    pub fn py_is_inbound_connection(&self, address: &str) -> bool {
        self.is_inbound_connection(address)
    }

    pub fn discovered_peers(&self, py: Python<'_>) -> PyResult<Py<PyList>> {
        let peers = self.discovered_peers_list();
        let list = PyList::empty(py);
        for p in peers {
            let d = PyDict::new(py);
            d.set_item("address", &p.address)?;
            d.set_item("ip", &p.ip)?;
            d.set_item("port", p.port)?;
            d.set_item("peer_id", &p.peer_id)?;
            d.set_item("nickname", &p.nickname)?;
            d.set_item("ssid", &p.ssid)?;
            d.set_item("instance_id", &p.instance_id)?;
            d.set_item("last_seen", p.last_seen)?;
            list.append(d)?;
        }
        Ok(list.unbind())
    }

    /// Return comprehensive real-time LAN transport telemetry as a Python dictionary.
    pub fn get_telemetry(&self, py: Python<'_>) -> PyResult<Py<PyDict>> {
        let d = PyDict::new(py);
        let st = self
            .state
            .lock()
            .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;

        d.set_item("runtime", "rust_tokio")?;
        d.set_item("is_running", st.is_running)?;
        d.set_item("engine_state", &st.engine_state)?;
        d.set_item("status_summary", st.honest_status_label())?;
        d.set_item("last_error", st.last_error.as_deref())?;

        d.set_item("tcp_listener_active", st.tcp_listening)?;
        d.set_item("tcp_bind_address", &st.tcp_bind_address)?;
        d.set_item("listening_port", st.bound_tcp_port)?;

        d.set_item("udp_listener_active", st.udp_listening)?;
        d.set_item("udp_broadcasting_active", st.udp_broadcasting)?;
        d.set_item("udp_bind_address", &st.udp_bind_address)?;
        d.set_item("discovery_port", st.bound_discovery_port)?;

        d.set_item("selected_interface", &st.selected_interface_name)?;
        d.set_item(
            "selected_interface_description",
            &st.selected_interface_description,
        )?;
        d.set_item("selected_ip", &st.selected_ip)?;
        d.set_item("selected_prefix_len", st.selected_prefix_len)?;
        d.set_item("selected_reason", &st.selected_reason)?;
        d.set_item("broadcast_targets", &st.broadcast_targets)?;

        d.set_item("outbound_beacons_sent", st.telemetry.outbound_beacons_sent)?;
        d.set_item(
            "outbound_sends_succeeded",
            st.telemetry.outbound_sends_succeeded,
        )?;
        d.set_item("outbound_sends_failed", st.telemetry.outbound_sends_failed)?;
        d.set_item("last_send_error", st.telemetry.last_send_error.as_deref())?;
        d.set_item(
            "last_successful_beacon_at",
            st.telemetry.last_successful_beacon_at,
        )?;

        d.set_item("inbound_datagrams", st.telemetry.inbound_datagrams)?;
        d.set_item(
            "valid_discovery_packets",
            st.telemetry.valid_discovery_packets,
        )?;
        d.set_item(
            "invalid_or_rejected_packets",
            st.telemetry.invalid_or_rejected_packets,
        )?;
        d.set_item("self_beacons_ignored", st.telemetry.self_beacons_ignored)?;
        d.set_item("rate_limit_events", st.telemetry.rate_limit_events)?;
        d.set_item("dropped_events", st.telemetry.dropped_events)?;

        let rej_dict = PyDict::new(py);
        for (reason, count) in &st.telemetry.rejection_reasons {
            rej_dict.set_item(reason, *count)?;
        }
        d.set_item("rejection_reasons", rej_dict)?;

        d.set_item("discovered_peers_count", st.discovered_peers.len())?;
        d.set_item("connected_peers_count", st.connections.len())?;
        d.set_item(
            "last_peer_discovery_at",
            st.telemetry.last_peer_discovery_at,
        )?;

        d.set_item(
            "tcp_connections_accepted",
            st.telemetry.tcp_connections_accepted,
        )?;
        d.set_item(
            "tcp_connections_initiated",
            st.telemetry.tcp_connections_initiated,
        )?;
        d.set_item("tcp_frames_received", st.telemetry.tcp_frames_received)?;
        d.set_item("tcp_frames_sent", st.telemetry.tcp_frames_sent)?;
        d.set_item("tcp_framing_errors", st.telemetry.tcp_framing_errors)?;

        Ok(d.unbind())
    }

    /// Return structured diagnostic summary dictionary.
    pub fn get_diagnostics(&self, py: Python<'_>) -> PyResult<Py<PyDict>> {
        self.get_telemetry(py)
    }
}

// ---------------------------------------------------------------------------
// Backwards-compatible Tokio single-operation helpers (using shared runtime!)
// ---------------------------------------------------------------------------

/// Asynchronously send a length-framed BitChat packet to a TCP endpoint using
/// the shared Tokio runtime.
#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (host, port, payload, timeout_ms=5000))]
pub fn tokio_send_framed_packet(
    py: Python<'_>,
    host: &str,
    port: u16,
    payload: &[u8],
    timeout_ms: u64,
) -> PyResult<()> {
    let frame = encode_frame_vec(payload, MAX_FRAME_SIZE)?;
    let addr_str = format!("{}:{}", host, port);
    let timeout = Duration::from_millis(timeout_ms.max(100));

    py.detach(|| {
        let rt = lan_runtime()?;
        rt.block_on(async move {
            let mut stream = tokio::time::timeout(timeout, TcpStream::connect(&addr_str))
                .await
                .map_err(|_| CoreError::framing(format!("TCP connect timed out to {}", addr_str)))?
                .map_err(|e| {
                    CoreError::framing(format!("TCP connect failed to {}: {}", addr_str, e))
                })?;

            configure_tcp_socket_options(&stream);
            tokio::time::timeout(timeout, stream.write_all(&frame))
                .await
                .map_err(|_| CoreError::framing("TCP write timed out"))?
                .map_err(|e| CoreError::framing(format!("TCP write failed: {}", e)))?;
            let _ = tokio::time::timeout(timeout, stream.flush()).await;
            Ok::<(), CoreError>(())
        })
    })?;

    Ok(())
}

/// Asynchronously broadcast a UDP discovery payload to multiple target addresses
/// using the shared Tokio runtime.
#[cfg(feature = "python")]
#[pyfunction]
pub fn tokio_udp_broadcast_beacon(
    py: Python<'_>,
    payload: &[u8],
    targets: Vec<String>,
    port: u16,
) -> PyResult<usize> {
    let data = payload.to_vec();
    let count = py.detach(|| {
        let rt = lan_runtime()?;
        rt.block_on(async move {
            let sock = bind_udp_sender_socket(Ipv4Addr::UNSPECIFIED)
                .map_err(|e| CoreError::value_err(format!("UDP bind failed: {}", e)))?;
            let mut sent = 0usize;
            for target in targets {
                let dest = format!("{}:{}", target, port);
                if let Ok(addr) = dest.parse::<SocketAddr>() {
                    if sock.send_to(&data, addr).await.is_ok() {
                        sent += 1;
                    }
                }
            }
            Ok::<usize, CoreError>(sent)
        })
    })?;
    Ok(count)
}

/// Read a single `BC\x01\x00`-framed packet from an async Tokio TcpStream.
pub async fn tokio_read_single_frame(
    stream: &mut TcpStream,
    timeout: Duration,
) -> Result<Vec<u8>, CoreError> {
    let mut header = [0u8; HEADER_SIZE];
    tokio::time::timeout(timeout, stream.read_exact(&mut header))
        .await
        .map_err(|_| CoreError::framing("TCP frame header read timed out"))?
        .map_err(|e| CoreError::framing(format!("TCP frame header read error: {}", e)))?;

    if header[0..4] != FRAME_MAGIC {
        return Err(CoreError::framing("Invalid stream framing magic"));
    }
    let length = u32::from_be_bytes([header[4], header[5], header[6], header[7]]) as usize;
    if length > MAX_FRAME_SIZE {
        return Err(CoreError::framing(format!(
            "Frame payload length {} exceeds maximum",
            length
        )));
    }
    let mut body = vec![0u8; length];
    tokio::time::timeout(timeout, stream.read_exact(&mut body))
        .await
        .map_err(|_| CoreError::framing("TCP frame body read timed out"))?
        .map_err(|e| CoreError::framing(format!("TCP frame body read error: {}", e)))?;
    Ok(body)
}
