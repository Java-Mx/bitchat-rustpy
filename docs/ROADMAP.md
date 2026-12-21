# BitChat Architecture & Rust Migration Roadmap

This document defines the canonical engineering roadmap for **BitChat RustPy**, tracking its progression from a pure-Python application (`v0.1.0`–`v0.2.1`) through the hybrid stabilization line (`v0.4.2`–`v0.5.1`) to the **Standalone Rust-Native Transition (`v0.6.0`)** and upcoming **`v0.7.0` Official Native Rust TUI**.

> **Engineering Policy:** This roadmap tracks architectural milestones and testable acceptance criteria without promising calendar release dates. We strictly distinguish between **(a) Implemented**, **(b) Integrated into Production**, **(c) Automated Tests Passing**, **(d) Physical Hardware Verified**, **(e) Blocked**, and **(f) Not Started / Future**. In `v0.6.0`, **BitChat ships a standalone pure-Rust production executable (`rust/bitchat-cli`, zero CPython, zero PyO3, zero PyInstaller in production installers)** built directly on `rust/bitchat-core` (`default-features = false`), while legacy Python/Textual tooling remains compatible for dev/testing ahead of Stage 7 (**`v0.7.0`**, the future official native Rust TUI built with **Ratatui + Crossterm**). BitChat intentionally uses **no SQLite database in any version nor future** (storing only local JSON configuration and identity keys in `~/.bitchat/`).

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
| **Phase 4.1 — Authoritative Native Rust/Tokio LAN Transport & Least-Privilege Installer** | Authoritative `NativeLanTransportManager` in Rust/Tokio (UDP `41234` discovery + TCP `41235` framed transport with zero Python production sockets), native OS NIC enumeration (`GetAdaptersAddresses` / `getifaddrs`), exact CIDR broadcast calculation, read-only Windows diagnostics (`scripts/diagnostics/windows-lan.ps1`), opt-in elevated `bitchat-fw-helper`, and zero-unexpected-UAC Windows installer | ✅ **Completed (Code & CI)** · ⚠️ **Physical multi-machine LAN tests: Blocked** | `v0.4.1` |
| **Phase 4.2 — Native Rust Application Logic Migration, Settings Redesign & Platinum Black Theme** | Authoritative `NativeApplicationBackend` migrating all 6 application-logic domains (**Connect**, **Settings**, **Peers**, **Commands**, **System Telemetry**, **Quit/Shutdown**) into Rust while preserving Python/Textual as the sole frontend; 8-category Settings redesign with fixed centered `Save \| Cancel \| Reset` footer; **Platinum Black** `#000000` base theme + 5 accent palettes with zero hardcoded global blue; degraded BLE Central-only telemetry & sanitized JSON export; atomic theme switching & chat composer alignment | ✅ **Completed** | `v0.4.2` |
| **Stage 5 — Native Rust BLE Completion (Windows, Linux & macOS)** | Windows WinRT & Linux BlueZ D-Bus native Rust BLE backends active in production (with pure-Rust outbound MTU fragmentation in `v0.6.0`); macOS CoreBluetooth truthful adapter probe active, while native macOS Central/Peripheral GATT parity remains pending | 🔧 **Partially Implemented (WinRT & BlueZ active; macOS Central/Peripheral pending)** | `v0.3.4`–`v0.6.0` |
| **Stage 6 — Pure-Rust Backend Independence, Session Coordinator & Secure JSON Storage** | Decoupled `bitchat-core` from mandatory PyO3 (`default-features = false`), single shared Tokio runtime (`runtime.rs`), non-blocking `AsyncSessionRuntime`, OS advisory file locking (`LockFileEx`/`flock`), secure JSON `identity.json` / `config.json` storage (POSIX `0600` + Win32 DACL), redacted rotating logging (`10 MB × 5`), and pure-Rust host platform services (`single_instance`, `startup`, `uninstaller`, `windows_firewall`, `capabilities`) | ✅ **Completed & Automated Verified (`v0.6.0`)** | `v0.5.0`–`v0.6.0` |
| **`v0.5.0` — Hybrid Rust + Python Stabilization, Bug Remediation & Release Hardening** | Production **Rust Backend + Python/Textual Frontend** stabilization: cross-platform bug remediation, isolated experimental prototype (`prototypes/rust-frontend/`), Stage 5/6 hardening, verified dead/duplicate code cleanup, synchronized Windows/WinGet/Linux/macOS packaging, and unified `SHA256SUMS.txt` release assets | ✅ **Completed** | `v0.5.0` |
| **`v0.5.1` — Critical Stabilization, Rust LAN Optimization & MSIX Store Packaging Pipeline** | Resolved `PeersScreen` mount-race crash, Noise XX peer-ID casing/stuck-handshake/FIFO flush defects, resilient LAN/BLE event pump exception isolation, corrupt identity backup ACL hardening, deterministic Tokio LAN peer task cleanup + non-blocking `try_send_payload`/`broadcast_payload` fast paths, CLI LAN routing & Debian/Flatpak packaging fixes, Windows MSIX / Microsoft Store pipeline, and least-privilege CI/Release workflow hardening | ✅ **Completed** | `v0.5.1` |
| **`v0.6.0` — Rust-Native Standalone Transition & Python-Free Distribution** | Standalone pure-Rust `bitchat-cli` production binary (zero CPython/PyO3/PyInstaller in installers), single shared Tokio runtime, OS advisory locking, pure-Rust BLE MTU fragmentation, TOFU persistence, non-blocking `AsyncSessionRuntime`, pure-Rust host services, and Rust-native Windows (`.exe`/`.msix`), Linux (`.deb`/`.AppImage`/`.flatpak`/RPM/Arch/Snap), and macOS (`arm64 .tar.gz` + Homebrew) packaging | 🚀 **Active Release Milestone (`v0.6.0`)** | `v0.6.0` |
| **Stage 7 (`v0.7.0`) — Official Native Rust Frontend (`Ratatui + Crossterm`) & Legacy Python Retirement** | Official native Rust TUI built in `rust/bitchat-tui` (**Ratatui + Crossterm**) directly on top of `rust/bitchat-core` (`default-features = false`) and wired into `rust/bitchat-cli` (`bitchat` / `bitchat --tui` default on TTY, `--cli` for REPL), achieving design and behavioral parity across all 6 screens, 7 modals, Midnight/Platinum Black themes + 5 accents, live BLE/LAN/Noise XX/TOFU messaging, and 7-phase shutdown. Legacy Python/Textual (`src/bitchat/tui/`) remains preserved until explicit project-owner acceptance. | 🔧 **Implemented & Automated Verified (Pending Owner Interactive Acceptance)** | `v0.7.0` |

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
    S42 --> V050["v0.5.0 (✅)\nHybrid Rust + Python\nStabilization, Stage 5/6\nHardening & Cleanup"]
    V050 --> V051["v0.5.1 (✅)\nCritical Reliability,\nLAN Fast-Path & MSIX\nPackaging Pipeline"]
    V051 --> V060["v0.6.0 (Active 🚀)\nStandalone Rust Binary,\nHost Services & Zero-Python\nInstallers"]
    V060 --> S7["Stage 7 / v0.7.0 (Planned 📋)\nOfficial Native Rust TUI\n(Ratatui + Crossterm)"]
    S7 --> GATE{"Owner Approval Gate"}
    GATE --> NATIVE["Future Native Release\nRetire Python & Ship\nStandalone Native Apps"]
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

### Stage 5 — Native Rust BLE Completion (🔧 Partially Implemented)

- **Production Active Today:** Windows WinRT (`windows 0.58`) and Linux BlueZ D-Bus (`zbus 5`) native Rust BLE backends are implemented, integrated, and tested in `rust/bitchat-core/src/ble/`.
- **Remaining Work:**
  - macOS CoreBluetooth (`macos_corebt.rs`) currently provides truthful hardware/radio capability probing (`system_profiler`) and honestly declares GATT Peripheral unimplemented. Full native macOS CoreBluetooth Central & Peripheral implementation and physical macOS hardware verification remain pending before claiming macOS BLE parity.
- **Testable Acceptance Criteria:**
  - Physical Windows ↔ Linux and macOS ↔ Windows/Linux BLE Central/Peripheral Noise XX DM verification with honest capability/permission reporting.

---

### Stage 6 — Pure-Rust Backend Independence, Native Session Coordinator & Secure JSON Storage (`v0.5.0` — ✅ Core Implemented & Automated Verified)

- **Completed in `v0.5.0`:**
  - Decoupled `rust/bitchat-core` from mandatory `pyo3` (`features = { default = ["python"], python = ["dep:pyo3"] }`) so the exact same Rust core compiles cleanly both for the production Python/Maturin extension (`v0.5.0`) and for pure-Rust consumers (`cargo test -p bitchat-core --no-default-features`).
  - Implemented pure-Rust `NativeSessionRuntime` (`rust/bitchat-core/src/application/session.rs`) orchestrating live `NativeLanTransportManager`, `NativeBleTransportManager`, `NativeProtocolEngine`, and all six `v0.4.2` application managers.
  - Implemented pure-Rust `storage` module (`identity.rs`, `logging.rs`, `uninstall.rs`) with Python-compatible `~/.bitchat/identity.json` & `config.json` (zero SQLite), `Zeroize` private keys, POSIX `0600` & native Win32 `SetNamedSecurityInfoW` protected DACL applied before writing secret bytes, cross-process advisory locking, corruption-only backup recovery, redacted rotating logs, and `--startup` / `--uninstall`.
- **Production Boundary in `v0.5.0`:** Python/Textual remains the production user interface and application entry point (`bitchat`), invoking the authoritative Rust backend via PyO3.

---

### Stage 7 — Official Native Rust Frontend (`Ratatui + Crossterm`) (`v0.7.0` — 🔧 Implemented, Pending Owner Acceptance)

- **Implemented in `rust/bitchat-tui` + `rust/bitchat-cli`:**
  1. Modular Ratatui + Crossterm TUI crate (`rust/bitchat-tui/`) consuming `rust/bitchat-core` (`default-features = false`, zero Python) via a non-blocking `TuiBackendClient` ↔ `AsyncSessionRuntime` bridge.
  2. Visual & behavioral parity with `src/bitchat/tui/`: Midnight Dark (`#080a0f`) and Platinum Black (`#000000`) base themes × 5 accents (`blue`, `cyan`, `emerald`, `purple`, `platinum`) resolved directly from `bitchat-core::settings::resolve_theme_tokens_map`, deterministic CRC32 peer colors, exact 3-line geometric block wordmark, 1-row Header, PeerSidebar, ChatView, AutocompletePalette, 3-row composer, 4-row StatusBar with 3×2 interactive grid, all 6 screens (`Home`, `Chat`, `Peers`, `Settings`, `Commands`, `Telemetry`), and all 7 modals (`Connection`, `Help`, `PeerInfo`, `EditTheme`, `TransportError`, `UnsavedChanges`, `CommandPalette`).
  3. Panic-safe RAII `TerminalGuard` restoring raw mode, alternate screen, and mouse capture on normal exit or panic, followed by deterministic 7-phase shutdown and key zeroization.
  4. Legacy Python/Textual (`src/bitchat/tui/`) and the isolated experiment (`prototypes/rust-frontend/`) remain untouched until explicit project-owner approval after live interactive testing.

---

## 4. Component Migration Ownership Summary (`v0.6.0`)

| Component | `v0.3.1` | `v0.3.3`–`v0.4.0` | `v0.4.1`–`v0.5.1` | `v0.6.0` (Production) | `v0.7.0` (Planned) |
|---|---|---|---|---|---|
| Wire Codec, Padding & Framing | Rust | Rust | Rust | **Rust** | Rust |
| Fragmentation & Reassembly | Rust | Rust | Rust | **Rust (+ Outbound BLE MTU)** | Rust |
| Crypto Primitives (`X25519`, `Ed25519`, AEAD, HKDF, PBKDF2) | Python | Rust | Rust | **Rust** | Rust |
| Noise XX Sessions & Replay Window | Python | Rust (`NativeNoiseSession`) | Rust | **Rust** | Rust |
| Inbound Protocol Dispatch Pipeline | Python | Rust (`NativeProtocolEngine`) | Rust | **Rust** | Rust |
| Mesh Router, Dedup, Store-and-Forward & ACKs | Partial Rust | Rust (Authoritative) | Rust | **Rust** | Rust |
| BLE Logic & Windows/Linux OS Drivers | Python | Rust (WinRT + BlueZ) | Rust (WinRT + BlueZ) | **Rust (WinRT + BlueZ)** | Rust (+ macOS CoreBT) |
| LAN Discovery, NIC Scoring & Framed TCP I/O | Python | Hybrid | Rust/Tokio | **Rust/Tokio (Shared Runtime)** | Rust/Tokio |
| Connect, Settings, Peers, Commands, Telemetry & Shutdown Logic | Python | Python | Rust (`NativeApplicationBackend`) | **Rust** | Rust |
| Session Runtime, OS Locking & Host Platform Services | Python | Python | Hybrid | **Pure Rust (`AsyncSessionRuntime` + `platform/`)** | Pure Rust |
| Production CLI & Installers | Python | Python | Python/PyInstaller | **Pure Rust (`bitchat-cli`, Zero Python)** | Pure Rust |
| Interactive Full-Screen TUI | Python (Textual) | Python (Textual) | Python (Textual) | Legacy Python (Dev/Compat) | **Native Rust (`bitchat-tui`, Ratatui + Crossterm)** |

For detailed verification reports, see:
- [`docs/release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
- [`docs/release/V0.4.2-RUST-APPLICATION-LOGIC-MIGRATION.md`](release/V0.4.2-RUST-APPLICATION-LOGIC-MIGRATION.md)
- [`docs/release/V0.4.2-UI-AND-THEME-REDESIGN-REPORT.md`](release/V0.4.2-UI-AND-THEME-REDESIGN-REPORT.md)
- [`docs/release/V0.4.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
- [`docs/release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
