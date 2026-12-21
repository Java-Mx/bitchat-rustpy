//! Single authoritative native Rust/Tokio LAN Transport & Discovery Manager.
//!
//! Owns the full active LAN networking lifecycle across Windows, Linux, and macOS:
//! - Single shared multi-thread Tokio runtime (never created per operation)
//! - Platform-correct UDP discovery listener (`0.0.0.0:41234` default)
//! - Per-interface bound UDP broadcast sender using actual OS subnet prefixes
//! - Async Tokio TCP listener (`0.0.0.0:41235` default) & framed peer connections
//! - Deterministic simultaneous connection arbitration, connection/frame caps,
//!   timeouts, bounded event queue, and real-time runtime telemetry.

use serde::{Deserialize, Serialize};
use socket2::{Domain, Protocol, SockAddr, SockRef, Socket, TcpKeepalive, Type};
use std::collections::{HashMap, HashSet, VecDeque};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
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
pub const DEFAULT_MAX_CONNECTIONS: usize = 32;
pub const MAX_DISCOVERED_PEERS: usize = 256;
pub const MAX_LAN_EVENTS: usize = 1024;
pub const DEFAULT_BROADCAST_INTERVAL_SECS: f64 = 3.0;
pub const DEFAULT_PEER_TTL_SECS: f64 = 30.0;
pub const DEFAULT_READ_TIMEOUT_SECS: f64 = 120.0;
pub const DEFAULT_WRITE_TIMEOUT_SECS: f64 = 5.0;
pub const CONNECTION_WRITE_QUEUE_CAP: usize = 64;

/// Authoritative, unambiguous lifecycle phase of the native LAN transport.
///
/// Separates disabled/stopped states, socket startup, passive listening,
/// discovery-only scanning (0 peers), active peer connections (≥1 peer), and
/// startup/bind error states so UI and telemetry never report LAN as "active"
/// when disabled, stopped, failed, or merely scanning with 0 connected peers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub enum LanTransportPhase {
    /// LAN transport is disabled (not selected, offline, or BLE active).
    #[default]
    Disabled,
    /// LAN transport was explicitly stopped or shut down.
    Stopped,
    /// LAN sockets/listeners are currently starting.
    Starting,
    /// TCP listener is bound and accepting connections, discovery is off, 0 connected peers.
    Listening,
    /// TCP listener and UDP discovery are running/scanning, but 0 peers are connected.
    DiscoveryOnly,
    /// At least one active LAN TCP peer connection is established.
    Connected,
    /// Startup or socket bind failed; transport is not running.
    Error,
}

impl LanTransportPhase {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Disabled => "disabled",
            Self::Stopped => "stopped",
            Self::Starting => "starting",
            Self::Listening => "listening",
            Self::DiscoveryOnly => "discovery_only",
            Self::Connected => "connected",
            Self::Error => "error",
        }
    }

    /// True ONLY when at least one peer is actively connected over LAN.
    pub const fn is_active_connection(self) -> bool {
        matches!(self, Self::Connected)
    }

    /// True when the LAN transport engine is running (listening, discovering, or connected).
    pub const fn is_running_transport(self) -> bool {
        matches!(
            self,
            Self::Listening | Self::DiscoveryOnly | Self::Connected
        )
    }
}

/// Pure-Rust real-time LAN transport telemetry snapshot.
#[derive(Debug, Clone, Default)]
pub struct LanTelemetrySnapshot {
    pub is_running: bool,
    pub phase: LanTransportPhase,
    pub has_connected_peers: bool,
    pub has_usable_physical_interface: bool,
    pub is_discovery_running: bool,
    pub is_active_connection: bool,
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

pub fn lan_runtime() -> Result<&'static Runtime, CoreError> {
    crate::runtime::shared_runtime()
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
    // Keep probes aggressive enough to detect half-open peer drops on Wi-Fi / LAN
    // loss within seconds instead of leaving stale TCP sockets alive for minutes.
    let keepalive = TcpKeepalive::new()
        .with_time(Duration::from_secs(10))
        .with_interval(Duration::from_secs(3));
    let _ = sock_ref.set_tcp_keepalive(&keepalive);
}

#[cfg(unix)]
fn set_socket_cloexec(sock: &Socket) -> Result<(), std::io::Error> {
    use std::os::unix::io::AsRawFd;
    let fd = sock.as_raw_fd();
    // Prevent child processes from inheriting UDP socket descriptors and keeping
    // ports bound (EADDRINUSE) after close().
    let flags = unsafe { libc::fcntl(fd, libc::F_GETFD) };
    if flags < 0 {
        return Err(std::io::Error::last_os_error());
    }
    let rc = unsafe { libc::fcntl(fd, libc::F_SETFD, flags | libc::FD_CLOEXEC) };
    if rc < 0 {
        return Err(std::io::Error::last_os_error());
    }
    Ok(())
}

/// Create a platform-correct UDP discovery listener socket.
///
/// - On Windows: sets `SO_EXCLUSIVEADDRUSE` (and does NOT set `SO_REUSEADDR`)
///   so bind conflicts are detected truthfully and another process cannot
///   silently hijack port `41234`.
/// - On macOS (XNU/BSD): sets `SO_REUSEADDR = true` and `SO_REUSEPORT = false`
///   so rapid close-and-rebind restarts succeed deterministically while XNU
///   finishes PCB teardown, yet concurrent active binds to the exact same
///   `(addr, port)` are still rejected with `EADDRINUSE`.
/// - On Linux and other Unix platforms: sets `SO_REUSEADDR = false` so bind
///   conflicts are consistently detected across all platforms.
fn bind_udp_listener_socket(bind_host: &str, port: u16) -> Result<UdpSocket, std::io::Error> {
    let ip: Ipv4Addr = bind_host.parse().unwrap_or(Ipv4Addr::UNSPECIFIED);
    let addr = SocketAddr::new(IpAddr::V4(ip), port);

    let sock = {
        #[cfg(target_os = "macos")]
        let _fd_guard = crate::runtime::macos_fd_creation_guard();
        let s = Socket::new(Domain::IPV4, Type::DGRAM, Some(Protocol::UDP))?;
        #[cfg(unix)]
        set_socket_cloexec(&s)?;
        s
    };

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

    #[cfg(target_os = "macos")]
    {
        sock.set_reuse_address(true)?;
        sock.set_reuse_port(false)?;
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        sock.set_reuse_address(false)?;
    }

    sock.set_broadcast(true)?;
    sock.set_nonblocking(true)?;
    sock.bind(&SockAddr::from(addr))?;

    let std_sock: std::net::UdpSocket = sock.into();
    UdpSocket::from_std(std_sock)
}

/// Create a platform-correct TCP LAN listener socket with deterministic
/// `FD_CLOEXEC` protection on macOS so concurrent subprocesses cannot inherit
/// the listening descriptor and trigger `EADDRINUSE` during rapid restarts.
fn bind_tcp_listener_socket(bind_host: &str, port: u16) -> Result<TcpListener, std::io::Error> {
    let ip: Ipv4Addr = bind_host.parse().unwrap_or(Ipv4Addr::UNSPECIFIED);
    let addr = SocketAddr::new(IpAddr::V4(ip), port);

    let sock = {
        #[cfg(target_os = "macos")]
        let _fd_guard = crate::runtime::macos_fd_creation_guard();
        let s = Socket::new(Domain::IPV4, Type::STREAM, Some(Protocol::TCP))?;
        #[cfg(unix)]
        set_socket_cloexec(&s)?;
        s
    };

    #[cfg(target_os = "windows")]
    {
        sock.set_reuse_address(false)?;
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
        sock.set_reuse_address(true)?;
    }

    sock.set_nonblocking(true)?;
    sock.bind(&SockAddr::from(addr))?;
    sock.listen(128)?;

    let std_listener: std::net::TcpListener = sock.into();
    TcpListener::from_std(std_listener)
}

/// Create a UDP sender socket bound to a specific local IPv4 interface address
/// with `SO_BROADCAST` enabled. Binding to the interface IP forces Windows,
/// Linux, and macOS to emit both directed broadcasts and `255.255.255.255` out
/// that specific physical adapter rather than an unintended default route.
fn bind_udp_sender_socket(source_ip: Ipv4Addr) -> Result<UdpSocket, std::io::Error> {
    let sock = {
        #[cfg(target_os = "macos")]
        let _fd_guard = crate::runtime::macos_fd_creation_guard();
        let s = Socket::new(Domain::IPV4, Type::DGRAM, Some(Protocol::UDP))?;
        #[cfg(unix)]
        set_socket_cloexec(&s)?;
        s
    };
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

fn is_usable_physical_lan_interface(iface: &NativeLanInterface) -> bool {
    iface.is_up
        && !iface.is_virtual
        && !iface.ipv4.is_loopback()
        && !iface.ipv4.is_link_local()
        && !iface.ipv4.is_unspecified()
        && !iface.ipv4.is_multicast()
}

fn ipv4_in_subnet(ip: Ipv4Addr, iface_ip: Ipv4Addr, prefix_len: u8) -> bool {
    if prefix_len == 0 {
        return true;
    }
    if prefix_len >= 32 {
        return ip == iface_ip;
    }
    let mask = !0u32 << (32 - prefix_len);
    (u32::from(ip) & mask) == (u32::from(iface_ip) & mask)
}

struct PeerConnectionEntry {
    address: String,
    local_ip: Option<Ipv4Addr>,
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
    disabled: bool,
    explicitly_stopped: bool,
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
    active_physical_ips: HashSet<Ipv4Addr>,
    has_usable_physical_interface: bool,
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
            disabled: false,
            explicitly_stopped: false,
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
            active_physical_ips: HashSet::new(),
            has_usable_physical_interface: false,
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

    fn remove_connection_and_notify(&mut self, addr: &str, reason: Option<&str>) -> bool {
        let Some(entry) = self.connections.remove(addr) else {
            return false;
        };
        let _ = entry.cancel_tx.send(true);
        if self.connections.is_empty() && self.is_running {
            self.engine_state = if self.udp_listening {
                "scanning".to_string()
            } else {
                "ready".to_string()
            };
        }
        let detail = match reason {
            Some(r) => serde_json::json!({
                "address": addr,
                "reason": r,
            })
            .to_string(),
            None => "{}".to_string(),
        };
        self.push_event("peer_disconnected", addr.to_string(), detail, None);
        true
    }

    /// Reconcile the OS network interface snapshot with active LAN state.
    ///
    /// - Only usable, up, non-virtual, non-loopback, non-link-local IPv4
    ///   interfaces qualify as active physical LAN interfaces.
    /// - Virtual/VPN adapters (VirtualBox Host-Only, WSL vEthernet, Tailscale,
    ///   WireGuard, etc.) never keep LAN falsely alive when physical interfaces
    ///   disappear.
    /// - Non-loopback peer connections bound to a vanished physical interface
    ///   IP are immediately cancelled, removed from `self.connections`, and
    ///   reported via `peer_disconnected` (`reason: "network_interface_lost"`).
    /// - Connections bound to a still-active physical interface (e.g. Ethernet
    ///   remaining up after Wi-Fi is disabled) or loopback (`127.0.0.1`) are
    ///   preserved intact.
    ///
    /// Returns `true` when network connectivity recovered from having zero
    /// usable physical interfaces to having at least one.
    fn apply_interfaces(
        &mut self,
        mut ifaces: Vec<NativeLanInterface>,
        emit_change_event: bool,
    ) -> bool {
        let prev_ip = self.selected_ip.clone();
        let prev_iface = self.selected_interface_name.clone();
        let prev_targets = self.broadcast_targets.clone();
        let prev_has_physical = self.has_usable_physical_interface;
        let prev_physical_ips = self.active_physical_ips.clone();

        ifaces.sort_by(|a, b| {
            b.score
                .cmp(&a.score)
                .then_with(|| a.interface_index.cmp(&b.interface_index))
                .then_with(|| a.name.cmp(&b.name))
        });

        let mut local_ips = HashSet::new();
        local_ips.insert("127.0.0.1".to_string());
        local_ips.insert("0.0.0.0".to_string());

        let mut active_physical_ips: HashSet<Ipv4Addr> = HashSet::new();
        let mut active_physical_subnets: Vec<(Ipv4Addr, Option<u8>)> = Vec::new();
        let mut plan: Vec<BroadcastPlanEntry> = Vec::new();
        let mut target_labels: Vec<String> = Vec::new();
        let mut seen_target_addrs: HashSet<String> = HashSet::new();

        for iface in &ifaces {
            local_ips.insert(iface.ipv4.to_string());
            if !is_usable_physical_lan_interface(iface) {
                continue;
            }
            active_physical_ips.insert(iface.ipv4);
            active_physical_subnets.push((iface.ipv4, iface.prefix_len));
            let directed = iface
                .prefix_len
                .and_then(|p| compute_subnet_broadcast_ip(iface.ipv4, p));
            plan.push(BroadcastPlanEntry {
                source_ip: iface.ipv4,
                directed_broadcast: directed,
                iface_name: iface.name.clone(),
                is_virtual: false,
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

        let has_usable_physical = !active_physical_ips.is_empty();
        if let Some(best) = ifaces.iter().find(|i| is_usable_physical_lan_interface(i)) {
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
            self.selected_reason = "no_usable_physical_ipv4_interface".to_string();
        }

        let lost_physical_ips = prev_physical_ips
            .iter()
            .any(|old_ip| !active_physical_ips.contains(old_ip));

        self.interfaces = ifaces;
        self.local_ipv4_set = local_ips;
        self.active_physical_ips = active_physical_ips;
        self.has_usable_physical_interface = has_usable_physical;
        self.interface_broadcast_plan = plan;
        self.broadcast_targets = target_labels;

        // Immediately invalidate any non-loopback connection whose local interface
        // IP is no longer an active usable physical interface.
        let invalidated_addrs: Vec<String> = self
            .connections
            .iter()
            .filter_map(|(addr, entry)| {
                let is_loopback = entry
                    .local_ip
                    .map(|ip| ip.is_loopback())
                    .unwrap_or_else(|| is_loopback_ip_str(&entry.address));
                if is_loopback {
                    return None;
                }
                match entry.local_ip {
                    Some(local_v4) => {
                        if !self.active_physical_ips.contains(&local_v4) {
                            Some(addr.clone())
                        } else {
                            None
                        }
                    }
                    None => {
                        if !self.has_usable_physical_interface {
                            Some(addr.clone())
                        } else {
                            None
                        }
                    }
                }
            })
            .collect();

        for addr in invalidated_addrs {
            self.remove_connection_and_notify(&addr, Some("network_interface_lost"));
        }

        // Prune stale discovered peers that belonged to lost physical interfaces.
        if !self.has_usable_physical_interface {
            let stale_peers: Vec<(String, String)> = self
                .discovered_peers
                .iter()
                .filter(|(_, p)| !is_loopback_ip_str(&p.ip))
                .map(|(k, p)| (k.clone(), p.peer_id.clone()))
                .collect();
            for (addr, peer_id) in stale_peers {
                self.discovered_peers.remove(&addr);
                let detail = serde_json::json!({
                    "address": addr,
                    "peer_id": peer_id,
                    "reason": "network_interface_lost",
                })
                .to_string();
                self.push_event("peer_lost", addr, detail, None);
            }
        } else if lost_physical_ips
            && active_physical_subnets
                .iter()
                .any(|(_, prefix)| prefix.is_some())
        {
            let stale_peers: Vec<(String, String)> = self
                .discovered_peers
                .iter()
                .filter(|(_, p)| {
                    if is_loopback_ip_str(&p.ip) {
                        return false;
                    }
                    let Ok(peer_ip) = p.ip.parse::<Ipv4Addr>() else {
                        return false;
                    };
                    !active_physical_subnets.iter().any(|(iface_ip, prefix)| {
                        prefix
                            .map(|plen| ipv4_in_subnet(peer_ip, *iface_ip, plen))
                            .unwrap_or(true)
                    })
                })
                .map(|(k, p)| (k.clone(), p.peer_id.clone()))
                .collect();
            for (addr, peer_id) in stale_peers {
                self.discovered_peers.remove(&addr);
                let detail = serde_json::json!({
                    "address": addr,
                    "peer_id": peer_id,
                    "reason": "network_interface_lost",
                })
                .to_string();
                self.push_event("peer_lost", addr, detail, None);
            }
        }

        if emit_change_event
            && (prev_ip != self.selected_ip
                || prev_iface != self.selected_interface_name
                || prev_targets != self.broadcast_targets
                || prev_has_physical != self.has_usable_physical_interface
                || prev_physical_ips != self.active_physical_ips)
        {
            let detail = serde_json::json!({
                "interface": self.selected_interface_name,
                "ip": self.selected_ip,
                "prefix_len": self.selected_prefix_len,
                "broadcast_targets": self.broadcast_targets,
                "has_usable_physical_interface": self.has_usable_physical_interface,
            })
            .to_string();
            self.push_event("network_interface_changed", "", detail, None);
        }

        !prev_has_physical && self.has_usable_physical_interface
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

    fn compute_phase(&self) -> LanTransportPhase {
        if self.engine_state == "checking" {
            return LanTransportPhase::Starting;
        }
        if !self.is_running {
            if self.engine_state == "error" {
                return LanTransportPhase::Error;
            }
            if self.disabled {
                return LanTransportPhase::Disabled;
            }
            return LanTransportPhase::Stopped;
        }
        if !self.connections.is_empty() {
            return LanTransportPhase::Connected;
        }
        if self.udp_listening {
            return LanTransportPhase::DiscoveryOnly;
        }
        if self.tcp_listening {
            return LanTransportPhase::Listening;
        }
        LanTransportPhase::Stopped
    }

    fn honest_status_label(&self) -> String {
        if !self.is_running {
            if self.engine_state == "error" {
                return "LAN: Error".to_string();
            }
            if self.disabled {
                return "LAN: Disabled".to_string();
            }
            return "LAN: Stopped".to_string();
        }
        if self.last_error.is_some() && !self.udp_listening {
            return "LAN: Error".to_string();
        }
        if !self.connections.is_empty() {
            return "LAN: Connected".to_string();
        }
        if !self.has_usable_physical_interface && !is_loopback_ip_str(&self.bind_host) {
            return "LAN: No Active Network Interface".to_string();
        }
        if !self.udp_listening {
            return "UDP Listener: Inactive".to_string();
        }
        if !self.discovered_peers.is_empty() {
            return "LAN: Peers Discovered (Not Connected)".to_string();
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
                && st.selected_reason == "not_initialized"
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
        // No usable physical network interface is currently up. Do not emit
        // misleading global broadcasts on virtual/unroutable sockets or report
        // broadcast success.
        sent_err += 1;
        last_err = Some("No active physical network interface available".to_string());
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
    let local_ip = stream.local_addr().ok().and_then(|sa| match sa.ip() {
        IpAddr::V4(v4) => Some(v4),
        IpAddr::V6(_) => None,
    });
    let (reader, writer) = stream.into_split();
    let (writer_tx, writer_rx) = mpsc::channel::<Vec<u8>>(CONNECTION_WRITE_QUEUE_CAP);
    let (cancel_tx, cancel_rx_read) = watch::channel(false);
    let cancel_rx_write = cancel_tx.subscribe();
    let cancel_tx_for_tasks = cancel_tx.clone();

    PreparedPeerConnection {
        entry: PeerConnectionEntry {
            address: peer_address,
            local_ip,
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
        let mut write_failed = false;
        loop {
            if *cancel_rx_write.borrow_and_update() || *global_shutdown_write.borrow_and_update() {
                break;
            }
            tokio::select! {
                biased;
                res = cancel_rx_write.changed() => {
                    if res.is_err() || *cancel_rx_write.borrow_and_update() {
                        break;
                    }
                }
                res = global_shutdown_write.changed() => {
                    if res.is_err() || *global_shutdown_write.borrow_and_update() {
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
                            write_failed = true;
                            let _ = cancel_tx_from_write.send(true);
                            break;
                        }
                    }
                }
            }
        }
        let _ = writer.shutdown().await;
        if write_failed {
            if let Ok(mut st) = state_write.lock() {
                st.remove_connection_and_notify(&addr_write, Some("write_error"));
            }
        }
    });

    let state_read = Arc::clone(&state);
    let addr_read = peer_address;
    let cancel_tx_cleanup = cancel_tx;
    let read_handle = tokio::spawn(async move {
        let read_timeout = Duration::from_secs_f64(read_timeout_secs.max(1.0));
        let mut header = [0u8; HEADER_SIZE];
        let mut disconnect_reason: Option<&'static str> = None;

        loop {
            if *cancel_rx_read.borrow_and_update() {
                disconnect_reason = Some("cancelled");
                break;
            }
            if *global_shutdown.borrow_and_update() {
                disconnect_reason = Some("shutdown");
                break;
            }
            let header_read = tokio::select! {
                biased;
                res = cancel_rx_read.changed() => {
                    if res.is_err() || *cancel_rx_read.borrow_and_update() {
                        disconnect_reason = Some("cancelled");
                        break;
                    }
                    continue;
                }
                res = global_shutdown.changed() => {
                    if res.is_err() || *global_shutdown.borrow_and_update() {
                        disconnect_reason = Some("shutdown");
                        break;
                    }
                    continue;
                }
                res = tokio::time::timeout(read_timeout, reader.read_exact(&mut header)) => res,
            };

            match header_read {
                Ok(Ok(_)) => {}
                Ok(Err(_)) => {
                    disconnect_reason = Some("read_error");
                    break;
                }
                Err(_) => {
                    disconnect_reason = Some("read_timeout");
                    break;
                }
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
                disconnect_reason = Some("framing_error");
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
                disconnect_reason = Some("framing_error");
                break;
            }

            let mut body = vec![0u8; length];
            if length > 0 {
                let body_read = tokio::select! {
                    biased;
                    res = cancel_rx_read.changed() => {
                        if res.is_err() || *cancel_rx_read.borrow_and_update() {
                            disconnect_reason = Some("cancelled");
                            break;
                        }
                        continue;
                    }
                    res = global_shutdown.changed() => {
                        if res.is_err() || *global_shutdown.borrow_and_update() {
                            disconnect_reason = Some("shutdown");
                            break;
                        }
                        continue;
                    }
                    res = tokio::time::timeout(read_timeout, reader.read_exact(&mut body)) => res,
                };
                match body_read {
                    Ok(Ok(_)) => {}
                    Ok(Err(_)) => {
                        disconnect_reason = Some("read_error");
                        break;
                    }
                    Err(_) => {
                        disconnect_reason = Some("read_timeout");
                        break;
                    }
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

                        if st.remove_connection_and_notify(
                            &drop_addr,
                            Some("simultaneous_arbitration"),
                        ) && drop_addr == addr_read
                        {
                            break;
                        }
                    }
                }

                st.push_event("message_received", addr_read.clone(), "{}", Some(body));
            }
        }

        let _ = cancel_tx_cleanup.send(true);
        if let Ok(mut st) = state_read.lock() {
            st.remove_connection_and_notify(&addr_read, disconnect_reason);
        }
    });

    if let Ok(mut tasks) = peer_tasks.lock() {
        tasks.retain(|h| !h.is_finished());
        tasks.push(write_handle);
        tasks.push(read_handle);
    }
}

/// Pairs a UDP listener socket with a drop-notification guard. Rust guarantees
/// struct fields drop in declaration order, so `socket` closes before `_guard`
/// signals completion — even if the owning task is dropped before its first poll.
struct GuardedUdpSocket {
    socket: UdpSocket,
    _guard: SocketDropGuard,
}

/// Pairs a TCP listener socket with a drop-notification guard so `stop_all_internal`
/// deterministically observes TCP socket closure before returning.
struct GuardedTcpListener {
    listener: TcpListener,
    _guard: SocketDropGuard,
}

/// Fires a oneshot notification when dropped.
struct SocketDropGuard(Option<tokio::sync::oneshot::Sender<()>>);

impl Drop for SocketDropGuard {
    fn drop(&mut self) {
        if let Some(tx) = self.0.take() {
            let _ = tx.send(());
        }
    }
}

#[cfg(target_os = "windows")]
mod win_net_notify {
    use std::ffi::c_void;
    use std::sync::Arc;
    use tokio::sync::Notify;
    use windows::Win32::Foundation::{HANDLE, NO_ERROR};
    use windows::Win32::NetworkManagement::IpHelper::{
        CancelMibChangeNotify2, NotifyIpInterfaceChange, MIB_IPINTERFACE_ROW, MIB_NOTIFICATION_TYPE,
    };
    use windows::Win32::Networking::WinSock::AF_INET;

    unsafe extern "system" fn on_ip_interface_change(
        callercontext: *const c_void,
        _row: *const MIB_IPINTERFACE_ROW,
        _notificationtype: MIB_NOTIFICATION_TYPE,
    ) {
        if !callercontext.is_null() {
            let notify = unsafe { &*(callercontext as *const Notify) };
            notify.notify_one();
        }
    }

    pub(super) struct WinIpChangeRegistration {
        handle: usize,
        _notify: Arc<Notify>,
    }

    impl WinIpChangeRegistration {
        pub(super) fn register(notify: Arc<Notify>) -> Option<Self> {
            let mut handle = HANDLE::default();
            let ctx = Arc::as_ptr(&notify) as *const c_void;
            let status = unsafe {
                NotifyIpInterfaceChange(
                    AF_INET,
                    Some(on_ip_interface_change),
                    Some(ctx),
                    false,
                    &mut handle,
                )
            };
            if status == NO_ERROR && !handle.is_invalid() {
                Some(Self {
                    handle: handle.0 as usize,
                    _notify: notify,
                })
            } else {
                None
            }
        }
    }

    impl Drop for WinIpChangeRegistration {
        fn drop(&mut self) {
            let handle = HANDLE(self.handle as *mut c_void);
            if !handle.is_invalid() {
                // CancelMibChangeNotify2 waits synchronously for any in-flight
                // callback to finish before returning, guaranteeing `_notify`
                // stays valid for every callback invocation.
                let _ = unsafe { CancelMibChangeNotify2(handle) };
            }
        }
    }
}

const NETWORK_MONITOR_POLL_INTERVAL: Duration = Duration::from_secs(2);

fn spawn_network_monitor_task(
    rt: &Runtime,
    state: Arc<Mutex<SharedLanState>>,
    mut shutdown_rx: watch::Receiver<bool>,
) -> JoinHandle<()> {
    rt.spawn(async move {
        #[cfg(target_os = "windows")]
        let (win_notify, _win_reg) = {
            let notify = Arc::new(tokio::sync::Notify::new());
            let reg = win_net_notify::WinIpChangeRegistration::register(Arc::clone(&notify));
            (notify, reg)
        };

        loop {
            if *shutdown_rx.borrow_and_update() {
                break;
            }

            #[cfg(target_os = "windows")]
            let should_refresh = tokio::select! {
                biased;
                res = shutdown_rx.changed() => {
                    if res.is_err() || *shutdown_rx.borrow_and_update() {
                        break;
                    }
                    false
                }
                _ = win_notify.notified() => {
                    // Brief debounce so bursts of OS adapter events collapse cleanly.
                    tokio::select! {
                        biased;
                        res = shutdown_rx.changed() => {
                            if res.is_err() || *shutdown_rx.borrow_and_update() {
                                break;
                            }
                        }
                        _ = tokio::time::sleep(Duration::from_millis(100)) => {}
                    }
                    true
                }
                _ = tokio::time::sleep(NETWORK_MONITOR_POLL_INTERVAL) => true,
            };

            #[cfg(not(target_os = "windows"))]
            let should_refresh = tokio::select! {
                biased;
                res = shutdown_rx.changed() => {
                    if res.is_err() || *shutdown_rx.borrow_and_update() {
                        break;
                    }
                    false
                }
                _ = tokio::time::sleep(NETWORK_MONITOR_POLL_INTERVAL) => true,
            };

            if !should_refresh || *shutdown_rx.borrow_and_update() {
                continue;
            }

            if let Ok(ifaces) = tokio::task::spawn_blocking(enumerate_lan_interfaces_native).await {
                let trigger_recovery_beacon = if let Ok(mut st) = state.lock() {
                    if !st.is_running {
                        break;
                    }
                    let recovered = st.apply_interfaces(ifaces, true);
                    recovered && st.udp_broadcasting
                } else {
                    false
                };

                if trigger_recovery_beacon {
                    tokio::select! {
                        biased;
                        res = shutdown_rx.changed() => {
                            if res.is_err() || *shutdown_rx.borrow_and_update() {
                                break;
                            }
                        }
                        _ = transmit_broadcast_round(&state) => {}
                    }
                }
            }
        }
    })
}

/// Authoritative Native Rust/Tokio LAN Transport Manager.
pub struct NativeLanTransportManager {
    state: Arc<Mutex<SharedLanState>>,
    shutdown_tx: Mutex<Option<watch::Sender<bool>>>,
    tcp_socket_dropped_rx: Mutex<Option<tokio::sync::oneshot::Receiver<()>>>,
    discovery_shutdown_tx: Mutex<Option<watch::Sender<bool>>>,
    discovery_socket_dropped_rx: Mutex<Option<tokio::sync::oneshot::Receiver<()>>>,
    bg_tasks: Mutex<Vec<JoinHandle<()>>>,
    peer_tasks: Arc<Mutex<Vec<JoinHandle<()>>>>,
    discovery_tasks: Mutex<Vec<JoinHandle<()>>>,
}

async fn await_tasks_and_drop_guard(
    handles: Vec<JoinHandle<()>>,
    socket_dropped_rx: Option<tokio::sync::oneshot::Receiver<()>>,
) {
    // First let watch::channel shutdown exit tasks cleanly so Tokio drops
    // owned sockets before JoinHandle::await resolves (avoiding tokio#4730
    // where abort() can resolve JoinHandle before Drop finishes on another
    // worker thread).
    for handle in handles {
        let mut handle = handle;
        if tokio::time::timeout(Duration::from_millis(250), &mut handle)
            .await
            .is_err()
        {
            handle.abort();
            let _ = tokio::time::timeout(Duration::from_millis(250), handle).await;
        }
    }
    if let Some(rx) = socket_dropped_rx {
        let _ = tokio::time::timeout(Duration::from_millis(500), rx).await;
    }
}

fn await_graceful_then_abort_tasks(
    handles: Vec<JoinHandle<()>>,
    socket_dropped_rx: Option<tokio::sync::oneshot::Receiver<()>>,
) {
    if handles.is_empty() && socket_dropped_rx.is_none() {
        return;
    }
    match tokio::runtime::Handle::try_current() {
        Err(_) => {
            if let Ok(rt) = lan_runtime() {
                rt.block_on(await_tasks_and_drop_guard(handles, socket_dropped_rx));
                return;
            }
        }
        Ok(current) if current.runtime_flavor() == tokio::runtime::RuntimeFlavor::MultiThread => {
            tokio::task::block_in_place(|| {
                current.block_on(await_tasks_and_drop_guard(handles, socket_dropped_rx));
            });
            return;
        }
        Ok(_) => {}
    }
    for handle in &handles {
        handle.abort();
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
        let dropped_rx = self
            .discovery_socket_dropped_rx
            .lock()
            .ok()
            .and_then(|mut slot| slot.take());
        await_graceful_then_abort_tasks(handles, dropped_rx);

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

        let tcp_dropped_rx = self
            .tcp_socket_dropped_rx
            .lock()
            .ok()
            .and_then(|mut slot| slot.take());

        if let Ok(mut st) = self.state.lock() {
            let conns: Vec<(String, PeerConnectionEntry)> = st.connections.drain().collect();
            for (_addr, entry) in conns {
                let _ = entry.cancel_tx.send(true);
            }
            st.is_running = false;
            st.explicitly_stopped = true;
            st.tcp_listening = false;
            st.tcp_bind_address.clear();
            st.bound_tcp_port = 0;
            st.udp_listening = false;
            st.udp_broadcasting = false;
            st.udp_bind_address.clear();
            st.bound_discovery_port = 0;
            st.discovered_peers.clear();
            st.engine_state = if st.disabled {
                "disabled".to_string()
            } else {
                "offline".to_string()
            };
        }
        await_graceful_then_abort_tasks(handles, tcp_dropped_rx);
    }

    /// Explicitly mark LAN transport as disabled (stopping it first if active) or re-enabled.
    pub fn set_disabled(&self, disabled: bool) {
        if disabled {
            self.stop_all_internal();
            if let Ok(mut st) = self.state.lock() {
                st.disabled = true;
                st.explicitly_stopped = false;
                st.last_error = None;
                st.engine_state = "disabled".to_string();
            }
        } else if let Ok(mut st) = self.state.lock() {
            st.disabled = false;
            if !st.is_running && st.engine_state == "disabled" {
                st.engine_state = "offline".to_string();
            }
        }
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

        // Spawn UDP discovery receive loop with explicit socket-drop signal.
        let (sock_dropped_tx, sock_dropped_rx) = tokio::sync::oneshot::channel::<()>();
        if let Ok(mut slot) = self.discovery_socket_dropped_rx.lock() {
            *slot = Some(sock_dropped_rx);
        }
        let guarded_listener = GuardedUdpSocket {
            socket: listener_sock,
            _guard: SocketDropGuard(Some(sock_dropped_tx)),
        };
        let state_listen = Arc::clone(&self.state);
        let listen_handle = rt.spawn(async move {
            let mut buf = vec![0u8; 2048];
            loop {
                if *disc_rx_listen.borrow_and_update() {
                    break;
                }
                tokio::select! {
                    biased;
                    res = disc_rx_listen.changed() => {
                        if res.is_err() || *disc_rx_listen.borrow_and_update() {
                            break;
                        }
                    }
                    recv = guarded_listener.socket.recv_from(&mut buf) => {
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
                                    tokio::select! {
                                        biased;
                                        res = disc_rx_listen.changed() => {
                                            if res.is_err() || *disc_rx_listen.borrow_and_update() {
                                                break;
                                            }
                                        }
                                        _ = tokio::time::sleep(Duration::from_millis(50)) => {}
                                    }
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
            // Immediate initial beacon (cancellable on rapid stop)
            if *disc_rx_bcast.borrow_and_update() {
                return;
            }
            tokio::select! {
                biased;
                res = disc_rx_bcast.changed() => {
                    if res.is_err() || *disc_rx_bcast.borrow_and_update() {
                        return;
                    }
                }
                _ = transmit_broadcast_round(&state_bcast) => {}
            }

            let mut ticks_since_iface_refresh: u32 = 0;
            loop {
                if *disc_rx_bcast.borrow_and_update() {
                    break;
                }
                let sleep_secs = state_bcast
                    .lock()
                    .map(|s| s.broadcast_interval_secs)
                    .unwrap_or(interval_secs)
                    .max(0.05);
                tokio::select! {
                    biased;
                    res = disc_rx_bcast.changed() => {
                        if res.is_err() || *disc_rx_bcast.borrow_and_update() {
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
                        if *disc_rx_bcast.borrow_and_update() {
                            break;
                        }
                        tokio::select! {
                            biased;
                            res = disc_rx_bcast.changed() => {
                                if res.is_err() || *disc_rx_bcast.borrow_and_update() {
                                    break;
                                }
                            }
                            _ = transmit_broadcast_round(&state_bcast) => {}
                        }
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
            tcp_socket_dropped_rx: Mutex::new(None),
            discovery_shutdown_tx: Mutex::new(None),
            discovery_socket_dropped_rx: Mutex::new(None),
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
            st.disabled = false;
            st.explicitly_stopped = false;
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
                match bind_tcp_listener_socket(&bind_host, desired_tcp_port) {
                    Ok(l) => Ok(l),
                    Err(e) if allow_fallback && desired_tcp_port != 0 => {
                        bind_tcp_listener_socket(&bind_host, 0).map_err(|_| e)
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

        let tcp_local_addr = tcp_listener.local_addr().map_err(|e| {
            let msg = format!("TCP local_addr failed: {}", e);
            if let Ok(mut st) = self.state.lock() {
                st.engine_state = "error".to_string();
                st.last_error = Some(msg.clone());
            }
            CoreError::value_err(msg)
        })?;
        let bound_tcp_port = tcp_local_addr.port();

        let (shutdown_tx, mut shutdown_rx) = watch::channel(false);
        let shutdown_rx_net = shutdown_tx.subscribe();
        if let Ok(mut slot) = self.shutdown_tx.lock() {
            *slot = Some(shutdown_tx);
        }

        if let Ok(mut st) = self.state.lock() {
            st.is_running = true;
            st.tcp_listening = true;
            st.tcp_bind_address = tcp_local_addr.to_string();
            st.bound_tcp_port = bound_tcp_port;
        }

        // 2. Spawn TCP accept loop with deterministic socket-drop notification
        let (tcp_dropped_tx, tcp_dropped_rx) = tokio::sync::oneshot::channel::<()>();
        if let Ok(mut slot) = self.tcp_socket_dropped_rx.lock() {
            *slot = Some(tcp_dropped_rx);
        }
        let guarded_tcp = GuardedTcpListener {
            listener: tcp_listener,
            _guard: SocketDropGuard(Some(tcp_dropped_tx)),
        };
        let state_accept = Arc::clone(&self.state);
        let peer_tasks_accept = Arc::clone(&self.peer_tasks);
        let shutdown_rx_children = shutdown_rx.clone();
        let accept_handle = rt.spawn(async move {
            loop {
                if *shutdown_rx.borrow_and_update() {
                    break;
                }
                tokio::select! {
                    biased;
                    res = shutdown_rx.changed() => {
                        if res.is_err() || *shutdown_rx.borrow_and_update() {
                            break;
                        }
                    }
                    accepted = guarded_tcp.listener.accept() => {
                        let Ok((stream, remote_addr)) = accepted else {
                            tokio::select! {
                                biased;
                                res = shutdown_rx.changed() => {
                                    if res.is_err() || *shutdown_rx.borrow_and_update() {
                                        break;
                                    }
                                }
                                _ = tokio::time::sleep(Duration::from_millis(50)) => {}
                            }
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
                                    } else {
                                        st.remove_connection_and_notify(
                                            &existing_addr,
                                            Some("simultaneous_arbitration"),
                                        );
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

        // 2b. Spawn dedicated network-interface monitor task (OS event-driven on
        // Windows + responsive poll across all platforms).
        let net_monitor_handle =
            spawn_network_monitor_task(rt, Arc::clone(&self.state), shutdown_rx_net);

        if let Ok(mut tasks) = self.bg_tasks.lock() {
            tasks.push(accept_handle);
            tasks.push(net_monitor_handle);
        }

        // 3. Start UDP discovery
        match self.start_discovery_internal() {
            Ok(bound_udp_port) => Ok((bound_tcp_port, bound_udp_port)),
            Err(e) => {
                self.stop_all_internal();
                if let Ok(mut st) = self.state.lock() {
                    st.explicitly_stopped = false;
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
                st.remove_connection_and_notify(&existing_addr, Some("simultaneous_arbitration"));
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
            return st.remove_connection_and_notify(&resolved, Some("user_disconnect"));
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
        let (resolved, tx) = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let resolved = st.find_existing_connection_addr(&addr).ok_or_else(|| {
                CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
            })?;
            let tx = st
                .connections
                .get(&resolved)
                .map(|e| e.writer_tx.clone())
                .ok_or_else(|| {
                    CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
                })?;
            (resolved, tx)
        };
        match tx.try_send(bytes) {
            Ok(()) => Ok(true),
            Err(mpsc::error::TrySendError::Full(_)) => Ok(false),
            Err(mpsc::error::TrySendError::Closed(_)) => {
                if let Ok(mut st) = self.state.lock() {
                    st.remove_connection_and_notify(&resolved, Some("connection_closed"));
                }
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
        let (resolved, tx) = {
            let st = self
                .state
                .lock()
                .map_err(|_| CoreError::value_err("LAN state lock poisoned"))?;
            let resolved = st.find_existing_connection_addr(&addr).ok_or_else(|| {
                CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
            })?;
            let tx = st
                .connections
                .get(&resolved)
                .map(|e| e.writer_tx.clone())
                .ok_or_else(|| {
                    CoreError::value_err(format!("Cannot send: peer {} is not connected", addr))
                })?;
            (resolved, tx)
        };
        // Fast path: non-blocking bounded enqueue avoids Tokio rt.block_on overhead.
        let bytes = match tx.try_send(bytes) {
            Ok(()) => return Ok(()),
            Err(mpsc::error::TrySendError::Full(returned)) => returned,
            Err(mpsc::error::TrySendError::Closed(_)) => {
                if let Ok(mut st) = self.state.lock() {
                    st.remove_connection_and_notify(&resolved, Some("connection_closed"));
                }
                return Err(CoreError::framing("TCP connection closed"));
            }
        };
        let rt = lan_runtime()?;
        let res = rt.block_on(async move {
            tokio::time::timeout(Duration::from_secs(5), tx.send(bytes))
                .await
                .map_err(|_| CoreError::framing("TCP send queue timed out"))?
                .map_err(|_| CoreError::framing("TCP connection closed"))
        });
        if res.is_err() {
            if let Ok(mut st) = self.state.lock() {
                st.remove_connection_and_notify(&resolved, Some("connection_closed"));
            }
        }
        res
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

    /// Apply an explicit network interface snapshot to the LAN manager.
    ///
    /// Reconciles active physical interfaces, invalidates non-loopback
    /// connections bound to vanished interfaces, prunes stale peers on lost
    /// subnets, and returns `true` if physical network connectivity recovered
    /// from an unavailable state.
    pub fn apply_interface_snapshot(&self, ifaces: Vec<NativeLanInterface>) -> bool {
        if let Ok(mut st) = self.state.lock() {
            return st.apply_interfaces(ifaces, true);
        }
        false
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
                phase: LanTransportPhase::Error,
                has_connected_peers: false,
                has_usable_physical_interface: false,
                is_discovery_running: false,
                is_active_connection: false,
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
        let phase = st.compute_phase();
        let has_connected = !st.connections.is_empty();
        LanTelemetrySnapshot {
            is_running: st.is_running,
            phase,
            has_connected_peers: has_connected,
            has_usable_physical_interface: st.has_usable_physical_interface,
            is_discovery_running: st.is_running && st.udp_listening,
            is_active_connection: phase.is_active_connection(),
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
        let (prev_running, prev_tcp_port, prev_engine_state) = self
            .state
            .lock()
            .map(|mut st| {
                let prev = (st.is_running, st.bound_tcp_port, st.engine_state.clone());
                st.is_running = true;
                st.bound_tcp_port = 41235;
                prev
            })
            .unwrap_or((false, 0, "offline".to_string()));
        match self.start_discovery_internal() {
            Ok(port) => Ok(port),
            Err(e) => {
                if let Ok(mut st) = self.state.lock() {
                    st.is_running = prev_running;
                    st.bound_tcp_port = prev_tcp_port;
                    st.engine_state = if prev_running {
                        prev_engine_state
                    } else {
                        "error".to_string()
                    };
                }
                Err(e)
            }
        }
    }

    pub(crate) fn insert_test_connection_with_local_ip(
        &self,
        peer_address: &str,
        local_ip: Option<Ipv4Addr>,
        peer_id: Option<&str>,
    ) -> (watch::Receiver<bool>, mpsc::Receiver<Vec<u8>>) {
        let (writer_tx, writer_rx) = mpsc::channel(CONNECTION_WRITE_QUEUE_CAP);
        let (cancel_tx, cancel_rx) = watch::channel(false);
        if let Ok(mut st) = self.state.lock() {
            st.is_running = true;
            st.tcp_listening = true;
            st.connections.insert(
                peer_address.to_string(),
                PeerConnectionEntry {
                    address: peer_address.to_string(),
                    local_ip,
                    is_inbound: false,
                    peer_id: peer_id.map(ToString::to_string),
                    writer_tx,
                    cancel_tx,
                },
            );
            st.engine_state = "connected".to_string();
        }
        (cancel_rx, writer_rx)
    }

    pub(crate) fn active_task_counts_for_test(&self) -> (usize, usize, usize) {
        let disc = self.discovery_tasks.lock().map(|v| v.len()).unwrap_or(0);
        let bg = self.bg_tasks.lock().map(|v| v.len()).unwrap_or(0);
        let peers = self
            .peer_tasks
            .lock()
            .map(|v| v.iter().filter(|h| !h.is_finished()).count())
            .unwrap_or(0);
        (disc, bg, peers)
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
            if st.bound_tcp_port == 0 {
                st.bound_tcp_port = st.configured_tcp_port.max(41235);
            }
            if st.bound_discovery_port == 0 {
                st.bound_discovery_port = st.configured_discovery_port.max(41234);
            }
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

// ---------------------------------------------------------------------------
// Backwards-compatible Tokio single-operation helpers (using shared runtime!)
// ---------------------------------------------------------------------------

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
