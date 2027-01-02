# BitChat Architecture (`v0.7.2` — 100% Native Rust)

BitChat follows a strict layered Rust workspace architecture with clear boundaries between wire protocol, cryptography, transport drivers, session orchestration, platform services, and terminal presentation.

---

## 1. Layered System Diagram

```text
Native Rust TUI (Ratatui 0.30 + Crossterm 0.29 — rust/bitchat-tui)  |  Unified CLI (rust/bitchat-cli)
                             │
                             ▼  (bounded in-process Tokio mpsc channels & typed core APIs)
  AsyncSessionRuntime / NativeSessionRuntime / UpdateService (rust/bitchat-core/src/{application,updates}/)
                             │
                             ▼
  Core Protocol, Crypto & Domain Engine (rust/bitchat-core/src/)
   ├── protocol.rs / fragmentation.rs / framing.rs (wire encoding, padding, MTU chunks, TCP framing)
   ├── crypto.rs / noise.rs (Ed25519, X25519, Noise_XX_25519_ChaChaPoly_SHA256, AES-256-GCM, HKDF, PBKDF2)
   ├── engine.rs / mesh.rs (peer state, deduplication, rate limiting, multi-hop relay, store-and-forward)
   └── settings/ / peers/ / commands/ / connect/ / telemetry/ / storage/ / platform/
                             │
                             ▼
  Independent Native Transport Drivers (Shared Tokio Runtime — rust/bitchat-core/src/runtime.rs)
   ├── Bluetooth LE: Windows WinRT GATT Central+Peripheral | Linux BlueZ D-Bus (zbus 6.12) | macOS probe
   ├── LAN / Wi-Fi:  Tokio UDP Discovery (41234) + Framed TCP Streaming (41235) + LanTransportPhase FSM
   └── Offline Mode: Zero-radio / zero-socket local state
```

---

## 2. Cargo Workspace Crates (`Cargo.toml`)

BitChat is a **100% native Rust application** (a Rust-powered application with a native Ratatui terminal interface) composed of four workspace crates with **zero Python runtime, zero PyO3, and zero PyInstaller dependencies**:

| Crate | Path | Responsibility |
|---|---|---|
| **`bitchat-core`** | `rust/bitchat-core/` | Authoritative protocol codec, Noise XX handshake/cipher states, mesh router, BLE & LAN transports, persistent identity/settings storage, host OS services, and Application Update Center (`UpdateService`). |
| **`bitchat-tui`** | `rust/bitchat-tui/` | Official full-screen terminal interface (`Ratatui 0.30` + `Crossterm 0.29`): Home screen with theme-adaptable pixel wordmark, Chat + Peer Sidebar + Autocomplete + 3×2 Footer action buttons, Peers, Commands, System Telemetry, and 9-category modal Settings (including Updates). |
| **`bitchat-cli`** | `rust/bitchat-cli/` | Single standalone `bitchat` executable launching the TUI by default on TTYs or styled CLI subcommands (`settings`, `update`, `status`, `peers`, `diagnostics`, `--cli` REPL, `--configure`, `--startup`, `--repair-firewall`, `--uninstall`). |
| **`bitchat-fw-helper`** | `rust/bitchat-fw-helper/` | Narrowly scoped, opt-in elevated Windows Defender Firewall helper configuring LocalSubnet rules for UDP `41234` and TCP `41235` (never bundled in MSIX or portable ZIP, never invoked automatically). |

> **Repository Scope Note:** While the BitChat application itself (`rust/`) is 100% native Rust, supporting website assets (`website/`, `website-src/`), documentation (`docs/`), installer/packaging scripts (`packaging/`), and release verification utilities (`scripts/`) are maintained in the same repository. Repository-wide GitHub Linguist percentages therefore reflect all project files rather than the compiled BitChat application alone.

User data stored in `~/.bitchat/` (`identity.json`, `config.json`, `updates/cache.json`) remains backward-compatible across upgrades.

---

## 3. Core Engine Modules (`rust/bitchat-core/src/`)

- **`protocol.rs`:** Big-endian binary packet encoding/decoding, BitChat block padding (`256 / 512 / 1024 / 2048` bytes), and peer ID normalization.
- **`fragmentation.rs`:** MTU-aware BLE packet fragmentation (`FragmentStart`, `FragmentContinue`, `FragmentEnd`, 35-byte overhead accounting) and sender-isolated bounded reassembly (`NativeFragmentReassembler`).
- **`framing.rs`:** Length-prefixed TCP stream framing (`BC\x01\x00` 4-byte magic + 4-byte big-endian length) with a bounded 2× max-frame memory cap and clear-on-error recovery (`NativeStreamFramer`).
- **`crypto.rs`:** Ed25519 signing/verification, X25519 Diffie-Hellman with low-order Curve25519 point rejection, AES-256-GCM (`aes-gcm 0.11`), ChaCha20-Poly1305, HKDF-SHA256, PBKDF2-HMAC-SHA256, and SHA-256 identity fingerprints.
- **`noise.rs`:** Authoritative `Noise_XX_25519_ChaChaPoly_SHA256` handshake state machine, nonce-0 replay rejection, 1024-window replay defense, `u32::MAX` nonce-exhaustion fail-closed enforcement, established-session DoS protection, TOFU fail-closed identity pinning, and zeroize-on-drop key scrubbing.
- **`engine.rs` & `mesh.rs`:** `NativePeerStateEngine` (bounded peer table, anti-spoofing nicknames, bounded pending DM queues, trust states `observed` / `authenticated` / `verified`), `NativeProtocolEngine`, SHA-256 `[:16]` TTL-invariant packet deduplication (`NativePacketDeduplicator`), per-peer rate limiting, single-pass `NativeMeshRouter`, `NativeStoreAndForwardQueue`, and `NativeAckTracker`.
- **`updates/mod.rs`:** `UpdateService` over `ureq 3` + `rustls` (`ring` + `webpki-roots`) with strict SemVer 2.0.0 comparison, `stable` vs. `prerelease` filtering, offline ETag cache, HTTPS-only official GitHub host validation, streaming `.part` downloads, mandatory SHA-256 verification against `SHA256SUMS.txt`, optional detached Ed25519 signature verification, symlink/zip-slip guards, and sanitized release-note rendering.
- **`platform/`:** Cross-platform OS services (`capabilities.rs` for `--configure`, `path_integration.rs` for Windows HKCU PATH / MSIX / Unix `~/.local/bin`, `single_instance.rs` for Win32 mutex / POSIX `flock`, `startup.rs` for per-user sign-in launch, `uninstaller.rs`, and `windows_firewall.rs`).

---

## 4. Dual-Transport Runtime Architecture

### 4.1 Bluetooth Low Energy (`rust/bitchat-core/src/ble/`)
- **Windows (`windows_winrt.rs`):** Native Rust WinRT Bluetooth LE Central + GATT Peripheral server (`windows` crate), ATT PDU stream reassembly (`BlePduStreamReassembler`), per-peer unicast notifications, unauthenticated GATT read blocking, and graceful handling of Windows GATT Status 3 (`Aborted`) with automatic LAN fallback guidance.
- **Linux (`linux_bluez.rs`):** Pure-Rust BlueZ D-Bus backend powered by `zbus 6.12` (`org.bluez.Adapter1`, `GattManager1`, `LEAdvertisingManager1`, `ObjectManager`) with runtime adapter capability inspection.
- **macOS:** Capability probe accurately detects absent/powered-off/powered-on controllers; native Rust CoreBluetooth Central/Peripheral transport is not yet implemented in `v0.7.2`.

### 4.2 Local Area Network (`rust/bitchat-core/src/lan/`)
- **Interface Enumeration (`interfaces.rs`):** Win32 `GetAdaptersAddresses` on Windows and POSIX `getifaddrs` on Linux/macOS to calculate exact directed subnet broadcast targets without `/24` guessing.
- **Discovery & Streaming (`manager.rs`, `protocol.rs`):** Bounded UDP broadcast beacons (`41234/UDP`, per-IP rate limited) and direct framed TCP connections (`41235/TCP`, max 32 concurrent links) managed on the shared Tokio runtime.
- **Truthful Lifecycle (`LanTransportPhase`):** Explicitly tracks `Disabled`, `Stopped`, `Starting`, `Listening`, `DiscoveryOnly`, `Connected`, and `Error`, invalidating stale connections immediately when OS network interfaces drop.

---

## 5. Storage & Identity Persistence

- **Identity (`~/.bitchat/identity.json`):** Stores Ed25519 and X25519 keys with OS-enforced owner-only permissions (Win32 protected DACL applied before key bytes are written on Windows; mode `0600` on Unix) and advisory file locking (`LockFileEx` / `flock`). Keys are not passphrase-encrypted at rest in `v0.7.2`.
- **Configuration (`~/.bitchat/config.json`):** Atomic JSON persistence for all 25 Essential & Additional settings, theme/accent preferences, custom keybindings, and Update Center options.
- **Ephemeral Messaging:** Chat history, Noise XX session states, and mesh buffers exist in volatile RAM only — BitChat uses **zero SQLite** and never writes chat history to disk.

---

## 6. Dependency & Layering Rules

- Higher layers depend only on lower layers (`bitchat-cli` → `bitchat-tui` → `bitchat-core`); `bitchat-core` never depends on UI code.
- Production dependencies exclude test-only crates (`snow`, `proptest`) and legacy runtimes (`pyo3`, CPython) — enforced in CI via `cargo tree --workspace -e normal`.
- Archived historical prototypes under `nim/` are never compiled, packaged, or imported at runtime.
