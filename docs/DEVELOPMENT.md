# BitChat Development Guide (`v0.7.2`)

BitChat is a **100% native Rust** Cargo workspace (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`) with zero Python production runtime dependency.

---

## 1. Prerequisites

- **Rust toolchain:** Rust `1.85+` (`rustup`, `cargo`, `rustfmt`, `clippy`)
- **Optional security audit tool:** `cargo-audit` (`cargo install cargo-audit`)
- **Optional website tooling:** Node.js `20+` and `npm` (for `website-src/`)
- **Optional version/packaging checks:** Python `3.11+` (for `scripts/check_versions.py` and packaging build helper scripts only — never bundled into BitChat)
- **Linux system libraries (for BlueZ D-Bus):** `libdbus-1-dev`, `pkg-config`

---

## 2. Building & Running Locally

```bash
# Build the standalone native Rust binary (debug)
cargo build -p bitchat-cli

# Build the optimized release binary (bitchat + bitchat-fw-helper)
cargo build --release -p bitchat-cli -p bitchat-fw-helper

# Launch the native Rust TUI (default on interactive terminals)
cargo run -p bitchat-cli

# Launch the interactive CLI REPL
cargo run -p bitchat-cli -- --cli --transport offline

# Inspect settings, update status, and host diagnostics
cargo run -p bitchat-cli -- settings list
cargo run -p bitchat-cli -- update status
cargo run -p bitchat-cli -- status
cargo run -p bitchat-cli -- diagnostics
```

On Windows PowerShell, run the built release executable directly:

```powershell
.\target\release\bitchat.exe
.\target\release\bitchat.exe --version
.\target\release\bitchat.exe settings list
.\target\release\bitchat.exe update check --force
```

---

## 3. Running Tests & Quality Gates

```bash
# Format verification
cargo fmt --all -- --check

# Strict Clippy lints across all workspace crates and test targets
cargo clippy --workspace --all-targets -- -D warnings

# Full Rust workspace test suite (core, Noise XX snow oracle, proptest,
# fuzz-corpus regression, BLE/Noise harness, LAN state accuracy, Update Center,
# Ratatui TUI UI/state, firewall helper, and standalone CLI E2E)
cargo test --workspace

# Dependency vulnerability & advisory audit
cargo audit

# Repository-wide version consistency check
python scripts/check_versions.py
```

### Targeted Crate Tests

```bash
cargo test -p bitchat-core --lib updates
cargo test -p bitchat-core --lib settings
cargo test -p bitchat-tui
cargo test -p bitchat-cli
cargo test -p bitchat-fw-helper
```

### Reproducing Benchmarks

```bash
cargo run --release -p bitchat-core --example bench_v070
```

---

## 4. Packaging & Website Builds

### Official Website (`website-src/` -> `website/`)

```bash
cd website-src
npm ci
npm run typecheck
npm run build
```

### Platform Packaging Scripts

- **Windows Inno Setup `.exe`:** `python packaging/windows/build.py` (requires Inno Setup 6)
- **Windows `.msix`:** `python packaging/windows/msix/build_msix.py` (requires Windows SDK `MakeAppx.exe`)
- **Linux `.deb` / `AppImage` / `Flatpak`:** `python packaging/linux/build.py --build-flatpak` (on Linux x86_64)
- **macOS `arm64` archive:** built via `.github/workflows/release.yml` on `macos-latest`

---

## 5. Workspace Layout

| Path | Role |
|---|---|
| `Cargo.toml` | Authoritative workspace version (`0.7.2`) and shared release profile |
| `rust/bitchat-core/` | Protocol codec, Noise XX, mesh router, WinRT/BlueZ BLE, Tokio LAN, Settings, Storage, Host Platform Services, Update Center |
| `rust/bitchat-tui/` | Official Ratatui + Crossterm TUI (Home, Chat, Peers, 9-Category Settings + Updates, Commands, System Telemetry) |
| `rust/bitchat-cli/` | Standalone `bitchat` executable (TUI launcher, unified styled CLI, `settings`/`update`/`status`/`peers`/`diagnostics`, hardened REPL) |
| `rust/bitchat-fw-helper/` | Narrowly scoped opt-in Windows Defender Firewall LAN rule helper |
| `website-src/` & `website/` | Official GitHub Pages website source and compiled static assets |
| `packaging/` & `manifests/` | Cross-platform installer definitions and WinGet manifests |
| `scripts/check_versions.py` | Automated release version-drift detector |
