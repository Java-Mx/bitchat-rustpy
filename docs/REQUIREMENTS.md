# BitChat — System Requirements & Feature Status (`v0.7.2`)

## 1. System Overview & Architectural Philosophy

**BitChat** (`bitchat-rustpy` `v0.7.2`) is a **100% native Rust** decentralized, end-to-end encrypted peer-to-peer terminal messenger operating over **Bluetooth Low Energy (BLE)** and **Local Area Network (LAN)** transports. Every production release ships a standalone native Rust executable (`rust/bitchat-cli` embedding `rust/bitchat-tui` and `rust/bitchat-core`, with zero Python runtime, zero PyO3, and zero PyInstaller).

### Core Architectural Principles

1. **Decentralized, Zero-Server Operation:** No central messaging servers, cloud relays, user accounts, or analytics telemetry. The optional Update Center queries only the public GitHub Releases HTTPS API and can be disabled via `update_auto_check = false`.
2. **100% Native Rust Architecture (`v0.7.2`):** Wire codec, MTU fragmentation, bounded reassembly, SHA-256 packet deduplication, multi-hop mesh routing, Noise XX encryption, WinRT/BlueZ BLE engines, Tokio LAN transport, Update Center, Settings/Storage, Ratatui TUI, and unified CLI execute exclusively in compiled Rust (see [`docs/ROADMAP.md`](ROADMAP.md)).
3. **Strict Layer Isolation:** `bitchat-tui` and `bitchat-cli` communicate with `bitchat-core` over typed in-process interfaces (`AsyncSessionRuntime`, `NativeSettingsManager`, `UpdateService`) without duplicating cryptography or networking logic.
4. **Defensive Resource Bounds:** Network buffers, TCP stream framing (2× max frame ceiling), fragment reassembly, deduplication caches, store-and-forward queues, CLI stdin (16 KiB line cap), and update downloads (100 MiB cap) enforce strict bounds.

---

## 2. Crate Responsibilities & Boundaries

| Crate | Responsibility |
|---|---|
| `rust/bitchat-core` | Wire packet codec, fragmentation/reassembly, TCP stream framing, X25519/Ed25519/ChaCha20-Poly1305/AES-256-GCM/HKDF/PBKDF2 crypto, Noise XX sessions, mesh routing & Store-and-Forward, native WinRT/BlueZ BLE & Tokio LAN transports, JSON storage (`identity.json`, `config.json`), Update Center (`updates/`), and cross-platform host services (`platform/`). |
| `rust/bitchat-tui` | Official Ratatui + Crossterm full-screen TUI (`Home`, `Chat`, `Peers`, 9-category modal `Settings` including `Updates`, `Commands`, `System Telemetry`, Midnight & Platinum Black themes + 5 accents, full mouse + keyboard parity). |
| `rust/bitchat-cli` | Standalone `bitchat` binary: TUI launcher (default on TTY), unified styled CLI (`settings`, `update`, `status`, `peers`, `diagnostics`, `--json`, `--quiet`, `--no-color`/`NO_COLOR`), hardened REPL (`--cli`), `--configure`, `--repair-firewall`, `--startup`, and `--uninstall`. |
| `rust/bitchat-fw-helper` | Narrowly scoped opt-in Windows Defender Firewall LAN rule helper (`UDP 41234` / `TCP 41235`, `LocalSubnet` only). |

---

## 3. Functional Requirements (`FR`)

| ID | Category | Requirement Description | Target Module(s) | Status (`v0.7.2`) |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Protocol | Encode and decode big-endian `BitchatPacket` frames (`FIXED_HEADER_SIZE = 14`, `MINIMUM_PACKET_SIZE = 22`) and block padding. | `rust/bitchat-core/src/protocol.rs` | ✅ Implemented |
| **FR-02** | Protocol | Support BitChat `MessageType` codes (`0x01` Announce through `0x25` HandshakeRequest). | `rust/bitchat-core/src/protocol.rs` | ✅ Implemented |
| **FR-03** | Protocol | Fragment packets exceeding 500 bytes / ATT MTU and reassemble out-of-order fragments with bounded caps (`1,000` frags, `100` active assemblies, `150 KB` max). | `rust/bitchat-core/src/fragmentation.rs` | ✅ Implemented |
| **FR-04** | Crypto | Generate and persist local `X25519` + `Ed25519` keypairs (`LocalIdentity`), deriving 64-char SHA-256 `fingerprint` and 8-byte `peer_id`. | `rust/bitchat-core/src/storage/identity.rs` | ✅ Implemented |
| **FR-05** | Crypto | Execute 3-message `Noise_XX_25519_ChaChaPoly_SHA256` handshake with mutual authentication, low-order point rejection, and peer-ID binding. | `rust/bitchat-core/src/noise.rs` | ✅ Implemented |
| **FR-06** | Crypto | Encrypt unicast sessions with `ChaCha20-Poly1305` (1,024-entry replay window, `u32::MAX` nonce cap) and symmetric payloads with `AES-256-GCM`. | `rust/bitchat-core/src/noise.rs`, `crypto.rs` | ✅ Implemented |
| **FR-07** | BLE | Scan nearby BitChat BLE peers, manage GATT connections, negotiate ATT MTU, and reassemble ATT PDUs. | `rust/bitchat-core/src/ble/` | ✅ Implemented (WinRT & BlueZ) |
| **FR-08** | BLE | Host local BLE Peripheral GATT server and advertise the BitChat Service UUID on Windows (WinRT) and Linux (BlueZ D-Bus). | `rust/bitchat-core/src/ble/` | ✅ Implemented (WinRT & BlueZ) |
| **FR-09** | App / UI | Provide both an interactive native Rust Ratatui TUI (`--tui`, default on TTY) and a styled CLI (`settings`, `update`, `status`, `peers`, `diagnostics`, `--cli` REPL). | `rust/bitchat-tui`, `rust/bitchat-cli` | ✅ Implemented |
| **FR-10** | Mesh | Multi-hop flood routing with configurable hop limit (`max_hops` 1–7, default 3), loop prevention, and SHA-256 `[:16]` deduplication cache. | `rust/bitchat-core/src/mesh.rs` | ✅ Implemented |
| **FR-11** | Protocol | End-to-end delivery acknowledgments (`0x0A` / `NativeAckTracker`) on packet receipt. | `rust/bitchat-core/src/mesh.rs`, `engine.rs` | ✅ Implemented |
| **FR-12** | Storage | Bounded in-memory Store-and-Forward queuing and JSON-only local persistence (`config.json`, `identity.json`, `updates/cache.json`; zero SQLite; ephemeral RAM-only chat history). | `rust/bitchat-core/src/storage/`, `settings/` | ✅ Implemented |
| **FR-13** | Security | Out-of-band fingerprint verification (`/verify`, `/trust`, `/untrust`), TOFU contact pinning, and `maximum` ephemeral security mode. | `rust/bitchat-core/src/engine.rs`, `peers/` | ✅ Implemented |
| **FR-14** | Updates | Native Rust Application Update Center in Settings → Updates and `bitchat update` CLI with HTTPS-only official hosts, SemVer channel filtering, offline ETag caching, SHA-256 verification (+ Ed25519 signature verifier), and install-method guidance. | `rust/bitchat-core/src/updates/`, `bitchat-tui`, `bitchat-cli` | ✅ Implemented |
| **FR-15** | Platform | Windows 10/11 x64 support (Inno Setup `.exe`, WinGet, direct `.msix`, `--startup`, PATH/MSIX integration, opt-in firewall helper). | `rust/bitchat-core/src/platform/`, `packaging/windows/` | ✅ Implemented |
| **FR-16** | Platform | Linux x86_64 support (BlueZ D-Bus, `.deb`, `AppImage`, `Flatpak`, RPM/Arch/Snap specs) and macOS `arm64` standalone archive (LAN + Offline; CoreBT transport pending). | `packaging/linux/`, `packaging/macos/` | ✅ Implemented (macOS BLE pending) |
| **FR-17** | Network | Native Rust/Tokio LAN transport (UDP `41234` discovery + framed TCP `41235`), truthful `LanTransportPhase` network-disconnect detection, and live transport switching. | `rust/bitchat-core/src/lan/` | ✅ Implemented |
| **FR-18** | Uninstaller | Cross-platform safe uninstaller (`bitchat --uninstall`, `--dry-run`, `--remove-user-data`, `--yes`) protecting developer Git checkouts. | `rust/bitchat-core/src/platform/uninstaller.rs` | ✅ Implemented |

---

## 4. Non-Functional Requirements (`NFR`)

| ID | Category | Requirement Description | Verification Method | Status (`v0.7.2`) |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-01** | Security | Cryptographic operations rely exclusively on audited Rust primitives verified against independent oracles (`snow`, `proptest`, golden vectors) with `cargo audit` clean of known vulnerabilities. | `cargo test --workspace`, `cargo audit` | ✅ Verified |
| **NFR-02** | Security | Private keys (`LocalIdentity`) never appear in `Debug`, `Display`, CLI output, or `bitchat.log` (`RedactedFileLogger`), and CLI/TUI output strips untrusted terminal escape sequences (`CWE-150`). | `bitchat-core`, `bitchat-tui`, `bitchat-cli` tests | ✅ Verified |
| **NFR-03** | Security | `~/.bitchat/identity.json` enforces `0600` permissions on POSIX and a current-user protected Win32 DACL on Windows, with OS advisory locking (`LockFileEx`/`flock`) and symlink rejection. | `rust/bitchat-core/tests/security_hardening.rs` | ✅ Verified |
| **NFR-04** | Reliability | Malformed, truncated, or oversized wire frames, TCP stream floods, and piped stdin lines fail closed without panicking or exhausting memory. | `framing`, `fuzz_corpus_regression`, `cli_standalone` | ✅ Verified |
