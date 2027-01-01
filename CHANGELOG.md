# Changelog

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.7.2] - 2027-01-01

### Added
- **Portable Windows x64 ZIP Archive (`BitChat-0.7.2-windows-x64.zip`):** Added standalone standard-user Windows ZIP packaging (`bitchat.exe` + license/legal docs, zero installer, zero elevated firewall helpers) with `.sha256` sidecar, `SHA256SUMS.txt` entry, and CI extraction verification.
- **GitHub SLSA Build-Provenance Attestations:** Added `actions/attest-build-provenance@v4` (scoped to minimal `id-token: write` and `attestations: write` on the `publish` job in `.github/workflows/release.yml`) attesting every published binary and `SHA256SUMS.txt`.
- **Automated Release Asset & Website CI Validation:** Added `scripts/verify_release_assets.py` (enforcing unique Rustyard/release wildcard matches, SHA-256 verification, and zero Python artifacts) and added `Website TypeScript & Production Build` to `.github/workflows/ci.yml`.

### Improved
- **Linux BlueZ D-Bus Backend (`rust/bitchat-core/src/ble/linux_bluez.rs`):** Upgraded `zbus` from `5.19.1` to `6.12.0` (with explicit `tokio`, `proxy`, `service`, `object-manager` features) and migrated from deprecated `zbus::zvariant` aliases to non-deprecated `zbus::{ObjectPath, OwnedObjectPath, OwnedVariant, Variant}`.
- **Native Rust TUI & Crypto Dependencies:** Upgraded `ratatui` `0.29.0 → 0.30.2`, `crossterm` `0.28.1 → 0.29.0`, `aes-gcm` `0.10.3 → 0.11.1` (migrated `rust/bitchat-core/src/crypto.rs` to `AesNonce::from` / `try_from`), `tokio` `1.54.2 → 1.55.1`, and `libc` `0.2.191 → 0.2.192`.
- **Website Build Stack (`website-src/`):** Upgraded to `vite 8.4.6`, `@vitejs/plugin-react 6.4.0`, `@tailwindcss/vite 4.3.5`, `tailwindcss 4.3.5`, and `@types/node 26.6.12` (`0` `npm audit` vulnerabilities; reduced gzipped bundle size from `342.64 kB` to `304.40 kB`).

### Fixed
- **Genuine ELF 64-bit Type 2 Linux AppImage (`packaging/linux/appimage/build_appimage.py`):** Installed official `appimagetool` in CI/release workflows, set `APPIMAGE_EXTRACT_AND_RUN=1` and `--no-appstream`, added `--require-appimagetool` fail-closed verification of `\x7fELF` magic bytes, and verified execution without FUSE.
- **CI Concurrency & macOS Verification (`.github/workflows/{ci,build,release}.yml`):** Restricted `cancel-in-progress` to non-`main` refs so pushes to `main` are never cancelled mid-queue, added explicit job timeouts, and verified macOS archive layout, `test -x`, `file`, `--version`, `--help`, and `--configure`.
- **Broken Website Report Links (`website/docs.html`, `website/performance.html`):** Fixed 404 links pointing to non-existent `V0.7.1-*` report paths and removed stale `3.25 MB` binary size copy.

### Security
- **Zero `cargo audit` Vulnerabilities & Zero Warnings (316 Crates):** Patched `RUSTSEC-2026-0740` & `RUSTSEC-2026-0752` (`zbus 6.12.0`), `RUSTSEC-2026-0741` (eliminated `zvariant`), `RUSTSEC-2026-0002` & `RUSTSEC-2026-0253` (`lru 0.18.5` via `ratatui 0.30.2`), and eliminated all unmaintained `paste`/`zbus_names`/`zvariant`/`zvariant_derive` warnings.
- **Repository Branch Protection:** Enabled active GitHub ruleset protecting `main` against deletion and force-pushes.

### Platform and Packaging
- Synchronized `v0.7.2` across Cargo workspace, Inno Setup, MSIX, Windows portable ZIP, WinGet manifests (`manifests/j/Java-Mx/BitChat/0.7.2/`), Debian `.deb`, ELF Type 2 `.AppImage`, Flatpak AppStream metainfo, Fedora RPM spec, Arch `PKGBUILD`, Snapcraft, and macOS Homebrew formula.
- Prepared Rustyard Store integration (`rustyardorg/rustyard#947`) tracking official GitHub Releases via version-agnostic patterns.

### Documentation
- Overhauled `README.md`, `docs/ARCHITECTURE.md`, `docs/platform/{WINDOWS,LINUX,MACOS}.md`, `docs/DOWNLOAD.md`, `docs/RELEASE_PROCESS.md`, `docs/DEVELOPMENT.md`, and `docs/UNINSTALLATION.md` to reflect the 100% pure-Rust `v0.7.2` architecture and remove remaining legacy Python/Textual/Bleak/`dbus-fast`/`pip` references.

## [0.7.1] - 2026-12-29

### Application Update Center (`rust/bitchat-core/src/updates/`, `rust/bitchat-tui/`)
- **Settings → Updates Page:** Added a dedicated 9th Settings category (`Updates`) following the BitChat Professional Terminal Design System, displaying installed version, latest release, status badge, release date, channel (`stable` / `prerelease`), last check age, platform/install method, cryptographic trust level, verified download path, actionable errors, update preferences (`update_auto_check`, `update_notify`, `update_channel`), and sanitized Release Notes / What's New.
- **Secure Update Discovery & Verification Engine:** Implemented `UpdateService` over pure-Rust `ureq 3` + `rustls` (`ring` + `webpki-roots`) with strict SemVer 2.0.0 ordering, ETag (`If-None-Match`) caching, bounded retries with backoff, GitHub rate-limit handling, offline cache fallback (`~/.bitchat/updates/cache.json`), HTTPS-only official GitHub host enforcement, filename/symlink/zip-slip guards, 100 MiB streaming `.part` downloads deleted on error/mismatch, mandatory SHA-256 verification against `SHA256SUMS.txt`, optional detached Ed25519 signature verification (`SHA256SUMS.txt.sig`) with honest `TrustVerificationLevel` reporting, and installation-method-aware upgrade guidance (WinGet, Inno Setup, MSIX, `.deb`, AppImage, Flatpak, macOS archive, Cargo/Dev).

### Unified CLI Experience & Settings Management (`rust/bitchat-cli/`, `rust/bitchat-core/src/settings/`)
- **TUI Design Parity in CLI (`rust/bitchat-cli/src/style.rs`):** Shared `bitchat-core`'s exact theme tokens and 8-color deterministic peer palette on interactive terminals while strictly honoring `--no-color`, `--color <auto|always|never>`, `NO_COLOR`, and non-TTY piping (zero ANSI escapes in piped output or `--json` mode).
- **Essential & Additional Settings API (`bitchat settings`):** Extended `SettingsSchema` with backward-compatible fields (`lan_enabled`, `ble_enabled`, `update_auto_check`, `update_notify`, `update_channel`, `color_output`, `log_level`, `ble_scan_interval_secs`, `lan_broadcast_interval_secs`, `connect_timeout_secs`, `max_retries`, `max_queue_size`, `preferred_lan_interface`) and exposed 25 documented settings via `bitchat settings [list [--essential|--additional] | get <key> | set <key> <value> | reset [--yes] | validate]` with atomic writes, validation, and contact/secret redaction.
- **Structured CLI Subcommands & Automation Contract:** Added `bitchat update [check [--force] | status | download | notes]`, `bitchat status`, `bitchat peers`, and `bitchat diagnostics` with `--json`, `--quiet`, `--verbose`, and deterministic exit codes (`0` OK, `1` runtime/network error, `2` usage/validation error, `3` security/verification failure), preserving 100% compatibility with all existing CLI flags.

### Security, Reliability & Dependency Hardening
- **Supply-Chain & `cargo audit` Remediation:** Upgraded `zbus` (`5.19.0 → 5.19.1`, fixing `RUSTSEC-2026-0724`), upgraded yanked `serde*` (`1.0.229 → 1.0.230`), removed unmaintained `chrono` from `bitchat-tui` (`RUSTSEC-2026-0543`, replaced with zero-dependency OS local-time APIs), achieving `0` known vulnerabilities and `0` unmaintained direct dependencies.
- **CLI, Framing & Host Service Hardening:** Fixed CLI terminal escape-sequence injection (`CWE-150`) via `CliStyle::safe()`, added 16 KiB bounded stdin reading (`CWE-400`), surfaced corrupted `config.json` warnings on `stderr`, capped `NativeStreamFramer` buffer memory to 2× max frame size with clear-on-error reset, escaped macOS `.plist` XML and Linux `.desktop` `Exec=` startup paths, boxed `SessionActorRequest::SaveSettings` (`328 B → 56 B`), and published `docs/audits/V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md`.

### Documentation, Roadmap & Release Synchronization
- **Modernized Roadmap & Documentation:** Rewrote `docs/ROADMAP.md` to reflect `v0.7.0` completed and `v0.7.1` current, retired stale Python/Textual/PyInstaller/`uv run` references across active docs, synchronized all `v0.7.1` packaging/WinGet/website metadata, and updated `PRIVACY_POLICY.md` to transparently document the optional Update Center.

## [0.7.0] - 2026-12-21

### 100% Rust-Only Stable Release & Python Production Retirement
- **Complete Python Production Retirement:** Removed `src/bitchat/`, `pyproject.toml`, `uv.lock`, PyInstaller `.spec` files, `pyo3` crate dependency and `python` feature gates from `rust/bitchat-core/Cargo.toml`, obsolete `prototypes/rust-frontend/`, and Python-runtime CI/build/release jobs. The production application is now a 100% pure-Rust Cargo workspace (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`) producing a `3.25 MB` standalone Windows x64 executable with zero Python DLLs.
- **Official Native Rust TUI (`rust/bitchat-tui/`):** Embedded the complete Ratatui + Crossterm terminal UI directly into `bitchat`, preserving the BitChat design language (Midnight & Platinum Black base themes, 5 accent palettes, modal 8-category Settings, full mouse & keyboard parity, centralized keybinding editor, compact 3×2 chat footer button grid, and responsive peer sidebar).
- **Theme-Adaptable Pixel Home Logo (`rust/bitchat-tui/src/ui/screens/home.rs`):** Integrated the exact 25×3 pixel-art `BITCHAT` wordmark on the TUI Home screen (2× square-pixel rendering on standard terminals with 1× narrow fallback), dynamically adapting foreground and background colors to the active theme and accent with zero background box.

### Windows BLE GATT, Noise XX & LAN Transport Reliability
- **Windows WinRT GATT Peripheral & Noise XX Reliability Fixes (`rust/bitchat-core/src/ble/`, `noise.rs`, `engine.rs`, `fragmentation.rs`, `application/session.rs`):** Resolved the Windows WinRT GATT Peripheral Status 3 (`Aborted` with `BluetoothError::Success`) startup race, corrected the 35-byte BLE fragment overhead calculation, added ATT PDU stream reassembly (`BlePduStreamReassembler`), hardened Noise XX empty-payload AEAD tag handling and role/step enforcement, added established-session DoS protection, enforced fail-closed TOFU ordering, implemented per-peer unicast GATT notification routing, removed unauthenticated GATT read leaks, and added the deterministic `ble_noise_reliability_harness` and `windows_ble_hardware_probe` suites.
- **Truthful LAN Transport Activity State (`rust/bitchat-core/src/lan/manager.rs`, `application/session.rs`, `rust/bitchat-tui/`):** Introduced `LanTransportPhase` (`Disabled`, `Stopped`, `Starting`, `Listening`, `DiscoveryOnly`, `Connected`, `Error`) so disabled, stopped, BLE-active, failed, and zero-peer scanning states never falsely display as `LAN Active`. Added 6 integration tests (`lan_state_accuracy.rs`) covering all 10 required lifecycle/connection/failure/coexistence scenarios plus TUI regression assertions.

### Settings PATH Integration, Benchmarks & Ecosystem Synchronization
- **Platform-Aware PATH & MSIX Integration (`rust/bitchat-core/src/platform/path_integration.rs`, `rust/bitchat-tui/src/ui/screens/settings.rs`):** Added admin-free `Add BitChat to PATH` in Settings (`About & Diagnostics`): updates `HKCU\Environment\Path` with `WM_SETTINGCHANGE` broadcast on traditional Windows installs, reports read-only OS-managed `bitchat.exe` App Execution Alias status on MSIX installs without mutating user PATH, and manages `~/.local/bin/bitchat` symlinks on Unix — wired to Save/Cancel/Reset dirty-state tracking.
- **Reproducible Rust Benchmarks & Website Performance Dashboard (`rust/bitchat-core/examples/bench_v070.rs`, `website/performance.html`, `website/assets/data/benchmarks-v0.7.0.json`):** Measured real `--release` Rust benchmarks on Windows 11 x64 (`5.21M` packet decodes/s, `98.7k` encrypted DMs/s, `3.25 MB` standalone binary, `13.12 MB` peak RAM, `58.42 ms` median cold startup) and published an interactive `<InstrumentDial />` dashboard with transparent historical citations.
- **Repository-Wide `v0.7.0` Synchronization & WinGet Preparation:** Synchronized Cargo, Windows Inno Setup / MSIX, Linux `.deb` / `.AppImage` / `.flatpak` / RPM / Arch / Snap, macOS standalone + Homebrew, WinGet (`manifests/j/Java-Mx/BitChat/0.7.0/` validated via `winget validate`), website, docs, and `scripts/check_versions.py` (now anchored to `Cargo.toml`) to `0.7.0`.

## [0.6.0] - 2026-12-15

### Rust-Native Standalone Runtime & Architecture Transition
- **Standalone Pure-Rust Production Binary (`rust/bitchat-cli/`, root `Cargo.toml`):** Added the standalone `bitchat` production executable compiled against `bitchat-core` with `default-features = false` (zero CPython, zero PyO3, zero PyInstaller), implementing full CLI flag parity (`--version`, `--help`, `--cli`, `--tui`, `--transport`, `--data-dir`, `--configure`, `--repair-firewall`, `--allow-public`, `--remediate-conflicts`, `--startup`, `--startup-launch`, `--uninstall`, `--remove-user-data`/`--purge`, `-y`/`--yes`, `--dry-run`) and an interactive live REPL powered by `AsyncSessionRuntime`. Legacy Python modules and `_bitchat_core` PyO3 bindings remain compatible for dev/test tooling ahead of the planned `v0.7.0` native Rust TUI milestone.
- **Single Shared Tokio Runtime (`rust/bitchat-core/src/runtime.rs`, `ble/manager.rs`, `lan/manager.rs`):** Consolidated BLE and LAN background loops onto a single shared 4-thread Tokio runtime, eliminating dual `BLE_TOKIO_RT` + `LAN_TOKIO_RT` thread-pool duplication.
- **Cross-Runtime OS Advisory File Locking & Logging Parity (`rust/bitchat-core/src/storage/identity.rs`, `storage/logging.rs`):** Replaced `create_new(true)` lockfile creation with native OS advisory locking (`LockFileEx`/`UnlockFileEx` on Windows, `libc::flock` on Unix) on `identity.json.lock` for 100% concurrency compatibility with legacy `FileConfigStorage`, and aligned redacted rotating log defaults to `10 MB × 5` backups with structured transport diagnostics.
- **Pure-Rust Host Platform Services (`rust/bitchat-core/src/platform/`):** Implemented pure-Rust single-instance guard (`Local\BitChatAppRunningMutex` / Unix `flock`), per-user startup management (Windows `.lnk` + registry / Linux XDG / macOS LaunchAgent + `BITCHAT_STARTUP_DIR`), safe uninstaller with `--dry-run` and user-data protection, Windows firewall diagnostics + elevated `bitchat-fw-helper.exe` invocation via `ShellExecuteW("runas")`, and `--configure` capability reporting.

### Session Parity, Reliability & Security Fixes
- **Pure-Rust Outbound BLE MTU Fragmentation & Session Parity (`rust/bitchat-core/src/fragmentation.rs`, `application/session.rs`):** Added `fragment_wire_packet_for_ble()`, per-peer BLE MTU tracking with paced chunk writes/notifications, strict TOFU first-seen contact persistence with fail-closed MITM fingerprint-mismatch disconnect, delivery ACK transmission, expired Noise XX handshake and ACK timeout notices, and fixed a unicast LAN fallback-broadcast leak.
- **Non-Blocking `AsyncSessionRuntime` Actor (`rust/bitchat-core/src/application/session.rs`):** Added a non-blocking Tokio actor over bounded `mpsc` channels driving `NativeSessionRuntime` cleanly with deterministic shutdown.
- **Fresh-Install `"Anonymous"` Spoofing False-Positive & Command Dispatch Fixes (`rust/bitchat-core/src/engine.rs`, `application/session.rs`):** Exempted the default `"anonymous"` nickname from nickname-spoofing rejection so two fresh installs can discover and message each other out of the box, and fixed all 11 `NativeCommandEngine` action-name mismatches in `execute_command()`.
- **Residual `v0.5.1` Python Coordinator Hardening (`src/bitchat/app/session_coordinator.py`):** Hardened TOFU `storage.load_config()` to fail closed on storage errors, fixed `_flush_pending_messages()` non-offline `stop()` handling with tail re-queueing on partial failure, and surfaced pending-queue cap notices via status callback.

### Python-Free Packaging, Distribution & Synchronization
- **Rust-Native Cross-Platform Installers (`packaging/{windows,linux,macos}/`, `.github/workflows/{ci,build,msix-store,release}.yml`):** Migrated Windows Inno Setup `.exe`, Windows `.msix` (with optional Authenticode `signtool` support and zero-Python enforcement), Linux `.deb` / `.AppImage` / `.flatpak` / RPM / Arch / Snap, and macOS standalone `arm64` `.tar.gz` + Homebrew formula (`packaging/macos/bitchat.rb`) to compile and bundle the standalone Rust `bitchat-cli` binary with automated zero-Python bundle assertions.
- **Repository-Wide `v0.6.0` Synchronization & Audit Trail:** Published `docs/release/PRE-0.7.0-COMPREHENSIVE-ARCHITECTURE-AND-RELIABILITY-AUDIT.md`, `V0.6.0-RELEASE-NOTES.md`, `V0.6.0-IMPLEMENTATION-REPORT.md`, and `V0.6.0-RELEASE-ACCEPTANCE-REPORT.md`; staged `manifests/j/Java-Mx/BitChat/0.6.0/` (preserving `Java-Mx.BitChat` and `bitchat-rustpy`); and synchronized all active docs, website pages, and version-drift checks to `0.6.0`.

## [0.5.1] - 2026-12-14

### Critical & High-Severity Stabilization Fixes
- **PeersScreen DataTable Mount-Race Crash (`DEF-051-02`, `src/bitchat/tui/screens/peers.py`):** Added idempotent `_ensure_table_columns()` called in both `on_mount()` and `refresh_peer_list()` (invalidating cached rows whenever columns are freshly initialized), eliminating the live `ValueError: More values provided than there are columns.` crash when refresh timers fire before initial column setup completes.
- **Noise XX Session Peer-ID Normalization, Stuck Handshake Recovery & FIFO Flush (`DEF-051-01`, `src/bitchat/app/session_coordinator.py`):** Normalized `remote_peer_id_hex.strip().lower()` across session lookups, expiry, DM sends, and handshake completion; discarded failed sessions when initial handshake packet sends fail (preventing permanently stuck `HANDSHAKING` state); and replaced parallel task fan-out in `_on_handshake_established()` with sequential FIFO `_flush_pending_messages()`.
- **Resilient Native LAN & BLE Event Pumps (`DEF-051-03`, `src/bitchat/network/transport.py`, `src/bitchat/transport/bluetooth.py`):** Isolated per-iteration `drain_events()` errors and per-event callback exceptions inside both `LANTransport._native_event_pump()` and `BluetoothTransport._native_event_loop()` / `_native_radio_monitor_loop()` so a single malformed event or UI callback error never permanently stalls transport delivery.
- **Corrupt Identity Backup Hardening & Fail-Closed I/O (`DEF-051-04`, `src/bitchat/storage/config.py`, `rust/bitchat-core/src/storage/identity.rs`):** Created corrupt identity backups with restrictive permissions (`0o600` / protected Win32 DACL) before writing bytes, zeroized sensitive key material during Rust identity parsing, prevented transient `OSError` / `PermissionError` from being misclassified as JSON corruption, and re-applied restrictive ACLs on collision-safe Rust backup renames.
- **CLI LAN Command Routing, Coordinator Port Preservation & Startup Error Handling (`DEF-051-05`, `src/bitchat/app/application.py`, `src/bitchat/app/session_coordinator.py`, `src/bitchat/__main__.py`):** Preserved configured LAN TCP/UDP ports, `inter_fragment_delay_ms`, and `max_hops` across coordinator initialization and transport switches; routed CLI `/connect`, `/disconnect`, `/scan`, and `/online` commands properly when LAN is active; reset LAN status and unblocked waiters on `stop()`; and handled startup `ConfigurationError` cleanly without raw tracebacks.

### Rust Core Expansion & Performance Optimization
- **Deterministic LAN Tokio Peer Task Cleanup & Non-Blocking Send Fast Paths (`DEF-051-06`, `rust/bitchat-core/src/lan/manager.rs`, `src/bitchat/network/transport.py`, `src/bitchat/_bitchat_core.pyi`):** Tracked every spawned Tokio peer reader/writer task in `NativeLanTransportManager` for deterministic abort+await cleanup on `stop()`, added non-blocking `try_send_payload()` with `send_payload()` backpressure fallback, and removed redundant `asyncio.to_thread` / `rt.block_on` overhead on LAN unicast and broadcast sends (**7.33× faster async LAN unicast** at `25,230 pkt/s` vs `3,443 pkt/s`, and **48.96× faster async LAN broadcast** at `230,925 pkt/s` vs `4,717 pkt/s` on local Windows 11 loopback benchmarks).
- **Expanded Reproducible Benchmark Suite (`scripts/benchmark_performance.py`):** Fixed dynamic Python/Rust version reporting and added `NativeMeshRouter` throughput, native Rust/Tokio LAN loopback fast-path, and headless Textual TUI lifecycle benchmarks.

### Packaging, Windows MSIX Store Pipeline & CI Hardening
- **Linux Packaging Fixes (`packaging/linux/deb/control.template`, `packaging/linux/build.py`):** Corrected Debian package cipher description (`ChaCha20-Poly1305 / SHA-256`), added `Recommends: bluez, dbus`, and made `--build-flatpak` fail closed when Flatpak bundle generation fails.
- **Windows MSIX / Microsoft Store Pipeline (`packaging/windows/msix/`, `.github/workflows/msix-store.yml`, `tests/unit/test_packaging_msix.py`):** Added MSIX manifest template, reproducible staging/MakeAppx build script (explicitly excluding `bitchat-fw-helper.exe` for Store compliance and guarding against local staging publisher identities under `--store-release`), automated unit tests, and manual `workflow_dispatch` Store build workflow.
- **GitHub Actions Security & Completeness Hardening (`.github/workflows/{ci,build,release,security}.yml`):** Added PyO3 Clippy gate (`--features python -- -D warnings`) to CI, scoped workflow `permissions` to least-privilege job-level grants, added macOS wheel and MSIX staging validation to `build.yml`, and required all three platform builds plus AppImage/Flatpak/wheel checksums before publishing releases.
- **Complete `v0.5.1` Version Synchronization & Verification Reports (`docs/release/V0.5.1-*.md`):** Synchronized `0.5.1` across Python, Rust, lockfiles, Windows Inno Setup / WinGet manifests (`manifests/j/Java-Mx/BitChat/0.5.1/`), Linux packages, documentation, and the official website.

## [0.5.0] - 2026-12-08

### Architecture & Roadmap Governance
- **Confirmed Hybrid Production Architecture (`Rust Backend + Python/Textual Frontend`):** `v0.5.0` stabilizes and hardens the production hybrid BitChat application (`bitchat._bitchat_core` in Rust + Python/Textual frontend). CPython, Textual, PyO3, Maturin, and PyInstaller remain intact for production releases.
- **Canonical Roadmap Reconciled (`docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `website/roadmap.html`):** Decoupled future Stage 7 (official native Rust TUI engineered with `Ratatui + Crossterm`) from `v0.5.0` and audited Stage 5 (BLE) and Stage 6 (storage/session/lifecycle) against verified code and test evidence.
- **Experimental Rust Frontend Prototype Isolated (`prototypes/rust-frontend/`):** Relocated the experimental Crossterm-only prototype out of `rust/bitchat-frontend/` into `prototypes/rust-frontend/` with its own standalone Cargo workspace, excluded it from the root `Cargo.toml` workspace, and guaranteed zero experimental binaries ship in `v0.5.0` installers, WinGet, Linux packages, or macOS wheels.

### Security & Stability Fixes
- **Stage 6 Native Win32 Protected DACL for `identity.json` (`DEF-050-01`, `rust/bitchat-core/src/storage/identity.rs`):** Replaced the external `icacls` subprocess and `%USERNAME%` environment trust with native Win32 security APIs (`OpenProcessToken`, `GetTokenInformation(TokenUser)`, `InitializeAcl`, `AddAccessAllowedAceEx`, `SetNamedSecurityInfoW` with `PROTECTED_DACL_SECURITY_INFORMATION`), applied **before** writing private key bytes to eliminate the post-write TOCTOU window and fail closed on ACL errors.
- **Stage 6 Non-Destructive Identity I/O Error Handling (`DEF-050-02`, `rust/bitchat-core/src/storage/identity.rs`):** Split `IdentityReadFailure::Io` from `IdentityReadFailure::Corrupt` so transient OS I/O or permission errors fail closed and never rename or replace a valid `identity.json` as corrupt.
- **Stage 6 Windows Legacy `(R,W)` Identity ACL Upgrade Fix (`DEF-050-08`, `src/bitchat/storage/config.py`, `rust/bitchat-core/src/storage/identity.rs`):** Removed `OWNER_SECURITY_INFORMATION` from `SetNamedSecurityInfoW` calls (using `DACL_SECURITY_INFORMATION | PROTECTED_DACL_SECURITY_INFORMATION` only) so tightening legacy `identity.json` files whose existing DACL only grants `(R,W)` succeeds cleanly without `WinError 5: Access is denied` (file owners hold implicit `WRITE_DAC`, whereas `OWNER_SECURITY_INFORMATION` requested `WRITE_OWNER`).
- **Stage 5 macOS CoreBluetooth Capability Probe Accuracy (`DEF-050-03`, `rust/bitchat-core/src/ble/macos_corebt.rs`):** Fixed false-positive `adapter_present: true` detection on headless Macs/VMs/CI runners by parsing `system_profiler SPBluetoothDataType -json` (with text fallback) to distinguish absent, powered-off, and powered-on controllers, covered by cross-platform unit tests.
- **PeersScreen Cryptographic Fingerprint & Trust Verification Integrity (`DEF-050-04`, `src/bitchat/tui/screens/peers.py`):** Stopped passing placeholder `"pending"` strings as fingerprints into `NativePeerRegistry.mark_authenticated_and_connected()`; wired `app.config.get_contact_fingerprint(pid)` so verified contacts display `✓ <fp>...` and mismatched keys display `✕ MISMATCH`.
- **AppConfig Deterministic LAN Port-Conflict Guard (`DEF-050-05`, `src/bitchat/storage/config.py`):** Added deterministic port-conflict resolution when `lan_tcp_port == lan_discovery_port` inside `AppConfig.__post_init__`, matching Rust `NativeSettingsManager`.
- **Modal Live Theme Refresh (`DEF-050-06`, `src/bitchat/tui/app.py`):** Extended `apply_theme_state()` so `CommandsScreen` and `ConnectionModal` re-render immediately during live theme changes from modals (`F2`).
- **Flaky Firewall Confirmation Dialog Test Fixed (`tests/unit/test_windows_firewall.py`):** Eliminated a layout-pass race condition in `FirewallRepairConfirmModal` centering verification.

### Release Engineering & Documentation
- **Unified Release Checksums & Curated GitHub Release Body (`DEF-050-07`, `.github/workflows/release.yml`):** Added automated `SHA256SUMS.txt` generation covering all published release assets and wired `.github/workflows/release.yml` to publish `docs/release/V{version}-RELEASE-NOTES.md` directly as the GitHub Release body.
- **Expanded Version Synchronization Gate (`scripts/check_versions.py`):** Added `README.md`, `docs/DOWNLOAD.md`, and `website/roadmap.html` checks and synchronized all active `0.5.0` metadata across Python, Rust, Windows Inno Setup / WinGet, Linux DEB/RPM/Arch/Snap/Flatpak, macOS docs, legal drafts, and website.
- **Comprehensive v0.5.0 Audit Suite (`docs/release/`):** Published `V0.5.0-RELEASE-NOTES.md`, `V0.5.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`, `V0.5.0-ENGINEERING-CLEANUP-REPORT.md`, `V0.5.0-SECURITY-AND-SEVERITY-AUDIT.md`, and `V0.5.0-CROSS-PLATFORM-VERIFICATION.md`.

## [0.4.2] - 2026-12-06

### Added — Native Rust Application Logic Migration, Settings Redesign, Platinum Black Theme & Telemetry Improvements (Phase 4.2)
- **Authoritative Native Rust Application Backend (`rust/bitchat-core/src/{connect,settings,peers,commands,telemetry,application}/`):** Migrated critical application logic for all six primary application domains into Rust (`NativeApplicationBackend`) exposed over PyO3 while retaining Python/Textual as the complete user-facing presentation layer:
  - **Connect (`NativeConnectManager`):** 11-state connection lifecycle (`disconnected` → `scanning` → `peer_discovered` → `connection_requested` → `connecting` → `handshaking` → `authenticated` → `connected`, plus `degraded`, `failed`, `disconnecting`), strict invariant that discovery never implies `connected` or `trusted`, independent BLE/LAN transport isolation, timeout/retry backoff/cancellation, and normalized errors.
  - **Settings (`NativeSettingsManager`):** Typed Rust configuration schema (`schema_version = 2`), lossless `v0.4.1 → v0.4.2` JSON migration preserving preferences and TOFU contacts without touching `identity.json`, cross-field validation (distinct LAN UDP/TCP ports, keybinding canonicalization & conflict checks), dirty-state tracking, atomic JSON persistence (zero SQLite), and authoritative theme token resolution.
  - **Peers (`NativePeerRegistry`):** 8-state peer lifecycle (`discovered_unauthenticated`, `connecting`, `authenticated`, `connected`, `stale`, `disconnected`, `unavailable`, `blocked`), self-peer/loopback filtering, duplicate deduplication, freshness/expiration, endpoint migration, BLE/LAN separation without cross-identity merging, and TOFU/blocking enforcement.
  - **Commands (`NativeCommandEngine`):** Authoritative command registry, slash/`@peer`/`initialize chat` parsing, argument validation, offline capability/permission checks, autocomplete suggestions, and extended help/shortcut metadata.
  - **System Telemetry (`NativeTelemetryEngine`):** Independent BLE Central/Peripheral role modeling, honest degraded-capability presentation (`BLE: Partially Available`, `Central: Active | Peripheral: Unavailable`, concise warning for Windows GATT advertising error code 3 while preserving technical details in expandable diagnostics), 9-category error classification, stable-fingerprint diagnostic deduplication, proportional notification severity, and sanitized JSON diagnostic report export (`Export [E]`) excluding private keys, credentials, and message bodies.
  - **Quit & Application Lifecycle (`NativeShutdownCoordinator`):** Deterministic 7-phase ordered shutdown (task cancellation, session disconnect, BLE/LAN stop, state flush, sensitive-buffer `zeroize`, service close), idempotency for repeated shutdown requests, and partial-initialization safety.
- **Settings Redesign & Mandatory Centered Footer (`src/bitchat/tui/screens/settings.py`):** Redesigned all 8 Settings categories (`General`, `Security & Privacy`, `Bluetooth`, `Network & Connectivity`, `Messaging`, `Appearance`, `About & Diagnostics`, `Performance`) with uncluttered visual hierarchy, concise descriptions, section dividers, collapsible advanced/hardware diagnostics, and the fixed centered `Save | Cancel | Reset` footer with live Rust-backed save-state indicators (`ALL CHANGES SAVED`, `UNSAVED CHANGES`, `SAVING CHANGES...`, `VALIDATION ERROR`, `SAVE FAILED`).
- **Platinum Black Base Theme & Complete Accent System (`src/bitchat/tui/theme.py`, `src/bitchat/tui/styles/app.tcss`):** Separated base surface theme (`Midnight Dark` vs. new true-black `#000000` `Platinum Black`) from interactive accent palette (`Midnight Blue`, `Cyber Cyan`, `Terminal Emerald`, `Amethyst Purple`, and new restrained `Platinum`). Eliminated hardcoded global blue styling across all screens, modals, focus states, scrollbars, and made the `BITCHAT` block wordmark dynamically theme-aware.

### Fixed
- **HomeScreen Quit Bypass (`src/bitchat/tui/screens/home.py`):** Fixed `HomeScreen.action_quit_app()` bypassing coordinated resource teardown (`self.app.exit()`) so quitting from the dashboard executes the full Rust-coordinated shutdown sequence.
- **Windows Asset Portability (`packaging/windows/assets.py`):** Handled unreadable external `D:\BitChat Logo_SVG\` paths cleanly without failing asset generation when committed repository branding assets are present.
- **BLE Notification Spam (`src/bitchat/tui/app.py`):** Routed BLE capability warnings through Rust `NativeTelemetryEngine` fingerprint deduplication so repeated role degradation events update counters/timestamps instead of spamming duplicate notifications.
- **Version & Release Synchronization:** Synchronized active `0.4.2` version metadata across `pyproject.toml`, `Cargo.toml`, `src/bitchat/__init__.py`, Windows installer (`bitchat.iss`, `version_info.txt`, `assets.py`), WinGet manifests (`manifests/j/Java-Mx/BitChat/0.4.2/`), Linux RPM/Arch/Snap/Flatpak metadata, legal notices, website assets, and `scripts/check_versions.py`.

## [0.4.1] - 2026-11-30

### Fixed — Universal LAN Reliability, Windows Diagnostics & Least-Privilege Installer (Phase 4.1)
- **Authoritative Native Rust/Tokio LAN Runtime (`rust/bitchat-core/src/lan/`, `src/bitchat/network/transport.py`):** Completed the Phase 4 migration of active UDP peer discovery, per-interface broadcast transmission, framed TCP peer transport, connection arbitration, and bounded event delivery into a single shared-runtime `NativeLanTransportManager` in Rust/Tokio. Removed the competing active Python socket engine from `LANTransport`.
- **Root-Cause Fixes for Windows-to-Windows LAN Discovery Failure:**
  - Replaced name-only adapter scoring (which previously selected `Ethernet 2` / `VirtualBox Host-Only Ethernet Adapter` `192.168.56.1` over physical `Wi-Fi` `192.168.1.x`) with native OS interface enumeration (`GetAdaptersAddresses` on Windows, `libc::getifaddrs` on Linux/macOS) scoring adapter name, description, operational state, gateway presence, and default route.
  - Replaced unbound `0.0.0.0:0` UDP broadcasting (which Windows routed onto the lowest-metric virtual NIC) with per-interface bound UDP sender sockets (`(iface_ip, 0)` + `SO_BROADCAST`) emitting both exact directed subnet broadcasts and global `255.255.255.255` out physical LAN adapters.
  - Eliminated guessed `/24` subnet broadcast fabrication across Rust and Python (`compute_broadcast_targets`, `get_broadcast_targets`, `provider.py`); separated IPv4/IPv6 prefix alignment on Windows/Linux and added native macOS `ifconfig`/`route`/`scutil` provider support.
  - Corrected Windows UDP listener socket semantics (`SO_EXCLUSIVEADDRUSE` / no `SO_REUSEADDR`) to detect port conflicts truthfully and prevent silent port hijacking.
  - Migrated discovery beacon serialization/parsing in Rust from manual string interpolation to structured `serde`/`serde_json` with explicit rejection categorization.
- **Read-Only Windows LAN Diagnostics & Real-Time Telemetry (`scripts/diagnostics/windows-lan.ps1`, `src/bitchat/platform/capabilities.py`, Settings & Telemetry screens):** Added an unelevated, strictly read-only PowerShell 5.1/7 diagnostic script outputting readable terminal and machine-readable JSON reports (interfaces, routes, bound sockets, COM `HNetCfg.FwPolicy2` rules & explicit Block conflict detection, GPO/MDM checks, optional `-PeerIPv4` check with honest TCP vs. UDP disclaimer). Exposed real-time outbound/inbound/valid/rejected/rate-limited LAN telemetry in Settings, Telemetry, and `bitchat --configure` (probing actual runtime ports `41234`/`41235` with explicit local-probe disclaimer).
- **Windows Installer Least-Privilege Fix (`packaging/windows/bitchat.iss`):** Marked the optional LAN firewall task (`Name: "firewall"`) with `Flags: unchecked` and prevented unexpected UAC prompts during normal interactive installation, silent/WinGet installation, and standard user-scope uninstallation.
- **Linux Firewall & Cross-Platform Alignment:** Removed unnecessary diagnostic probe ports (`24024`/`24025`) from Linux firewall documentation and Flatpak metadata, scoping UFW/firewalld examples to runtime LAN ports `41234/UDP` and `41235/TCP`.
- **Automated Version Consistency Gate (`scripts/check_versions.py`):** Enforced synchronized `0.4.1` metadata across Python, Rust, CLI, Windows installer, WinGet manifests, Linux RPM/Arch/Snap/Flatpak metadata, `CHANGELOG.md`, and website assets while preserving historical `v0.4.0` records.

## [0.4.0] - 2026-11-29

### Changed (Phase 3.1 — Post-Phase-3 Cleanup, Rust Migration Parity & Regression Hardening)
- **Single Authoritative Rust Core (`src/bitchat/_native.py`, `src/bitchat/{crypto,protocol,mesh,network}/`):** Enforced fail-closed Rust execution (`require_native_core()`) across binary wire codec, padding, fragmentation, reassembly, TCP framing, cryptographic primitives (`X25519`, `Ed25519`, `AES-256-GCM`, `HKDF`, `PBKDF2`), Noise XX (`NativeNoiseCipherState`, `NativeNoiseSymmetricState`, `NativeNoiseHandshakeState`, `NativeNoiseSession`), and mesh routing (`NativePacketDeduplicator`, `NativeMeshRouter`, `NativeStoreAndForwardQueue`). Relocated all 40 test-only pure-Python reference implementations (`py_*` / `Py*`) out of production `src/bitchat/` into `tests/support/py_reference/`.
- **Runtime Dependency Cleanup (`pyproject.toml`, `uv.lock`, `packaging/`):** Moved Python `cryptography>=50.0.2` from runtime `[project.dependencies]` to `[dependency-groups.dev]`, eliminating the competing production cryptographic stack from runtime wheels, PyInstaller bundles (shrinking Linux `.deb` from 19.09 MB to 15.54 MB and `.AppImage` from 21.79 MB to 17.52 MB), Arch `PKGBUILD`, and RPM `bitchat.spec`. Preserved `textual`, `bleak` (required for macOS CoreBluetooth hybrid Central runtime), and Linux `dbus-fast` (`--configure` & `platform/detection.py`).

### Added
- **Independent Noise XX Interoperability Oracle (`rust/bitchat-core/tests/noise_snow_oracle.rs`):** Added dev-only Rust `snow = "=0.9.6"` validating initiator and responder `Noise_XX_25519_ChaChaPoly_SHA256` handshakes byte-for-byte (M1/M2/M3, empty prologue, handshake hash, split cipher directions, BitChat 4-byte LE nonce-prefix transport envelope, tamper/reorder/invalid/nonce-0 replay rejection).
- **Property-Based Regression Suite (`rust/bitchat-core/tests/property_tests.rs`):** Added 20 dev-only `proptest = "=1.6.0"` property tests across Protocol, Fragmentation, BLE, Mesh, and Noise.
- **Dedicated Rust Fuzz Crate & CI Corpus Replay (`rust/bitchat-core/fuzz/`, `rust/bitchat-core/tests/fuzz_corpus_regression.rs`):** Added 8 libFuzzer targets (`decode_packet_raw`, BLE manufacturer decoder, BLE service-data peer-ID extractor, fragment header parser, fragment reassembler, encrypted payload decoder, Noise handshake processor, legacy peer-ID normalization) excluded from release builds, plus deterministic seed corpus replayed on every CI run.
- **Immutable Golden Vectors (`tests/vectors/v0_4_0_golden_vectors.json`, `rust/bitchat-core/tests/golden_vectors.rs`, `tests/interoperability/test_golden_vectors.py`):** Independently computed wire, Ed25519, fragment, TCP frame, BLE manufacturer, Noise XX, and legacy `bitchat-tui` (`107a13c570cfb2f1c5cdb9a49c8945e57d794023`) vectors verified from both Rust and Python.
- **Historical `v0.3.5 → v0.4.0` Compatibility Fixtures & Full Encrypted DM E2E Suite (`tests/fixtures/v0_3_5/`, `tests/unit/test_v0_3_5_upgrade_compatibility.py`, `tests/e2e/test_v0_4_0_full_encrypted_dm_pipeline.py`):** Verified `identity.json`, `config.json`, known contacts, wire packet decoding, Inno Setup AppId `{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}`, WinGet identity (`Java-Mx.BitChat` / `bitchat-rustpy`), and complete application-level encrypted DM delivery (`Discovery → Connection → Handshake → Authentication → Encrypted DM → Delivery`) with tamper/replay defense and zero plaintext fallback.
- **Phase 3.1 Audit & Release Documentation (`docs/release/V0.4.0-*.md`):** Added Pre-Cleanup Migration Audit, Test Ownership & Coverage Matrix, Security & Dependency Audit, Release Notes, and Implementation & Verification Report.
- **CI & Supply-Chain Hardening (`.github/workflows/{ci,build,security,release,website}.yml`):** Added cross-manifest version consistency checks, macOS Apple Silicon CI job, `desktop-file-validate`, isolated wheel native-core import verification, and Rust `cargo-audit` + runtime dependency isolation gates.

### Fixed
- **Cross-Platform Bluetooth Settings Diagnostics (`src/bitchat/tui/styles/app.tcss`, `src/bitchat/tui/screens/settings.py`, `src/bitchat/transport/bluetooth.py`):** Fixed `.safe-ident-display` CSS height collapse that left Linux/cross-platform Bluetooth Settings values blank while the status bar reported active BLE, fixed `BluetoothTransport.uses_native_runtime` for injected doubles, and added explicit macOS Bleak hybrid engine labeling.
- **Linux Application Icons & Desktop Launcher Integration (`packaging/linux/icons/`, `packaging/linux/{deb,appimage,flatpak,arch,rpm,snap}/`):** Generated complete hicolor PNG icon set (`16x16`–`512x512`) + scalable SVG from the official BitChat framed icon, wired all icons and `.desktop` entries across DEB, AppImage, RPM, Arch `PKGBUILD`, Flatpak, and Snap, and validated desktop/icon resolution via `desktop-file-validate`, `GioUnix.DesktopAppInfo`, and `Gtk4.IconTheme`.

## [0.3.5] - 2026-11-29

### Fixed
- **Authoritative Native Rust BLE Runtime Integration (`src/bitchat/transport/bluetooth.py`, `src/bitchat/app/session_coordinator.py`, `src/bitchat/app/application.py`):** Wired `BluetoothTransport` on Windows (WinRT) and Linux (BlueZ D-Bus) to delegate all BLE operations (`probe_adapter`, `start_scan`, `stop_scan`, `start_peripheral`, `stop_peripheral`, `connect_peer`, `disconnect_peer`, `write_peer`, `notify_clients`, `drain_events`, `get_telemetry`, `shutdown`) directly to a single authoritative `NativeBleTransportManager` initialized with real local peer identity and nickname, eliminating parallel Python `BLEManager`/`BLEServer` runtime competition.
- **Persistent Blocking BLE Error Dialog on Nonfatal Peripheral Failures (`src/bitchat/tui/app.py`, `src/bitchat/tui/screens/connection.py`, `src/bitchat/transport/bluetooth.py`):** Fixed `on_ble_warning_reported()`, `ConnectionModal.action_select_ble()`, and `_handle_transport_switch()` so nonfatal Peripheral-only or Central-only degradation continues in `Operational (Central-only)` / `Operational (Peripheral-only)` mode with concise deduplicated nonblocking warnings while preserving `BLEErrorModal` for genuine fatal failures (both roles failed, radio off, or adapter missing) and isolating LAN/Offline modes from stale BLE warnings.
- **Native Rust GATT Status 3 Failure Preservation & Legacy 31-Byte Companion Adv Fix (`rust/bitchat-core/src/ble/windows_winrt.rs`, `manager.rs`, `types.rs`, `linux_bluez.rs`, `macos_corebt.rs`):** Added `PeripheralDiagnostics` so WinRT GATT advertising status `3` (`Aborted`), failed stage, error source, and HRESULT persist across `get_telemetry()` and `refresh_diagnostics()` calls instead of reverting to `"Stopped"` / `"Idle (Supported)"`; removed the over-limit 9-byte `LocalName` from the 26-byte companion manufacturer publisher payload so companion advertising starts cleanly (`Active (Started (2))`) on Intel AX211 hardware while keeping `advertising_active` strictly tied to GATT Peripheral status.
- **Live Authoritative Bluetooth Settings Telemetry (`src/bitchat/tui/screens/settings.py`):** Bound Settings Bluetooth refresh directly to the authoritative production `BluetoothTransport` (`refresh_diagnostics()` serialized with an asyncio lock), added full native runtime capability/active breakdown and GATT error/stage/code/HRESULT fields, added safe worker cancellation on category switch/unmount, and surfaced probe exceptions visibly.

### Added
- **Phase 3 Corrective Verification Suite (`tests/unit/test_phase3_corrective_native_ble_and_severity.py`, `rust/bitchat-core/src/ble/mod.rs`):** Added spy-backed native BLE wiring assertions proving zero Python BLE runtime competition, explicit Cases A–F warning-vs-fatal dialog tests, full Settings lifecycle telemetry tests, and end-to-end Noise XX + fragmented bidirectional encrypted DM + reconnect tests over the real `BluetoothTransport` native event path.

## [0.3.4] - 2026-11-19

### Added
- **Native Rust BLE Transport Architecture (`rust/bitchat-core/src/ble/`):** Replaced the single-file BLE helper stub with a modular native Rust BLE transport stack (`types.rs`, `advertisement.rs`, `connection.rs`, `manager.rs`, `windows_winrt.rs`, `linux_bluez.rs`, `macos_corebt.rs`) exposing `NativeBleTransportManager`, `probe_native_ble_adapter_raw`, `extract_ble_service_data_peer_id`, `validate_ble_gatt_characteristic_raw`, and `bitchat_ble_uuids_raw` with GIL-free execution (`py.allow_threads`), bounded event/write queues, early-notification buffering, and secret-redacted diagnostic traces.
- **Platform-Native Rust BLE Backends:** Implemented native Windows WinRT BLE (`windows` 0.58: `BluetoothAdapter`, `Radio`, `BluetoothLEAdvertisementWatcher`, `BluetoothLEDevice`, `GattSession`, `GattServiceProvider`, `GattLocalCharacteristic`, and decoupled `BluetoothLEAdvertisementPublisher`), native Linux BlueZ D-Bus (`zbus` 5: `Adapter1`, `Device1`, `GattManager1`, `LEAdvertisingManager1`, `GattService1`, `GattCharacteristic1`, `LEAdvertisement1`), and truthful macOS CoreBluetooth capability probing (`macos_corebt.rs`).
- **Reference `bitchat-tui` Binary DM Payload Interoperability (`rust/bitchat-core/src/engine.rs`, `src/bitchat/app/session_coordinator.py`):** Audited `vaibhav-mattoo/bitchat-tui` (`107a13c570cfb2f1c5cdb9a49c8945e57d794023`) and added native Rust `decode_chat_payload_raw` & `encode_bitchat_message_payload_raw` supporting plain UTF-8, `[0x04] || UTF-8`, `[0x04] || binary BitchatMessage`, bare binary `BitchatMessage`, and nested `BitchatPacket(Message)` payloads with zero false positives while preserving strict fail-closed Noise XX security and nonce-0 replay rejection.
- **Live Bluetooth Settings Diagnostics (`src/bitchat/tui/screens/settings.py`, `src/bitchat/transport/bluetooth.py`):** Replaced hardcoded/placeholder Bluetooth Settings values with live asynchronous hardware & transport telemetry covering backend driver, adapter name/address/device ID, radio power state, canonical BitChat Service & Characteristic UUIDs, Central/Peripheral role statuses, independent GATT server & discovery advertisement statuses, peer counts, negotiated ATT MTU, error diagnostics, and an explicit Refresh Bluetooth Information button with safe worker cancellation.
- **Phase 3 Verification & Regression Test Suites (`tests/interoperability/test_phase3_ble_noise_interop.py`, `tests/unit/test_phase3_ui_stability_and_bt_diagnostics.py`, `docs/release/PHASE-3-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`):** Added differential `bitchat-tui` Noise XX tests, decoupled Windows GATT lifecycle tests, strict scanner/GATT validation tests, Textual mouse-pilot navigation stability tests, and Bluetooth Settings diagnostics tests.

### Fixed
- **Mouse Navigation Jitter & Triple-Fire Screen Fluctuation (`src/bitchat/tui/widgets/status_bar.py`, `src/bitchat/tui/app.py`, `src/bitchat/tui/screens/*.py`):** Fixed `StatusBar.on_button_pressed` firing every action button three times per click (direct call + `ActionTriggered` + bubbled `Button.Pressed`) by stopping event propagation and dispatching once; added `event.stop()` across all screen button handlers, batched multi-layer screen pops (`batch_update()`), and deduplicated `PeersScreen.refresh_peer_list()` row rebuilds to eliminate periodic DataTable flicker and cursor jumps.
- **Windows GATT Server / Companion Advertisement Coupling (`src/bitchat/ble/server.py`, `rust/bitchat-core/src/ble/windows_winrt.rs`):** Decoupled the optional companion manufacturer `BluetoothLEAdvertisementPublisher` from `GattServiceProvider` so a companion publisher failure cleans up only the publisher and never tears down an active GATT service or characteristic, while reporting GATT and discovery advertisement statuses independently.
- **Wrong Hardcoded Service UUID & False Scanner Status in Settings (`src/bitchat/tui/screens/settings.py`):** Replaced the incorrect hardcoded `0000fee0-0000-1000-8000-00805f9b34fb` UUID with canonical `BITCHAT_SERVICE_UUID` (`F47B5E2D-4A9E-4C5A-9B3F-8E1D2C3A4B5C`) and `BITCHAT_CHARACTERISTIC_UUID` (`A1B2C3D4-E5F6-4A5B-8C9D-0E1F2A3B4C5D`), and eliminated the falsely hardcoded `"Active / Scanning"` Central status.
- **Truncated BLE Service-Data Peer IDs (`src/bitchat/ble/scanner.py`, `rust/bitchat-core/src/ble/advertisement.rs`):** Enforced full 8-byte (16-hex-char) non-zero, non-broadcast peer IDs for BLE service data instead of emitting malformed 12/14-char IDs from 6–7 byte payloads.
- **GATT Characteristic Property Validation (`src/bitchat/ble/gatt.py`):** Enforced hyphen/case-insensitive UUID matching and strict `notify` + `write`/`write-without-response` characteristic validation with write-mode selection (`last_write_mode`).

## [0.3.3] - 2026-11-19

### Added
- **Authoritative Native Noise XX Session Integration (`rust/bitchat-core/src/noise.rs`, `src/bitchat/crypto/sessions.py`):** Migrated `NoiseSession` to delegate authoritatively to Rust `NativeNoiseSession` (with embedded 12-phase `NativeHandshakeStateMachine`), eliminating duplicate Python/Rust cipher states and preventing unzeroized symmetric key copies from entering Python heap memory. Retained `PyNoiseSession` strictly as a pure-Python differential reference and non-native fallback.
- **Cohesive Single-Crossing Native Protocol Engine (`rust/bitchat-core/src/engine.rs`):** Implemented `NativeProtocolEngine` executing wire decode, fragment reassembly, mesh routing/dedup/rate-limiting, protocol message dispatch (`0x01`, `0x04`, `0x0A`, `0x10`, `0x11`, `0x12`, `0x13`, `0x25`), Noise XX state advancement, collision-safe identity binding, and outbound wire encoding in a single FFI crossing (7.28x faster inbound DM pipeline and 132x lower Python `tracemalloc` peak allocation).
- **Stage 3 Native Peer State Engine (`rust/bitchat-core/src/engine.rs`, `src/bitchat/app/session_coordinator.py`):** Implemented `NativePeerStateEngine` owning bounded peer tables, anti-spoofing nickname validation, bounded pending direct-message queues (`32` per peer / `512` global), and collision-safe identity bindings (`peer_id <-> fingerprint` with reverse collision index).
- **Controlled Legacy `bitchat-tui` Peer-ID Interoperability (`rust/bitchat-core/src/protocol.rs`, `noise.rs`, `engine.rs`):** Added `classify_peer_id_raw` and `normalize_peer_id_raw` recognizing exact 4-byte random zero-extended legacy TUI identifiers (`XXXXXXXX00000000`) while keeping modern RustPy `SHA-256(X25519_pub)[:8]` binding strict. Legacy peer IDs are bound only after Noise XX static-key authentication, checked against collision-safe pinned fingerprints, and explicitly distinguished between `authenticated` (Noise possession) and `verified` (out-of-band user confirmation).
- **`NoiseIdentityAnnounce` (`0x13`) & `DeliveryAck` (`0x0A`) Integration:** Added native Rust `parse_noise_identity_announce_raw` validation and integrated `NativeAckTracker` into `SessionCoordinator` without permitting unauthenticated announces to overwrite trusted identity mappings.
- **Cross-Implementation Interoperability Test Suite (`tests/interoperability/test_tui_interop.py`):** Added comprehensive tests verifying `bitchat-tui` wire compatibility, legacy peer-ID bidirectional encrypted messaging, impostor collision rejection, BLE Central ↔ RustPy GATT Peripheral exchange, BLE MTU-aware chunking, nonce-0 replay rejection, nonce exhaustion fail-closed behavior, and `NativeNoiseSession` vs `PyNoiseSession` cross-engine differential parity.
- **Phase 2.2 Benchmark Suite & Engineering Reports (`scripts/benchmark_phase22.py`, `docs/release/PHASE-2.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`, `docs/release/V0.3.3-RUST-MIGRATION-PERFORMANCE-AND-SECURITY-IMPACT.md`, `docs/release/V0.3.3-RELEASE-NOTES.md`):** Added reproducible Python-vs-Rust latency, FFI crossing, and heap memory benchmarks along with full release and Rust migration impact documentation.
- **macOS Apple Silicon ABI3 Wheel Release (`.github/workflows/release.yml`):** Added automated `macos-latest` (`arm64`) CI build and verification producing `bitchat-0.3.3-cp312-abi3-macosx_11_0_arm64.whl` + `.sha256`.
- **Safe Windows Editable Native Build Tooling (`scripts/build_native.py`, `scripts/dev-windows.ps1`, `pyproject.toml`, `tests/unit/test_windows_native_build.py`):** Added OS-level build lock serialization, Win32 `CreateFileW` + Restart Manager exact PID lock diagnostics for both `src/bitchat/_bitchat_core.pyd` (`os error 32`) and `.venv/Scripts/bitchat.exe` (`os error 5`), PowerShell 5.1 workflow scripts, and `[tool.uv] cache-keys`.
- **WinGet `v0.3.3` Submission & Release Automation Hardening (`manifests/j/Java-Mx/BitChat/0.3.3/`, `.github/workflows/release.yml`):** Submitted official `Java-Mx.BitChat` `0.3.3` manifests upstream in [microsoft/winget-pkgs#483934](https://github.com/microsoft/winget-pkgs/pull/483934) preserving Inno Setup AppId `{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}` for in-place `0.3.1 → 0.3.3` upgrades, and hardened `.github/workflows/release.yml` to verify manifest version/SHA-256 consistency, check upstream duplicates, and emit explicit warnings and step summaries when `WINGET_TOKEN` is unset.

### Changed
- **Eliminated Duplicate Python+Rust Mesh Execution (`src/bitchat/mesh/router.py`, `src/bitchat/mesh/store_forward.py`):** Removed parallel `PyMeshRouter` and `PyStoreAndForwardQueue` execution when native `_bitchat_core` is loaded; `NativeMeshRouter` and `NativeStoreAndForwardQueue` are now the sole authoritative runtime owners with single-pass `evaluate_incoming_raw`.
- **Native LAN Discovery IP Rate Limiting (`rust/bitchat-core/src/lan.rs`, `src/bitchat/network/discovery.py`):** Wired `LANDiscovery` to use `NativeIpRateLimiter` natively instead of a Python dictionary.
- **MTU-Aware BLE Write Chunking (`src/bitchat/ble/connection.py`, `src/bitchat/ble/transport.py`, `src/bitchat/protocol/fragmentation.py`):** Wired negotiated controller ATT MTU detection (`client.mtu_size`) into `NativeBleConnectionEngine` and `compute_ble_write_chunk_size`, dynamically chunking outbound packets when a controller negotiates a constrained ATT MTU.
- **Event-Driven Handshake Wait (`src/bitchat/app/session_coordinator.py`):** Replaced the `asyncio.sleep(0.04)` polling loop during `NoiseEncrypted` arrival with an explicit per-peer `asyncio.Event` bounded wait.

### Security
- **Noise Transport Nonce Exhaustion Fail-Closed (`rust/bitchat-core/src/noise.rs`, `src/bitchat/crypto/noise.py`):** Enforced hard ceiling `NOISE_MAX_TRANSPORT_NONCE = u32::MAX` (with `needs_rekey()` warning at `1_000_000_000`), failing closed with `InvalidNonceError` and invalidating transport ciphers so 4-byte wire nonces can never wrap around or be reused.
- **Zero Python Key Copies in Active Native Sessions:** Removed eager copying of `NativeNoiseCipherState.key` into unzeroized Python `bytes` during initialization; active `NoiseSession` instances keep transport keys strictly inside `zeroize::ZeroizeOnDrop`-protected Rust memory.
- **Reconnect Key Invalidation:** Inbound `NoiseHandshakeInit` on an established session cleanly resets and zeroizes stale transport ciphers before starting fresh ephemeral handshake state.

## [0.3.2] - 2026-11-19

### Added
- **Native Rust Cryptography (`rust/bitchat-core/src/crypto.rs`):** Implemented audited Rust cryptographic primitives using `x25519-dalek` (2.0 with low-order Curve25519 point rejection), `ed25519-dalek` (2.1 with constant-time verification), `chacha20poly1305` (0.10 AEAD), `aes-gcm` (0.10 channel encryption), `hkdf` (0.12), `hmac` (0.12), `sha2` (0.10), and `pbkdf2` (0.12 with 100,000-iteration key derivation).
- **Native Rust Noise XX Session Engine (`rust/bitchat-core/src/noise.rs`):** Implemented the full `Noise_XX_25519_ChaChaPoly_SHA256` state machine (`NativeNoiseHandshakeState`, `NativeNoiseSymmetricState`, `NativeNoiseCipherState`, `NativeNoiseSession`) with strict `zeroize::ZeroizeOnDrop` memory scrubbing for static private keys, ephemeral handshake keys, chaining keys, and transport keys.
- **Deterministic 12-Phase Handshake State Machine (`rust/bitchat-core/src/noise.rs`):** Implemented `NativeHandshakeStateMachine` tracking explicit observable stages (`Discovered`, `Connecting`, `TransportConnected`, `GattReady`, `HandshakeInitiated`, `AwaitingMessage2`, `AwaitingMessage3`, `AuthenticatingIdentity`, `Established`, `Failed`, `Closing`, `Closed`) with redacted diagnostic reporting.
- **Replay Protection & Nonce Boundary Enforcement:** Implemented a bounded 1,024-entry sliding replay window in `NativeNoiseCipherState` protecting all wire nonces including wire nonce `0`.
- **Native Mesh Routing, Store-and-Forward & Ack Tracking (`rust/bitchat-core/src/mesh.rs`):** Implemented single-pass `NativeMeshRouter`, `NativeStoreAndForwardQueue`, and `NativeAckTracker` eliminating repetitive Python/Rust FFI crossings during multi-hop forwarding.
- **Native LAN Transport Engine Foundation (`rust/bitchat-core/src/lan.rs`):** Implemented `encode_discovery_packet_raw`, `decode_discovery_packet_raw`, `select_best_lan_ip` (scoring physical Wi-Fi/Ethernet adapters above virtual WSL/Docker/VPN adapters), `compute_subnet_broadcast`, `compute_broadcast_targets`, `arbitrate_simultaneous_connection`, `NativeIpRateLimiter`, and Tokio asynchronous TCP/UDP streaming helpers.
- **Native BLE Connection Engine Foundation (`rust/bitchat-core/src/ble.rs`):** Implemented `NativeBleConnectionEngine` with pre-ready notification queueing during `SUBSCRIBING`, `compute_ble_write_chunk_size` (dynamically adapting to controller MTU), and `encode_ble_manufacturer_payload` / `decode_ble_manufacturer_payload` supporting backward-compatible 8-byte peer ID advertisement extensions.
- **WinGet Manifests for v0.3.2 (`manifests/j/Java-Mx/BitChat/0.3.2/`):** Generated and validated official multi-file WinGet manifests for package `Java-Mx.BitChat` with moniker `bitchat-rustpy`.

### Fixed
- **LAN Multi-Interface Selection Failure:** Fixed cross-machine discovery failure between Windows and Linux machines by scoring physical network adapters above virtual WSL/Hyper-V/Docker/VPN interfaces.
- **Dynamic Bound TCP Port Mismatch:** Fixed discovery packet serialization to query and advertise the actual bound TCP listener port instead of assuming default port 41235.
- **Subnet-Directed UDP Discovery Beacons:** Replaced global-only broadcast with per-adapter directed subnet broadcasts, overcoming Wi-Fi AP client isolation.
- **Stranded Messages on Session Failure:** Fixed `SessionCoordinator.send_direct_message` to detect failed and stale handshaking sessions, cancel stale timers, reset state safely, and re-initiate handshakes without stranding queued direct messages.
- **Dropped Inbound Handshake Retries:** Fixed `SessionCoordinator._process_packet_async` to automatically reset responder sessions in `FAILED` state upon receiving valid `NoiseHandshakeInit` packets.
- **Simultaneous Handshake Contention:** Resolved race conditions when both peers initiate handshakes simultaneously by implementing deterministic canonical role tie-breaking (`local_peer_id < remote_peer_id`).
- **BLE Notification Subscription Race:** Prevented dropped Message 2 notifications by buffering inbound notifications in `NativeBleConnectionEngine` during the `SUBSCRIBING` state and draining them upon reaching `READY`.
- **BLE GATT Server Client Tracking:** Preserved inbound GATT server client registrations in `BluetoothTransport._server_clients` and included them in `connected_peers`.
- **MTU-Aware BLE Writes:** Clamped BLE GATT writes dynamically according to negotiated controller MTU to prevent packet truncation or OS GATT errors.

### Security
- **Native Memory Scrubbing:** Protected all secret key material via `zeroize::ZeroizeOnDrop` in native Rust so private keys, nonces, and shared secrets do not reside in unzeroized Python memory.
- **Fail-Closed Authentication:** Guaranteed fail-closed behavior on decryption errors, static identity mismatch, or replay violations across both native Rust and Python fallbacks.

## [0.3.1] - 2026-11-09

### Performance
- **PeerSidebar In-Place Updates & Render Caching (`src/bitchat/tui/widgets/sidebar.py`):** Replaced full container DOM teardown (`remove_children()`) with structural snapshot diffing and in-place `PeerEntry.update_peer_data` updates, reducing 10-peer sidebar refresh latency from 70.3 ms to 0.28 ms at P50 (248x faster) and 252.3 ms to 0.76 ms at P99 (331x faster).
- **Coalesced Peer & Transport Status Updates (`src/bitchat/tui/app.py`):** Added status-bar state signature deduplication (`_last_status_bar_signature`) and debounced peer-list refresh scheduling (`_schedule_peer_ui_refresh`), reducing keyboard input latency under sustained multi-peer load by 4.69x at P99.
- **Batched Chat Message Rendering (`src/bitchat/tui/widgets/chat_view.py`):** Wrapped message overflow pruning and widget mounting inside `app.batch_update()` and coalesced viewport scrolling via `call_after_refresh` (`_schedule_scroll_end`), cutting P99 chat render spikes by 5.58x.
- **BLE Advertisement Filtering Improvements (`src/bitchat/ble/scanner.py`):** Added fast-path advertisement pre-filtering and RSSI hysteresis (`< 3 dBm` within `2.0s`) in `BLEScanner._detection_callback` to eliminate redundant allocations on non-matching or unchanged BLE advertisements.
- **Reduced Mesh Packet-Processing Overhead (`src/bitchat/mesh/router.py`):** Computed deterministic SHA-256 packet IDs once per hop and passed precomputed IDs through deduplication checks and recordings.

### Rust Acceleration
- **Rust / PyO3 / Maturin Architecture (`rust/bitchat-core/`, `bitchat._bitchat_core`):** Introduced a compiled Rust native extension crate built with `maturin` (`abi3-py312`) and `pyo3 0.24`, with full PEP 484 type stubs (`src/bitchat/_bitchat_core.pyi`) and runtime fallback loader (`src/bitchat/_native.py`).
- **Native Protocol Encoding & Decoding (`rust/bitchat-core/src/protocol.rs`):** Accelerated binary wire packet serialization, header/routing/signature unpacking, peer ID hex conversion, and PKCS#7 optimal block padding (`encode_packet_raw`, `decode_packet_raw`, `pad_packet_data`, `unpad_packet_data`).
- **Fragmentation & Reassembly (`rust/bitchat-core/src/fragmentation.rs`):** Accelerated payload chunk splitting, fragment header encoding/parsing, and stateful concurrent fragment reassembly (`NativeFragmentReassembler`).
- **TCP Stream Framing (`rust/bitchat-core/src/framing.rs`):** Implemented zero-copy cursor-indexed TCP length-prefixed framing (`NativeStreamFramer` and `encode_frame_bytes`), delivering a 27.4x throughput increase on burst frame extraction.
- **Mesh Packet Identification, Deduplication & Rate Limiting (`rust/bitchat-core/src/mesh.rs`):** Implemented native SHA-256 packet ID computation (`compute_packet_id_raw`), O(1) FIFO/LRU ring deduplication with monotonic TTL expiration (`NativePacketDeduplicator`), and per-peer token-bucket rate limiting (`NativePeerRateLimiter`).
- **Python Reference Implementations (`py_*` / `Py*`):** Retained pure-Python reference implementations across `encoder.py`, `decoder.py`, `packet.py`, `fragmentation.py`, `reassembly.py`, `framing.py`, and `dedup.py` for fallback and differential verification.

### Uninstaller
- **Unified Windows & Linux Uninstallation (`src/bitchat/platform/uninstaller.py`, `bitchat --uninstall`):** Added a comprehensive cross-platform uninstaller supporting `--uninstall`, `--remove-user-data` (`--purge`), `--keep-user-data`, `--dry-run`, and `--yes`.
- **Python, pip, uv & pipx Launcher Cleanup:** Automatically discovers and removes residual `bitchat.exe`, `bitchat-script.py`, `bitchat.cmd`, `bitchat.ps1`, and `bitchat` console-script wrappers and `bitchat*.dist-info` metadata across active, user-base, multi-version `Programs\Python\Python3*\Scripts` (including `Python314\Scripts\bitchat.exe`), `uv` tools, and `pipx` environments without modifying shared parent directories.
- **PATH & Packaging Lifecycle Cleanup:** Cleans BitChat-specific user `PATH` entries (`HKCU\Environment\Path`), shortcuts, caches, and running `bitchat` processes across Windows Inno Setup (`packaging/windows/bitchat.iss`) and Debian maintainer scripts (`packaging/linux/deb/prerm`, `packaging/linux/deb/postrm`).
- **User-Data Preservation vs. Explicit Complete Removal:** Preserves `~/.bitchat` (identity keys, SQLite history, known peers, and configuration) by default during standard uninstallation, and removes `~/.bitchat` only when explicitly requested via `--remove-user-data` / `--purge` / `/REMOVEUSERDATA` or interactive confirmation.

### Compatibility and Security
- **Wire Compatibility Preserved:** 100% byte-for-byte wire compatibility verified between the Rust native core and pure-Python reference implementations across all packet types, flags, fragmentation headers, and TCP frames.
- **Existing Noise XX & Identity Implementations Retained:** Cryptographic Noise XX handshakes, X25519/Ed25519 identity management, and SQLite persistence remain intact.
- **Existing BLE, LAN & Offline Mode Behavior Preserved:** Full compatibility with BLE GATT/Scanner, LAN UDP discovery/TCP transport, `HomeScreen`, strict 2:2:2 Peer Grid layout, and `OFFLINE MODE` isolation.

## [0.3.0] - 2026-11-08

### Added
- **Home Screen Dashboard (`HomeScreen`):** Branded entry dashboard featuring quick-action navigation cards for Connect, Peers, Settings, Commands, and Telemetry, with full keyboard shortcuts and seamless screen transitions.
- **Connection Modal & Management (`ConnectionModal`, `ConnectionMenu`):** Dedicated modal interfaces for transport switching (BLE Mesh, LAN/Wi-Fi, and Offline Mode) and manual peer connection.
- **Dedicated Offline Mode:** Complete network isolation mode that suppresses all BLE advertising/scanning and LAN UDP broadcasts, reports explicit `OFFLINE MODE` status in the status bar, and enables safe offline startup.
- **Strict 2:2:2 Ratio Peer Grid (`PeersScreen`):** 3-column by 2-row action grid layout with standardized button dimensions, keyboard focus navigation, and direct chat launching from discovered peers.
- **Telemetry Dashboard (`TelemetryScreen`):** Real-time diagnostics displaying active transport state, interface IP and SSID, BLE radio health, MTU, packet transmit/receive counters, and reassembly statistics.
- **Commands Reference (`CommandsScreen`):** In-app documentation and quick reference for all BitChat slash commands and shortcuts.
- **Appearance Themes:** Preset color themes (Terminal Emerald, Midnight Blue, Amethyst Purple, Cyber Cyan) with live preview and configuration persistence.

### Changed
- **Disambiguated Network & BLE Status:** Disambiguated LAN/Wi-Fi status from BLE status; status bar accurately reports network SSID/IP without false Bluetooth errors when operating on LAN.
- **Transport Lifecycle Hardening:** Transport switching gracefully stops active listeners, cancels background tasks, and cleans up sockets before transitioning.
- **Navigation Flow:** Bidirectional navigation between Home Screen, Chat View, Peers Screen, Settings, and Telemetry.

### Fixed
- **Transport Switch Concurrency:** Prevented overlapping transport switch commands from leaving the coordinator in an inconsistent state.
- **BLE Status Leak in LAN Mode:** Suppressed BLE peripheral warning messages in the status bar when running in LAN mode.
- **Keybinding Conflict Validation:** Hardened keybinding parser and conflict validator across TUI screens.

## [0.2.1] - 2026-10-31

### Added
- **Device identity and self-connection prevention (M6):** a persistent device identity
  is now distinct from per-process instance IDs and per-connection sessions. Two BitChat
  instances sharing the same profile on one machine recognise each other as the same
  device and no longer discover or connect to themselves over BLE, LAN or Noise.
  Identity loading is atomic and guarded by a cross-platform inter-process lock
  (`msvcrt` on Windows, `fcntl` on Linux).
- **Diagnostic logging (M5):** rotating file log (`bitchat.log`, 10 MB x 5 backups) with
  redaction of private keys, tokens and credentials; console logging is suppressed in
  TUI mode to avoid screen tearing.
- **Test suites:** mesh routing/rate-limit tests, a 132-test tiered end-to-end suite,
  M4 crypto hardening/adversarial tests and M5 lifecycle/stress tests.

### Changed
- Switching transport now preserves the persistent device identity instead of creating a
  new one.
- TUI shutdown cancels background tasks and stops the coordinator exactly once.
- Broad exception suppression in the TUI was replaced with targeted handling and logging.

### Fixed
- The TUI no longer raises `NoMatches` when an input event arrives before the
  autocomplete palette is mounted.
- Noise handshake rejects self-handshakes and hardens nonce-0 replay bounds.
- CI and Build workflows contained invalid YAML (unquoted `: ` in step names) and never
  ran; they now run on Linux and Windows (Python 3.12 and 3.13).

### Known limitations
- No Flatpak bundle is attached to the release.
- Windows installer authenticode signing depends on repository signing secrets.

## [0.2.0] - 2026-10-30

### Added
- **BitChat Windows Installer 2.0 (`packaging/windows/`, `BitChat-0.2.0-windows-x64.exe`):**
  - 7-screen Inno Setup 6 installation wizard: Welcome, Terms of Use (`TERMS_OF_USE.md`), Privacy Policy (`PRIVACY_POLICY.md`), Installation Location (with write-permission, ≥80 MB disk-space, and user-data path collision validation), Installation Options, Installation Progress, and Completion.
  - Official BitChat branding integration (`packaging/windows/assets.py`) from official SVG/PNG design assets into multi-resolution `bitchat.ico`, `wizard-large.bmp`, `wizard-small.bmp`, and embedded Windows `VSVersionInfo`.
  - Per-user Windows sign-in startup management (`bitchat.platform.startup`) and CLI commands (`bitchat --startup {enable,disable,status}`, `bitchat --startup-launch`) with Windows named mutex (`Local\BitChatAppRunningMutex`) duplicate-instance guard (`SingleInstanceGuard`).
  - Safe user `PATH` management (`HKCU\Environment\Path`) with installer ownership tracking (`PathAddedByInstaller`), automatic running-process shutdown before upgrade/uninstall, and preservation of `~/.bitchat/identity.json` and `~/.bitchat/config.json` across upgrades and default uninstallations (with optional `/REMOVEUSERDATA` cleanup).
  - Authenticode SHA-256 + RFC3161 timestamp signing and verification pipeline in `packaging/windows/build.py` and `.github/workflows/release.yml`.
  - Official Windows Download Page (`docs/download/index.html`) and distribution guide (`docs/DOWNLOAD.md`).
- Cross-platform BLE selection (`bitchat.platform.detection`, `bitchat.platform.recovery`): a single place decides Windows vs Linux from `sys.platform`; BLE backend availability, adapter hardware, GATT/advertising, and the active transport are reported separately. Linux is reported as BLE central-only (no GATT server), Windows keeps the WinRT GATT server.
- OS-specific Bluetooth recovery guidance now comes from the platform layer instead of text hard-coded in the TUI dialog.
- WinRT GATT event handlers are unregistered on cleanup, and `SessionCoordinator` ignores `start()` while the user is in offline mode.
- Persistent per-application event loop for the CLI (`Application._run_async`) so BlueZ/WinRT resources survive between commands.
- Phase 11: Transport Abstraction Layer & Local Area Network (LAN / Wi-Fi) Chat (`bitchat.transport`, `bitchat.network`):
  - Abstract base class `BaseTransport` (`bitchat.transport.base`) defining standard transport lifecycle (`start`, `stop`, `start_discovery`, `stop_discovery`), messaging (`send_to_peer`, `broadcast_packet`), peer connections (`connect_peer`, `disconnect_peer`), identity propagation (`update_identity`, `resolve_peer_id_to_address`), and live telemetry (`get_telemetry`).
  - Concrete `BluetoothTransport` bridging existing `BLEManager` and `BLEServer` to `BaseTransport` with complete null-safety for mock and headless environments.
  - High-performance LAN/Wi-Fi transport (`LANTransport`):
    - Zero-configuration UDP broadcast discovery on port 41234 (`LANDiscovery`) broadcasting bounded JSON beacons (`BC_DISCOVER_V1`) carrying peer ID, nickname, TCP port, and Wi-Fi SSID, with per-IP rate limiting (10 pkts/s) and 30-second TTL peer table pruning.
    - Robust 8-byte length-prefixed TCP streaming framing (`StreamFramer`, `encode_frame`) utilizing `BC\x01\x00` magic and 4-byte big-endian payload lengths, enforcing 65,536-byte max frame limits with full chunk fragmentation and concatenation assembly.
    - Asynchronous TCP client connection (`LANConnection`) with connect timeouts, send queues, reader loops, and safe proactor loop close handling.
    - Concurrent TCP listener (`LANServer`) supporting up to 32 concurrent peer links with ephemeral port fallback.
    - Real-time Windows network adapter telemetry (`NetworkAdapterManager`): detects active network interfaces, local non-loopback IPv4 addresses, and Windows Wi-Fi SSIDs (`netsh wlan show interfaces`) with background polling and state transition events.
  - Ephemeral transport switching with privacy guarantees:
    - `SessionCoordinator.switch_transport()` stops active transport, terminates all existing Noise XX sessions, and generates a fresh transport-scoped identity (`LocalIdentity.generate()`) with a new Peer ID; permanent disk storage (`identity.json`) is never modified or leaked across transports.
    - In-app notification informs user of the new peer identity and fresh cryptographic context.
  - User interface and command updates:
    - Added `/transport [bluetooth|lan]` slash command with autocomplete suggestions and input validation.
    - Added `Transport Selection:` radio button set (`Bluetooth`, `LAN / Wi-Fi`) to Settings modal (`F3`).
    - Dynamic sidebar border title updating between `Peers (BLE Mesh)` and `Peers (LAN / Wi-Fi)` with LAN peer indicators showing Wi-Fi SSID and `ip:port` endpoints.
    - Transport-aware autocomplete and `/status` diagnostics.
  - Expanded test suite to 594 passing tests with 100% pass rate.
- Phase 9.3 Addendum: UI Functional Completeness Audit & Real Settings Implementation (`bitchat.storage`, `bitchat.tui`):
  - Real display density switching: `Comfortable` mode (multi-line structured message bubbles, spacious 32-col sidebar) vs `Compact` mode (dense single-line chat messages, 25-col sidebar, compact message input) dynamically updates root CSS classes and re-renders full message history.
  - Dynamic message timestamp toggling: `Show Timestamps` vs `Hide Timestamps` dynamically controls timestamp rendering on incoming messages and retroactively re-renders structured history with or without timestamps.
  - Accent tone customization: supports `Midnight Blue` (`#58a6ff`), `Cyber Cyan` (`#39c5cf`), `Terminal Emerald` (`#56d364`), and `Amethyst Purple` (`#bc8cff`), dynamically applying scoped highlight and focus styles across the application interface while strictly preserving dark midnight backgrounds and deterministic peer identity colors.
  - End-to-end settings persistence: extended `AppConfig` with `density`, `show_timestamps`, `accent`, `max_hops`, and `inter_fragment_delay_ms` with defensive validation and deserialization. Configuration changes in `EditThemeModal`, `SettingsModal`, and `/name <nick>` command persist to `~/.bitchat/config.json` and are restored on application boot.
  - Unapplied changes discard: closing `EditThemeModal` via `Esc` or `Close` cleanly leaves active application settings and disk storage unaltered.
  - Expanded unit and behavioral test suite to 554 tests with 100% pass rate.
- Phase 9.3: Mesh / Store-and-Forward Hardening & Final TUI Layout Refinement (`bitchat.mesh`, `bitchat.tui`):
  - Enforced strict TTL boundary invariants in `MeshRouter`: drops incoming packets with TTL <= 0, clamps oversized TTL to `max_relay_ttl` to prevent amplification attacks, and ensures decremented TTL is strictly monotonically decreasing and >= 1 prior to relay.
  - Bounded TTL-invariant SHA-256 deduplication cache (LRU capped at 1,000 entries) preventing unbounded memory growth under flooding while guaranteeing duplicate packet rejection.
  - Bounded store-and-forward queue (`StoreAndForwardQueue`) with strict per-peer limits (20 packets), total queue capacity (100 packets), and aggregate byte limit (256 KB) with FIFO eviction on overflow.
  - Hardened concurrent packet relaying in `SessionCoordinator._relay_packet_async` checking running state before/after jitter sleep and safely handling cancellation and peer disconnects.
  - Redesigned bottom Action Bar in `StatusBar`: left column stacked operational telemetry (Mesh status, Noise XX encryption, and truthful active target), right column balanced 2:2:2 button grid (Row 1: `Edit`, `Settings`, `Peers`; Row 2: `Commands`, `Help`, `Quit`) with strictly equal column widths.
  - Truthful target status detection: dynamically renders `Target: #public`, `Target: @<peer>`, and `Target: @<peer> • Offline` based on real peer connection state.
  - Responsive Help modal (`HelpScreen`): expanded width to 90% (max 120 cols), full-width `DataTable` displaying all commands and shortcuts without truncation, and dedicated bottom action bar with centered `[ Close (Esc) ]` button.
  - Guaranteed keyboard shortcut reliability: `priority=True` on global app bindings (`f1`, `?`, `f2`, `f3`, `ctrl+q`, `ctrl+l`, `pageup`, `pagedown`) and explicit forwarding in `MessageInput.on_key` ensuring function keys trigger reliably regardless of input focus.
  - Edge-to-edge spatial alignment verified across multiple terminal resolutions (`80x24`, `100x30`, `120x40`, `160x50`): `ChatView` and `MessageInput` share identical horizontal boundaries, and `PeerSidebar` spans 100% of `#main-body` height down to the footer with zero gaps.
  - Unit and integration test suite expanded to 545 tests with 100% pass rate.
- Phase 9.2: TUI UX Polish, Interaction Model & Terminal Reliability (`bitchat.tui`, `bitchat.commands`):
  - Subtle dark midnight focus borders (`#28334e` / `#22283a`) and restrained surface highlights (`#121624`), eliminating aggressive neon outlines.
  - Edge-to-edge horizontal panel alignment with zero offset discrepancies across chat view, input bar, and sidebar.
  - Interactive Action Bar in `StatusBar` with clickable action buttons (`Edit (F2)`, `Settings (F3)`, `Peers`, `Commands (/)`, `Help (?)`, `Quit`) alongside live operational telemetry.
  - Cryptographic peer security modal (`PeerInfoModal`) displaying full 64-char fingerprint, 64-char peer ID, signal strength, transport details, and Noise XX cipher state, with `[Copy Fingerprint]` and `[Direct Message]` actions, strictly keeping private keys confidential.
  - Node configuration dialog (`SettingsModal`) for dynamic nickname adjustments, max mesh relay hops (TTL), and inter-fragment transmission delay.
  - Appearance customization modal (`EditThemeModal`) supporting display density modes (comfortable vs compact) and timestamp toggling.
  - Bluetooth error dialog (`BLEErrorModal`) providing diagnostic advice and an interactive `[Retry Adapter]` recovery workflow.
  - Truthful BLE status reporting (`✕ BLE Offline` when adapter is uninitialized or missing), preventing false "Mesh Active" claims.
  - Direct message `@peer <message>` syntax and `@` peer autocomplete trigger with deterministic peer coloring and automatic dismissal on space.
  - Active conversation context switching between `#public` and direct message target `@<peer>`.
  - Expanded command registry with `/settings`, `/edit`, `/status`, `/info`, `/public`, and `/peers`.
  - Comprehensive unit and integration test suite expanded to 531 tests with 100% pass rate.
- Phase 9.1: Full Terminal UI Redesign & Design System (`bitchat.tui`):
  - Cohesive edge-to-edge terminal dashboard composition utilizing 100% of viewport with zero wasted margins.
  - Strict 5-family color palette: Black (`#080a0f`, `#0f121c`, `#141824`), Blue (`#58a6ff`, `#388bfd`), Purple (`#bc8cff`, `#a371f7`), Deterministic Peer Identity Colors (8 curated distinct colors with CRC32 hashing), and Restrained Semantic Status (`#3fb950`, `#d29922`, `#f85149`).
  - Dedicated Textual CSS stylesheet (`src/bitchat/tui/styles/app.tcss`) centralizing layout, spacing, borders, focus states, and scrollbars.
  - Panel borders with inline titles (`border-title: "Peers [BLE Mesh]"`, `border-title: "Conversation [#public]"`).
  - Two-tier message rendering in `ChatView` with sender identity anchor in that peer's deterministic color, muted timestamp, and clear message body.
  - Compact 1-line top header (`HeaderWidget`) with branding, channel indicator, and peer/telemetry badges.
  - IDE-quality floating autocomplete palette (`AutocompletePalette`) anchored right above the input bar with real-time prefix filtering and dynamic contextual completion for `/dm <peer>` and `/connect <address>`.
  - Persistent keyboard footer (`StatusBar`) with monospace shortcut guide and operational telemetry.
  - PageUp / PageDown chat scroll keybindings.
  - Responsive layout verified across standard terminal resolutions (`80x24`, `100x30`, `120x40`, `160x50`).
  - Unit test suite expanded to 523 tests with 100% pass rate.
- Phase 9: Mesh Routing, Store-and-Forward, and Modern Textual TUI with Autocompletion:
  - Multi-hop mesh relay engine (`bitchat.mesh.router.MeshRouter`) featuring TTL decrementing, loop prevention, peer rate-limiting (50 pkts/s), destination filtering, and 10–50ms randomized relay jitter to mitigate BLE broadcast collisions.
  - TTL-invariant packet deduplication (`bitchat.mesh.dedup.PacketDeduplicator`) computing SHA-256 hashes over invariant packet fields (`sender_id`, `timestamp`, `message_type`, `recipient_id`, `payload`), bounded LRU cache (2,000 entries), and 300s TTL expiration window.
  - Offline store-and-forward queue (`bitchat.mesh.store_forward.StoreAndForwardQueue`) with strict per-peer limits (20 packets), global queue cap (100 packets), aggregate byte budget (256 KB), and automatic queue flushing upon peer presence announcement.
  - Central command registry (`bitchat.commands.parser`) with prefix-based suggestion lookup, command metadata, argument specifiers, and contextual peer target completion.
  - Complete Textual TUI redesign (`bitchat.tui`) with modular widget architecture:
    - Pure dark GitHub-inspired theme (`#0d1117`, `#161b22`, `#30363d`, `#58a6ff`).
    - Top header widget (`HeaderWidget`) with dynamic BLE connection pill, peer counter, and local ID.
    - Peer sidebar (`PeerSidebar`) with connected peers, discovered nodes, and identity summary.
    - Message stream (`ChatView`) with timestamps, badges (`[Public]`, `[🔒 DM]`, `[System]`, `[Security]`, `[Error]`), and scrollback log.
    - Message input (`MessageInput`) with command history navigation ($\uparrow/\downarrow$) and autocompletion interception.
    - IDE-style floating autocomplete palette (`AutocompletePalette`) with `/` trigger, prefix filtering, arrow key navigation, Tab/Enter acceptance, and Esc dismissal.
    - Bottom status bar (`StatusBar`) with real-time status and shortcut hint legend.
    - Modal help screen (`HelpScreen`) displaying keyboard shortcuts and command reference table.
  - Multi-hop mesh relay integration test ($A \to B \to C$) in `tests/integration/test_end_to_end.py`.
  - Comprehensive unit test suites for mesh subsystem (`tests/unit/test_mesh.py`) and TUI components (`tests/unit/test_tui.py`), expanding test suite to 515 passing tests.
- Phase 8: Two-PC End-to-End Functional Prototype (`bitchat.app`, `bitchat.tui`, `bitchat.ble.server`):
  - GATT peripheral server and advertising (`bitchat.ble.server.BLEServer`) with native Windows WinRT support and injectable mock backends for testing.
  - Asynchronous session coordinator (`bitchat.app.session_coordinator.SessionCoordinator`) orchestrating peer discovery, presence announce exchange, deterministic Noise XX handshake progression, encrypted direct messages, and 20ms fragment pacing for large messages (>500B).
  - Terminal User Interface (`bitchat.tui.app.BitChatApp`) built with Textual, featuring live scrollable message log, active peer discovery sidebar, local identity/fingerprint display, and full slash command integration (`/connect`, `/disconnect`, `/scan`, `/online`, `/name`, `/dm`, `/large`, `/clear`, `/help`, `/exit`).
  - Dual runtime mode in `bitchat.__main__`: automatic interactive TUI when running in a TTY, and headless/scripted CLI mode (`--cli` or piped stdin).
  - Identity persistence in `StorageInterface` (`load_identity`, `save_identity`) storing `LocalIdentity` in `~/.bitchat/identity.json` with restricted file permissions (`0o600` on POSIX).
  - Comprehensive End-to-End integration suite (`tests/integration/test_end_to_end.py`) validating full two-node handshake, direct messaging, 1500B fragmentation/reassembly, and reconnection.
  - Automated integration test suite expanded to 491 tests with 100% passing rate.
- Bluetooth Low Energy (BLE) transport layer (`bitchat.ble`):
  - Service and characteristic discovery matching BitChat UUID specification (`F47B5E2D-4A9E-4C5A-9B3F-8E1D2C3A4B5C` and `A1B2C3D4-E5F6-4A5B-8C9D-0E1F2A3B4C5D`) with case-insensitive matching across platform backends.
  - Asynchronous BLE scanner (`BLEScanner`) filtering for the BitChat service UUID, duplicate address deduplication, and RSSI tracking.
  - Connection lifecycle state machine (`BLEConnection`) with states `DISCONNECTED`, `CONNECTING`, `CONNECTED`, `DISCOVERING_GATT`, `SUBSCRIBING`, `READY`, and `DISCONNECTING`, including unexpected remote disconnect callbacks.
  - GATT discovery manager (`GATTManager`) validating required characteristic properties (`write-without-response`, `notify`).
  - BLE transport (`BLETransport`) handling direct writes (`response=False`), automatic packet fragmentation (>500B) with 20ms inter-fragment pacing matching the reference implementation, decoupled background receive worker, bounded `asyncio.Queue` reception with backpressure protection, and automatic out-of-order fragment reassembly.
  - Central BLE manager (`BLEManager`) coordinating scanner, active multi-peer connections, unicast sending, and broadcast delivery.
  - BLE exception hierarchy (`BLEError`, `BLEScanError`, `BLEConnectionError`, `BLEGATTError`, `BLETransportError`).
  - Hardware-independent mock suite and unit tests (`tests/ble/`) covering scanning, connection transitions, GATT validation, pacing, queue backpressure, malformed packet isolation, and multi-peer dispatch (472 total project tests passing).
- Experimental Nim performance prototype and FFI evaluation (`nim/`):
  - Isolated prototype area implementing byte-level packet encode/decode validation, BitChat random block padding/unpadding, 150-byte chunk slicing, 13-byte fragment header packing, and bounded out-of-order reassembly with sender isolation.
  - Caller-allocated C-ABI FFI boundary (`bitchat_nim.dll` / `.so`) with strict buffer bounds and zero cross-runtime heap allocations.
  - Native unit tests (`test_packet.nim`, `test_fragment.nim`) and comprehensive Python-Nim equivalence test suite (`tests/interoperability/test_nim_equivalence.py`, 445 total project tests passing).
  - Comparative benchmark suite (`bench_native.nim`, `bench_comparison.py`) measuring pure Python, Python+FFI, and native Nim across realistic payloads and fragment topologies.
  - Technical evaluation report and architectural decision documentation (`nim/README.md`) recommending rejection of production Nim integration due to FFI marshalling overhead and Python 3.14's sufficient native performance (400k packets/sec).
- BitChat packet fragmentation and reassembly layer (`bitchat.protocol`):
  - Fragmentation engine (`fragmentation.py`): conditional thresholding at >500 bytes (`FRAGMENTATION_THRESHOLD`), chunk size 150 bytes (`FRAGMENT_CHUNK_SIZE`), 13-byte metadata header encoding (`fragment_id`, `index`, `total`, `original_type`), outer fragment packet generation (`FragmentStart`, `FragmentContinue`, `FragmentEnd`), and strict handling of two-fragment edge case.
  - Reassembly engine (`reassembly.py`): `FragmentReassembler` supporting out-of-order fragment arrivals, per-sender isolation via `(sender_id, fragment_id)` composite keys, LRU active assembly eviction (`MAX_ACTIVE_ASSEMBLIES`), chunk count limits (`MAX_FRAGMENTS_PER_ASSEMBLY`), byte caps (`MAX_REASSEMBLED_BYTES`), duplicate chunk rejection, conflicting metadata validation, and automatic assembly cleanup upon completion.
  - Fragmentation exceptions hierarchy (`FragmentationError`, `InvalidFragmentError`, `FragmentPayloadError`, `FragmentLimitExceededError`).
  - Comprehensive test suite for fragmentation, out-of-order reassembly, resource exhaustion defense, and Rust interoperability (435 total tests passing).
- Cryptographic layer and identity foundation (`bitchat.crypto`):
  - Digital signature module (`ed25519`): raw 32-byte key handling, strict size verification, and signing/verification using `cryptography` hazard-free primitives.
  - Diffie-Hellman key exchange module (`x25519`): shared secret derivation and strict low-order/weak point validation matching the 8 known bad points from the Rust reference.
  - Symmetric encryption (`aes_gcm`): AES-256-GCM authenticated encryption/decryption with OS CSPRNG 96-bit random nonces matching Rust wire format (`nonce || ciphertext+tag`).
  - Key derivation functions (`hkdf`): dual HKDF modules containing `noise_hkdf` (Rust-compatible custom HMAC-SHA256 multi-output chain) and `legacy_hkdf` (standard HKDF-SHA256).
  - Channel key derivation (`pbkdf2`): PBKDF2-HMAC-SHA256 with 100,000 iterations and channel-name salt matching `EncryptionService::derive_channel_key`.
  - Noise protocol (`noise`): complete `Noise_XX_25519_ChaChaPoly_SHA256` implementation including `NoiseCipherState` with 4-byte LE extracted wire nonces, 1024-entry sliding replay window, `NoiseSymmetricState`, and three-stage `NoiseHandshakeState`.
  - Tie-breaking mechanism (`determine_handshake_role`): lexicographic comparison of peer ID hex strings matching `notification_handlers.rs`.
  - Session lifecycle abstraction (`sessions.py`): high-level `NoiseSession` supporting full handshake negotiation, secure state transitions, and transport encryption.
  - Local identity management (`identity.py`): immutable `LocalIdentity` dataclass with safe representation preventing secret exposure in strings or logs.
  - Comprehensive test suite for crypto primitives, invariants, and interoperability vectors (374 total tests passing).
- BitChat binary packet protocol implementation (`bitchat.protocol`):
  - `BitchatPacket` dataclass representing binary packet structures with validation, property flags, and factory method.
  - Wire packet encoder (`encode_packet`, `pad_packet_data`, `get_optimal_block_size`) adhering to big-endian serialization and BitChat random block padding (PKCS#7-style length delimiter).
  - Wire packet decoder (`decode_packet`, `unpad_packet_data`) with defensive bounds checking, version enforcement, and strict padding validation.
  - Protocol constants and full 22-variant `MessageType` IntEnum matching the reference implementation.
  - Protocol exceptions hierarchy (`ProtocolError`, `PacketEncodingError`, `PacketDecodingError`, `UnsupportedProtocolVersionError`, `UnknownMessageTypeError`, `InvalidPacketError`).
  - Comprehensive unit and adversarial test suites with security invariant verification (186 total tests passing).
- Initial repository foundation (Phase 0).
- Application core controller, command parser, peer model, and storage interface (Phase 2).

### Changed
- Hardened `BitchatPacket` immutability by normalizing all binary fields (`sender_id`, `recipient_id`, `payload`, `signature`) to immutable `bytes` on construction, preventing in-place mutations from external `bytearray` sources.
- Hardened integer field validations in `BitchatPacket` to explicitly reject `bool` values.
- Updated block padding terminology throughout documentation and docstrings to "BitChat random block padding (PKCS#7-style length delimiter)".
- Documented intentional defensive parsing difference in Python decoder (strict padding-length consistency verification vs. reference parser's permissive stripping).
- Clarified signature field documentation: wire placement is implemented, while signing semantics are verified in the cryptographic interoperability phase.
