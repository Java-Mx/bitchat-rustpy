# BitChat Engineering Roadmap

This document defines the canonical engineering roadmap for **BitChat RustPy**, tracking completed milestones through the **100% Native Rust Architecture (`v0.7.0` – `v0.7.1`)** and realistic future engineering priorities.

> **Engineering Policy:** This roadmap tracks concrete engineering milestones and testable acceptance criteria without inventing calendar dates. We strictly distinguish between **(a) Completed & Shipped**, **(b) Partially Implemented**, **(c) Hardware Verification Pending**, and **(d) Planned / Future**. BitChat intentionally uses **no SQLite database in any version nor future** (storing only local JSON configuration, update cache, and cryptographic identity keys in `~/.bitchat/`).

---

## 1. Completed Release History & Current Baseline

| Milestone | Scope & Architectural Ownership | Status | Release |
| :--- | :--- | :--- | :--- |
| **Legacy Baseline** | Pure Python (`asyncio` + `Textual` + Python protocol/mesh) | Superseded (Retired in `v0.7.0`) | `v0.1.0`–`v0.2.1` |
| **Hybrid Rust Core Acceleration** | Rust `bitchat._bitchat_core` (`X25519`, `Ed25519`, `ChaCha20-Poly1305`, Noise XX, `NativeProtocolEngine`, `NativeMeshRouter`, WinRT/BlueZ BLE, Tokio LAN, 6 application domains, Platinum Black & 8-category Settings) | ✅ **Completed** | `v0.3.1`–`v0.5.1` |
| **Standalone Rust-Native Transition** | Pure-Rust `bitchat-cli` binary, unified 4-thread Tokio runtime, OS advisory locking (`LockFileEx`/`flock`), pure-Rust host services (`single_instance`, `startup`, `uninstaller`, `windows_firewall`, `capabilities`), zero-Python installers | ✅ **Completed** | `v0.6.0` |
| **100% Rust-Only Stable Release & Embedded Ratatui TUI** | Complete retirement of Python production runtime (`src/bitchat/`, `pyproject.toml`, `uv.lock`, PyO3, PyInstaller); official embedded **Ratatui + Crossterm TUI** (`rust/bitchat-tui`) with full mouse + keyboard parity, unified button system, centralized keybinding editor, theme-adaptable pixel Home logo, hardened Windows WinRT GATT & Noise XX, truthful `LanTransportPhase` network-disconnect state machine, platform-aware PATH/MSIX integration, and reproducible `--release` benchmarks | ✅ **Completed & Shipped** | `v0.7.0` |
| **Update Center, CLI Overhaul & Security Hardening** | Native Rust **Application Update Center** (Settings → **Updates** page + `bitchat update` CLI) with HTTPS-only official GitHub Releases discovery, strict SemVer stable/prerelease filtering, offline ETag caching, SHA-256 + Ed25519 signature verification support, symlink & zip-slip guards, and install-method-aware upgrade guidance; **unified CLI overhaul** sharing the TUI palette (`--json`, `--quiet`, `--no-color`, `NO_COLOR`, Essential/Additional `settings` CRUD, `status`, `peers`, `diagnostics`); terminal escape-sequence sanitization (`CWE-150`), 16 KiB bounded stdin (`CWE-400`), TCP stream-framer buffer cap, startup XML/Desktop escaping, and `cargo audit` remediation (`zbus 5.19.1`, `serde 1.0.230`, `chrono` removal) | 🚀 **Current Release** | `v0.7.1` |

---

## 2. Current Production Architecture (`v0.7.1`)

```mermaid
flowchart LR
    CLI["bitchat (rust/bitchat-cli)\nTUI Launcher, Styled CLI\n& Hardened REPL"] --> TUI["rust/bitchat-tui\nRatatui + Crossterm\n9-Category Settings + Updates"]
    CLI --> CORE["rust/bitchat-core\nNoise XX · Mesh · WinRT/BlueZ BLE\nTokio LAN · Settings · Update Center"]
    TUI --> CORE
    CORE --> FW["rust/bitchat-fw-helper\nOpt-in Scoped Windows\nLAN Firewall Helper"]
```

- **Workspace Crates:** `bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper` (zero CPython, zero PyO3, zero PyInstaller, zero SQLite).
- **Storage (`~/.bitchat/`):** `identity.json` (POSIX `0600` / Win32 protected DACL), `config.json` (atomic writes + symlink guard), `updates/cache.json` (offline ETag release cache), `bitchat.log` (redacted, rotating `10 MB × 5`).
- **Distribution:** Windows Inno Setup `.exe`, WinGet (`Java-Mx.BitChat`), direct-download Windows `.msix`, Linux `.deb` / `.AppImage` / `.flatpak` (+ RPM/Arch/Snap specs), and macOS `arm64` standalone `.tar.gz` (+ Homebrew formula).

---

## 3. Active Engineering Priorities & Future Milestones

| Priority | Initiative | Current Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **P1** | **CI Detached Ed25519 Release Signing (`SHA256SUMS.txt.sig`)** | 🔧 **Partially Implemented** (`bitchat-core::updates` verifier complete; CI signing key provisioning pending) | Provision offline Ed25519 release signing key in GitHub Release workflow, publish `SHA256SUMS.txt.sig` alongside `SHA256SUMS.txt`, pin verifying key in `bitchat-core::updates`, and promote verified downloads from `Sha256VerifiedOnly` to `SignatureAndSha256Verified`. |
| **P1** | **Physical Multi-Device BLE & LAN Interoperability QA** | ⚠️ **Hardware Verification Pending** (Deterministic integration harness & single-host WinRT probes pass; physical 2-device RF tests remain manual) | Verify end-to-end discovery, GATT connection, Noise XX handshake, TOFU pinning, encrypted DM exchange, and disconnect/reconnect recovery across physical Windows ↔ Windows and Windows ↔ Fedora hardware pairs. |
| **P2** | **Native macOS CoreBluetooth Central & Peripheral Transport** | 🔧 **Partially Implemented** (Truthful `system_profiler` adapter probe active; Central/Peripheral GATT transport not yet implemented) | Implement native macOS CoreBluetooth Central & Peripheral GATT backend in `rust/bitchat-core/src/ble/macos_corebt.rs` and verify encrypted BLE messaging on physical Apple Silicon hardware. |
| **P2** | **At-Rest Identity Passphrase Encryption (Optional Key Wrapping)** | 📋 **Planned / Future** (Keys currently protected by OS file permissions / Win32 DACL or Maximum ephemeral mode) | Add optional user-passphrase Argon2id/PBKDF2 key wrapping for `~/.bitchat/identity.json` with zero breakage for existing unencrypted keyfiles and safe migration. |
| **P2** | **Signed Windows Authenticode & Microsoft Store Publishing** | 📋 **Planned / Future** (CI supports Authenticode + MSIX generation; store/code-signing certificates not yet provisioned) | Sign Windows `.exe` / `.msix` release artifacts with an authentic code-signing certificate to eliminate SmartScreen warnings and enable direct Microsoft Store distribution. |
| **P3** | **Upstream Ratatui / Transitive Advisory Cleanup** | 📋 **Tracked Upstream** (`lru 0.12.5` & `paste 1.0.15` transitive via `ratatui 0.29.0`) | Upgrade `ratatui` once upstream replaces `lru 0.12.5` and `paste` so even transitive `cargo audit` warnings drop to zero. |
| **P3** | **Multi-Hop Group Channels & Enhanced Mesh Telemetry** | 📋 **Planned / Future** | Add authenticated named group channels beyond `#public`, improved hop-graph visualization in System Telemetry, and optional headless daemon mode for relay nodes. |

---

## 4. Historical Note on Retired Components

- **Python / Textual Runtime (`v0.1.0`–`v0.5.1`):** Permanently retired in `v0.7.0`. See [`docs/release/V0.7.0-PYTHON-RETIREMENT-REPORT.md`](release/V0.7.0-PYTHON-RETIREMENT-REPORT.md).
- **Early Nim Prototype (`v0.2.x`):** Archived historical experiment; never compiled or shipped.

For historical implementation and audit records, see [`docs/release/`](release/) and [`docs/audits/`](audits/).
