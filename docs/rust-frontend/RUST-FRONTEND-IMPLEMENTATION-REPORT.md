# BitChat Native Rust Frontend Prototype (`bitchat-rust-ui`) — Implementation & Verification Report

**Programme:** Roadmap Reconciliation, Stage 6 Pure-Rust Core, & Custom Rust Frontend Prototype (pre-v0.5.0 Approval Gate)  
**Repository:** `https://github.com/Java-Mx/bitchat-rustpy`  
**Branch:** `main`  
**Baseline Release Preserved Untouched:** `v0.4.2` (Python/Textual production entry point `bitchat`)  
**Prototype Crate & Binary:** `rust/bitchat-frontend/` -> `bitchat-rust-ui`  

---

## 1. Architectural Compliance Verification

| Mandatory Constraint | Compliance Status | Proof |
|---|---|---|
| **ZERO Ratatui** | **Verified** | Bespoke double-buffered differential cell renderer (`rust/bitchat-frontend/src/renderer/`) directly on `crossterm 0.28` + `unicode-width 0.2`; `cargo tree -p bitchat-frontend` contains zero `ratatui` or `tui` crates |
| **ZERO CPython / PyO3 in `bitchat-frontend`** | **Verified** | `rust/bitchat-core/Cargo.toml` gates `pyo3` behind optional `python` feature; `bitchat-frontend` links `bitchat-core` with `default-features = false` |
| **ZERO SQLite** | **Verified** | JSON-only storage (`~/.bitchat/config.json` & `~/.bitchat/identity.json`), 100% backward-compatible with v0.4.x Python files |
| **Real Native Backend (No Fake UI)** | **Verified** | Runs on Stage 6 `NativeSessionRuntime` wiring live `NativeLanTransportManager`, `NativeBleTransportManager`, `NativeProtocolEngine`, and all 6 v0.4.2 managers |
| **Production Python/Textual Untouched** | **Verified** | `src/bitchat/` production frontend, Maturin/PyO3 extension, and `v0.4.2` tests remain intact pending Section 10 project-owner approval |
| **Honest Cross-Platform Status** | **Verified** | `docs/ROADMAP.md` & `website/roadmap.html` reconciled; physical multi-machine LAN/BLE remains explicitly marked `Blocked (Physical Hardware)` and macOS GATT Peripheral remains documented as a platform limitation |

### Dependency Tree Proof (`cargo tree -p bitchat-frontend -e normal --depth 2`)

```text
bitchat-frontend v0.4.2
├── bitchat-core v0.4.2
│   ├── aes-gcm v0.10.3
│   ├── chacha20poly1305 v0.10.1
│   ├── ed25519-dalek v3.0.0
│   ├── hkdf v0.12.4
│   ├── hmac v0.12.1
│   ├── pbkdf2 v0.12.2
│   ├── rand v0.8.8
│   ├── rand_core v0.6.4
│   ├── serde v1.0.229
│   ├── serde_json v1.0.157
│   ├── sha2 v0.10.9
│   ├── socket2 v0.6.5
│   ├── tokio v1.54.1
│   ├── windows v0.58.0
│   ├── x25519-dalek v3.0.0
│   └── zeroize v1.9.2
├── crossterm v0.28.1
│   ├── bitflags v2.13.2
│   ├── crossterm_winapi v0.9.1
│   ├── parking_lot v0.12.5
│   └── winapi v0.3.9
├── serde v1.0.229 (*)
├── serde_json v1.0.157 (*)
└── unicode-width v0.2.3
```

---

## 2. What Was Built

### 2.1 Canonical Roadmap Reconciliation
- Updated `docs/ROADMAP.md` and `website/roadmap.html` so Stage 4 (Native Rust/Tokio LAN), Stage 5 (Native BLE with honest macOS CoreBluetooth status), Stage 6 (Pure-Rust Storage, Logging, Uninstaller & Session Coordinator), and Stage 7 (Custom Rust Frontend — explicitly replacing the obsolete Ratatui proposal) accurately match repository reality.

### 2.2 PyO3 Decoupling (`bitchat-core`)
- Converted `pyo3` to an optional dependency behind `features = { default = ["python"], python = ["dep:pyo3"] }`.
- Exposed clean pure-Rust APIs (`PureApplicationBackend`, `NativeLanTransportManager`, `NativeBleTransportManager`, `NativeProtocolEngine`, `LanTelemetrySnapshot`, `BleTelemetrySnapshot`, and inner methods across all 6 application managers) so `bitchat-core` compiles and passes all tests with zero Python runtime linked.

### 2.3 Stage 6 Pure-Rust Storage, Logging, Uninstaller & `NativeSessionRuntime`
- `rust/bitchat-core/src/storage/identity.rs`: `LocalIdentity` with `Zeroize` on drop, redacted `Debug`, 100% Python-compatible `identity.json` schema, atomic write, restrictive permissions (`0o600` POSIX / Windows user ACL), cross-process advisory locking (`identity.json.lock`), corrupt backup recovery (`identity.json.corrupt.<ts>`), and ephemeral `maximum` security mode.
- `rust/bitchat-core/src/storage/logging.rs`: `RedactedFileLogger` (rotating 2 MiB local log passing every line through `telemetry::sanitize_text` and control stripping).
- `rust/bitchat-core/src/storage/uninstall.rs`: Cross-platform `--startup enable|disable|status` (honoring `BITCHAT_STARTUP_DIR`) and safe `--uninstall` planner/executor (`--dry-run`, user-data preservation by default, git/home/root safety guards).
- `rust/bitchat-core/src/application/session.rs`: `NativeSessionRuntime` coordinating real LAN/BLE transports, `NativeProtocolEngine`, Noise XX handshakes, encrypted DMs, `#public` broadcasts, command execution, telemetry refresh/sanitized export, and deterministic 7-phase coordinated shutdown.

### 2.4 Standalone Custom Rust Frontend (`rust/bitchat-frontend/` -> `bitchat-rust-ui`)
- **Custom Double-Buffered Differential Cell Renderer** (`src/renderer/buffer.rs`): Maintains `front` and `back` 2D cell grids with Unicode display-width handling; emits ONLY changed cells with batched truecolor ANSI SGR escapes into a single `BufWriter` flush per frame (zero flicker, zero-byte no-op on unchanged frames).
- **Strict Terminal Sanitizer** (`src/sanitize.rs`): Strips ANSI CSI, OSC, DCS, 8-bit C1 controls, C0 controls, and Unicode BiDi override spoofing characters on all untrusted peer text before rendering.
- **Complete Screen & Theme Parity** (`src/screens/` & `src/theme.rs`):
  - Home Dashboard (blocky `BITCHAT` wordmark, theme-aware accent, 6-item vertical menu)
  - Connect Screen (BLE / LAN / Offline + independent BLE/LAN status + direct target connect)
  - Chat Screen (header, responsive collapsible peer sidebar, scrollable message feed, slash autocomplete popup, flush modern composer without blue focus box, visible caret, history)
  - Peers Screen (6-column adaptive table, transport filter, connect/disconnect/refresh/chat/info/block)
  - Settings Screen (8 categories, Base Theme `Midnight Dark` `#080a0f` + `Platinum Black` `#000000` + 5 accents with live preview, fixed centered `Save | Cancel | Reset` footer + authoritative Rust `SaveState` indicator)
  - Commands Screen (`EXTENDED_REFERENCE` + `KEYBOARD_SHORTCUTS` from `NativeCommandEngine`)
  - System Telemetry Screen (layered Application / BLE clean degraded Central-only + expandable `[D]` details / Wi-Fi & LAN / deduplicated diagnostics / `[E]` sanitized export)
  - Modals (`F1` Help, `F2` Quick Theme Editor, `i` Peer Info, Quit Confirmation) + panic-safe `TerminalGuard`.
- **Non-Interactive CLI & Snapshot Exporter** (`src/cli.rs` & `src/renderer/svg.rs`): `--version`, `--help`, `--configure`, `--startup`, `--uninstall`, `--cli`, and `--render-snapshot` (text or truecolor SVG).

---

## 3. Reproducible Benchmarks (`bitchat-rust-ui` vs BitChat v0.4.2 Python/Textual)

Measured on Windows `x86_64` via `uv run --directory . --no-sync python scripts/benchmark_rust_frontend.py` using the optimized LTO-stripped release build (`cargo build --release -p bitchat-frontend`):

| Metric | `bitchat-rust-ui` (Native Rust) | BitChat v0.4.2 (Python/Textual) | Improvement |
|---|---|---|---|
| **Standalone Binary Size** | **2.31 MB** (single stripped executable) | ~25–35 MB (PyInstaller CPython + Textual bundle) | **>10× smaller** |
| **CLI `--version` Startup (median, 7 runs)** | **13.59 ms** (min 12.61 ms, p95 18.88 ms) | **808.03 ms** (min 396.34 ms, p95 1336.02 ms) | **59.5× faster** |
| **First-Frame Render `120×36` (median)** | **162.52 ms** *(incl. fresh keygen + Windows ACL)* / **46.31 ms** *(cached warm run)* | **3,105.50 ms** (min 1,980.57 ms; 853.28 ms warm cache) | **18.4× – 19.1× faster** |
| **Resident Memory (Working Set RSS)** | **7.53 MB** | **53.63 MB** | **7.1× lower RAM** |
| **Differential Frame No-Op Flush** | **0 cells / 0 bytes** | Full Textual DOM compositor pass | **Zero redundant I/O** |

---

## 4. Visual Snapshots for Project-Owner Inspection

Deterministic truecolor SVG snapshots rendered directly from `bitchat-rust-ui`'s `CellBuffer` are saved in `docs/rust-frontend/snapshots/`:

1. `01-home-midnight-blue.svg` — Home Dashboard (Midnight Dark `#080a0f` / Midnight Blue)
2. `02-home-platinum-black-platinum.svg` — Home Dashboard (Platinum Black `#000000` / Platinum Neutral)
3. `03-connect-midnight-blue.svg` — Connect Screen with independent BLE & LAN status
4. `04-chat-platinum-black-emerald.svg` — Chat Screen (Platinum Black `#000000` / Terminal Emerald, sidebar + flush composer)
5. `05-peers-midnight-cyan.svg` — Peers Management Table (Midnight Dark / Cyber Cyan)
6. `06-settings-general-midnight-blue.svg` — Settings General Category + centered `Save | Cancel | Reset` footer
7. `07-settings-appearance-platinum-black-purple.svg` — Settings Appearance Category (Platinum Black / Amethyst Purple)
8. `08-commands-midnight-blue.svg` — Commands & Keyboard Shortcuts Reference
9. `09-telemetry-degraded-ble-platinum-black.svg` — System Telemetry with clean degraded BLE Central-only & expanded technical details

---

## 5. Verification Results (Honest Evidence Table)

| Check / Test Suite | Result | Details |
|---|---|---|
| `cargo test --workspace --no-default-features` | **PASS (97 / 97)** | `bitchat-core`: 48 unit + 8 fuzz + 2 golden + 4 Snow oracle + 20 proptest + 4 Stage 6 live loopback session tests; `bitchat-frontend`: 6 parity/theme/sanitizer/diff-renderer tests; `bitchat-fw-helper`: 5 unit tests |
| `cargo clippy --workspace --all-targets --no-default-features -- -D warnings` | **PASS (0 warnings)** | Clean across all workspace crates with zero PyO3 linked |
| `cargo clippy -p bitchat-core --features python -- -D warnings` | **PASS (0 warnings)** | Python extension build remains warning-free |
| `cargo fmt --all -- --check` | **PASS** | Formatting clean across all Rust crates |
| `bitchat-rust-ui --configure` (Live Local Hardware Probe) | **PASS** | Verified live Windows WinRT BLE adapter (`Bluetooth`, `radio=On`) and Windows IP Helper (`Wi-Fi 10.215.57.16/24 default_route=true` vs `Ethernet 2 [virtual] 192.168.56.1/24`) |
| `pytest tests/unit/test_v0_4_2_native_app_migration.py` | **PASS (40 / 40)** | Production v0.4.2 Python/Textual integration remains 100% green |
| `ruff check .` | **PASS (0 issues)** | Python lint clean |
| `pyright` | **PASS (0 errors, 0 warnings)** | Static typing clean |
| `python scripts/check_versions.py --check-runtime` | **PASS (`0.4.2`)** | Metadata + runtime versions synchronized |
| **Physical Multi-Machine LAN / BLE End-to-End** | **BLOCKED (Physical Hardware)** | Requires two separate physical hosts on a shared LAN/BLE radio environment; never fabricated |

---

## 6. How to Inspect & Test `bitchat-rust-ui` (Section 10 Project-Owner Approval Gate)

Launch the standalone native Rust frontend prototype locally without affecting production BitChat v0.4.2:

```bash
# Interactive native Rust terminal UI (or run target/release/bitchat-rust-ui directly)
cargo run --release -p bitchat-frontend

# Probe live native BLE & LAN hardware diagnostics
cargo run --release -p bitchat-frontend -- --configure

# Non-TUI interactive CLI mode
cargo run --release -p bitchat-frontend -- --cli

# Render any screen snapshot on demand
cargo run --release -p bitchat-frontend -- --render-snapshot home --theme platinum_black --accent emerald --format text
```

**Mandatory Approval Gate & v0.5.0 Outcome (Audit Addendum):**
- Following project-owner testing and Section 3.1 source verification, **`v0.5.0` retains the stabilized Rust backend + Python/Textual production frontend**, and this custom Crossterm-only prototype has been isolated out of the production Cargo workspace into `prototypes/rust-frontend/` (buildable independently via `cargo run --release --manifest-path prototypes/rust-frontend/Cargo.toml`).
- **Audited Prototype Limitations (Verified Against Source):**
  1. Settings keybindings panel (`screens/settings.rs`) displays configured keybindings read-only rather than interactive rebinding inputs.
  2. Mouse handling (`app.rs::handle_mouse`) supports wheel scrolling only (no click hit-testing on buttons, tabs, or peer table rows).
  3. Settings Network/Bluetooth panels do not include the Windows opt-in elevated firewall repair action (`bitchat-fw-helper`) present in Python/Textual `SettingsScreen`.
  4. The future official Stage 7 native Rust frontend will be engineered with **Ratatui + Crossterm** (not an automatic cutover of this Crossterm-only prototype) in a future dedicated release.
