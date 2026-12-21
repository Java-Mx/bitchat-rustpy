//! Authoritative Native Rust BLE Transport Manager (`NativeBleTransportManager`).
//!
//! Coordinates platform-native BLE backends (Windows WinRT, Linux BlueZ D-Bus,
//! macOS CoreBluetooth probe) on a GIL-free Tokio runtime, owns the authoritative
//! peer/connection registry, bounded event channel, and redacted 20-step
//! BLE-to-Noise progression trace.

use std::collections::VecDeque;
use std::sync::{Arc, Mutex};
#[cfg(target_os = "linux")]
use tokio::runtime::Runtime;
use tokio::sync::mpsc;

type PyDiscoveredPeerTuple = (
    String,
    String,
    Option<String>,
    i16,
    Vec<String>,
    f64,
    String,
);

/// Pure-Rust BLE telemetry snapshot for direct Rust consumers (CLI, TUI, tests).
#[derive(Debug, Clone, Default)]
pub struct BleTelemetrySnapshot {
    pub backend_name: String,
    pub rust_ble_active: bool,
    pub native_runtime_supported: bool,
    pub native_adapter_probed: bool,
    pub scanning_active: bool,
    pub peripheral_active: bool,
    pub peripheral_failed: bool,
    pub overall_ble_status: String,
    pub adapter_present: bool,
    pub adapter_name: String,
    pub adapter_state: String,
    pub central_supported: bool,
    pub peripheral_supported: bool,
    pub central_status: String,
    pub peripheral_status: String,
    pub peripheral_error: Option<String>,
    pub failed_stage: Option<String>,
    pub error_code: Option<i32>,
    pub hresult: Option<String>,
    pub discovered_peers_count: usize,
    pub connected_central_count: usize,
    pub connected_server_clients_count: usize,
    pub active_mtu: usize,
    pub packets_sent: u64,
    pub packets_received: u64,
    pub last_error: Option<String>,
    pub diagnostic_detail: String,
}

use crate::ble::advertisement::compute_ble_write_chunk_size;
use crate::ble::connection::BlePeerRegistry;
use crate::ble::types::{
    now_unix_seconds, BleAdapterSnapshot, BleDiagnosticEntry, BleDiscoveredPeer, BleRuntimeEvent,
    BleWriteMode, PeripheralDiagnostics, DEFAULT_BLE_MTU, MAX_BLE_DISCOVERY_EVENTS, MAX_BLE_EVENTS,
    MAX_DIAGNOSTIC_TRACE, MIN_BLE_MTU,
};
use crate::errors::CoreError;

#[cfg(target_os = "linux")]
use crate::ble::linux_bluez::{probe_linux_adapter_async, LinuxBluezBackend};
#[cfg(target_os = "macos")]
use crate::ble::macos_corebt::{probe_macos_adapter, MacosBleBackend};
#[cfg(target_os = "windows")]
use crate::ble::windows_winrt::{probe_windows_adapter, WindowsBleBackend};

#[cfg(target_os = "linux")]
fn ble_runtime() -> Result<&'static Runtime, String> {
    crate::runtime::shared_runtime().map_err(|e| e.message)
}

/// Probe the host's native Bluetooth hardware adapter & radio state without holding the GIL.
pub fn probe_native_adapter_sync() -> BleAdapterSnapshot {
    #[cfg(target_os = "windows")]
    {
        probe_windows_adapter()
    }
    #[cfg(target_os = "linux")]
    {
        match ble_runtime() {
            Ok(rt) => rt.block_on(probe_linux_adapter_async()),
            Err(e) => BleAdapterSnapshot::unavailable("Linux BlueZ D-Bus (Rust native zbus)", e),
        }
    }
    #[cfg(target_os = "macos")]
    {
        probe_macos_adapter()
    }
    #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
    {
        BleAdapterSnapshot::unavailable(
            "Unsupported Platform",
            "Native Rust BLE backend is not implemented for this operating system",
        )
    }
}

enum PlatformBackendImpl {
    #[cfg(target_os = "windows")]
    Windows(WindowsBleBackend),
    #[cfg(target_os = "linux")]
    Linux(LinuxBluezBackend),
    #[cfg(target_os = "macos")]
    Macos(MacosBleBackend),
    #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
    Unsupported,
}

impl PlatformBackendImpl {
    fn new(
        event_tx: mpsc::Sender<BleRuntimeEvent>,
        discovery_tx: mpsc::Sender<BleRuntimeEvent>,
    ) -> Self {
        #[cfg(target_os = "windows")]
        {
            Self::Windows(WindowsBleBackend::new(event_tx, discovery_tx))
        }
        #[cfg(target_os = "linux")]
        {
            let _ = discovery_tx;
            Self::Linux(LinuxBluezBackend::new(event_tx))
        }
        #[cfg(target_os = "macos")]
        {
            let _ = discovery_tx;
            Self::Macos(MacosBleBackend::new(event_tx))
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (event_tx, discovery_tx);
            Self::Unsupported
        }
    }

    fn backend_label(&self) -> &'static str {
        #[cfg(target_os = "windows")]
        {
            "Windows WinRT (Rust native)"
        }
        #[cfg(target_os = "linux")]
        {
            "Linux BlueZ D-Bus (Rust native zbus)"
        }
        #[cfg(target_os = "macos")]
        {
            "macOS CoreBluetooth (Rust probe)"
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            "Unsupported Platform"
        }
    }

    fn set_identity(&mut self, peer_id_hex: &str) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.set_identity(peer_id_hex);
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        let _ = peer_id_hex;
    }

    fn start_scan(&mut self) -> Result<(), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.start_scan()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.start_scan())
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.start_scan()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            Err("Native BLE scanning is not supported on this platform".to_string())
        }
    }

    fn stop_scan(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.stop_scan();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.stop_scan());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.stop_scan();
        }
    }

    fn is_scanning(&self) -> bool {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.is_scanning()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.is_scanning()
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.is_scanning()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            false
        }
    }

    fn connect_peer(&mut self, address: &str) -> Result<(usize, BleWriteMode), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.connect_peer(address)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.connect_peer(address))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.connect_peer(address)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = address;
            Err("Native BLE connect not supported on this platform".to_string())
        }
    }

    fn disconnect_peer(&mut self, address: &str) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.disconnect_peer(address);
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.disconnect_peer(address));
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.disconnect_peer(address);
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        let _ = address;
    }

    fn write_peer(&self, address: &str, data: &[u8]) -> Result<(), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.write_peer(address, data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.write_peer(address, data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.write_peer(address, data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (address, data);
            Err("Native BLE write not supported on this platform".to_string())
        }
    }

    fn start_peripheral(&mut self) -> Result<(bool, bool, String, String), String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.start_peripheral()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.start_peripheral())
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.start_peripheral()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            Err("Native BLE peripheral mode not supported on this platform".to_string())
        }
    }

    fn notify_client(&self, client_id: &str, data: &[u8]) -> Result<bool, String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.notify_client(client_id, data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.notify_client(client_id, data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.notify_client(client_id, data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = (client_id, data);
            Err("Native BLE peripheral notify not supported on this platform".to_string())
        }
    }

    fn notify_clients(&self, data: &[u8]) -> Result<usize, String> {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.notify_clients(data)
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            ble_runtime()?.block_on(b.notify_clients(data))
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.notify_clients(data)
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            let _ = data;
            Err("Native BLE peripheral notify not supported on this platform".to_string())
        }
    }

    fn stop_peripheral(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.stop_peripheral();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.stop_peripheral());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.stop_peripheral();
        }
    }

    fn supports_native_runtime(&self) -> bool {
        #[cfg(any(target_os = "windows", target_os = "linux"))]
        {
            true
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux")))]
        {
            false
        }
    }

    fn peripheral_diagnostics(&self) -> PeripheralDiagnostics {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.peripheral_diagnostics()
        }
        #[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
        {
            PeripheralDiagnostics {
                init_state: "Unsupported".to_string(),
                gatt_advertisement_status: "Unsupported".to_string(),
                companion_advertisement_status: "Unsupported".to_string(),
                ..PeripheralDiagnostics::default()
            }
        }
    }

    fn shutdown(&mut self) {
        #[cfg(target_os = "windows")]
        {
            let Self::Windows(b) = self;
            b.shutdown();
        }
        #[cfg(target_os = "linux")]
        {
            let Self::Linux(b) = self;
            if let Ok(rt) = ble_runtime() {
                rt.block_on(b.shutdown());
            }
        }
        #[cfg(target_os = "macos")]
        {
            let Self::Macos(b) = self;
            b.shutdown();
        }
    }
}

struct SharedState {
    backend: PlatformBackendImpl,
    registry: BlePeerRegistry,
    local_peer_id: String,
    local_nickname: String,
    last_adapter: Option<BleAdapterSnapshot>,
    probe_completed: bool,
    native_runtime_initialized: bool,
    last_refresh_ts: f64,
    last_error: Option<String>,
    central_scan_error: Option<String>,
    packets_sent: u64,
    packets_received: u64,
    active_mtu: usize,
    diagnostics: VecDeque<BleDiagnosticEntry>,
}

/// Authoritative Native Rust BLE Transport Manager.
pub struct NativeBleTransportManager {
    state: Arc<Mutex<SharedState>>,
    event_rx: Arc<Mutex<mpsc::Receiver<BleRuntimeEvent>>>,
    discovery_rx: Arc<Mutex<mpsc::Receiver<BleRuntimeEvent>>>,
}

impl NativeBleTransportManager {
    fn push_diagnostic(
        state: &mut SharedState,
        stage: &str,
        peer: &str,
        status: &str,
        detail: &str,
    ) {
        if state.diagnostics.len() >= MAX_DIAGNOSTIC_TRACE {
            state.diagnostics.pop_front();
        }
        state.diagnostics.push_back(BleDiagnosticEntry {
            timestamp: now_unix_seconds(),
            stage: stage.to_string(),
            peer: peer.to_string(),
            status: status.to_string(),
            detail: detail.to_string(),
        });
    }

    pub fn new(local_peer_id: &str, local_nickname: &str) -> Self {
        let (tx, rx) = mpsc::channel(MAX_BLE_EVENTS);
        let (disc_tx, disc_rx) = mpsc::channel(MAX_BLE_DISCOVERY_EVENTS);
        let mut backend = PlatformBackendImpl::new(tx, disc_tx);
        backend.set_identity(local_peer_id);
        let mut diagnostics = VecDeque::with_capacity(32);
        diagnostics.push_back(BleDiagnosticEntry {
            timestamp: now_unix_seconds(),
            stage: "init".to_string(),
            peer: if local_peer_id.is_empty() {
                "local".to_string()
            } else {
                local_peer_id.chars().take(8).collect()
            },
            status: "ok".to_string(),
            detail: format!(
                "NativeBleTransportManager initialized ({}; nick_len={})",
                backend.backend_label(),
                local_nickname.len()
            ),
        });
        Self {
            state: Arc::new(Mutex::new(SharedState {
                backend,
                registry: BlePeerRegistry::default(),
                local_peer_id: local_peer_id.trim().to_ascii_lowercase(),
                local_nickname: local_nickname.to_string(),
                last_adapter: None,
                probe_completed: false,
                native_runtime_initialized: false,
                last_refresh_ts: 0.0,
                last_error: None,
                central_scan_error: None,
                packets_sent: 0,
                packets_received: 0,
                active_mtu: DEFAULT_BLE_MTU,
                diagnostics,
            })),
            event_rx: Arc::new(Mutex::new(rx)),
            discovery_rx: Arc::new(Mutex::new(disc_rx)),
        }
    }

    pub fn backend_name(&self) -> String {
        self.state
            .lock()
            .map(|s| s.backend.backend_label().to_string())
            .unwrap_or_else(|_| "Unknown".to_string())
    }

    pub fn supports_native_runtime(&self) -> bool {
        self.state
            .lock()
            .map(|s| s.backend.supports_native_runtime())
            .unwrap_or(false)
    }

    pub fn set_identity(&self, peer_id_hex: &str, nickname: &str) {
        if let Ok(mut s) = self.state.lock() {
            s.local_peer_id = peer_id_hex.trim().to_ascii_lowercase();
            s.local_nickname = nickname.to_string();
            s.backend.set_identity(peer_id_hex);
        }
    }

    pub fn probe_adapter_sync(&self) -> BleAdapterSnapshot {
        let snap = probe_native_adapter_sync();
        if let Ok(mut s) = self.state.lock() {
            s.last_adapter = Some(snap.clone());
            s.probe_completed = true;
            s.last_refresh_ts = now_unix_seconds();
            if let Some(err) = &snap.error_message {
                s.last_error = Some(err.clone());
            }
            Self::push_diagnostic(
                &mut s,
                "adapter_probe",
                "local",
                if snap.adapter_present && snap.radio_state == "On" {
                    "ok"
                } else {
                    "degraded"
                },
                &snap.diagnostic_detail,
            );
        }
        snap
    }

    pub fn start_scan_sync(&self) -> Result<(), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.start_scan();
        match &r {
            Ok(()) => {
                s.native_runtime_initialized = true;
                s.central_scan_error = None;
                Self::push_diagnostic(
                    &mut s,
                    "central_scan_start",
                    "local",
                    "ok",
                    "Native Rust BLE advertisement scanner started",
                );
            }
            Err(e) => {
                s.central_scan_error = Some(e.clone());
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "central_scan_start", "local", "error", e);
            }
        }
        r.map_err(CoreError::ble)
    }

    pub fn stop_scan_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.stop_scan();
            Self::push_diagnostic(
                &mut s,
                "central_scan_stop",
                "local",
                "ok",
                "Native Rust BLE advertisement scanner stopped",
            );
        }
    }

    pub fn is_scanning(&self) -> bool {
        self.state
            .lock()
            .map(|s| s.backend.is_scanning())
            .unwrap_or(false)
    }

    pub fn start_peripheral_sync(&self) -> Result<(bool, bool, String, String), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.start_peripheral();
        match &r {
            Ok((gatt_ok, adv_ok, gatt_msg, adv_msg)) => {
                s.native_runtime_initialized = true;
                Self::push_diagnostic(
                    &mut s,
                    "peripheral_start",
                    "local",
                    if *gatt_ok { "ok" } else { "degraded" },
                    &format!(
                        "GATT={} ({}); CompanionAdv={} ({})",
                        gatt_ok, gatt_msg, adv_ok, adv_msg
                    ),
                );
            }
            Err(e) => {
                s.native_runtime_initialized = true;
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "peripheral_start", "local", "error", e);
            }
        }
        r.map_err(CoreError::ble)
    }

    pub fn stop_peripheral_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.stop_peripheral();
            Self::push_diagnostic(
                &mut s,
                "peripheral_stop",
                "local",
                "ok",
                "Native Rust BLE peripheral GATT server stopped",
            );
        }
    }

    pub fn connect_peer_sync(&self, address: &str) -> Result<(usize, String), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let r = s.backend.connect_peer(address);
        match &r {
            Ok((mtu, mode)) => {
                s.active_mtu = *mtu;
                s.registry
                    .connected_central
                    .insert(address.to_ascii_uppercase(), (*mtu, *mode));
                Self::push_diagnostic(
                    &mut s,
                    "gatt_connected",
                    address,
                    "ok",
                    &format!("Connected; MTU={}, write_mode={}", mtu, mode.as_str()),
                );
            }
            Err(e) => {
                s.last_error = Some(e.clone());
                Self::push_diagnostic(&mut s, "gatt_connect", address, "error", e);
            }
        }
        r.map(|(mtu, mode)| (mtu, mode.as_str().to_string()))
            .map_err(CoreError::ble)
    }

    pub fn disconnect_peer_sync(&self, address: &str) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.disconnect_peer(address);
            s.registry
                .connected_central
                .remove(&address.to_ascii_uppercase());
            Self::push_diagnostic(
                &mut s,
                "gatt_disconnected",
                address,
                "ok",
                "Disconnected central GATT link",
            );
        }
    }

    pub fn write_peer_sync(&self, address: &str, data: &[u8]) -> Result<(), CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let mtu = s
            .registry
            .connected_central
            .get(&address.to_ascii_uppercase())
            .map(|(m, _)| *m)
            .unwrap_or(s.active_mtu);
        let chunk_size = compute_ble_write_chunk_size(mtu);
        for chunk in data.chunks(chunk_size) {
            s.backend
                .write_peer(address, chunk)
                .map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(())
    }

    pub fn notify_client_sync(&self, client_id: &str, data: &[u8]) -> Result<bool, CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let mtu = s
            .registry
            .server_clients
            .iter()
            .find(|(cid, _)| cid.eq_ignore_ascii_case(client_id))
            .map(|(_, m)| *m)
            .unwrap_or(MIN_BLE_MTU);
        let chunk_size = compute_ble_write_chunk_size(mtu);
        for chunk in data.chunks(chunk_size) {
            s.backend
                .notify_client(client_id, chunk)
                .map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(true)
    }

    pub fn notify_clients_sync(&self, data: &[u8]) -> Result<usize, CoreError> {
        let mut s = self
            .state
            .lock()
            .map_err(|_| CoreError::ble("BLE state lock poisoned"))?;
        let min_mtu = s
            .registry
            .server_clients
            .values()
            .copied()
            .min()
            .unwrap_or(MIN_BLE_MTU);
        let chunk_size = compute_ble_write_chunk_size(min_mtu);
        let mut last_count = 0usize;
        for chunk in data.chunks(chunk_size) {
            last_count = s.backend.notify_clients(chunk).map_err(CoreError::ble)?;
        }
        s.packets_sent = s.packets_sent.saturating_add(1);
        Ok(last_count)
    }

    pub fn is_central_peer_connected(&self, address: &str) -> bool {
        let norm = address.trim().to_ascii_uppercase();
        self.state
            .lock()
            .map(|s| s.registry.connected_central.contains_key(&norm))
            .unwrap_or(false)
    }

    pub fn is_server_client_connected(&self, client_id: &str) -> bool {
        self.state
            .lock()
            .map(|s| {
                s.registry
                    .server_clients
                    .keys()
                    .any(|cid| cid.eq_ignore_ascii_case(client_id))
            })
            .unwrap_or(false)
    }

    pub fn server_client_mtu(&self, client_id: &str) -> Option<usize> {
        self.state.lock().ok().and_then(|s| {
            s.registry
                .server_clients
                .iter()
                .find(|(cid, _)| cid.eq_ignore_ascii_case(client_id))
                .map(|(_, mtu)| *mtu)
        })
    }

    pub fn drain_events_rust(&self) -> Vec<BleRuntimeEvent> {
        let mut out = Vec::new();
        // Priority 1: drain all critical GATT data & lifecycle events first so
        // untrusted BLE advertisement traffic can never starve Noise handshakes.
        if let Ok(mut rx) = self.event_rx.lock() {
            while let Ok(ev) = rx.try_recv() {
                self.record_drained_event(&ev);
                out.push(ev);
            }
        }
        // Priority 2: drain bounded discovery events.
        if let Ok(mut disc_rx) = self.discovery_rx.lock() {
            while let Ok(ev) = disc_rx.try_recv() {
                self.record_drained_event(&ev);
                out.push(ev);
            }
        }
        out
    }

    fn record_drained_event(&self, ev: &BleRuntimeEvent) {
        match ev {
            BleRuntimeEvent::PeerDiscovered {
                address,
                name,
                peer_id,
                rssi,
                service_uuids,
                matched_by,
            } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry.upsert_discovered(BleDiscoveredPeer {
                        address: address.clone(),
                        name: name.clone(),
                        peer_id: peer_id.clone(),
                        rssi: *rssi,
                        service_uuids: service_uuids.clone(),
                        last_seen: now_unix_seconds(),
                        matched_by: matched_by.clone(),
                    });
                }
            }
            BleRuntimeEvent::PeerDisconnected { address, .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry
                        .connected_central
                        .remove(&address.to_ascii_uppercase());
                }
            }
            BleRuntimeEvent::NotificationReceived { .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.packets_received = s.packets_received.saturating_add(1);
                }
            }
            BleRuntimeEvent::ServerWriteReceived { client_id, .. } => {
                if let Ok(mut s) = self.state.lock() {
                    s.packets_received = s.packets_received.saturating_add(1);
                    s.registry
                        .server_clients
                        .entry(client_id.clone())
                        .or_insert(MIN_BLE_MTU);
                }
            }
            BleRuntimeEvent::ServerClientSubscribed { client_id, mtu } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry
                        .server_clients
                        .insert(client_id.clone(), mtu.unwrap_or(MIN_BLE_MTU));
                }
            }
            BleRuntimeEvent::ServerClientUnsubscribed { client_id } => {
                if let Ok(mut s) = self.state.lock() {
                    s.registry.server_clients.remove(client_id);
                }
            }
            BleRuntimeEvent::Error { stage, message } => {
                if let Ok(mut s) = self.state.lock() {
                    s.last_error = Some(message.clone());
                    Self::push_diagnostic(&mut s, stage, "local", "error", message);
                }
            }
            _ => {}
        }
    }

    pub fn telemetry_snapshot(&self) -> BleTelemetrySnapshot {
        let Ok(s) = self.state.lock() else {
            return BleTelemetrySnapshot {
                backend_name: "Unknown".to_string(),
                rust_ble_active: false,
                native_runtime_supported: false,
                native_adapter_probed: false,
                scanning_active: false,
                peripheral_active: false,
                peripheral_failed: false,
                overall_ble_status: "Unavailable".to_string(),
                adapter_present: false,
                adapter_name: "Unavailable".to_string(),
                adapter_state: "Not initialized".to_string(),
                central_supported: false,
                peripheral_supported: false,
                central_status: "Not initialized".to_string(),
                peripheral_status: "Not initialized".to_string(),
                peripheral_error: None,
                failed_stage: None,
                error_code: None,
                hresult: None,
                discovered_peers_count: 0,
                connected_central_count: 0,
                connected_server_clients_count: 0,
                active_mtu: DEFAULT_BLE_MTU,
                packets_sent: 0,
                packets_received: 0,
                last_error: None,
                diagnostic_detail: String::new(),
            };
        };
        let pdiag = s.backend.peripheral_diagnostics();
        let scanning = s.backend.is_scanning();
        let runtime_supported = s.backend.supports_native_runtime();
        let adapter = s.last_adapter.clone().unwrap_or_else(|| {
            BleAdapterSnapshot::unavailable(s.backend.backend_label(), "Adapter not yet probed")
        });
        let (central_status, peripheral_status, overall_status) = compute_role_status_labels(
            s.probe_completed,
            &adapter,
            scanning,
            s.central_scan_error.as_deref(),
            &pdiag,
        );
        let native_runtime_active = runtime_supported
            && (scanning
                || pdiag.gatt_advertising_active
                || !s.registry.connected_central.is_empty()
                || !s.registry.server_clients.is_empty());
        let rust_ble_active = runtime_supported
            && (s.probe_completed || s.native_runtime_initialized || native_runtime_active);

        BleTelemetrySnapshot {
            backend_name: s.backend.backend_label().to_string(),
            rust_ble_active,
            native_runtime_supported: runtime_supported,
            native_adapter_probed: s.probe_completed,
            scanning_active: scanning,
            peripheral_active: pdiag.gatt_advertising_active,
            peripheral_failed: pdiag.init_state == "Failed",
            overall_ble_status: overall_status,
            adapter_present: adapter.adapter_present,
            adapter_name: adapter.adapter_name.clone(),
            adapter_state: if s.probe_completed {
                adapter.radio_state.clone()
            } else {
                "Not initialized".to_string()
            },
            central_supported: adapter.central_supported,
            peripheral_supported: adapter.peripheral_supported,
            central_status,
            peripheral_status,
            peripheral_error: pdiag.last_gatt_error.clone(),
            failed_stage: pdiag.last_gatt_stage.clone(),
            error_code: pdiag.last_gatt_error_code,
            hresult: pdiag.last_gatt_hresult.clone(),
            discovered_peers_count: s.registry.discovered.len(),
            connected_central_count: s.registry.connected_central.len(),
            connected_server_clients_count: s.registry.server_clients.len(),
            active_mtu: s.active_mtu,
            packets_sent: s.packets_sent,
            packets_received: s.packets_received,
            last_error: s.last_error.clone(),
            diagnostic_detail: adapter.diagnostic_detail.clone(),
        }
    }

    pub fn discovered_peers_list(&self) -> Vec<PyDiscoveredPeerTuple> {
        self.state
            .lock()
            .map(|s| {
                s.registry
                    .discovered
                    .values()
                    .map(|p| {
                        (
                            p.address.clone(),
                            p.name.clone(),
                            p.peer_id.clone(),
                            p.rssi,
                            p.service_uuids.clone(),
                            p.last_seen,
                            p.matched_by.clone(),
                        )
                    })
                    .collect()
            })
            .unwrap_or_default()
    }

    pub fn connected_central_peers_list(&self) -> Vec<String> {
        self.state
            .lock()
            .map(|s| {
                let mut v: Vec<String> = s.registry.connected_central.keys().cloned().collect();
                v.sort();
                v
            })
            .unwrap_or_default()
    }

    pub fn shutdown_sync(&self) {
        if let Ok(mut s) = self.state.lock() {
            s.backend.shutdown();
            s.registry.clear();
            Self::push_diagnostic(
                &mut s,
                "shutdown",
                "local",
                "ok",
                "Native Rust BLE transport shut down cleanly",
            );
        }
    }
}

/// Compute truthful Central/Peripheral/Overall operational status labels.
///
/// Always evaluates recorded runtime failures BEFORE hardware capability flags
/// so a failed GATT startup (e.g. Windows status 3 / Aborted) is never masked
/// as `"Idle (Supported)"` or `"Stopped"`.
pub fn compute_role_status_labels(
    probe_completed: bool,
    adapter: &BleAdapterSnapshot,
    scanning: bool,
    central_scan_error: Option<&str>,
    pdiag: &PeripheralDiagnostics,
) -> (String, String, String) {
    let radio_lower = adapter.radio_state.to_ascii_lowercase();
    let radio_disabled =
        adapter.adapter_present && matches!(radio_lower.as_str(), "off" | "disabled");
    let radio_on = adapter.adapter_present && radio_lower == "on";

    let central_status = if scanning {
        "Active (Scanning)".to_string()
    } else if let Some(err) = central_scan_error {
        format!("Failed — {}", err)
    } else if !probe_completed {
        "Not initialized".to_string()
    } else if !adapter.adapter_present {
        "Unavailable".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if !radio_on {
        "Unavailable".to_string()
    } else if adapter.central_supported {
        "Idle (Supported)".to_string()
    } else {
        "Not supported".to_string()
    };

    let peripheral_status = if pdiag.gatt_advertising_active {
        "Active (GATT Ready)".to_string()
    } else if pdiag.init_state == "Failed" {
        pdiag.gatt_advertisement_status.clone()
    } else if pdiag.init_state == "Unsupported" {
        "Not supported".to_string()
    } else if !probe_completed {
        "Not initialized".to_string()
    } else if !adapter.adapter_present {
        "Unavailable".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if !radio_on {
        "Unavailable".to_string()
    } else if !adapter.peripheral_supported {
        "Not supported".to_string()
    } else if pdiag.init_state == "Stopped" {
        "Stopped".to_string()
    } else {
        "Idle (Supported)".to_string()
    };

    let overall_status = if !probe_completed && !scanning && !pdiag.gatt_advertising_active {
        "Not initialized".to_string()
    } else if probe_completed && !adapter.adapter_present {
        "Unavailable (No Bluetooth adapter)".to_string()
    } else if radio_disabled {
        "Bluetooth disabled".to_string()
    } else if scanning && pdiag.gatt_advertising_active {
        "Operational (Central + Peripheral)".to_string()
    } else if scanning {
        "Operational (Central-only)".to_string()
    } else if pdiag.gatt_advertising_active {
        "Operational (Peripheral-only)".to_string()
    } else if pdiag.init_state == "Failed" && central_scan_error.is_some() {
        "Failed (No usable BLE role)".to_string()
    } else if radio_on {
        "Idle (Adapter ready)".to_string()
    } else {
        "Unavailable".to_string()
    };

    (central_status, peripheral_status, overall_status)
}
