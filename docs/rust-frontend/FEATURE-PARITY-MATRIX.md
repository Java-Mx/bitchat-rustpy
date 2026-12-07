# BitChat Native Rust Frontend (`bitchat-rust-ui`) — Feature Parity Matrix

**Prototype crate:** `rust/bitchat-frontend/` (binary: `bitchat-rust-ui`)  
**Baseline compared against:** BitChat v0.4.2 (Python/Textual frontend + Rust `bitchat-core` backend)  
**Architecture:** Pure-Rust `bitchat-core` (`default-features = false`, zero CPython/PyO3) + `crossterm` + bespoke double-buffered differential cell renderer (**zero Ratatui**, **zero SQLite**)  
**Production impact:** None — BitChat v0.4.2 Python/Textual remains untouched as the production `bitchat` entry point pending explicit project-owner approval (Section 10 Gate).

---

## Status Taxonomy

- **Implemented + Automated Verified**: Built in `bitchat-rust-ui` on real `NativeSessionRuntime` and verified by automated unit/integration tests.
- **Implemented (Live Local Probe Verified)**: Verified on the live local host hardware (`--configure`, WinRT BLE probe, Windows IP Helper adapter enumeration).
- **Blocked (Physical Multi-Machine Hardware)**: Requires two physical machines on a shared LAN / BLE radio environment (documented honestly; never fabricated).
- **Platform Limitation (Documented)**: OS/backend capability limit faithfully preserved (e.g., macOS CoreBluetooth GATT Peripheral not yet implemented; Windows GATT Peripheral status 3 hardware/driver rejection).

---

## 1. Screens & Visual Parity

| Feature / Screen | BitChat v0.4.2 (Python/Textual) | `bitchat-rust-ui` (Custom Crossterm) | Status | Verification Evidence |
|---|---|---|---|---|
| **Home Dashboard** | Centered card, blocky `BITCHAT` wordmark, subtitle, 6-item vertical menu with `>` accent indicator, bottom hints | Exact centered card, geometric `BITCHAT` wordmark, subtitle, 6-item vertical menu with `>` accent indicator, bottom hints | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `01-home-midnight-blue.svg`, `02-home-platinum-black-platinum.svg` |
| **Connect Screen** | Transport selector (BLE / LAN / Offline / Back), independent BLE & LAN status, retry/cancel | Transport selector (1–4 / ↑↓), independent BLE & LAN status lines, manual `host:port`/BLE target input (`Tab`), retry & immediate transition to Chat | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `03-connect-midnight-blue.svg` |
| **Chat Screen** | Header bar, responsive peer sidebar (`#public` + Connected + Discovered), scrollable message feed, slash autocomplete popup, flush modern composer (no garish blue focus box) | Full edge-to-edge header, responsive collapsible sidebar (`Ctrl+B`, auto-hides `<84` cols), scrollable feed (`PgUp`/`PgDn`, mouse wheel, comfortable/compact density, optional timestamps), slash autocomplete popup (`Tab`/`↑`/`↓`), flush modern composer with visible caret & history | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `04-chat-platinum-black-emerald.svg` |
| **Peers Screen** | 6-column table (Name, Address/ID, Transport, State, Fingerprint, Trust/Link), empty-state guidance, manual connect bar, Connect/Disconnect/Refresh/Chat/Info/Block | Full 6-column adaptive table backed by `NativePeerRegistry`, transport filter (`F`: All/LAN/BLE), empty state, manual connect bar (`Tab`), Connect/Disconnect/Refresh/Chat/Info/Block/Unblock actions | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `05-peers-midnight-cyan.svg` |
| **Settings Screen (8 Categories)** | Two-pane layout (`CATEGORIES` sidebar + scrollable detail card), 8 categories, fixed centered `Save \| Cancel \| Reset` footer + Rust save-state label | Exact two-pane layout with all 8 categories (General, Security & Privacy, Bluetooth, Network & Connectivity, Messaging, Appearance, About & Diagnostics, Performance), fixed centered `Save \| Cancel \| Reset` footer + Rust `SaveState` indicator (`✓ ALL CHANGES SAVED` / `◈ UNSAVED CHANGES` / `✕ VALIDATION ERROR`) | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `06-settings-general-midnight-blue.svg`, `07-settings-appearance-platinum-black-purple.svg` |
| **Theme & Appearance System** | Midnight Dark (`#080a0f`) + Platinum Black (`#000000`) × 5 accents (`blue`, `cyan`, `emerald`, `purple`, `platinum`), live preview, zero hardcoded blue | Consumes `bitchat_core::settings::resolve_theme_tokens_map` directly; all 10 base×accent combinations verified with truecolor `#000000` Platinum Black and live preview in Settings & Quick Theme (`F2`) | **Implemented + Automated Verified** | `test_all_ten_theme_combinations_platinum_black_and_zero_hardcoded_blue` |
| **Commands Screen** | Full slash-command reference + global keyboard shortcuts tables from Rust `NativeCommandEngine` | Populated directly from `bitchat_core::commands::{EXTENDED_REFERENCE, KEYBOARD_SHORTCUTS}`, scrollable with `↑`/`↓`/`PgUp`/`PgDn`/mouse wheel | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `08-commands-midnight-blue.svg` |
| **System Telemetry Screen** | Layered Application / BLE (clean degraded Central-only) / Wi-Fi & LAN / Deduplicated Diagnostics cards, expandable technical details, Refresh/Retry/Export | Layered native cards backed by `NativeTelemetryEngine`, clean degraded BLE Central-only presentation + `[D]` expandable technical details, native OS IPv4 interface enumeration, deduplicated diagnostics, `[E]` sanitized JSON export | **Implemented + Automated Verified** | `frontend_parity_and_security.rs`, `09-telemetry-degraded-ble-platinum-black.svg` |
| **Modals & Overlays** | Quick Theme (`F2`), Help (`F1`), Peer Info (`i`), Quit Confirmation | Quick Theme (`F2`) with live preview & persist, Help (`F1`), Peer Info (`i`), Quit Confirmation (`Y`/`N`) | **Implemented + Automated Verified** | `test_all_screens_and_modals_render_cleanly_across_responsive_terminal_sizes` |

---

## 2. Backend, Security, Storage & Networking Parity

| Capability | BitChat v0.4.2 | `bitchat-rust-ui` + Stage 6 `bitchat-core` | Status | Notes / Verification |
|---|---|---|---|---|
| **Protocol, Crypto, Noise XX, Mesh Routing** | Rust `bitchat-core` via PyO3 | Direct pure-Rust linkage (`default-features = false`, zero PyO3) | **Implemented + Automated Verified** | 82 core tests (unit + fuzz + golden + snow oracle + proptest) |
| **Live LAN Runtime (Tokio UDP + TCP)** | `NativeLanTransportManager` via PyO3 | Direct `NativeSessionRuntime` -> `NativeLanTransportManager` | **Implemented + Automated Verified** | `stage6_session_runtime.rs`: 2 live nodes on `127.0.0.1` -> announce -> Noise XX -> bidirectional encrypted DM + `#public` broadcast |
| **Physical Multi-Machine LAN / BLE Test** | Blocked (requires 2 physical hosts) | Blocked (requires 2 physical hosts) | **Blocked (Physical Multi-Machine Hardware)** | Documented honestly per programme rules |
| **Native BLE Runtime** | Windows WinRT / Linux BlueZ / macOS probe | Same native Rust `NativeBleTransportManager` invoked directly | **Implemented (Live Local Probe Verified)** | Live Windows WinRT probe verified via `bitchat-rust-ui --configure`; macOS GATT Peripheral remains documented platform limitation |
| **Identity Persistence (`~/.bitchat/identity.json`)** | Python `FileIdentityStorage` | Pure-Rust `storage::LocalIdentity` (100% identical JSON schema, `Zeroize`, `0o600` / Windows ACL, advisory lock, corrupt backup recovery, `maximum` ephemeral mode) | **Implemented + Automated Verified** | `test_identity_json_python_compatibility_corruption_recovery_and_ephemeral_mode` |
| **Settings Persistence (`~/.bitchat/config.json`)** | `NativeSettingsManager` (JSON-only, atomic write) | Same `NativeSettingsManager` (JSON-only, atomic write, zero SQLite) | **Implemented + Automated Verified** | `test_settings_dirty_save_cancel_reset_and_validation_persistence` |
| **Redacted Local File Logging** | Python logging + redaction | Pure-Rust `storage::RedactedFileLogger` (2 MiB rotation, `telemetry::sanitize_text` on every line) | **Implemented + Automated Verified** | `test_redacted_rotating_logger_never_writes_secrets` |
| **Coordinated 7-Phase Shutdown & Zeroize** | `NativeShutdownCoordinator` | Full 7-phase shutdown wired in `NativeSessionRuntime::shutdown()` + panic-safe `TerminalGuard` | **Implemented + Automated Verified** | Verified 7 phases + `[0u8; 32]` key zeroization in `stage6_session_runtime.rs` |
| **Terminal Escape-Sequence Sanitization** | Rich markup escaping | Bespoke `sanitize.rs` stripping ANSI CSI, OSC, DCS, 8-bit C1, C0 controls, and Unicode BiDi overrides on all untrusted peer text | **Implemented + Automated Verified** | `test_escape_sequence_and_bidi_injection_sanitization` |
| **CLI Modes (`--version`, `--help`, `--configure`, `--startup`, `--uninstall`, `--cli`)** | `src/bitchat/__main__.py` | Native Rust `cli.rs` + `storage::uninstall` (including `--purge` safety guard without `-y`, `--dry-run`, and `--render-snapshot`) | **Implemented + Automated Verified** | `test_keyboard_navigation_and_cli_flags` + live `--version` & `--configure` runs |
| **Responsive Terminal Layouts (`72×24` to `160×48`)** | Textual CSS breakpoints | Custom `Rect` layout splits + adaptive column sizing + auto-collapsing chat sidebar `<84` cols | **Implemented + Automated Verified** | Tested across `72×24`, `80×24`, `100×30`, `120×36`, `160×48` |
| **Mouse Wheel & Terminal Resize** | Textual mouse/resize events | Crossterm `Event::Mouse` (wheel scroll on Chat, Commands, Telemetry) + `Event::Resize` full diff invalidation | **Implemented + Automated Verified** | Verified in `app.rs` & `main.rs` |
