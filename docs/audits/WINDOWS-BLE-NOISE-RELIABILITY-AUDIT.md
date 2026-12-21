# BitChat — Windows BLE, Noise XX, Transport Reliability & Security Investigation Audit

- **Repository:** `Java-Mx/bitchat-rustpy` (`D:\bitchat-python`, branch `main`, base HEAD `a53f586`)
- **Audit Scope:** Windows native Rust BLE (`windows_winrt.rs`), shared BLE transport (`manager.rs`, `connection.rs`, `types.rs`, `advertisement.rs`, `linux_bluez.rs`, `macos_corebt.rs`), production Noise XX (`noise.rs`, `crypto.rs`), shared protocol engine (`engine.rs`), framing/fragmentation (`protocol.rs`, `fragmentation.rs`), and session runtime (`application/session.rs`).
- **Cryptographic Engine Under Test:** Production `NativeNoiseHandshakeState` / `NativeNoiseSession` (`Noise_XX_25519_ChaChaPoly_SHA256`), cross-verified against independent `snow` oracle (`rust/bitchat-core/tests/noise_snow_oracle.rs`).
- **Host Environment Tested:** Microsoft Windows 11 Home Single Language `10.0.26300` (Build `26300`), `Intel(R) Wireless Bluetooth(R)` (`USB\VID_8087&PID_0033`), Intel Driver `24.70.0.4`, unpackaged native Win32 Rust executable.

---

## 1. Executive Summary

This P0 release-blocking investigation audited BitChat's complete Windows BLE-to-Noise XX stack from WinRT radio discovery through GATT data transfer, BLE fragmentation/reassembly, Noise XX handshake authentication, and multi-peer session management.

**Major Empirical Breakthrough — Windows GATT Peripheral Status 3 (`Aborted`) Was a BitChat Software Bug, Not an Unpackaged Win32 OS Prohibition:**
Live WinRT probes on Windows 11 Build 26300 (`Intel(R) Wireless Bluetooth(R)` driver `24.70.0.4`) proved that calling `GattServiceProvider::StartAdvertisingWithParameters(IsDiscoverable=true, IsConnectable=true)` in an **unpackaged Win32 `.exe`** **does work** and transitions to `GattServiceProviderAdvertisementStatus::Started (2)` with `BluetoothError::Success (0)`. However, WinRT transiently emits `Status=3 (Aborted), Error=0 (BluetoothError::Success)` at `+9..20ms` during HCI controller arbitration before reaching `Started (2)` at `+23..114ms`. BitChat's `windows_winrt.rs` poll loop broke immediately on the first sight of `Status=3` (~10ms) without inspecting `args.Error()`, immediately called `provider.StopAdvertising()`, and declared `"Failed — Windows status 3 (Aborted)"` — killing its own working GATT Peripheral server. After fixing this startup state machine, production `NativeBleTransportManager::start_scan_sync()` + `start_peripheral_sync()` both succeed simultaneously on this host with `overall_ble_status = "Operational (Central + Peripheral)"` and `peripheral_status = "Active (GATT Ready)"`.

**Critical Production Software Defects Uncovered and Resolved (10 Confirmed P0/P1 Defects):**
1. **BLE Fragmentation Off-by-One + ATT MTU Double-Chunking Corruption (`fragmentation.rs`, `manager.rs`, `session.rs`):** `fragment_wire_packet_for_ble` miscalculated the unpadded BitChat header overhead as `21 + 13 = 34` instead of `22 + 13 = 35` bytes (`14B fixed + 8B sender + 13B fragment header`). For every MTU in `54..=187` (including the global iOS/macOS/Windows/Android standard **MTU 185**, where `max_write = 182`), emitted fragments were `183` bytes (`max_write + 1`), causing `write_peer_sync` to split every fragment into `[182B, 1B]` raw ATT writes that `decode_packet_slice` rejected 100% of the time. At default ATT **MTU 23** (`max_write = 20`), 51B fragments were split into `[20B, 20B, 11B]` with no receiver-side ATT PDU reassembly, also guaranteeing 100% packet loss. Fixed with exact 35B overhead + bounded per-link `BlePduStreamReassembler` for minimal ATT MTU 23..38.
2. **Windows WinRT GATT Peripheral Startup Race (`windows_winrt.rs`):** Fixed premature teardown on transient `Aborted (3)` with `BluetoothError::Success (0)`, added `args.Error()` (`BluetoothError`) capture and reporting, and added full WinRT `EventRegistrationToken` storage and unregistration.
3. **Noise XX Empty-Payload AEAD Tag Authentication Bypass (`noise.rs`):** `NativeNoiseSymmetricState::decrypt_and_hash_internal` short-circuited `if ciphertext.is_empty()` even when `cipher_state.has_key_internal() == true`, allowing a stripped 16-byte Poly1305 tag on empty M2/M3 payloads to bypass final AEAD verification. Removed the short-circuit (strict Noise Protocol Framework §5.2 compliance) and added role/step turn parity enforcement plus immediate Curve25519 low-order validation on incoming ephemeral keys.
4. **Unauthenticated Session-Killing DoS via Spoofed Handshake Packets (`engine.rs`):** A spoofed 1-byte or low-order `MSG_NOISE_HANDSHAKE_INIT` or any stray `MSG_NOISE_HANDSHAKE_RESP` immediately reset or destroyed an already `"established"` Noise session. Fixed to validate M1 structure/Curve25519 point before any session state mutation and ignore stray `MSG_NOISE_HANDSHAKE_RESP` on established sessions.
5. **TOFU MITM Order-of-Operations Leak (`session.rs`):** `process_inbound_wire_frame` transmitted `res.outbound_packets` (M3 and flushed pending encrypted DMs) *before* verifying `res.handshake_completed` against pinned TOFU contacts. Reordered so TOFU verification executes fail-closed *before* any outbound packet is sent.
6. **Peripheral Cross-Peer Unicast Data Leak + GATT Read Leak (`windows_winrt.rs`, `linux_bluez.rs`, `session.rs`):** `send_wire_to_peer` unconditionally called broadcast `notify_ble_fragmented(wire)` on top of `write_ble_fragmented(&addr, wire)`, leaking unicast Noise handshakes and encrypted DMs to every subscribed peripheral client and duplicating sends; `ReadRequested` echoed a global `last_value` buffer to any unauthenticated reader. Fixed with targeted `NotifyValueForSubscribedClientAsync` (`notify_client_sync`), strict per-peer unicast routing, and empty `ReadRequested` responses.
7. **Missing OS Central Disconnect Detection, Missing Server Unsubscribe Cleanup & Unregistered WinRT Tokens (`windows_winrt.rs`, `session.rs`):** `ActiveCentralLink` never subscribed to `BluetoothLEDevice::ConnectionStatusChanged` and dropped `GattSession` immediately; `session.rs` ignored `ServerClientUnsubscribed` and `PeerConnected`; fragment assemblies were never purged on peer disconnect. Fixed end-to-end.
8. **Channel Starvation & Swallowed Write/Notify Errors (`windows_winrt.rs`, `manager.rs`, `session.rs`):** High-volume `PeerDiscovered` scan advertisements shared the same 512-item bounded channel as `NotificationReceived`/`ServerWriteReceived`/`PeerDisconnected`; `WriteRequested` lacked payload caps and responded `Respond()` (OK) even on backpressure; `NotifyValueAsync` ignored per-client `GattCommunicationStatus`; `session.rs` discarded write/notify errors with `let _ = ...`. Separated discovery into a dedicated bounded channel (`MAX_BLE_DISCOVERY_EVENTS = 256`), added `MAX_GATT_WRITE_BYTES = 1024` and ATT protocol error responses (`InvalidAttributeValueLength` / `InsufficientResources`), verified per-client notification statuses, and propagated/logged send failures cleanly.
9. **Unauthenticated Routing Hijack (`session.rs`):** `process_inbound_wire_frame` and `PeerDiscovered` unconditionally overwrote `peer_id_to_ble_addr` / `peer_id_to_lan_addr` from unauthenticated cleartext packet headers even for already-established peers. Hardened so established peer routes cannot be hijacked by unauthenticated frames.
10. **Case-Mismatched BLE MTU Lookup & Missing Subscriber MTU Capture (`windows_winrt.rs`, `connection.rs`, `manager.rs`, `session.rs`):** Normalized all BLE link keys (`to_ascii_uppercase()`), captured each subscribed GATT client's `MaxPduSize` in `SubscribedClientsChanged`, and stored per-subscriber MTUs in `BlePeerRegistry::server_clients`.

**Honest Verification Boundary:**
- Deterministic software + protocol + multi-MTU + security + multi-peer verification: **PASS** (139/139 workspace tests pass, `cargo fmt` clean, `cargo clippy --all-targets -D warnings` clean).
- Single-host live Windows 11 WinRT adapter probe, Central scanning, Peripheral GATT Server (`Started (2)`), and Companion Advertisement (`Started (2)`): **PASS** (empirically verified on this host).
- Two-device physical over-the-air Windows↔Windows and Windows↔Fedora BLE tests: **NOT VERIFIED** (only one physical Windows 11 host is present in this environment; no second physical BLE radio/peer device is attached).

---

## 2. Architecture & End-to-End Packet-Flow Diagram

```text
[Peer A: Application / CLI / TUI]
        |
        v
NativeSessionRuntime::send_direct_message()                  [application/session.rs]
        |
        v
NativeProtocolEngine::prepare_direct_message_internal()      [engine.rs]
   |-- If session established:
   |     NativeNoiseSession::encrypt_internal()              [noise.rs: ChaCha20-Poly1305 + 4B LE nonce]
   |     -> encode_local_packet(MSG_NOISE_ENCRYPTED, pad=true) [protocol.rs: 14B hdr + 8B src + 8B dst + ct + PKCS#7]
   |-- If no session:
         Queue pending DM -> Initiator emits MSG_NOISE_HANDSHAKE_INIT (M1: 32B e)
                          -> Responder emits MSG_HANDSHAKE_REQUEST
        |
        v
NativeSessionRuntime::send_wire_to_peer()                    [application/session.rs]
   |-- Central link connected?   -> write_ble_fragmented(addr, wire)
   |-- Peripheral subscriber?    -> notify_ble_client_fragmented(client_id, wire)
   |-- (Unicast NEVER falls back to broadcast notify_clients)
        |
        v
fragment_wire_packet_for_ble(wire, max_write = mtu - 3)      [fragmentation.rs]
   |-- Overhead = MIN_PACKET_SIZE (22) + FRAGMENT_HEADER_SIZE (13) = 35B
   |-- MTU >= 39 (max_write >= 36): chunk_size = min(max_write - 35, 150) => every fragment <= max_write (1 ATT PDU)
   |-- MTU 23..38 (max_write 20..35): chunk_size = 16 => 51B unpadded fragments split across ATT PDUs
        |
        v
NativeBleTransportManager::write_peer_sync() / notify_client_sync()  [ble/manager.rs]
        |
        v
WindowsBleBackend::write_peer() / notify_client()            [ble/windows_winrt.rs]
   |-- Central -> GattCharacteristic::WriteValueWithResultAndOptionAsync (checks GattCommunicationStatus::Success)
   |-- Peripheral -> GattLocalCharacteristic::NotifyValueForSubscribedClientAsync (checks GattCommunicationStatus::Success)
        |
        ===============[ BLE ATT / GATT Link (Over-the-Air or Deterministic Harness) ]===============
        |
        v
WindowsBleBackend WinRT Callbacks                            [ble/windows_winrt.rs]
   |-- Central RX: GattCharacteristic::ValueChanged -> checks <= MAX_GATT_WRITE_BYTES (1024) -> event_tx (dedicated data channel)
   |-- Peripheral RX: GattLocalCharacteristic::WriteRequested -> checks <= 1024 & queue capacity -> Respond() or RespondWithProtocolError()
   |-- Discovery RX: BluetoothLEAdvertisementWatcher::Received -> discovery_tx (isolated from data/control channel)
   |-- Disconnect: BluetoothLEDevice::ConnectionStatusChanged / SubscribedClientsChanged -> event_tx
        |
        v
NativeBleTransportManager::drain_events_rust()               [ble/manager.rs]
   |-- Priority 1: event_rx (GATT data + lifecycle)
   |-- Priority 2: discovery_rx (scan advertisements)
        |
        v
NativeSessionRuntime::handle_ble_event()                     [application/session.rs]
   |-- BlePduStreamReassembler::push_pdu(norm_link, pdu, now) [fragmentation.rs]
   |     Fast path (MTU >= 39): single-PDU valid packet returned immediately
   |     Low-MTU path (MTU 23..38): bounded 4096B per-link accumulator reassembles multi-PDU unpadded wire packet
   |-- process_inbound_wire_frame()
        |
        v
NativeProtocolEngine::process_inbound_frame_internal()       [engine.rs]
   |-- 1. decode_packet_slice()                              [protocol.rs]
   |-- 2. NativeFragmentReassembler::add_fragment_internal() [fragmentation.rs: START/CONTINUE/END -> full wire]
   |-- 3. NativeMeshRouter::evaluate_incoming_raw()          [mesh.rs: loop, rate-limit, TTL, dedup, route]
   |-- 4. Noise XX dispatch:
   |        MSG_NOISE_HANDSHAKE_INIT  -> validate 32B Curve25519 key -> Responder M2
   |        MSG_NOISE_HANDSHAKE_RESP  -> ignore if already established; else M2->M3 or M3->Established
   |        MSG_NOISE_ENCRYPTED       -> fail-closed ChaCha20-Poly1305 decrypt + 64-slot replay window
        |
        v
NativeSessionRuntime TOFU Gate (BEFORE outbound dispatch!)   [application/session.rs]
   |-- Verify remote static fingerprint against pinned `contacts` in config.json
   |-- Mismatch -> abort outbound_packets (no M3/DMs leaked!), close session, disconnect peer, emit Security Warning
   |-- Match / First-seen -> persist TOFU contact, dispatch outbound M2/M3/flushed DMs, deliver decrypted DM + ACK
```

---

## 3. Noise XX Handshake Analysis

**Authoritative implementation:** `rust/bitchat-core/src/noise.rs` (`NativeNoiseCipherState`, `NativeNoiseSymmetricState`, `NativeNoiseHandshakeState`, `NativeNoiseSession`) + `rust/bitchat-core/src/crypto.rs`.

| Handshake Property | Audited Behavior | Status |
|---|---|---|
| Protocol Name | `Noise_XX_25519_ChaChaPoly_SHA256` (32 bytes, exact match with `snow` oracle) | PASS |
| Message 1 (`-> e`) | 32 bytes; Initiator writes, Responder reads; low-order Curve25519 points rejected immediately on receipt (`validate_x25519_public_key_slice`) | PASS |
| Message 2 (`<- e, ee, s, es`) | 96 bytes (`32B e + 48B encrypted s + 16B empty-payload AEAD tag`); Responder writes, Initiator reads | PASS |
| Message 3 (`-> s, se`) | 64 bytes (`48B encrypted s + 16B empty-payload AEAD tag`); Initiator writes, Responder reads | PASS |
| Empty Payload AEAD Tag Enforcement | **Fixed DEFECT-04:** Removed `if ciphertext.is_empty()` bypass in `decrypt_and_hash_internal` when `has_key_internal() == true`. Stripping the 16-byte Poly1305 tag from M2 or M3 now fails closed with `Authentication` error | PASS |
| Role / Step Turn Parity | **Fixed:** `write_message_internal` and `read_message_internal` now enforce `expected_writer_for_pattern(current_pattern)` (`0,2 => Initiator`, `1 => Responder`) | PASS |
| DH Low-Order & All-Zero Shared Secret Rejection | `x25519_dh_slices` validates against `LOW_ORDER_POINTS` AND rejects `[0u8; 32]` shared secrets | PASS |
| Transport Split & Nonce Prefix | `split_internal()` via Noise HKDF-SHA256; Initiator `(c1, c2)`, Responder `(c2, c1)`; 4-byte LE nonce prefix + 64-slot sliding replay window; failed AEAD decrypt never poisons replay window; hard stop at `u32::MAX` (`NOISE_MAX_TRANSPORT_NONCE`) | PASS |
| Static Identity & TOFU Binding | Modern peer IDs MUST equal `SHA256(remote_static_pub)[..8]`; legacy `bitchat-tui` 4-byte IDs pinned on first sight and reject static key substitution; pinned TOFU contacts verified before M3/DM dispatch | PASS |
| Independent Oracle Interop | `tests/noise_snow_oracle.rs`: 4/4 tests PASS (byte-for-byte M1/M2/M3 and handshake hash equivalence with `snow 0.10.3`) | PASS |

---

## 4. Windows GATT Peripheral Status 3 Root-Cause Analysis (Empirical)

### Hardware & OS Under Test
- **OS:** Microsoft Windows 11 Home Single Language `10.0.26300` (Build `26300`)
- **Bluetooth Controller:** `Intel(R) Wireless Bluetooth(R)` (`USB\VID_8087&PID_0033\5&1E6891A6&0&10`)
- **Driver:** Intel Corporation `24.70.0.4` (`2026-07-31`)
- **WinRT `BluetoothAdapter` Flags:**
  - `IsLowEnergySupported = true`
  - `IsCentralRoleSupported = true`
  - `IsPeripheralRoleSupported = true`
  - `IsAdvertisementOffloadSupported = true`
  - `IsExtendedAdvertisingSupported = true`
  - `MaxAdvertisementDataLength = 160`
  - `AreLowEnergySecureConnectionsSupported = true`
  - `Radio::State = On (1)`
- **Process Context:** Standard unpackaged Win32 Rust test binary (`windows_ble_hardware_probe.exe`, no MSIX package identity).

### Empirical WinRT Enum Values (`windows 0.58`)
- `GattServiceProviderAdvertisementStatus::Created = 0`
- `GattServiceProviderAdvertisementStatus::Stopped = 1`
- `GattServiceProviderAdvertisementStatus::Started = 2`
- `GattServiceProviderAdvertisementStatus::Aborted = 3`
- `GattServiceProviderAdvertisementStatus::StartedWithoutAllAdvertisementData = 4`

### Empirical Findings Across Parameter Variants
| Variant | `CreateAsync.Error()` | `StartAdvertising` | Observed Status Transitions (`AdvertisementStatusChanged`) | Final Status |
|---|---|---|---|---|
| `StartAdvertising()` (default) | `Success (0)` | `Ok(())` | None | `Created (0)` |
| `Discoverable=true, Connectable=true` (Standalone) | `Success (0)` | `Ok(())` | `+20ms: Status=3 (Aborted), Error=0 (Success)` → **`+114ms: Status=2 (Started), Error=0 (Success)`** | **`Started (2)`** |
| `Discoverable=true, Connectable=true` + Companion `BluetoothLEAdvertisementPublisher` | `Success (0)` | `Ok(())` | `+14ms: Status=3 (Aborted), Error=0 (Success)` → **`+26ms: Status=2 (Started), Error=0 (Success)`**; Companion `Publisher` → **`Started (2), Error=0`** | **`Started (2)`** (both active!) |
| `Discoverable=true, Connectable=true` (Immediate Re-Start after Stop) | `Success (0)` | `Ok(())` | `+9ms: Status=3 (Aborted), Error=0 (Success)` → **`+23ms: Status=2 (Started), Error=0 (Success)`** | **`Started (2)`** |
| `Discoverable=false, Connectable=true` / `true, false` / `false, false` | `Success (0)` | `Ok(())` | None | `Created (0)` |

### Root Cause Classification
- **Classification:** **Confirmed BitChat Software Bug (`windows_winrt.rs:1209-1224`)** triggered by a real Windows 11 WinRT/HCI state-transition behavior.
- **Exact Mechanism:** When `StartAdvertisingWithParameters(Discoverable=true, Connectable=true)` is called on Windows 11, WinRT briefly transitions through `Status=3 (Aborted)` with `BluetoothError::Success (0)` for `~15–100ms` while submitting the connectable GATT advertisement to the HCI controller, then transitions cleanly to `Status=2 (Started)` with `BluetoothError::Success (0)`. BitChat's old poll loop broke out at the first tick (`+10ms`) seeing `Aborted (3)` without checking `args.Error()`, immediately called `provider.StopAdvertising()`, and permanently reported failure.
- **Fix Verified Live:** After updating `windows_winrt.rs` to inspect `args.Error()` and wait up to `1500ms` (exiting early on `Started`/`StartedWithoutAllAdvertisementData`, or on confirmed non-zero `BluetoothError`), the production `NativeBleTransportManager` live hardware test (`probe_production_native_ble_manager_central_and_peripheral`) returned:
  - `start_scan_sync() = Ok(())`
  - `start_peripheral_sync() = Ok((true, true, "Started (2)", "Active (Started (2))"))`
  - `overall_ble_status = "Operational (Central + Peripheral)"`
  - `central_status = "Active (Scanning)"`
  - `peripheral_status = "Active (GATT Ready)"`
  - Held stable across a 500ms hold window and shut down cleanly (`scanning=false, peripheral_active=false`).

*(Note: Hardware adapters that genuinely lack Peripheral role support — `IsPeripheralRoleSupported == false` — or fail with a non-zero `BluetoothError` such as `NotSupported (6)`, `RadioNotAvailable (1)`, `DisabledByPolicy (5)`, or `ConsentRequired (8)` will still fail honestly with both the `GattServiceProviderAdvertisementStatus` AND the exact `BluetoothError` code and name.)*

---

## 5. GATT-to-Noise Data Path Audit

| Layer / Check | Prior Behavior (Bug) | Fixed Behavior | Status |
|---|---|---|---|
| Fragment Header Overhead (`fragmentation.rs`) | Hardcoded `21 + 13 = 34` (off by 1; true unpadded header is `14 + 8 + 13 = 35`) -> 100% packet corruption at MTU 54..187 including **MTU 185** | Exact `MIN_PACKET_SIZE + FRAGMENT_HEADER_SIZE = 35`; every fragment `<= max_write` for all MTU `>= 39` | PASS |
| Minimal ATT MTU (`23..38`) Transport | 51B fragments sliced into `[20B, 20B, 11B]` with no receiver reassembly -> 100% dropped | Bounded per-link `BlePduStreamReassembler` reassembles multi-PDU unpadded packets transparently with zero wire-format change | PASS |
| BLE Address / Link Key Normalization | Mixed-case MACs missed `ble_peer_mtus` lookup -> silent fallback to MTU 23 | `normalize_ble_link_key` (`trim().to_ascii_uppercase()`) used consistently across Central & Peripheral maps | PASS |
| Peripheral Subscriber MTU Tracking | `ServerClientSubscribed` dropped `MaxPduSize`; `notify_ble_fragmented` always used MTU 23 | `SubscribedClientsChanged` reads `client.Session()?.MaxPduSize()`, propagated via `ServerClientSubscribed { client_id, mtu }` into `BlePeerRegistry` & `session.rs` | PASS |
| Unicast BLE Routing (`send_wire_to_peer`) | Called `write_ble_fragmented` AND ALWAYS called broadcast `notify_ble_fragmented` | Routes strictly to Central `write_peer_sync` OR targeted Peripheral `notify_client_sync` (`NotifyValueForSubscribedClientAsync`) | PASS |
| Write & Notify Error Propagation | `let _ = self.ble.write_peer_sync(...)` and `notify_clients` ignored `GattClientNotificationResult::Status()` | Checks `GattCommunicationStatus::Success` per client; aborts remaining fragments on first failure, increments telemetry counters, logs redacted warning | PASS |
| WinRT Central Connection Liveness | `GattSession` dropped immediately; `ConnectionStatusChanged` never subscribed | Retains `GattSession` with `SetMaintainConnection(true)`; subscribes to `BluetoothLEDevice::ConnectionStatusChanged` emitting `PeerDisconnected` immediately | PASS |
| WinRT Event Token Lifecycle | `WriteRequested`/`ReadRequested`/`SubscribedClientsChanged`/`AdvertisementStatusChanged` tokens discarded | All tokens stored in `PeripheralRuntime`/`ActiveCentralLink` and cleanly removed on `stop_peripheral()`/`disconnect_peer()` | PASS |
| Inbound Event Backpressure & Isolation | `PeerDiscovered` scan flood shared 512-slot channel with `NotificationReceived`/`ServerWriteReceived` | Isolated `discovery_tx/rx` (256) from critical `event_tx/rx` (512); `drain_events_rust` drains `event_rx` first | PASS |

---

## 6. Deterministic Two-Endpoint & Multi-Peer Integration Harness

Implemented in `rust/bitchat-core/tests/ble_noise_reliability_harness.rs` (9 test functions covering 16 comprehensive scenarios over the real production `NativeProtocolEngine`, `NativeNoiseSession`, `NativeNoiseHandshakeState`, `fragment_wire_packet_for_ble`, `NativeFragmentReassembler`, `BlePduStreamReassembler`, and `NativeBleConnectionEngine`):

| # | Scenario | Verdict |
|---|---|---|
| 1 | Normal full BLE GATT + Noise XX handshake at MTU 185 | **PASS** |
| 2 | Full handshake + bidirectional encrypted DM across MTUs `23, 39, 51, 64, 185, 247, 512` (proving single-PDU invariant for MTU `>= 39` and multi-PDU reassembly at MTU 23) | **PASS** |
| 3 | Reversed roles (higher `peer_id` initiates via `MSG_HANDSHAKE_REQUEST`, canonical lower `peer_id` responds with M1) | **PASS** |
| 4 | Multiple sequential bidirectional encrypted messages (15 each way, UTF-8/emoji) | **PASS** |
| 5 | Concurrent interleaved bidirectional encrypted messages | **PASS** |
| 6 | Large 3,200-byte fragmented encrypted DMs across MTUs `23, 64, 185` | **PASS** |
| 7 | Malformed, truncated, bad-version, oversized, and spoofed M1/M2/M3 frames (live established session survives unaffected) | **PASS** |
| 8 | Noise XX cryptographic negatives: stripped 16-byte AEAD tag on M2 & M3, out-of-turn role parity violation, all 8 `LOW_ORDER_POINTS` ephemeral keys in M1 | **PASS** |
| 9 | Packet loss during handshake (M2 dropped) + stale-handshake retry recovery | **PASS** |
| 10 | Duplicate & replayed packets (handshake, fragments, transport ciphertexts) rejected | **PASS** |
| 11 | Out-of-order fragment delivery (reversed fragment sequence) + out-of-order transport nonces (nonce 2 before nonce 1) | **PASS** |
| 12 | Tampered ciphertext / AEAD tag rejected fail-closed without poisoning replay window for subsequent valid delivery | **PASS** |
| 13 | Disconnect mid-handshake (partial fragments purged), disconnect post-establishment, clean reconnect with fresh ephemeral keys (Session-1 ciphertext rejected by Session-2) | **PASS** |
| 14 | Backpressure & bounded queue enforcement (`NativeBleConnectionEngine` 128-write cap, `BlePduStreamReassembler` 4096B cap) | **PASS** |
| 15 | Multi-peer stability & isolation (3 peers A↔B at MTU 64 and A↔C at MTU 185; disconnecting B leaves C uninterrupted; zero cross-peer bleed) | **PASS** |
| 16 | TOFU pin mismatch rejects MITM M2 *before* emitting M3 or flushing queued pending DMs | **PASS** |

---

## 7. Security & Attack-Surface Audit

| Attack / Threat Vector | Finding & Mitigation | Status |
|---|---|---|
| Stripped AEAD tag on Noise XX M2/M3 empty payload | **Found & Fixed (P0):** Removed empty-ciphertext bypass in `noise.rs::decrypt_and_hash_internal`. | PASS |
| Unauthenticated session-killing DoS via bogus M1 or stray M2/M3 | **Found & Fixed (P0):** `engine.rs` validates 32-byte Curve25519 key before mutating sessions on `MSG_NOISE_HANDSHAKE_INIT` and ignores stray `MSG_NOISE_HANDSHAKE_RESP` on established sessions. | PASS |
| TOFU MITM leakage of queued pending DMs on Initiator | **Found & Fixed (P0):** `session.rs` verifies `res.handshake_completed` against pinned `contacts` *before* sending `res.outbound_packets`; `NativeProtocolEngine` also enforces seeded trusted fingerprints inside `NativeNoiseSession`. | PASS |
| Unauthenticated GATT `ReadRequested` leaking last peer's handshake/DM bytes | **Found & Fixed (P0):** Removed global `last_value` echo in `windows_winrt.rs` and `linux_bluez.rs`; `Read` now returns `&[]`. | PASS |
| Cross-peer unicast broadcast leak via `NotifyValueAsync` | **Found & Fixed (P0):** Added `notify_client` (`NotifyValueForSubscribedClientAsync`) and stopped `send_wire_to_peer` from broadcasting unicast frames to all subscribers. | PASS |
| Unauthenticated `peer_id -> ble_addr/lan_addr` routing hijack | **Found & Fixed (P1):** `session.rs` refuses to overwrite an already-established peer's link mapping from unauthenticated cleartext headers or discovery beacons. | PASS |
| GATT write memory exhaustion / DoS | **Found & Fixed (P1):** Enforced `MAX_GATT_WRITE_BYTES = 1024` in `windows_winrt.rs` & `linux_bluez.rs` with `GattProtocolError::InvalidAttributeValueLength` / `InsufficientResources` ATT responses. | PASS |
| BLE advertisement flood starving Noise handshakes | **Found & Fixed (P1):** Separated `PeerDiscovered` onto a dedicated bounded channel (`discovery_tx/rx`, 256) drained after critical `event_tx/rx` (512). | PASS |
| Secret material in logs / diagnostics | Audited: `RedactedFileLogger` and `BleDiagnosticEntry` never log private keys, shared secrets, or message plaintext; `Drop` zeroizes static/ephemeral/cipher keys. | PASS |

---

## 8. Cross-Platform Capability Honesty Matrix

| Platform | BLE Central (Scan + Connect + Write + Notify) | BLE Peripheral (GATT Server + Advertising) | Cross-Platform Wire Interop | Verification Evidence |
|---|---|---|---|---|
| **Windows 11 (Native Rust WinRT)** | Implemented (`BluetoothLEAdvertisementWatcher`, `BluetoothLEDevice`, `GattSession`, `GattCharacteristic`) | Implemented (`GattServiceProvider`, `GattLocalCharacteristic`, decoupled companion `BluetoothLEAdvertisementPublisher`); **fixed Status 3 transient startup race** | Compatible (`Noise_XX_25519_ChaChaPoly_SHA256`, exact 128-bit UUIDs, 35B fragment header) | Single-host WinRT probe + production `NativeBleTransportManager` **PASS**; two-device OTA **NOT VERIFIED** |
| **Linux (Native Rust BlueZ D-Bus / `zbus`)** | Implemented (`Device1`, `GattCharacteristic1`) | Implemented (`GattManager1`, `LEAdvertisingManager1`, `ObjectManager`); hardened `read_value` & `write_value` bounds + `notify_client` parity | Compatible | Code audited; host is Windows so Linux runtime **NOT VERIFIED** here |
| **macOS (CoreBluetooth Probe)** | Capability probe only in Rust (`system_profiler`); full native Rust CoreBluetooth runtime not implemented | **Unsupported** (honestly reported as `Unsupported`) | N/A | JSON/text parser unit-tested (**PASS**); live macOS radio **NOT VERIFIED** |

---

## 9. Defects Registry (Fixed in This Directive)

| ID | Severity | Location | Summary | Regression Coverage |
|---|---|---|---|---|
| `DEFECT-01` | P0 | `ble/windows_winrt.rs` | GATT Peripheral aborted at `+10ms` on transient `Status=3 (Aborted), Error=0 (Success)` instead of waiting for `Started (2)` | Live Windows 11 probe `probe_production_native_ble_manager_central_and_peripheral` |
| `DEFECT-02` | P0 | `fragmentation.rs`, `ble/manager.rs`, `application/session.rs` | Off-by-one fragment overhead (`34` vs `35`) corrupted 100% of fragments at MTU 54..187 (incl. 185); MTU 23 lacked ATT PDU reassembly | `scenario_01_and_02`, `scenario_06` |
| `DEFECT-03` | P0 | `noise.rs` | Empty-ciphertext AEAD tag bypass in `decrypt_and_hash_internal` + missing role/step turn enforcement + missing immediate low-order `E` validation | `scenario_07_and_08`, `noise_snow_oracle` |
| `DEFECT-04` | P0 | `engine.rs` | Unauthenticated spoofed `MSG_NOISE_HANDSHAKE_INIT` / stray `MSG_NOISE_HANDSHAKE_RESP` tore down live established sessions | `scenario_07_and_08` |
| `DEFECT-05` | P0 | `application/session.rs` | Outbound M3 & flushed pending DMs transmitted before TOFU fingerprint check rejected MITM | `scenario_16`, `v0_6_0_native_transition::test_tofu_fingerprint_mismatch_is_rejected_fail_closed` |
| `DEFECT-06` | P0 | `ble/windows_winrt.rs`, `ble/linux_bluez.rs`, `application/session.rs` | Unicast BLE frames broadcast to all peripheral clients; `ReadRequested` leaked global `last_value` | `scenario_14_and_15`, code audit |
| `DEFECT-07` | P0 | `ble/windows_winrt.rs`, `application/session.rs`, `engine.rs` | Missing OS `ConnectionStatusChanged` disconnect detection, unhandled `ServerClientUnsubscribed`, leaked WinRT event tokens, unpurged fragment assemblies on disconnect | `scenario_13`, code audit |
| `DEFECT-08` | P1 | `ble/windows_winrt.rs`, `ble/manager.rs`, `application/session.rs` | Discovery flood starved data channel; oversized GATT writes uncapped; `NotifyValueAsync` per-client statuses ignored; `session.rs` swallowed write/notify errors | `scenario_14_and_15`, code audit |
| `DEFECT-09` | P1 | `application/session.rs` | Unauthenticated cleartext header / scan advertisement could hijack an established peer's `peer_id -> addr` route | Code audit + `scenario_07_and_08` |
| `DEFECT-10` | P1 | `ble/windows_winrt.rs`, `ble/connection.rs`, `ble/manager.rs`, `application/session.rs` | Case-mismatched BLE MTU lookup & missing peripheral subscriber `MaxPduSize` tracking | `scenario_01_and_02` |

---

## 10. Verification Results Summary Table

| Verification Item | Command / Method | Verdict | Notes |
|---|---|---|---|
| Formatting (`cargo fmt --all -- --check`) | `cargo fmt --manifest-path D:\bitchat-python\Cargo.toml --all -- --check` | **PASS** | Exit code 0 |
| Lint (`cargo clippy --workspace --all-targets --no-default-features -- -D warnings`) | Run across `bitchat-core`, `bitchat-cli`, `bitchat-tui`, `bitchat-fw-helper` | **PASS** | Exit code 0, zero clippy warnings |
| Full Workspace Unit & Integration Tests | `cargo test --workspace --no-default-features` | **PASS** | **139 passed, 0 failed** (`bitchat-core`: 110, `bitchat-tui`: 23, `bitchat-fw-helper`: 5, `bitchat-cli`: 1; 2 hardware probes ignored by default) |
| Independent `snow` Noise XX Oracle | `tests/noise_snow_oracle.rs` | **PASS** | 4/4 passed (byte-for-byte M1/M2/M3 & hash match) |
| Deterministic BLE + Noise XX Reliability Harness | `tests/ble_noise_reliability_harness.rs` | **PASS** | 9/9 test suites (all 16 scenarios) passed in 0.07s |
| Live Windows 11 Adapter + Central + Peripheral Hardware Probe | `cargo test -p bitchat-core --no-default-features --test windows_ble_hardware_probe -- --ignored --nocapture` | **PASS** | Both probes passed: Central `Active (Scanning)`, Peripheral `Active (GATT Ready)` (`Started (2)`), Companion `Active (Started (2))` |
| Physical Over-the-Air Windows ↔ Windows BLE Handshake & DM | Requires 2 physical Windows Bluetooth hosts | **NOT VERIFIED** | Only 1 physical Windows host available in this environment |
| Physical Over-the-Air Windows ↔ Linux (Fedora BlueZ) BLE Handshake & DM | Requires 1 Windows + 1 physical Linux BlueZ host | **NOT VERIFIED** | No physical Linux BlueZ host attached in this environment |
| Linux BlueZ Compilation / Runtime Execution | Requires Linux toolchain / D-Bus host | **NOT VERIFIED** | Host OS is Windows; verify on Linux CI runner |

---

## 11. Physical Two-Device Hardware Test Procedure (Required Before Claiming Over-the-Air Parity)

To promote the two `NOT VERIFIED` physical over-the-air items to `PASS`, execute the following on two physical machines (Windows 11 + Windows 11, and Windows 11 + Fedora Linux with BlueZ):
1. Build release binaries on both hosts: `cargo build --release -p bitchat-cli`.
2. Start BitChat in Bluetooth mode on Host A and Host B; confirm Telemetry shows `Operational (Central + Peripheral)` / `Active (GATT Ready)` on both.
3. Verify Host A discovers Host B's BLE advertisement (service UUID `f47b5e2d-4a9e-4c5a-9b3f-8e1d2c3a4b5c` and/or manufacturer ID `0xFFFF`).
4. Connect Host A → Host B (`/connect <MAC>`), send `/dm <peer_id> <short>` and `/dm <peer_id> <3200-char payload>`, verify Noise XX handshake completes, TOFU fingerprint matches on both screens, and replies arrive bidirectionally.
5. Toggle Bluetooth off on Host B, confirm Host A transitions to `Disconnected` via `ConnectionStatusChanged`, re-enable Bluetooth, reconnect, and verify a fresh Noise XX session succeeds cleanly.
