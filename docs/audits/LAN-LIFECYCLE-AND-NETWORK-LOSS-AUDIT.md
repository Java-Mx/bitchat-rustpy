# BitChat Native LAN Lifecycle, Network Disconnect Detection & CI Test Failure Audit

**Repository:** `Java-Mx/bitchat-rustpy`  
**Target Release:** `v0.7.0` (in-place stabilization update under `v0.7.0`)  
**Scope:** Native Rust/Tokio LAN transport (`bitchat-core`), session runtime propagation, and TUI status accuracy  
**Date:** 2026-12-21  

---

## 1. Executive Summary

This audit documents the investigation, root causes, implementation fixes, and verification results for two P0 reliability defects in BitChat's native Rust LAN transport:

1. **Problem A — Failing CI Rust Test (`macos-latest`):** `lan::tests::test_native_lan_manager_honest_status_bounds_and_deterministic_restart` failed repeatedly on `macos-latest` (`macos-26-arm64`) with `Address already in use (os error 48)` when rebinding the same UDP discovery port immediately after `stop_for_test()` in a 10-iteration restart loop (`rust/bitchat-core/src/lan/mod.rs:405`).
2. **Problem B — Stale LAN `Connected` Status After Wi-Fi Disconnect on Windows:** Turning Wi-Fi off on Windows left BitChat reporting LAN as `Connected` because `SharedLanState::apply_interfaces()` never invalidated active peer connections or stale discovered peers, allowed virtual/VPN adapters (e.g., VirtualBox Host-Only `192.168.56.1/24`, WSL `vEthernet`, Tailscale) to keep LAN falsely alive, refreshed interfaces only slowly inside the discovery broadcast loop, and relied on a 120-second idle TCP read timeout with 30s/10s keepalive probes.

Both defects were resolved at their architectural source in `rust/bitchat-core/src/lan/manager.rs`, with session-level propagation in `rust/bitchat-core/src/application/session.rs` and truthful no-network status rendering in `rust/bitchat-tui/src/ui/components/{status_bar.rs,header.rs}`. No test assertions were weakened, no arbitrary sleeps were introduced, and Ethernet-present failover is preserved without hardcoding Wi-Fi-only assumptions.

---

## 2. Problem A — Root Cause of Deterministic Restart Failure (`macos-latest`)

### 2.1 Observed Failure

Across consecutive GitHub Actions CI runs on `macos-latest` (`macos-26-arm64`), including runs `50764236800`, `50771486969`, `50772052624` (port `51260`), and `50773731073` (port `59114`), `cargo test -p bitchat-core --lib` failed deterministically in ~4.5 ms at `rust/bitchat-core/src/lan/mod.rs:405:58`:

```text
thread 'lan::tests::test_native_lan_manager_honest_status_bounds_and_deterministic_restart' panicked at rust/bitchat-core/src/lan/mod.rs:405:58:
called `Result::unwrap()` on an `Err` value: CoreError { kind: Value, message: "Could not bind UDP discovery listen socket on port 59114: Address already in use (os error 48)" }
```

### 2.2 Root Causes Identified

1. **macOS non-atomic `socket()` + `FD_CLOEXEC` vs. concurrent `std::process::Command::spawn()` FD inheritance race:**
   - Unlike Linux (atomic `SOCK_CLOEXEC`) and Windows (`WSA_FLAG_NO_HANDLE_INHERIT`), macOS lacks `SOCK_CLOEXEC`. Both `socket2::Socket::new()` and `mio::net::TcpListener::bind()` perform a non-atomic two-step `socket()` followed by `fcntl(fd, F_SETFD, FD_CLOEXEC)`.
   - Because Rust's `std::process::Command::spawn()` on macOS does not set `POSIX_SPAWN_CLOEXEC_DEFAULT`, concurrent subprocess invocations (`route -n get default` in `interfaces.rs` during parallel tests, or `system_profiler` in `ble/macos_corebt.rs`) inherited newly created UDP and TCP socket descriptors during that window and held the ports bound until the child exited (~5–15 ms later), producing `EADDRINUSE (os error 48)` immediately after `close()`.
   - Confirmed across three consecutive macOS CI logs: in runs `50772052624` (UDP), `50773731073` (UDP), and `50821039555` (TCP), the `EADDRINUSE` failure occurred 5–8 ms before `test_host_network_snapshot_parsing_and_missing_fields` (which spawns `route -n get default`) completed.
2. **macOS XNU `in_pcbbind` rejection with `SO_REUSEADDR = false` on rapid UDP close/rebind:**
   - `bind_udp_listener_socket()` explicitly set `sock.set_reuse_address(false)` on all Unix platforms including macOS. On BSD/XNU, setting `SO_REUSEADDR = true` **with `SO_REUSEPORT = false`** allows immediate rebinding of a recently-closed socket while still rejecting any two concurrently active UDP sockets bound to the exact same `(addr, port)` with `EADDRINUSE` (preserving honest bind-conflict detection).
3. **Lifecycle & cancellation edge cases hardened concurrently:**
   - `listen_handle` and `bcast_handle` used unbiased `tokio::select!` without checking `borrow_and_update()` at loop entry or breaking on `watch::RecvError` (sender dropped).
   - `bcast_handle` ran its initial `transmit_broadcast_round()` outside `tokio::select!`, ignoring an immediate stop signal.
   - The TCP listener in `start_sync()` lacked a `GuardedTcpListener` + drop-acknowledgement channel matching `GuardedUdpSocket`.
   - `await_graceful_then_abort_tasks()` only waited when `Handle::try_current().is_err()`, falling back to non-awaiting `abort()` if invoked from inside a multi-thread Tokio runtime worker.
   - Failed startup paths in `start_discovery_for_test()` and `tcp_listener.local_addr()` could leave stale `is_running` / `engine_state` values instead of rolling back to `Error`.

---

## 3. Problem B — Root Cause of Stale LAN `Connected` Status After Wi-Fi Off (Windows)

Tracing the full lifecycle from OS network interfaces through `NativeLanTransportManager`, `NativeSessionRuntime`, and the TUI revealed six compounding defects:

1. **No connection invalidation on interface loss (`manager.rs`):** `SharedLanState::apply_interfaces()` refreshed `selected_interface_name` and `broadcast_targets`, but never checked or invalidated `self.connections` or `self.discovered_peers`. Furthermore, `PeerConnectionEntry` did not store the socket's bound `local_ip` (`stream.local_addr()`), making it impossible to distinguish Wi-Fi connections from surviving Ethernet or loopback connections.
2. **Virtual/VPN adapters kept LAN falsely alive:** `apply_interfaces()` accepted any `is_up` non-loopback non-link-local IPv4 interface — including VirtualBox Host-Only (`192.168.56.1/24`), WSL `vEthernet`, and VPN tunnels — as `selected_interface` and broadcast sources when Wi-Fi went down.
3. **Slow, discovery-coupled interface refresh:** Interface enumeration only ran every `3 * broadcast_interval_secs` (9 s default; up to 180 s with long intervals) inside `bcast_handle`, and never ran when UDP discovery was stopped (`Listening` phase). There was no Windows OS network-change notification listener.
4. **Broadcast fallback on dead networks:** When `interface_broadcast_plan` was empty, `transmit_broadcast_round()` fell back to binding `0.0.0.0` and sending to `255.255.255.255`, potentially recording false broadcast success with zero physical interfaces up.
5. **Slow dead-peer detection and asymmetric write-failure cleanup:** TCP keepalive was 30 s idle / 10 s interval with a 120 s read timeout, and write failures in `write_handle` (or `TrySendError::Closed` in `try_send_payload_sync`/`send_payload_sync`) did not immediately remove the dead connection entry and emit `peer_disconnected`.
6. **Unhandled `network_interface_changed` in `NativeSessionRuntime`:** `handle_lan_event()` ignored `"network_interface_changed"` and did not transition `TransportKind::Lan` state in `backend.connect` when physical network availability changed or peer count dropped to zero.

---

## 4. Architectural Changes Implemented

### 4.1 `rust/bitchat-core/src/runtime.rs`, `lan/manager.rs`, `lan/interfaces.rs`, `ble/macos_corebt.rs`

- **macOS `FD_CLOEXEC` / `Command::spawn()` synchronization (`runtime.rs`):**
  - Added `MACOS_FD_SPAWN_LOCK: RwLock<()>` on macOS: `bind_udp_listener_socket`, `bind_udp_sender_socket`, and `bind_tcp_listener_socket` hold a shared read lock across `Socket::new()` + `set_socket_cloexec()`, while `run_command_output_cloexec_safe()` holds the exclusive write lock only across `Command::spawn()` (immediately released before `wait_with_output()`). Applied to `route -n get default` (`lan/interfaces.rs`) and `system_profiler` (`ble/macos_corebt.rs`), eliminating child-process socket fd inheritance completely.
- **Platform-correct UDP & TCP socket options (`bind_udp_listener_socket`, `bind_tcp_listener_socket`):**
  - Windows: `SO_REUSEADDR = false` + `SO_EXCLUSIVEADDRUSE = 1` for both UDP and TCP listeners.
  - macOS: `FD_CLOEXEC` (under `macos_fd_creation_guard()`), `SO_REUSEADDR = true` + `SO_REUSEPORT = false` on UDP, `SO_REUSEADDR = true` on TCP.
  - Linux / other Unix: `FD_CLOEXEC`, `SO_REUSEADDR = false` on UDP, `SO_REUSEADDR = true` on TCP.
- **Deterministic socket & task teardown:**
  - Added `GuardedTcpListener` + `tcp_socket_dropped_rx` alongside `GuardedUdpSocket` + `discovery_socket_dropped_rx`.
  - Upgraded `listen_handle`, `bcast_handle`, `accept_handle`, `read_handle`, and `write_handle` to check `borrow_and_update()` before selecting, use `biased;` `tokio::select!`, break on `watch::RecvError`, and cancel initial `transmit_broadcast_round` on stop.
  - Upgraded `await_graceful_then_abort_tasks()` to support `tokio::task::block_in_place` when invoked on a multi-thread Tokio runtime worker.
  - Added startup-failure rollback in `start_sync()` and `start_discovery_for_test()`.
- **Strict physical-interface selection & connection invalidation:**
  - Added `is_usable_physical_lan_interface()` requiring `is_up && !is_virtual && !loopback && !link_local && !unspecified && !multicast`.
  - Added `local_ip: Option<Ipv4Addr>` to `PeerConnectionEntry` (captured via `stream.local_addr()` in `prepare_peer_connection`).
  - Added `has_usable_physical_interface: bool` to `SharedLanState` and `LanTelemetrySnapshot`.
  - Added idempotent `SharedLanState::remove_connection_and_notify(addr, reason)` used uniformly across `apply_interfaces`, `read_handle`, `write_handle`, `disconnect_peer_sync`, `try_send_payload_sync`, and `send_payload_sync`.
  - Updated `apply_interfaces()` to:
    1. Sort interfaces deterministically by `(score desc, interface_index, name)`.
    2. Select only usable physical interfaces for `selected_interface`, `interface_broadcast_plan`, and `broadcast_targets` (never virtual/VPN adapters).
    3. Immediately cancel and remove any non-loopback connection whose `local_ip` is no longer in `active_physical_ips` (emitting `peer_disconnected` with `reason: "network_interface_lost"`), while preserving connections on still-active physical interfaces (e.g., Ethernet) and loopback (`127.0.0.1`).
    4. Prune discovered peers belonging to vanished physical subnets (`peer_lost` with `reason: "network_interface_lost"`).
    5. Return `true` when physical connectivity recovers (`!prev_has_physical && has_usable_physical_interface`).
  - Added `pub fn apply_interface_snapshot(&self, ifaces: Vec<NativeLanInterface>) -> bool` for deterministic testing and external reconciliation.
- **OS-event-driven + responsive network monitoring (`spawn_network_monitor_task`):**
  - Spawned inside `start_sync()` and cancelled deterministically by `shutdown_rx`.
  - On Windows: registers Win32 `NotifyIpInterfaceChange(AF_INET, ...)` with a RAII `WinIpChangeRegistration` guard calling `CancelMibChangeNotify2` synchronously on drop (preventing any use-after-free), debounced at 100 ms, paired with a 2-second fallback poll.
  - On Linux & macOS: 2-second `getifaddrs` poll via `spawn_blocking`.
  - On physical network recovery, immediately triggers `transmit_broadcast_round()` when broadcasting is active.
- **Tighter TCP keepalive & honest zero-interface broadcasting:**
  - Tightened `configure_tcp_socket_options` keepalive to `10s` idle / `3s` interval.
  - Removed the misleading `0.0.0.0 -> 255.255.255.255` fallback in `transmit_broadcast_round()` when `plan.is_empty()` and prevented redundant per-tick OS enumeration once interfaces are initialized (`selected_reason == "not_initialized"`).
  - Updated `honest_status_label()` to report `"LAN: No Active Network Interface"` when running on a non-loopback bind with zero connections and no usable physical interface.

### 4.2 Caller & UI Propagation

- **`rust/bitchat-core/src/application/session.rs`:**
  - Handled `"network_interface_changed"` in `handle_lan_event()` to update `backend.connect` and `backend.peers` local address context and synchronize `TransportKind::Lan` state (`Connected`, `Degraded`, or `Scanning`).
  - Updated `"peer_disconnected"` and `start_transport(TransportKind::Lan)` to sync `TransportKind::Lan` state accurately when connected peers drop to zero or no physical interface is available.
- **`rust/bitchat-tui/src/ui/components/status_bar.rs` & `header.rs`:**
  - Rendered `"○ LAN No Active Network • Waiting for Wi-Fi / Ethernet"` (status bar) and `"○ No Network"` (header) strictly when `NativeLanTransportManager` reports `!has_usable_physical_interface && selected_reason == "no_usable_physical_ipv4_interface"` on a non-loopback bind, never faking status over stale transport state.

---

## 5. Regression Tests Added

- **`rust/bitchat-core/src/lan/mod.rs`:**
  - Retained `test_native_lan_manager_honest_status_bounds_and_deterministic_restart` completely unmodified.
  - Added `test_lan_lifecycle_restart_conflict_startup_failure_and_task_cleanup` (Section 6A: initial stopped state, repeated full TCP+UDP fixed-port restarts, active conflict detection, startup-failure state rollback, zero leaked background/discovery/peer tasks).
  - Added `test_lan_network_interface_transitions_all_nine_scenarios` (Section 6B: all 9 required interface transitions — Wi-Fi only, Wi-Fi off, Wi-Fi recovery, Wi-Fi off with Ethernet active, Ethernet off, all interfaces gone, IP address change with old connection invalidation, preferred interface switch preserving active Wi-Fi connection, and VirtualBox/WSL/Tailscale virtual/VPN adapters failing to keep LAN alive).
  - Added `test_lan_connection_invalidation_on_interface_loss_ethernet_preservation_and_recovery` (Section 6C: Wi-Fi connection cancelled + `peer_disconnected` + Wi-Fi peer pruned while Ethernet connection & peer survive; full loss cancels Ethernet connection and transitions out of `Connected`; Wi-Fi recovery restores physical interface; broadcast on zero physical interfaces returns `0` and never reports success).
  - Added `test_lan_status_invariants_all_six_phases_and_discovered_never_connected` (Section 6D: `Stopped`, `Disabled`, `DiscoveryOnly` with discovered peers never `Connected`, `Listening`, `Connected`, and `Error`).
- **`rust/bitchat-core/tests/lan_state_accuracy.rs`:**
  - Added `lan_state_11_real_tcp_abrupt_drop_cleanup_and_reconnection_recovery` (real loopback TCP connection abrupt drop -> read failure cleanup -> reconnection recovery without restarting local node).
  - Added `lan_state_12_session_network_loss_and_recovery_propagation` (full `NativeSessionRuntime` propagation of Wi-Fi loss with VirtualBox-only adapter -> `ConnectionState::Degraded`, and Wi-Fi recovery -> `ConnectionState::Scanning`).

---

## 6. Verification Evidence

### 6.1 Automated Local Verification (Windows 11 x64, `rustc 1.99.1`)

- `cargo fmt --all -- --check`: **PASS**
- `cargo clippy --workspace --all-targets -- -D warnings`: **PASS**
- `cargo test -p bitchat-core --lib`: **PASS** (57 passed; 0 failed)
- `cargo test -p bitchat-core --lib lan::`: **PASS** (13 passed; 0 failed)
- `test_native_lan_manager_honest_status_bounds_and_deterministic_restart` × 25 consecutive runs: **PASS** (25/25)
- `cargo test -p bitchat-core --test lan_state_accuracy`: **PASS** (8 passed; 0 failed)
- `cargo test --workspace --tests`: **PASS** (all workspace crates including `bitchat-tui` 25/25)
- `python scripts/check_versions.py`: **PASS** (all version references aligned at `0.7.0`)

### 6.2 Cross-Platform CI & Release Verification

- **CI Run `50842754234` (`5a7edc9`):** **PASS** on `macos-latest` (2m6s), `ubuntu-latest` (2m32s), `windows-latest` (2m39s), and `Security audit`.
- **CI Run `50863402371` (`eeb6bc2`, consolidated `main`):** **PASS** across `macos-latest`, `ubuntu-latest`, `windows-latest`, plus `Build` (`50863402399`) and `Security` (`50863402428`).
- **Release Run `50868190958` (`v0.7.0` from `eeb6bc2`):** **PASS** across `Build macOS Standalone Rust Archive`, `Build Linux Distributables (.deb, AppImage & Flatpak)`, `Build Windows Distributables (.exe, .msix & WinGet)`, and `Publish GitHub Release & WinGet`.

### 6.3 Physical / Manual Hardware Verification Matrix

| Scenario | Status | Notes |
|---|---|---|
| Live physical two-machine Windows LAN connection followed by toggling Windows Wi-Fi OFF (no Ethernet) | **NOT VERIFIED** | Cannot physically toggle host Wi-Fi adapter or control a second physical machine in this environment; deterministic unit & session tests cover the exact state machine and Win32 `NotifyIpInterfaceChange` compiles cleanly. |
| Live physical Windows Wi-Fi OFF while physical Ethernet remains plugged in | **NOT VERIFIED** | Verified deterministically via `test_lan_network_interface_transitions_all_nine_scenarios` and `test_lan_connection_invalidation_on_interface_loss_ethernet_preservation_and_recovery`. |
| Live physical Windows Wi-Fi OFF -> ON recovery without restarting app | **NOT VERIFIED** | Verified deterministically via `lan_state_12_session_network_loss_and_recovery_propagation` and unit tests. |
| Live physical macOS/Linux host LAN restart & Wi-Fi toggle | **NOT VERIFIED** | Automated macOS & Linux verification runs on GitHub Actions `macos-latest` and `ubuntu-latest` runners. |

---

## 7. Residual Risks & Follow-Ups

- **Physical two-device Wi-Fi toggle QA:** Perform a real two-machine Windows LAN test (disconnecting Wi-Fi while VirtualBox/WSL adapters remain enabled, and testing Ethernet failover) to confirm end-to-end UX timing with real Win32 `NotifyIpInterfaceChange` events.
- **IPv6 LAN support:** Current BitChat LAN transport and `NotifyIpInterfaceChange(AF_INET, ...)` are IPv4-only by protocol design; future IPv6 LAN support would require `AF_UNSPEC` monitoring and IPv6 local-address tracking.
- **macOS `Notify` equivalent:** Linux and macOS currently use a 2-second `getifaddrs` poll (sub-millisecond in-process, zero subprocesses). If sub-second interface-loss detection is later required on Linux/macOS, `PF_ROUTE` (macOS) and Netlink `RTMGRP_IPV4_IFADDR` (Linux) can be added behind the same `spawn_network_monitor_task` abstraction.
