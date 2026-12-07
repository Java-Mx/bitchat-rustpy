# BitChat Architecture & Rust Migration Roadmap

This document defines the canonical engineering roadmap for **BitChat RustPy**, tracking its progression from a pure-Python application (`v0.1.0`–`v0.2.1`) through the current **Rust Backend + Python/Textual Frontend** architecture (`v0.4.2`).

> **Engineering Policy:** This roadmap tracks architectural milestones and testable acceptance criteria without promising calendar release dates. We strictly distinguish between **(a) Completed & Production-Authoritative**, **(b) Planned Next Milestones**, and **(c) Reserved Future Work**. In `v0.4.2` (Phase 4.2), **Rust owns the authoritative backend** across protocol, cryptography, Noise XX, mesh routing, Windows/Linux BLE drivers, Tokio LAN networking, and all six primary application-logic domains (**Connect**, **Settings**, **Peers**, **Commands**, **System Telemetry**, and **Quit/Shutdown**), while **Python/Textual remains the sole frontend presentation layer**. BitChat intentionally uses **no SQLite database in any version nor future** (storing only local JSON configuration and identity keys in `~/.bitchat/`).

---

## 1. Strategic Architectural Direction

| Stage / Milestone | Architectural Ownership | Status | Release |
| :--- | :--- | :--- | :--- |
| **Legacy Baseline** | 100% Python (`asyncio` + `Textual` + pure-Python protocol/mesh) | Superseded | `v0.1.0`–`v0.2.1` |
| **Stage 1 — Protocol & Mesh Hot-Path Core** | Hybrid Python + Rust `bitchat._bitchat_core` (binary codec, padding, fragmentation, reassembly, TCP framing, dedup, rate limiting, TUI overhaul, uninstaller) | ✅ **Completed** | `v0.3.1` |
| **Stage 2 / Phase 2 — Native Rust Cryptography & Foundations** | Native Rust `X25519`, `Ed25519`, `ChaCha20-Poly1305`, `AES-256-GCM`, `HKDF`, `PBKDF2`, `Zeroize`, Noise XX engine, 12-phase FSM, LAN/BLE helper foundations | ✅ **Completed** | `v0.3.2` |
| **Phase 2.2 / Stage 3 — Authoritative Rust Protocol & Peer State Engine** | Authoritative `NativeNoiseSession`, single-FFI `NativeProtocolEngine`, `NativePeerStateEngine`, authoritative `NativeMeshRouter` / `NativeStoreAndForwardQueue` / `NativeAckTracker`, collision-safe `bitchat-tui` interop, bounded queues, runtime LAN IP limiter & BLE ATT MTU sizing | ✅ **Completed** | `v0.3.3` |
| **Phase 3 — Native Rust BLE Transport, Noise XX over BLE & UI Stability** | Modular native Rust BLE transport (`rust/bitchat-core/src/ble/`: Windows WinRT, Linux BlueZ `zbus`, macOS CoreBluetooth probe), decoupled Windows GATT/companion advertisement lifecycle, `bitchat-tui` binary DM payload decoding, live Bluetooth Settings diagnostics, and mouse-click navigation jitter elimination | ✅ **Completed** | `v0.3.4`–`v0.3.5` |
| **Phase 3.1 — Post-Phase-3 Cleanup, Rust Migration Parity & Independent Regression Hardening** | Relocated 40 duplicate pure-Python engines to `tests/support/py_reference/`, enforced fail-closed `require_native_core()`, moved Python `cryptography` to dev-only, added independent Rust `snow` Noise XX oracle, `proptest` suites, 8 libFuzzer harnesses + CI corpus replay, immutable golden vectors, `v0.3.5 → v0.4.0` upgrade fixtures, cross-platform Bluetooth Settings fix, and full Linux desktop icon/launcher integration | ✅ **Completed** | `v0.4.0` |
| **Phase 4.1 — Authoritative Native Rust/Tokio LAN Transport & Least-Privilege Installer** | Authoritative `NativeLanTransportManager` in Rust/Tokio (UDP `41234` discovery + TCP `41235` framed transport with zero Python production sockets), native OS NIC enumeration (`GetAdaptersAddresses` / `getifaddrs`), exact CIDR broadcast calculation, read-only Windows diagnostics (`scripts/diagnostics/windows-lan.ps1`), opt-in elevated `bitchat-fw-helper`, and zero-unexpected-UAC Windows installer | ✅ **Completed** | `v0.4.1` |
| **Phase 4.2 — Native Rust Application Logic Migration, Settings Redesign & Platinum Black Theme** | Authoritative `NativeApplicationBackend` migrating all 6 application-logic domains (**Connect**, **Settings**, **Peers**, **Commands**, **System Telemetry**, **Quit/Shutdown**) into Rust while preserving Python/Textual as the sole frontend; 8-category Settings redesign with fixed centered `Save \| Cancel \| Reset` footer; **Platinum Black** `#000000` base theme + 5 accent palettes with zero hardcoded global blue; degraded BLE Central-only telemetry & sanitized JSON export; atomic theme switching & chat composer alignment | ✅ **Completed** | `v0.4.2` |
| **Phase 5 — Additional Native BLE Architecture (macOS CoreBluetooth)** | Native Rust CoreBluetooth Central/Peripheral runtime to add full macOS BLE Peripheral hosting and retire macOS Bleak hybrid fallback | 📋 **Planned** | Future |
| **Phase 6 — Full Native Rust Session Coordinator & Encrypted Identity Storage** | Move remaining `SessionCoordinator` transport orchestration & `identity.json` key lifecycle completely into Rust (so private keys never enter Python memory), plus optional passphrase-protected encryption at rest (no SQLite) | 📋 **Planned** | Future |
| **Stage 7 — Native Rust TUI & CLI (Optional Future Evaluation)** | Evaluate replacing Python/Textual UI & CLI with native Rust UI (`ratatui`) and CLI (`clap`) only after Phases 5–6 reach full parity | ⏸️ **Reserved for Future Separate Discussion (Not Scheduled)** | Future |

---

## 2. Historical Note: Why Rust Replaced the Early Nim Prototype

During early `v0.2.x` exploration, a minimal C-ABI prototype was tested in `nim/` (`nim/protocol/packet_codec.nim`) to evaluate FFI overhead for binary header parsing. Profiling demonstrated that moving **stateful, allocation-heavy protocol and application subsystems** into a zero-copy **Rust + PyO3 (`abi3-py312`) + Maturin** crate (`rust/bitchat-core`) eliminated Python object churn and enabled cohesive single-crossing execution (`NativeProtocolEngine` and `NativeApplicationBackend`).

The legacy `nim/` directory is retained strictly as an archived historical reference and is never compiled, packaged, or loaded at runtime.

---

## 3. The Multi-Stage Python-to-Rust Migration Roadmap

```mermaid
flowchart LR
    S1["Stage 1 (v0.3.1 ✅)\nRust Codec, Framing\n& Dedup Core"] --> S2["Stage 2 (v0.3.2 ✅)\nRust Crypto & Noise XX\nFoundations (Zeroize)"]
    S2 --> S3["Phase 2.2 / 3.1 (v0.3.3–v0.4.0 ✅)\nAuthoritative Noise XX,\nNativeProtocolEngine,\nNative BLE & Hardening"]
    S3 --> S41["Phase 4.1 (v0.4.1 ✅)\nFull Native Rust/Tokio LAN\n(UDP + TCP + NIC Scoring)"]
    S41 --> S42["Phase 4.2 (v0.4.2 ✅)\nNative Rust App Logic\n(6 Domains) + Settings\n& Platinum Black UI"]
    S42 --> S5["Phase 5 (Planned)\nNative macOS CoreBluetooth\nCentral & Peripheral"]
    S5 --> S6["Phase 6 (Planned)\nRust Session Coordinator\n& Key Isolation (No SQLite)"]
    S6 --> S7["Stage 7 (Reserved)\nEvaluate 100% Native Rust\nTUI & CLI"]
```

---

### Stage 1 — Rust Protocol & Mesh Hot-Path Core, TUI Responsiveness & Uninstaller (`v0.3.1` — ✅ Completed)

Implemented in `rust/bitchat-core` (`bitchat._bitchat_core`) and integrated via `src/bitchat/_native.py`:

- **Build & Packaging Foundation:** Cargo workspace (`Cargo.toml`, `rust/bitchat-core/Cargo.toml`) compiled via `maturin` (`pyproject.toml`) into `bitchat._bitchat_core` (`abi3-py312`).
- **Native Binary Wire Codec:** `encode_packet_raw`, `decode_packet_raw`, `pad_packet_data`, `unpad_packet_data`, `get_optimal_block_size`, `peer_id_to_hex`, and `peer_id_from_hex` (`FIXED_HEADER_SIZE = 14`, `MINIMUM_PACKET_SIZE = 22`, block sizes `256`/`512`/`1024`/`2048` B).
- **Native Fragmentation, Stream Framing & Bounded Reassembly:** `fragment_encoded_packet_raw`, `NativeFragmentReassembler` (`MAX_FRAGMENTS_PER_ASSEMBLY = 1000`, `MAX_ACTIVE_ASSEMBLIES = 100`, `MAX_REASSEMBLED_BYTES = 150_000`), and `NativeStreamFramer` (`BC\x01\x00` + 4-byte length prefix).
- **Native Mesh Deduplication & Rate Limiting:** `compute_packet_id_raw`, `NativePacketDeduplicator` (SHA-256 `[:16]` LRU/TTL cache), and `NativePeerRateLimiter`.
- **TUI Responsiveness & Cross-Platform Uninstaller:** In-place sidebar diffing, coalesced chat rendering, and `bitchat --uninstall`.

---

### Stage 2 / Phase 2 — Native Rust Cryptography & Noise XX Foundations (`v0.3.2` — ✅ Completed)

- Implemented `X25519` (low-order point rejection), `Ed25519`, `ChaCha20-Poly1305`, `AES-256-GCM`, `HKDF-SHA256`, and `PBKDF2-HMAC-SHA256` in `rust/bitchat-core/src/crypto.rs` with `zeroize::ZeroizeOnDrop`.
- Implemented `Noise_XX_25519_ChaChaPoly_SHA256` (`NativeNoiseHandshakeState`, `NativeNoiseSymmetricState`, `NativeNoiseCipherState`, `NativeNoiseSession`) and the 12-phase `NativeHandshakeStateMachine` in `rust/bitchat-core/src/noise.rs`.
- Implemented native LAN helper foundations and BLE helper foundations (`ble.rs`: connection state engine, notification buffering, MTU write chunk calculator, manufacturer payload codec).

---

### Phase 2.2–3.1 — Authoritative Rust Protocol, Native BLE (Windows/Linux) & Regression Hardening (`v0.3.3`–`v0.4.0` — ✅ Completed)

- **Authoritative `NativeNoiseSession` & `NativeProtocolEngine`:** Single-crossing inbound/outbound protocol pipeline (`7.28x–8.04x` faster, `105.7 KiB → 0.8 KiB` Python `tracemalloc` peak allocation), collision-safe `NativePeerStateEngine`, single-pass `NativeMeshRouter`, `NativeAckTracker`, and controlled `bitchat-tui` binary DM interop.
- **Modular Native Rust BLE (`rust/bitchat-core/src/ble/`):** GIL-free Windows WinRT (`windows 0.58`), Linux BlueZ D-Bus (`zbus 5`), and macOS CoreBluetooth probe backends with decoupled Windows GATT/companion advertising lifecycle.
- **Independent Verification & Consolidation (`v0.4.0`):** Relocated 40 duplicate pure-Python engines to `tests/support/py_reference/`, enforced fail-closed `require_native_core()`, moved Python `cryptography` to dev-only, and added the independent Rust `snow` Noise XX oracle, `proptest` suites, 8 libFuzzer harnesses + CI corpus replay, golden vectors, and Linux desktop icon/launcher integration.

---

### Phase 4.1 — Authoritative Native Rust/Tokio LAN Transport & Least-Privilege Installer (`v0.4.1` — ✅ Completed)

Completed and verified across `rust/bitchat-core/src/lan/`, `rust/bitchat-fw-helper/`, and `packaging/windows/`:

- **Authoritative `NativeLanTransportManager` (Tokio):** Owns UDP discovery (`41234`, `SO_EXCLUSIVEADDRUSE` on Windows), per-interface exact-CIDR subnet broadcasts, TCP listener & outbound peer sockets (`41235`), `MAX_CONCURRENT_CONNECTIONS = 32`, `65,536` B frame cap, and bounded per-IP UDP rate limiting (`10` pkts/s) with zero Python production sockets.
- **Native OS Interface Enumeration:** `GetAdaptersAddresses` (Windows) and `getifaddrs` (Linux/macOS) score physical Wi-Fi/Ethernet NICs above VirtualBox/WSL/VPN adapters and compute exact subnet broadcasts without `/24` guessing.
- **Least-Privilege Windows Installer & Diagnostics:** Preserves `PrivilegesRequired=lowest` with zero unexpected UAC prompts on install/upgrade/WinGet/uninstall, an opt-in elevated `bitchat-fw-helper` repair action, unelevated `scripts/diagnostics/windows-lan.ps1`, and CI version-consistency gating.

---

### Phase 4.2 — Native Rust Application Logic Migration, Settings Redesign & Platinum Black Theme (`v0.4.2` — ✅ Completed)

Completed and verified across `rust/bitchat-core/src/{application,connect,settings,peers,commands,telemetry}/` and `src/bitchat/tui/` (see [`V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)):

- **Authoritative `NativeApplicationBackend` (6 Rust Domains):**
  1. **Connect (`connect/mod.rs` — `NativeConnectManager`):** 11 lifecycle states, strict `peer_discovered -> authenticated -> connected` invariant, independent BLE/LAN failure isolation, IPv4/IPv6 loopback & self-peer rejection, timeout/retry backoff, cancellation, and bounded events.
  2. **Settings (`settings/mod.rs` — `NativeSettingsManager`):** Typed `schema_version = 2` JSON schema (no SQLite), lossless `v0.4.1 → v0.4.2` migration (including automatic recovery from conflicting LAN ports), cross-field validation, dirty-state tracking, atomic JSON persistence, Save/Cancel/Reset preserving contacts and never touching `identity.json`, and authoritative theme token resolution (`resolve_theme_tokens_raw`).
  3. **Peers (`peers/mod.rs` — `NativePeerRegistry`):** 8 lifecycle states (`discovered_unauthenticated`, `connecting`, `authenticated`, `connected`, `stale`, `disconnected`, `unavailable`, `blocked`), 5 trust states, IPv4/IPv6 loopback & self-peer filtering, BLE/LAN separation without merging unrelated identities, endpoint migration, staleness/expiration, non-destructive reconciliation, and blocking.
  4. **Commands (`commands/mod.rs` — `NativeCommandEngine`):** Authoritative command registry, parser, argument validation, capability/offline-mode dispatch guards, extended reference, and keyboard shortcuts metadata; `src/bitchat/commands/parser.py` reduced to a thin adapter.
  5. **System Telemetry (`telemetry/mod.rs` — `NativeTelemetryEngine`):** 9 diagnostic categories, independent BLE Central/Peripheral status evaluation (`BLE: Partially Available` / `Central: Active | Peripheral: Unavailable` for Windows GATT advertising error code 3), SHA-256 fingerprint deduplication, and JSON-valid secret-redacting diagnostic export (`sanitize_diagnostic_text_raw`).
  6. **Quit & Shutdown (`application/lifecycle.rs` — `NativeShutdownCoordinator`):** Deterministic 7-phase shutdown (`cancel_background_tasks` → `disconnect_active_sessions` → `stop_ble_transport` → `stop_lan_transport` → `flush_persistent_state` → `zeroize_sensitive_material` → `close_backend_services`), idempotent `begin_shutdown`, partial-init phase skipping, and `zeroize` buffer scrubbing.
- **Settings Redesign, Platinum Black & Zero Hardcoded Global Blue:**
  - Redesigned all 8 Settings categories with a fixed centered `Save | Cancel | Reset` footer and `SaveStatusIndicator` directly underneath.
  - Separated **Base Theme** (`Midnight Dark` vs true-black **Platinum Black** `#000000`) from 5 **Accent Palettes** (`Midnight Blue`, `Cyber Cyan`, `Terminal Emerald`, `Amethyst Purple`, `Platinum`) across all screens, modals, wordmark, autocomplete, collapsibles, and notifications.
  - Eliminated theme-switch UI lag (`1,610 ms → 45–58 ms` sync update via atomic `apply_theme_classes_atomic()` + `batch_update()` + pruned CSS) and aligned `MessageInput` flush with `ChatView` and `PeerSidebar` without a blue focus border.

---

### Phase 5 — Native Rust macOS CoreBluetooth Runtime (📋 Planned)

- **Remaining Work:**
  - Implement native Rust CoreBluetooth Central & Peripheral bindings (`objc2` / native macOS backend) inside `rust/bitchat-core/src/ble/` so macOS gains native BLE Peripheral hosting and retires the Bleak hybrid fallback.
- **Testable Acceptance Criteria:**
  - Physical macOS ↔ Windows and macOS ↔ Linux BLE Central/Peripheral Noise XX DM verification with honest capability/permission reporting.

---

### Phase 6 — Native Rust Session Coordinator & Encrypted Identity Storage (📋 Planned)

- **Remaining Work:**
  - Migrate remaining transport-switching and session-orchestration loops in `src/bitchat/app/session_coordinator.py` into Rust so `LocalIdentity` private keys are loaded, used, and zeroized exclusively inside Rust memory.
  - Migrate `identity.json` persistence, cross-process advisory locking, and POSIX `0600` / Windows user DACL enforcement into Rust, with **optional passphrase-protected encryption at rest** (`Argon2id` / `PBKDF2` + AEAD) or OS keychain integration (no SQLite).
  - Migrate redacted rotating logging (`SensitiveDataFilter`) and cross-platform uninstallation logic into Rust.
- **Testable Acceptance Criteria:**
  - Seamless load/migration of existing `~/.bitchat/identity.json` and `config.json` files created by `v0.3.x`–`v0.4.x`.
  - Unit & integration tests proving private key bytes never cross into Python `bytes`/`str` objects.

---

### Stage 7 — Native Rust Terminal UI & CLI — Optional Future Evaluation (⏸️ Reserved / Not Scheduled)

- **Scope (Not Scheduled for `v0.4.x`):**
  - Python/Textual remains the committed frontend for the `v0.4.x` series. Only after Phases 5–6 reach full feature and test parity would a separate evaluation consider replacing Textual/CLI with a standalone native Rust UI (`ratatui` + `crossterm`) and CLI (`clap`).

---

## 4. Component Migration Ownership Summary (`v0.4.2`)

| Component | `v0.3.1` | `v0.3.3`–`v0.4.0` | `v0.4.1` | `v0.4.2` (Current) | Target |
|---|---|---|---|---|---|
| Wire Codec, Padding & Framing | Rust | Rust | Rust | **Rust** | Rust |
| Fragmentation & Reassembly | Rust | Rust | Rust | **Rust** | Rust |
| Crypto Primitives (`X25519`, `Ed25519`, AEAD, HKDF, PBKDF2) | Python | Rust | Rust | **Rust** | Rust |
| Noise XX Sessions & Replay Window | Python | Rust (`NativeNoiseSession`) | Rust | **Rust** | Rust |
| Inbound Protocol Dispatch Pipeline | Python | Rust (`NativeProtocolEngine`) | Rust | **Rust** | Rust |
| Mesh Router, Dedup, Store-and-Forward & ACKs | Partial Rust | Rust (Authoritative) | Rust | **Rust** | Rust |
| BLE Logic & Windows/Linux OS Drivers | Python | Rust (WinRT + BlueZ) | Rust (WinRT + BlueZ) | **Rust (WinRT + BlueZ)** | Rust (+ macOS CoreBT, Phase 5) |
| LAN Discovery, NIC Scoring & Framed TCP I/O | Python | Hybrid | Rust/Tokio (`NativeLanTransportManager`) | **Rust/Tokio** | Rust/Tokio |
| Connect, Settings, Peers, Commands, Telemetry & Shutdown Logic | Python | Python | Python | **Rust (`NativeApplicationBackend`)** | Rust |
| Session Coordinator & `identity.json` Key Lifecycle | Python | Python | Hybrid | **Hybrid** | Rust (Phase 6) |
| TUI Presentation Layer & CLI | Python (Textual) | Python (Textual) | Python (Textual) | **Python (Textual)** | Python (Textual) *(Stage 7 reserved)* |

For detailed verification reports, see:
- [`docs/release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
- [`docs/release/V0.4.2-RUST-APPLICATION-LOGIC-MIGRATION.md`](release/V0.4.2-RUST-APPLICATION-LOGIC-MIGRATION.md)
- [`docs/release/V0.4.2-UI-AND-THEME-REDESIGN-REPORT.md`](release/V0.4.2-UI-AND-THEME-REDESIGN-REPORT.md)
- [`docs/release/V0.4.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
- [`docs/release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
