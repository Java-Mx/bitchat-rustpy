<div align="center">

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="website/assets/branding/bitchat-pixel-wordmark-dark.svg"
  />
  <source
    media="(prefers-color-scheme: light)"
    srcset="website/assets/branding/bitchat-pixel-wordmark-light.svg"
  />
  <img
    src="website/assets/branding/bitchat-pixel-wordmark-light.svg"
    alt="BitChat"
    width="640"
  />
</picture>

# BitChat

**Decentralized, end-to-end encrypted peer-to-peer terminal messenger over Bluetooth LE and local Wi-Fi/LAN — 100% Native Rust**

*Zero Python runtime · Embedded Ratatui TUI · Unified CLI · Built-in Update Center · No servers · No accounts*

[![CI](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/ci.yml)
[![Build](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/build.yml?branch=main&label=Build&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/build.yml)
[![Security](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/security.yml?branch=main&label=Security&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/security.yml)
[![Release](https://img.shields.io/github/v/release/Java-Mx/bitchat-rustpy?display_name=tag&label=Release&color=10B981&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/releases/latest)
[![WinGet](https://img.shields.io/badge/WinGet-Java--Mx.BitChat%20v0.7.2-0EA5E9?style=flat-square)](manifests/j/Java-Mx/BitChat/0.7.2/)
[![Rustyard](https://img.shields.io/badge/Rustyard-Listed-EA580C?style=flat-square)](https://rustyard.store/apps/bitchat/)
[![Rust](https://img.shields.io/badge/Rust-100%25%20Native-B7410E?style=flat-square&logo=rust&logoColor=white)](Cargo.toml)
[![License](https://img.shields.io/github/license/Java-Mx/bitchat-rustpy?label=License&color=2563EB&style=flat-square)](LICENSE)

<br />

<a href="https://github.com/Java-Mx/bitchat-rustpy/raw/main/docs/assets/videos/bitchat-demo.mp4" title="Click to stream or download full-resolution MP4 video">
  <img src="docs/assets/videos/bitchat-demo.gif" alt="BitChat Terminal Demonstration" width="840" />
</a>

<p align="center">
  <sub><a href="https://java-mx.github.io/bitchat-rustpy/"><b>Official Website</b></a> &bull; <a href="https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.2"><b>v0.7.2 Release</b></a> &bull; <a href="https://rustyard.store/apps/bitchat/"><b>Rustyard Store</b></a> &bull; <a href="https://java-mx.github.io/bitchat-rustpy/performance.html"><b>Performance Dashboard</b></a> &bull; <a href="docs/INDEX.md"><b>Documentation</b></a></sub>
</p>

</div>

**BitChat** (`v0.7.2 — Stable Release`) is a **100% native Rust** decentralized peer-to-peer terminal messenger implementing the BitChat Version 1 wire protocol. It ships as a single standalone executable combining an embedded **Ratatui 0.30 + Crossterm 0.29** terminal UI (`rust/bitchat-tui`), a **unified styled CLI** (`rust/bitchat-cli`), a native **Application Update Center**, and an authoritative core engine (`rust/bitchat-core`). Nearby devices discover each other directly over Bluetooth Low Energy or local Wi-Fi/Ethernet, authenticate via **Noise XX (`Noise_XX_25519_ChaChaPoly_SHA256`)**, and exchange end-to-end encrypted messages across a multi-hop mesh — with zero Python runtime, no servers, and no accounts.

---

## What Changed in `v0.7.2`

`v0.7.2` focuses on supply-chain security hardening, cross-platform package fidelity, verifiable build provenance, and repository-wide documentation/website synchronization:

| Area | Improvement in `v0.7.2` |
|---|---|
| **Zero-Warning Supply Chain (`cargo audit`)** | Upgraded `zbus` (`5.19.1 → 6.12.0`, fixing `RUSTSEC-2026-0740` & `RUSTSEC-2026-0752` and removing unmaintained `zbus_names`/`zvariant`/`zvariant_derive`), `ratatui` (`0.29.0 → 0.30.2`) + `crossterm` (`0.28.1 → 0.29.0`, upgrading `lru` `0.12.5 → 0.18.5` and resolving `RUSTSEC-2026-0002`/`RUSTSEC-2026-0253` & `paste`), `aes-gcm` (`0.10.3 → 0.11.1`), `tokio` (`1.54.2 → 1.55.1`), and `libc` (`0.2.191 → 0.2.192`) — achieving **0 vulnerabilities and 0 warnings** across all 316 crates. |
| **Genuine ELF Type 2 Linux AppImage** | Switched CI and release workflows to official `appimagetool` (`--require-appimagetool`, `APPIMAGE_EXTRACT_AND_RUN=1`, verified `\x7fELF` header), fixing Linux AppImage desktop integration and sandbox execution. |
| **Portable Windows x64 ZIP** | Added `BitChat-0.7.2-windows-x64.zip` (standalone `bitchat.exe` + legal docs, zero installer, zero elevated helpers) alongside the Inno Setup `.exe` installer and direct `.msix`. |
| **GitHub SLSA Build Provenance** | Added `actions/attest-build-provenance@v4` attestations across every published binary and `SHA256SUMS.txt` plus `scripts/verify_release_assets.py` pre-release validation. |
| **Website, Docs & CI Modernization** | Upgraded `website-src` to `vite 8.4.6` / `@vitejs/plugin-react 6.4.0` / `@tailwindcss/vite 4.3.5` (`0` `npm audit` vulnerabilities), repaired broken report links, removed remaining legacy Python/Textual/Bleak/`dbus-fast`/`pip` doc text, and enabled `main` branch ruleset protection. |

Full history: [`CHANGELOG.md`](CHANGELOG.md) · [`docs/release/V0.7.2-RELEASE-NOTES.md`](docs/release/V0.7.2-RELEASE-NOTES.md).

---

## Platform Support

| Platform | Prebuilt Architecture | Formats Published on GitHub Releases | BLE Transport | LAN / Wi-Fi Transport |
|---|---|---|---|---|
| **Windows 10 (1809+) / 11** | `x64` (`x86_64`) | Inno Setup `.exe`, Portable `.zip`, Direct `.msix`, WinGet (`Java-Mx.BitChat`) | Native Rust WinRT Central + Peripheral *(GATT Peripheral is hardware/driver-dependent)* | Native Rust/Tokio UDP `41234` + TCP `41235` |
| **Linux** | `x86_64` (`amd64`) | Debian/Ubuntu `.deb`, ELF Type 2 `.AppImage`, Sandboxed `.flatpak` | Native Rust BlueZ D-Bus (`zbus 6.12`) Central + Peripheral | Native Rust/Tokio UDP `41234` + TCP `41235` |
| **macOS 12+** | `arm64` (Apple Silicon) | Standalone `.tar.gz` (+ local Homebrew formula `packaging/macos/bitchat.rb`) | Not implemented in `v0.7.2` *(capability probe only)* | Native Rust/Tokio UDP `41234` + TCP `41235` |

> **Architectures Not Prebuilt:** Native prebuilt binaries are **not** published for Windows `ARM64`, macOS Intel `x86_64`, or Linux `ARM64`. Users on those platforms can compile from source with Rust `1.85+` (`cargo build --release -p bitchat-cli`).

---

## Main Features

- **100% Native Rust Single Binary:** Zero Python, zero PyO3, zero external runtime dependencies.
- **Embedded Ratatui 0.30 TUI:** Midnight & Platinum Black base themes, 5 accent palettes, comfortable/compact density, full mouse & keyboard parity, responsive Peer Sidebar, 3×2 chat footer actions, theme-adaptable pixel Home wordmark, and remappable keybindings.
- **Unified Styled CLI:** Shares TUI palette tokens on TTYs, honors `NO_COLOR`/`--no-color`/non-TTY piping, supports `--json`, `--quiet`, `--verbose`, and provides `settings`, `update`, `status`, `peers`, `diagnostics`, and hardened `--cli` REPL.
- **Built-in Application Update Center:** Integrated in **Settings (`F3`) → Updates** and `bitchat update`, featuring HTTPS-only official GitHub Releases discovery, strict SemVer stable/prerelease filtering, offline ETag cache, mandatory SHA-256 verification against `SHA256SUMS.txt` (+ optional Ed25519 signature verifier), symlink/zip-slip guards, and install-method-aware upgrade guidance.
- **End-to-End Encryption & Mesh Networking:** `Noise_XX_25519_ChaChaPoly_SHA256`, Ed25519 identity keys, low-order Curve25519 rejection, 1024-entry replay defense, fail-closed TOFU identity pinning, multi-hop mesh routing (TTL up to 7), SHA-256 LRU deduplication, and bounded Store-and-Forward queueing.
- **Privacy by Default:** Ephemeral in-memory chat history (zero SQLite, zero disk chat logs), owner-only identity file permissions (Win32 protected DACL / POSIX `0600`), and zero telemetry.

---

## Architecture & Security Overview

```mermaid
graph TD
    A[bitchat-cli Entry Point] --> B[bitchat-tui — Ratatui 0.30 + Crossterm 0.29]
    A --> C[Unified CLI — settings / update / status / peers / diagnostics / --cli]
    B --> D[bitchat-core — AsyncSessionRuntime & UpdateService]
    C --> D
    D --> E[Mesh Router · Deduplicator · Store & Forward]
    E --> F[Wire Codec · MTU Fragmentation · TCP StreamFramer]
    F --> G{Native Rust Transports}
    G --> H[BLE — Windows WinRT / Linux BlueZ zbus 6.12]
    G --> I[LAN — Tokio UDP 41234 + Framed TCP 41235]
    G --> J[Offline Mode]
    D --> K[Cryptography — Noise XX · Ed25519 · X25519 · ChaCha20-Poly1305 · AES-256-GCM]
```

| Workspace Crate | Path | Responsibility |
|---|---|---|
| **`bitchat-cli`** | [`rust/bitchat-cli/`](rust/bitchat-cli/) | Primary standalone `bitchat` executable launching TUI by default or structured CLI subcommands |
| **`bitchat-tui`** | [`rust/bitchat-tui/`](rust/bitchat-tui/) | Native Ratatui + Crossterm TUI (Home, Chat, Peers, 9-category modal Settings + Updates, Commands, Help, Telemetry) |
| **`bitchat-core`** | [`rust/bitchat-core/`](rust/bitchat-core/) | Wire protocol, Noise XX & crypto, mesh router, BLE/LAN engines, storage, host OS services, and Update Center |
| **`bitchat-fw-helper`** | [`rust/bitchat-fw-helper/`](rust/bitchat-fw-helper/) | Windows-only opt-in elevated LAN firewall helper (strictly excluded from MSIX and portable ZIP) |

**Application Implementation vs. Repository Scope:**
- **BitChat application:** 100% native Rust (`rust/bitchat-core`, `rust/bitchat-cli`, `rust/bitchat-tui`, `rust/bitchat-fw-helper`) — a Rust-powered application with a native Ratatui terminal interface and zero Python runtime dependency.
- **Repository infrastructure:** Supporting website (`website/`, `website-src/`), documentation (`docs/`), packaging scripts (`packaging/`), and release validation tooling (`scripts/`) are maintained in the same repository, so repository-wide GitHub Linguist statistics include those non-application assets alongside the Rust crates.

**Cryptography & Trust Model:**
- **Transport E2EE:** `Noise_XX_25519_ChaChaPoly_SHA256` with zeroize-on-drop secrets, nonce-0 rejection, `u32::MAX` exhaustion fail-closed, and fail-closed TOFU peer pinning (`~/.bitchat/identity.json`).
- **Release Integrity:** Every GitHub Release publishes `SHA256SUMS.txt`, per-file `.sha256` sidecars, and (from `v0.7.2`) GitHub SLSA build-provenance attestations verifiable via `gh attestation verify`.
- **Important Disclosure:** BitChat has not undergone a formal independent third-party cryptographic audit, and identity keys in `~/.bitchat/identity.json` are protected by OS ACLs rather than a passphrase at rest. See [`SECURITY.md`](SECURITY.md) and [`docs/security/THREAT_MODEL.md`](docs/security/THREAT_MODEL.md).

---

## Installation

### Windows (`x64`)

#### 1. WinGet

Install BitChat on Windows via Microsoft's official WinGet repository (`Java-Mx.BitChat`):

```powershell
winget install bitchat-rustpy
```

Or by exact package identifier:

```powershell
winget install --id Java-Mx.BitChat --exact
```

Install directly from this repository's local manifest:

```powershell
winget install --manifest manifests/j/Java-Mx/BitChat/0.7.2/
```

Upgrade or uninstall via WinGet:

```powershell
winget upgrade --id Java-Mx.BitChat --exact
winget uninstall --id Java-Mx.BitChat --exact
```

##### WinGet Release History

| Version | Status | Upstream PR | Notes |
|---|---|---|---|
| **`v0.7.2`** | Submitted / Open | [#524910](https://github.com/microsoft/winget-pkgs/pull/524910) | Validated locally; awaiting Microsoft automated validation & moderator review (supersedes `#520565`) |
| **`v0.7.1`** | Submitted / Open | [#520565](https://github.com/microsoft/winget-pkgs/pull/520565) | Superseded by `#524910` (`v0.7.2`) |
| **`v0.7.0`** | Merged | [#513048](https://github.com/microsoft/winget-pkgs/pull/513048) | Live on WinGet — 100% Rust-only release with Ratatui TUI |
| **`v0.6.0`** | Merged | [#507284](https://github.com/microsoft/winget-pkgs/pull/507284) | Standalone Rust transition (zero Python runtime) |
| **`v0.5.1`** | Merged | [#506336](https://github.com/microsoft/winget-pkgs/pull/506336) | Stabilization & Rust LAN fast-path release |
| **`v0.5.0`** | Merged | [#499825](https://github.com/microsoft/winget-pkgs/pull/499825) | Hybrid stabilization & Win32 DACL identity hardening |
| **`v0.1.0`** | Merged | [#443445](https://github.com/microsoft/winget-pkgs/pull/443445) | Initial Microsoft WinGet package submission |

#### 2. Windows Installer (`.exe`) or Portable Archive (`.zip`)

Download from the [v0.7.2 GitHub Release](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.2) and verify integrity before running:

```powershell
# Verify SHA-256 checksum against SHA256SUMS.txt
Get-FileHash .\BitChat-0.7.2-windows-x64.exe -Algorithm SHA256
# Optional: verify GitHub SLSA build provenance
gh attestation verify .\BitChat-0.7.2-windows-x64.exe --repo Java-Mx/bitchat-rustpy

# Or use the zero-installer portable ZIP:
Expand-Archive .\BitChat-0.7.2-windows-x64.zip -DestinationPath .\BitChat
.\BitChat\bitchat.exe
```

- **Inno Setup `.exe`:** Installs to `%LOCALAPPDATA%\Programs\BitChat` (standard user, no UAC by default; firewall rule helper is strictly opt-in) and preserves `%USERPROFILE%\.bitchat\` across upgrades.
- **Direct MSIX (`.msix`):** Available on GitHub Releases as an unsigned direct-download package with App Execution Alias (`bitchat.exe`); distinct from Microsoft Store approval. See [`docs/platform/WINDOWS.md`](docs/platform/WINDOWS.md).

---

### Linux (`x86_64`)

#### Debian / Ubuntu (`.deb`)

```bash
sha256sum -c bitchat_0.7.2_amd64.deb.sha256
sudo apt install ./bitchat_0.7.2_amd64.deb
bitchat
```

#### Universal Portable ELF Type 2 AppImage (`.AppImage`)

```bash
sha256sum -c BitChat-0.7.2-x86_64.AppImage.sha256
chmod +x BitChat-0.7.2-x86_64.AppImage
./BitChat-0.7.2-x86_64.AppImage
# Without FUSE (containers/sandboxes):
APPIMAGE_EXTRACT_AND_RUN=1 ./BitChat-0.7.2-x86_64.AppImage
```

#### Sandboxed Flatpak (`.flatpak`)

```bash
sha256sum -c io.github.java_mx.bitchat.flatpak.sha256
flatpak install --user ./io.github.java_mx.bitchat.flatpak
flatpak run io.github.java_mx.bitchat
```

> **Fedora / Arch / Snap:** Prebuilt `.rpm`, AUR, and Snap Store binaries are not published on GitHub Releases; local build specifications are maintained in [`packaging/linux/`](packaging/linux/) (`rpm/bitchat.spec`, `arch/PKGBUILD`, `snap/snapcraft.yaml`). Enable BlueZ (`sudo systemctl enable --now bluetooth && sudo usermod -aG bluetooth "$USER"`) for BLE support. See [`docs/platform/LINUX.md`](docs/platform/LINUX.md).

---

### macOS (`arm64` — Apple Silicon)

```bash
shasum -a 256 -c BitChat-0.7.2-macos-arm64.tar.gz.sha256
tar -xzf BitChat-0.7.2-macos-arm64.tar.gz
./BitChat-0.7.2-macos-arm64/bitchat
```

*(Supports Rust/Tokio LAN and Offline mode; native Rust CoreBluetooth BLE is not yet implemented in `v0.7.2`. See [`docs/platform/MACOS.md`](docs/platform/MACOS.md).)*

---

### Rustyard (Windows, Linux & macOS)

BitChat (`bitchat`) is officially listed on the [**Rustyard Store**](https://rustyard.store/apps/bitchat/) (registry: [`rustyardorg/rustyard`](https://github.com/rustyardorg/rustyard), **Verified Build**) for supported Windows, Linux, and macOS releases:

```bash
rustyard install bitchat
```

Upgrade or uninstall via Rustyard:

```bash
rustyard update bitchat
rustyard uninstall bitchat
```

##### Rustyard Distribution & Platform Mappings

| Platform | Architecture | Package / Asset Pattern | Status & Verification |
|---|---|---|---|
| **Windows** | `x86_64` | `BitChat-*-windows-x64.zip` (`type = "zip"`, `emulation = false`) | Listed (`v0.7.2`) · Publisher `.sha256` + SLSA attestation · Install check passed (`starts`) |
| **Windows (ARM64)** | `aarch64` | WinGet fallback (`Java-Mx.BitChat`) | Uses linked WinGet package (`emulation = false`; no native ARM64 archive published) |
| **Linux** | `x86_64` | `BitChat-*-x86_64.AppImage` (`type = "appimage"`) | Listed (`v0.7.2`) · Publisher `.sha256` + SLSA attestation · Install check passed (`starts`) |
| **macOS (Apple Silicon)** | `aarch64` | `BitChat-*-macos-arm64.tar.gz` (`type = "tar.gz"`) | Listed (`v0.7.2`) · Publisher `.sha256` + SLSA attestation |

*(Linux `ARM64` and macOS Intel `x86_64` are not prebuilt and have no Rustyard download. Binary exposed on `PATH`: `bitchat`.)*

##### Rustyard Registry History

| Version | Status | Upstream PR | Notes |
|---|---|---|---|
| **`v0.7.2`** | Listed / Merged | [#947](https://github.com/rustyardorg/rustyard/pull/947) | Live on [Rustyard](https://rustyard.store/apps/bitchat/) (`bitchat`) · Verified Build · Tracks GitHub Releases via [`registry/apps/bitchat.toml`](https://github.com/rustyardorg/rustyard/blob/main/registry/apps/bitchat.toml) |
| **`claims`** | Submitted / Open | [#994](https://github.com/rustyardorg/rustyard/pull/994) | Follow-up PR adding 12 verified feature claims (`registry/claims/bitchat.toml`) and clarifying `100% native Rust` app description |

---

### Distribution Channels

- **GitHub Releases (Primary):** [`https://github.com/Java-Mx/bitchat-rustpy/releases`](https://github.com/Java-Mx/bitchat-rustpy/releases) — all binaries, `SHA256SUMS.txt`, and SLSA build-provenance attestations.
- **Official Website:** [`https://java-mx.github.io/bitchat-rustpy/`](https://java-mx.github.io/bitchat-rustpy/)
- **Microsoft WinGet:** `Java-Mx.BitChat` (`winget install bitchat-rustpy`, live at `v0.7.0`; `v0.7.2` submitted in PR [#524910](https://github.com/microsoft/winget-pkgs/pull/524910), superseding `v0.7.1` PR [#520565](https://github.com/microsoft/winget-pkgs/pull/520565)).
- **Rustyard Store:** [`https://rustyard.store/apps/bitchat/`](https://rustyard.store/apps/bitchat/) — officially listed (**Verified Build**, `rustyard install bitchat`; see [Rustyard](#rustyard-windows-linux--macos) above).

---

### Building from Source (All Platforms — Rust 1.85+)

```bash
git clone https://github.com/Java-Mx/bitchat-rustpy.git
cd bitchat-rustpy
cargo build --release -p bitchat-cli
./target/release/bitchat    # Windows: .\target\release\bitchat.exe
```

*(Linux requires `libdbus-1-dev` and `pkg-config` for BlueZ D-Bus compilation. See [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).)*

---

## Running BitChat: TUI, CLI, Settings & Updates

### Interactive TUI (Default)

```bash
bitchat                              # Launch full-screen Ratatui TUI
bitchat --transport lan              # Start directly in LAN / Wi-Fi mode
bitchat --transport bluetooth        # Start directly in Bluetooth LE mode
bitchat --transport offline          # Start in zero-radio Offline mode
```

**Default TUI Shortcuts** *(mouse-clickable and remappable in Settings `F3` → Performance)*:
- `F1` Help · `F2` Edit Theme · `F3` Modal Settings (9 categories incl. Updates) · `F4` Peers · `F5` System Telemetry · `F6` Commands · `F7` Switch Transport · `F8` Home · `F9` Chat · `Ctrl+L` Clear Chat · `Ctrl+Q` Quit.
- In-chat slash commands: `/name <nick>`, `/transport bluetooth|lan|offline`, `/scan`, `/connect [peer]`, `/disconnect [peer]`, `/online`, `/dm <peer> <msg>`, `@<peer> <msg>`, `/public`, `/info <peer>`, `/status`, `/configure`, `/settings`, `/clear`, `/help`, `/exit`.

### Unified CLI & Automation

```bash
bitchat --version                    # Print installed version (bitchat 0.7.2)
bitchat --help                       # Show full CLI usage
bitchat --cli                        # Launch interactive headless CLI REPL
bitchat status --json                # Machine-readable node/identity/transport status
bitchat peers --json                 # Inspect known/connected peers
bitchat diagnostics                  # Hardware, BLE, LAN, and firewall check (--configure)
bitchat --startup status             # Manage per-user OS sign-in launch (enable|disable|status)
bitchat --uninstall --dry-run        # Preview clean removal (preserves ~/.bitchat by default)
```

### Configuration & Settings (`~/.bitchat/config.json`)

Manage all 25 Essential & Additional settings from the TUI (**Settings `F3`**) or directly from the CLI:

```bash
bitchat settings list                # List all settings (add --essential or --additional)
bitchat settings get nickname        # Inspect one setting
bitchat settings set nickname Alice  # Validate and persist atomically
bitchat settings set lan_tcp_port 41235
bitchat settings validate            # Validate ~/.bitchat/config.json
bitchat settings reset --yes         # Restore defaults
```

### Application Update Center

Check, inspect release notes, and download verified updates from **Settings (`F3`) → Updates** or via CLI:

```bash
bitchat update check --force         # Query official GitHub Releases over HTTPS (ETag cached)
bitchat update status                # Display installed vs. latest version & install method
bitchat update notes                 # Display sanitized release notes
bitchat update download              # Stream download and verify SHA-256 against SHA256SUMS.txt
```

---

## Documentation & Roadmap

- **Documentation Index:** [`docs/INDEX.md`](docs/INDEX.md)
- **Architecture:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **Protocol Specifications:** [`docs/protocol/OVERVIEW.md`](docs/protocol/OVERVIEW.md) · [`PACKET_FORMAT.md`](docs/protocol/PACKET_FORMAT.md) · [`FRAGMENTATION.md`](docs/protocol/FRAGMENTATION.md) · [`ROUTING.md`](docs/protocol/ROUTING.md) · [`COMPATIBILITY.md`](docs/protocol/COMPATIBILITY.md)
- **Security & Cryptography:** [`SECURITY.md`](SECURITY.md) · [`docs/security/NOISE.md`](docs/security/NOISE.md) · [`CRYPTOGRAPHY.md`](docs/security/CRYPTOGRAPHY.md) · [`DATA_HANDLING.md`](docs/security/DATA_HANDLING.md) · [`THREAT_MODEL.md`](docs/security/THREAT_MODEL.md)
- **Platform Guides:** [`WINDOWS.md`](docs/platform/WINDOWS.md) · [`LINUX.md`](docs/platform/LINUX.md) · [`MACOS.md`](docs/platform/MACOS.md) · [`DOWNLOAD.md`](docs/DOWNLOAD.md) · [`UNINSTALLATION.md`](docs/UNINSTALLATION.md)
- **Development & Release Engineering:** [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) · [`docs/RELEASE_PROCESS.md`](docs/RELEASE_PROCESS.md) · [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)
- **Roadmap:** [`docs/ROADMAP.md`](docs/ROADMAP.md)
- **Support & Legal:** [`SUPPORT.md`](SUPPORT.md) · [`PRIVACY_POLICY.md`](PRIVACY_POLICY.md) *(Draft)* · [`TERMS_OF_USE.md`](TERMS_OF_USE.md) *(Draft)*

---

## Contributing & Security Reporting

- **Contributing:** See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Before opening a pull request, run:
  ```bash
  cargo fmt --all -- --check
  cargo clippy --workspace --all-targets -- -D warnings
  cargo test --workspace
  cargo audit
  python scripts/check_versions.py
  ```
- **Security Vulnerabilities:** Please report security issues privately following [`SECURITY.md`](SECURITY.md) rather than opening a public GitHub issue.

---

## License

Licensed under the [MIT License](LICENSE).
