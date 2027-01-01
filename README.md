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

**Decentralized, end-to-end encrypted peer-to-peer mesh messaging over Bluetooth LE and local networks — 100% Native Rust with embedded Ratatui TUI**

*Terminal-native · Zero Python runtime · No servers · No accounts · No internet required*

<!-- Build, Language & Architecture -->
[![CI](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/ci.yml)
[![Security](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/security.yml?branch=main&label=Security&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/security.yml)
[![Build](https://img.shields.io/github/actions/workflow/status/Java-Mx/bitchat-rustpy/build.yml?branch=main&label=Build&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/actions/workflows/build.yml)
[![Rust](https://img.shields.io/badge/Rust-100%25%20Native-B7410E?style=flat-square&logo=rust&logoColor=white)](Cargo.toml)
[![Ratatui](https://img.shields.io/badge/TUI-Ratatui%20%2B%20Crossterm-0F766E?style=flat-square&logo=rust&logoColor=white)](rust/bitchat-tui/Cargo.toml)
[![Zero Python](https://img.shields.io/badge/Runtime-Zero%20Python-059669?style=flat-square)](docs/release/V0.7.0-PYTHON-RETIREMENT-REPORT.md)

<!-- Platforms & Transports -->
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011%20x64-0078D6?style=flat-square&logo=windows11&logoColor=white)](docs/platform/WINDOWS.md)
[![Linux](https://img.shields.io/badge/Linux-.deb%20%7C%20AppImage%20%7C%20Flatpak-FCC624?style=flat-square&logo=linux&logoColor=black)](docs/platform/LINUX.md)
[![macOS](https://img.shields.io/badge/macOS-arm64%20Standalone-000000?style=flat-square&logo=apple&logoColor=white)](docs/platform/MACOS.md)
[![Bluetooth LE](https://img.shields.io/badge/BLE-WinRT%20%7C%20BlueZ%20GATT-0082FC?style=flat-square&logo=bluetooth&logoColor=white)](#bluetooth-low-energy)
[![LAN Mesh](https://img.shields.io/badge/LAN-Tokio%20UDP%20%2B%20TCP-0F766E?style=flat-square)](#lan--wi-fi)
[![Noise XX](https://img.shields.io/badge/E2EE-Noise%20XX%20%2B%20ChaCha20-059669?style=flat-square)](docs/security/NOISE.md)

<!-- Release, Benchmarks & Community -->
[![Release](https://img.shields.io/github/v/release/Java-Mx/bitchat-rustpy?display_name=tag&label=Release&color=10B981&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/releases/latest)
[![WinGet](https://img.shields.io/badge/WinGet-Java--Mx.BitChat%20v0.7.1-0EA5E9?style=flat-square)](manifests/j/Java-Mx/BitChat/0.7.1/)
[![Benchmarks](https://img.shields.io/badge/Benchmarks-5.58%20MB%20%7C%205.21M%20ops%2Fs-2563EB?style=flat-square)](https://java-mx.github.io/bitchat-rustpy/performance.html)
[![Downloads](https://img.shields.io/github/downloads/Java-Mx/bitchat-rustpy/total?label=Downloads&color=0EA5E9&style=flat-square)](https://github.com/Java-Mx/bitchat-rustpy/releases)
[![License](https://img.shields.io/github/license/Java-Mx/bitchat-rustpy?label=License&color=2563EB&style=flat-square)](LICENSE)
[![Stars](https://img.shields.io/github/stars/Java-Mx/bitchat-rustpy?style=flat-square&logo=github&color=EAB308)](https://github.com/Java-Mx/bitchat-rustpy/stargazers)
[![Last Commit](https://img.shields.io/github/last-commit/Java-Mx/bitchat-rustpy/main?style=flat-square&logo=git&logoColor=white&label=Last%20Commit&color=475569)](https://github.com/Java-Mx/bitchat-rustpy/commits/main)

<br /><br />

<a href="https://github.com/Java-Mx/bitchat-rustpy/raw/main/docs/assets/videos/bitchat-demo.mp4" title="Click to stream or download full-resolution MP4 video">
  <img src="docs/assets/videos/bitchat-demo.gif" alt="BitChat RustPy Terminal Demonstration" width="840" />
</a>

<p align="center">
  <sub><b>Live Application Demonstration</b> &bull; Peer-to-peer encrypted terminal mesh chat &bull; <a href="https://github.com/Java-Mx/bitchat-rustpy/raw/main/docs/assets/videos/bitchat-demo.mp4"><b>Watch / Download Full HD 1440p MP4</b></a> &bull; <a href="https://java-mx.github.io/bitchat-rustpy/"><b>Official Website</b></a> &bull; <a href="https://java-mx.github.io/bitchat-rustpy/performance.html"><b>Performance Dashboard</b></a></sub>
</p>

</div>

**BitChat** (`v0.7.1 — Stable Release`) is a **100% native Rust** decentralized terminal messenger implementing the [BitChat](https://github.com/vaibhav-mattoo/bitchat-tui) wire protocol, combining an embedded **Ratatui + Crossterm** terminal user interface (`rust/bitchat-tui`), a **unified native CLI** (`rust/bitchat-cli`), a built-in **Update Center**, and an authoritative native Rust core (`rust/bitchat-core`) in a single standalone executable. Nodes discover each other over Bluetooth Low Energy or local Wi-Fi (Rust/Tokio LAN runtime), negotiate authenticated Noise XX sessions, and exchange end-to-end encrypted messages across a self-forming multi-hop mesh — with **zero Python runtime**, no servers, and no accounts.

---

## What Changed in `v0.7.1`

`v0.7.1` builds on the 100% Rust-native architecture introduced in `v0.7.0` with a built-in Application Update Center, a redesigned CLI with full TUI design parity and settings management, and repository-wide security hardening:

| Area | Before (`v0.7.0`) | Now in `v0.7.1` (Stable Rust-Only) |
|---|---|---|
| **Application Update Center** | Manual release checking via GitHub web browser only | **Native Rust Update Center** inside **Settings → Updates** and `bitchat update [check\|status\|download\|notes]`: HTTPS-only official GitHub Releases discovery, strict SemVer stable/prerelease filtering, offline ETag cache, streaming SHA-256 verification against `SHA256SUMS.txt` (+ Ed25519 signature verifier support), symlink/zip-slip guards, sanitized release notes, and install-method-aware guidance (WinGet, Inno Setup, MSIX, `.deb`, AppImage, Flatpak, macOS). |
| **CLI Experience & Settings** | Minimal flag-only CLI with plain unstyled output and no CLI settings management | **Upgraded CLI sharing the exact TUI design palette** (`Midnight`/`Platinum Black` + 5 accents + 8 deterministic peer colors), strict `NO_COLOR`/`--no-color`/non-TTY handling, strictly valid `--json` output, and full `bitchat settings [list\|get\|set\|reset\|validate]` covering 25 Essential & Additional settings, plus `status`, `peers`, and `diagnostics` subcommands. |
| **Security & Reliability** | `zbus 5.19.0` (`RUSTSEC-2026-0724`), yanked `serde 1.0.229`, unmaintained `chrono` in TUI, unsanitized CLI REPL output, unbounded stdin read, uncapped TCP stream framer buffer | **Zero known vulnerabilities (`cargo audit` clean):** `zbus 5.19.1`, `serde 1.0.230`, zero-dependency OS local time in TUI, CLI escape-sequence sanitization (`CWE-150`), 16 KiB bounded stdin (`CWE-400`), 2× frame TCP buffer cap + error reset, XML/Desktop startup path escaping, and full security audit ([`V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md`](docs/audits/V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md)). |
| **Documentation & Roadmap** | `docs/ROADMAP.md` still showed `v0.6.0` active and legacy Python references in several active guides | **Modernized Rust-only documentation & roadmap:** updated `docs/ROADMAP.md`, `PRIVACY_POLICY.md`, platform guides, and website to accurately reflect the `v0.7.1` native Rust architecture. |

> [!NOTE]
> **Honest Verification Scope:** Full Rust workspace verification (`cargo fmt --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`, `cargo audit`), version-consistency checks, and website production builds pass. Detached Ed25519 release signing (`SHA256SUMS.txt.sig`) is implemented in `bitchat-core::updates` and awaits CI signing-key provisioning (the Update Center honestly displays `SHA-256 Verified (HTTPS Release Checksum)`). Physical two-device over-the-air BLE RF testing remains manual hardware QA. See [`docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md`](docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md).

---

## Contents

- [What Changed in `v0.7.1`](#what-changed-in-v071)
- [Quick Start](#quick-start)
- [Installation](#installation)
  - [Windows](#windows)
    - [WinGet](#winget)
    - [GitHub Release Installer (`.exe`)](#github-release-installer-exe)
    - [Windows MSIX Package (`.msix`)](#windows-msix-package-msix)
    - [Build from Source (Windows)](#build-from-source-windows)
  - [Linux](#linux)
    - [Debian / Ubuntu (`.deb`)](#debian--ubuntu-deb)
    - [Universal Portable (`AppImage`)](#universal-portable-appimage)
    - [Flatpak (`Flathub`)](#flatpak-flathub)
    - [Snap (Secondary Target)](#snap-secondary-target)
    - [Build from Source (Linux)](#build-from-source-linux)
  - [macOS](#macos)
  - [Rustyard Store](#rustyard-store)
- [Verify Installation](#verify-installation)
- [Troubleshooting Installation](#troubleshooting-installation)
- [Commands & Keyboard Shortcuts](#commands--keyboard-shortcuts)
- [Features](#features)
- [Measured Performance (`v0.7.1`)](#measured-performance-v071)
- [Architecture](#architecture)
- [Transports](#transports)
- [Cryptography](#cryptography)
- [Platform Support](#platform-support)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Uninstallation](#uninstallation)
- [Development](#development)
- [Documentation, Support & Legal](#documentation-support--legal)
- [Architecture & Reference Lineage](#architecture--reference-lineage)
- [License](#license)

---

## Quick Start

### Windows (Fastest)

Download and run the standalone Rust installer from [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases) (or view the [Official Windows Download Guide](docs/DOWNLOAD.md)):

```powershell
# Install via WinGet:
winget install bitchat-rustpy
# Or by exact package identifier:
winget install --id Java-Mx.BitChat --exact

# Launch the native Rust TUI immediately:
bitchat
```

### Linux

Download `bitchat_0.7.1_amd64.deb`, `BitChat-0.7.1-x86_64.AppImage`, or `io.github.java_mx.bitchat.flatpak` from [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases):

```bash
# Debian / Ubuntu:
sudo apt install ./bitchat_0.7.1_amd64.deb
bitchat

# Or Universal Portable AppImage:
chmod +x BitChat-0.7.1-x86_64.AppImage
./BitChat-0.7.1-x86_64.AppImage
```

### macOS (Apple Silicon)

Download `BitChat-0.7.1-macos-arm64.tar.gz` from [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases):

```bash
tar -xzf BitChat-0.7.1-macos-arm64.tar.gz
./BitChat-0.7.1-macos-arm64/bitchat
```

### From Source (All Platforms — Rust 1.85+)

```bash
git clone https://github.com/Java-Mx/bitchat-rustpy.git
cd bitchat-rustpy
cargo build --release -p bitchat-cli
./target/release/bitchat   # Windows: .\target\release\bitchat.exe
```

---

## Installation

BitChat `v0.7.1` ships **100% standalone native Rust binaries** — no Python interpreter, virtual environment, `pip`, or `uv` is required on any platform:

- **Windows (`x64`):** Standalone Inno Setup `.exe` installer, Microsoft WinGet (`Java-Mx.BitChat`), or direct-download `.msix` package.
- **Linux (`x86_64`):** Native `.deb` (Debian/Ubuntu), portable `.AppImage`, sandboxed `.flatpak`, plus Fedora RPM / Arch PKGBUILD / Snapcraft specifications.
- **macOS (`arm64`):** Standalone `.tar.gz` archive and Homebrew formula (`LAN` and `Offline` transports; native Rust CoreBluetooth is not yet implemented).
- **Rustyard Store (Cross-Platform):** Native Rust app catalog integration submitted to [`rustyardorg/rustyard`](https://github.com/rustyardorg/rustyard) using official GitHub Release assets (`BitChat-*-windows-x64.exe`, `BitChat-*-x86_64.AppImage`, `BitChat-*-macos-arm64.tar.gz`) with SHA-256 verification.

*(Note: WinGet is Windows-only and does not install Linux or macOS packages.)*

---

### Windows

#### WinGet

Install BitChat on Windows using Microsoft's official WinGet repository (`Java-Mx.BitChat`). The current release (`v0.7.1`) is **submitted and open for upstream review** in PR [#520565](https://github.com/microsoft/winget-pkgs/pull/520565); until it merges, `winget install` resolves the latest merged WinGet release (`v0.7.0`), or you can install `v0.7.1` immediately from this repository's validated local manifest or the [v0.7.1 GitHub Release](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.1).

```powershell
winget install bitchat-rustpy
```

Or by exact package identifier:

```powershell
winget install --id Java-Mx.BitChat --exact
```

Install `v0.7.1` directly from this repository's validated local manifest:

```powershell
winget install --manifest manifests/j/Java-Mx/BitChat/0.7.1/
```

Upgrade or uninstall via WinGet:

```powershell
winget upgrade --id Java-Mx.BitChat --exact
winget uninstall --id Java-Mx.BitChat --exact
```

##### WinGet Release History

| Version | Status | Upstream PR | Notes |
|---|---|---|---|
| **`v0.7.1`** | Submitted / Open | [#520565](https://github.com/microsoft/winget-pkgs/pull/520565) | Current release · Validated locally in [`manifests/j/Java-Mx/BitChat/0.7.1/`](manifests/j/Java-Mx/BitChat/0.7.1/) |
| **`v0.7.0`** | Merged | [#513048](https://github.com/microsoft/winget-pkgs/pull/513048) | 100% Rust-only release with embedded Ratatui TUI |
| **`v0.6.0`** | Merged | [#507284](https://github.com/microsoft/winget-pkgs/pull/507284) | Standalone Rust transition (zero Python runtime) |
| **`v0.5.1`** | Merged | [#506336](https://github.com/microsoft/winget-pkgs/pull/506336) | Stabilization & Rust LAN fast-path release |
| **`v0.5.0`** | Merged | [#499825](https://github.com/microsoft/winget-pkgs/pull/499825) | Hybrid stabilization & Win32 DACL identity hardening |
| **`v0.1.0`** | Merged | [#443445](https://github.com/microsoft/winget-pkgs/pull/443445) | Initial Microsoft WinGet package submission |

#### GitHub Release Installer (`.exe`)

The self-contained Windows executable installer (`BitChat-0.7.1-windows-x64.exe`, `4.10 MB`) packages the 100% native Rust BitChat executable (`bitchat.exe` with embedded Ratatui TUI, Update Center, and upgraded CLI, `5.58 MB`, zero Python) and opt-in firewall helper (`bitchat-fw-helper.exe`) into a least-privilege setup program. No Python, Git, Rust, or Administrator privileges are required (firewall configuration is strictly opt-in and never triggers automatic UAC).

1. Download `BitChat-0.7.1-windows-x64.exe` and `SHA256SUMS.txt` from the [v0.7.1 GitHub Release](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.1) (see [`docs/DOWNLOAD.md`](docs/DOWNLOAD.md) and [`docs/platform/WINDOWS.md`](docs/platform/WINDOWS.md)).
2. Verify the SHA-256 checksum in PowerShell:
   ```powershell
   Get-FileHash .\BitChat-0.7.1-windows-x64.exe -Algorithm SHA256
   ```
3. Run the installer. The setup wizard presents the [Terms of Use](TERMS_OF_USE.md) and [Privacy Policy](PRIVACY_POLICY.md), defaults to user-scope installation (`%LOCALAPPDATA%\Programs\BitChat`), and lets you configure Desktop/Start Menu shortcuts, user `PATH` integration, post-install launch, and optional per-user Windows sign-in startup.
4. Open a **new** PowerShell or Windows Terminal window (or toggle **Add BitChat to PATH** anytime in Settings `F3` → About & Diagnostics) and launch:
   ```powershell
   bitchat
   bitchat --version
   bitchat --help
   bitchat --configure
   bitchat --startup status
   ```
5. **Upgrades & Uninstallation:** Running a newer installer upgrades BitChat in place while preserving your `%USERPROFILE%\.bitchat\` cryptographic identity (`identity.json`) and configuration (`config.json`). Uninstalling removes binaries, shortcuts, startup registration, and the installer `PATH` entry while preserving `%USERPROFILE%\.bitchat\` by default.

#### Windows MSIX Package (`.msix`)

BitChat also publishes a standard-user Rust-only MSIX package (`BitChat-0.7.1-windows-x64.msix`) with an App Execution Alias (`bitchat.exe`), zero Python runtime, and no elevated helpers inside the package:

```powershell
Add-AppxPackage .\BitChat-0.7.1-windows-x64.msix
bitchat
```

> [!NOTE]
> Direct-download `.msix` packages from GitHub Releases are **unsigned / not Microsoft Store approved** and require a trusted local certificate or sideloading trust. See [`packaging/windows/msix/README.md`](packaging/windows/msix/README.md).

#### Build from Source (Windows)

**Requirements:** Windows 10 22H2 / Windows 11 (`x64`), Rust `1.85+` (`rustup` / `cargo`), and MSVC Build Tools (Visual Studio C++ workload).

```powershell
git clone https://github.com/Java-Mx/bitchat-rustpy.git
cd bitchat-rustpy

# Build optimized standalone native binary (includes Ratatui TUI)
cargo build --release -p bitchat-cli

# Run immediately
.\target\release\bitchat.exe

# Or install globally into Cargo's bin directory (~/.cargo/bin/bitchat.exe)
cargo install --path rust/bitchat-cli
bitchat
```

#### Windows Bluetooth notes

- BitChat uses native Rust Windows WinRT Bluetooth APIs (`windows` crate) — no third-party drivers or Python `bleak` required.
- Enable Bluetooth in **Settings → Bluetooth & devices**.
- BLE Central scanning works on all standard BLE adapters.
- GATT peripheral hosting requires hardware and driver support. Some adapter/driver combinations report `IsPeripheralRoleSupported = True` yet fail when Windows `GattServiceProvider.StartAdvertising()` returns Status 3 (Aborted). BitChat handles this cleanly and offers a one-click LAN fallback — see [Troubleshooting](#gatt-service-advertising-failed-with-status-3).
- LAN transport works over standard Wi-Fi or Ethernet (UDP `41234` + TCP `41235`).

---

### Linux

BitChat `v0.7.1` ships 100% standalone native Rust Linux binaries with embedded Ratatui TUI, native BlueZ D-Bus BLE (`bluer`), and Tokio LAN engines. No Python, `pip`, `uv`, or Rust toolchain is needed to run the prebuilt packages.

#### Debian / Ubuntu (`.deb`)

Primary native package for Debian 12+, Ubuntu 22.04+, Linux Mint, Pop!_OS, and derivatives. Installs the standalone Rust binary to `/usr/lib/bitchat`, registers `/usr/bin/bitchat`, and installs complete hicolor icons (`16px`–`512px` + `scalable` SVG) and desktop launcher.

1. Download `bitchat_0.7.1_amd64.deb` and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases).
2. Verify checksum and install via `apt`:
   ```bash
   sha256sum -c bitchat_0.7.1_amd64.deb.sha256
   sudo apt install ./bitchat_0.7.1_amd64.deb
   ```
3. Launch as a standard user (never run `sudo bitchat`):
   ```bash
   bitchat --version
   bitchat --configure
   bitchat
   ```
4. Uninstall cleanly:
   ```bash
   sudo apt remove bitchat
   ```

#### Universal Portable (`AppImage`)

Self-contained Rust-only portable executable for modern x86_64 Linux distributions (Ubuntu 24.04 / glibc 2.39+):

```bash
sha256sum -c BitChat-0.7.1-x86_64.AppImage.sha256
chmod +x BitChat-0.7.1-x86_64.AppImage
./BitChat-0.7.1-x86_64.AppImage
```

#### Flatpak (`Flathub`)

> [!NOTE]
> **Status:** Flatpak manifest and AppStream metainfo are configured and validated in [`packaging/linux/flatpak/`](packaging/linux/flatpak/) under `io.github.java_mx.bitchat`.

Flatpak runs BitChat in a least-privilege sandbox (`--share=network` and `--system-talk-name=org.bluez`; no `--filesystem=host` or `--filesystem=home`):

```bash
# Install prebuilt bundle from GitHub Releases:
flatpak install --user ./io.github.java_mx.bitchat.flatpak
flatpak run io.github.java_mx.bitchat

# Or build locally:
flatpak install flathub org.freedesktop.Platform//24.08 org.freedesktop.Sdk//24.08
flatpak-builder --user --install --force-clean --share=network build-dir packaging/linux/flatpak/io.github.java_mx.bitchat.yaml
flatpak run io.github.java_mx.bitchat
```

#### Snap (Secondary Target)

Snapcraft configuration is maintained in [`packaging/linux/snap/`](packaging/linux/snap/). Because the Canonical Snap Store marks `bluez` as a sensitive interface, strictly confined local snaps require manual interface connection:

```bash
cd packaging/linux/snap
snapcraft
sudo snap install bitchat_*.snap --dangerous
sudo snap connect bitchat:bluez
bitchat
```

#### Build from Source (Linux)

**Requirements:** Rust `1.85+`, `pkg-config`, BlueZ 5.43+, and D-Bus development headers (`libdbus-1-dev` / `dbus-devel`).

```bash
# 1. System dependencies
# Ubuntu / Debian:
sudo apt update && sudo apt install -y build-essential pkg-config git bluez dbus libdbus-1-dev
# Fedora:
sudo dnf install -y gcc pkg-config git bluez dbus-devel
# Arch Linux:
sudo pacman -S base-devel pkgconf git bluez bluez-utils dbus

# 2. Clone & build native Rust binary
git clone https://github.com/Java-Mx/bitchat-rustpy.git
cd bitchat-rustpy
cargo build --release -p bitchat-cli

# 3. Launch (or install into ~/.cargo/bin/bitchat)
./target/release/bitchat
# Optional: cargo install --path rust/bitchat-cli
```

#### Linux Bluetooth (BlueZ) & Firewall Notes

```bash
# Enable BlueZ daemon and add user to bluetooth group
sudo systemctl enable --now bluetooth
sudo usermod -aG bluetooth "$USER"    # Log out and back in to apply
rfkill list bluetooth && bluetoothctl power on

# Allow LAN mesh ports on local subnet (replace 192.168.1.0/24 with your subnet)
# ufw:
sudo ufw allow from 192.168.1.0/24 to any port 41234 proto udp comment 'BitChat LAN discovery'
sudo ufw allow from 192.168.1.0/24 to any port 41235 proto tcp comment 'BitChat LAN transport'

# firewalld:
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port protocol="udp" port="41234" accept'
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port protocol="tcp" port="41235" accept'
sudo firewall-cmd --reload
```

---

### macOS

BitChat `v0.7.1` provides a standalone Rust-only Apple Silicon (`arm64`) archive (`BitChat-0.7.1-macos-arm64.tar.gz`) and Homebrew formula (`packaging/macos/bitchat.rb`), supporting **LAN / Wi-Fi** and **Offline** transports with the full native Ratatui TUI.

> [!IMPORTANT]
> **macOS BLE Status in `v0.7.1`:** Native Rust CoreBluetooth Central and Peripheral bindings are **not yet implemented** in `v0.7.1`. LAN (UDP `41234` + TCP `41235`) and Offline modes work natively on macOS. See [`docs/platform/MACOS.md`](docs/platform/MACOS.md).

#### Prebuilt Archive (`arm64`)

```bash
tar -xzf BitChat-0.7.1-macos-arm64.tar.gz
./BitChat-0.7.1-macos-arm64/bitchat --version
./BitChat-0.7.1-macos-arm64/bitchat
```

#### Build from Source (macOS — Apple Silicon & Intel)

**Requirements:** macOS 12 Monterey+, Xcode Command Line Tools (`xcode-select --install`), Rust `1.85+`.

```bash
git clone https://github.com/Java-Mx/bitchat-rustpy.git
cd bitchat-rustpy
cargo build --release -p bitchat-cli
./target/release/bitchat
```

---

### Rustyard Store

BitChat is being listed on [Rustyard Store](https://rustyard.store/#apps) via the external [`rustyardorg/rustyard`](https://github.com/rustyardorg/rustyard) registry (*submission pending upstream review and merge*). Rustyard installs directly from BitChat's official GitHub Releases with SHA-256 verification:

- **Windows (`x86_64`):** `BitChat-*-windows-x64.exe`
- **Linux (`x86_64`):** `BitChat-*-x86_64.AppImage`
- **macOS (`aarch64` / Apple Silicon):** `BitChat-*-macos-arm64.tar.gz`

Once the upstream registry pull request is merged, you will be able to install BitChat with:

```bash
rustyard install bitchat
```

---

## Verify Installation

Verify that BitChat is discoverable on your `PATH`, runs natively without Python, and inspects your hardware capabilities:

```bash
bitchat --version
# Expected: bitchat 0.7.1

bitchat --help
# Displays CLI options (--tui, --cli, --configure, --startup, --repair-firewall, --uninstall)

bitchat --configure
# Runs native Rust hardware, BLE, LAN interface, and firewall diagnostics
```

To launch headless/scripted CLI mode instead of the interactive Ratatui TUI:
```bash
bitchat --cli
```

---

## Troubleshooting Installation

### 1. `winget` command not found
- **Cause:** The Windows Package Manager client is not installed or not on `PATH`.
- **Fix:** Install **App Installer** from the Microsoft Store or from [microsoft/winget-cli Releases](https://github.com/microsoft/winget-cli/releases).

### 2. Package not found (`Java-Mx.BitChat`)
- **Cause:** Your local WinGet index may be stale, or the `v0.7.1` WinGet PR ([#520565](https://github.com/microsoft/winget-pkgs/pull/520565)) is pending merge upstream.
- **Fix:** Run `winget source update`, or download `BitChat-0.7.1-windows-x64.exe` directly from [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases).

### 3. `bitchat` not recognized after installation
- **Cause:** Existing terminal windows keep their old `PATH` snapshot, or BitChat was run directly from a portable folder without registering `PATH`.
- **Fix:**
  - Close and reopen your terminal window, **or** open BitChat → press `F3` (Settings) → **About & Diagnostics** → toggle **Add BitChat to PATH** and click **Save** (works without Administrator privileges on Windows, Linux, and macOS).
  - Or refresh `PATH` in your current PowerShell session:
    ```powershell
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","User") + ";" + [System.Environment]::GetEnvironmentVariable("Path","Machine")
    ```

### 4. Windows SmartScreen Warning
- **Cause:** BitChat is an open-source project without a commercial EV Authenticode certificate, so Windows SmartScreen may show "Windows protected your PC / Unknown Publisher".
- **Fix:** Verify the installer's SHA-256 hash against `SHA256SUMS.txt` using `Get-FileHash .\BitChat-0.7.1-windows-x64.exe -Algorithm SHA256`, then click **More info → Run anyway**.

### 5. Firewall & Bluetooth Permissions
- **Cause:** Windows Defender Firewall blocked inbound UDP `41234` / TCP `41235` or Bluetooth is off.
- **Fix:** Turn Bluetooth **On** in Windows Settings → **Bluetooth & devices**, and run `bitchat --repair-firewall` (uses the opt-in elevated helper) or allow Private networks in Windows Defender Firewall.

---

## Commands & Keyboard Shortcuts

| Command | Usage | Description |
|---|---|---|
| `/name` | `/name <nick>` | Set nickname and announce to peers |
| `/transport` | `/transport bluetooth\|lan\|offline` | Switch active transport while preserving persistent device identity |
| `/scan` | `/scan` | Trigger active peer discovery |
| `/connect` | `/connect [addr\|nick]` | Connect to a peer, or list discovered peers |
| `/disconnect` | `/disconnect [addr]` | Disconnect peer(s) |
| `/online` | `/online` | List connected and discovered peers |
| `/dm` | `/dm <peer> <msg>` | Send Noise XX encrypted direct message |
| `@<peer>` | `@<peer> [msg]` | Send DM or switch conversation context |
| `/public` | `/public` | Return to `#public` broadcast channel |
| `/info` | `/info <peer>` | Show peer key fingerprint and session state |
| `/status` | `/status` | Transport, mesh, and security diagnostics |
| `/configure` | `/configure` | Run hardware, BLE, LAN, and firewall diagnostics |
| `/settings` | `/settings` | Open modal Settings (`F3`) |
| `/edit` | `/edit` | Open Theme / Appearance editor (`F2`) |
| `/peers` | `/peers` | Open Peer Management screen (`F4`) |
| `/telemetry` | `/telemetry` | Open System Telemetry screen (`F5`) |
| `/clear` | `/clear` | Clear chat log (`Ctrl+L`) |
| `/help` | `/help` | Show Help screen (`F1`) |
| `/exit` | `/exit` | Quit BitChat (`Ctrl+Q`) |

**Default Keyboard Shortcuts** (all mouse-clickable and remappable in Settings `F3` → Performance):

| Key | Action |
|---|---|
| `F1` | Help screen |
| `F2` | Theme & accent editor |
| `F3` | Modal Settings (8 categories, PATH toggle, keybinding editor) |
| `F4` | Peer Management screen |
| `F5` | System Telemetry screen |
| `F6` | Commands reference screen |
| `F7` | Connect / Switch Transport modal |
| `F8` | Home / Dashboard screen |
| `F9` | Open Chat screen |
| `Ctrl+L` | Clear chat |
| `Ctrl+Q` | Quit |
| `PageUp / PageDown` | Scroll chat history / lists |

---

## Features

| Feature | Status |
|---|---|
| 100% Native Rust standalone executable (zero Python runtime) | ✓ |
| Embedded Ratatui + Crossterm TUI with full mouse & keyboard support | ✓ |
| Theme-adaptable 25×3 pixel-art `BITCHAT` Home wordmark | ✓ |
| Midnight & Platinum Black themes + 5 accent palettes + compact density | ✓ |
| Modal 8-category Settings with keybinding editor & platform-aware PATH toggle | ✓ |
| BLE Central scanning (Windows WinRT & Linux BlueZ) | ✓ |
| BLE Peripheral / GATT advertising (WinRT & BlueZ) | ✓ (hardware/driver-dependent on Windows; not implemented on macOS) |
| BLE MTU fragmentation (35-byte overhead) & ATT PDU stream reassembly | ✓ |
| LAN UDP discovery (`41234`) & length-framed TCP transport (`41235`) | ✓ |
| Truthful `LanTransportPhase` state machine across core & TUI | ✓ |
| Runtime transport switching preserving persistent device identity | ✓ |
| Ed25519 identity & signatures (`ed25519-dalek`) | ✓ |
| X25519 key agreement (`x25519-dalek`) with low-order point rejection | ✓ |
| Noise XX handshake (`Noise_XX_25519_ChaChaPoly_SHA256`) + TOFU fail-closed | ✓ |
| ChaCha20-Poly1305 session AEAD (1024-entry replay window) + AES-256-GCM legacy path | ✓ |
| HKDF-SHA256 & PBKDF2-HMAC-SHA256 key derivation | ✓ |
| Multi-hop mesh routing (TTL 7), SHA-256 LRU deduplication, store-and-forward queue | ✓ |
| Hardened identity persistence (`~/.bitchat/identity.json`: POSIX `0600` / Windows owner DACL) | ✓ |
| Built-in cross-platform uninstaller (`bitchat --uninstall`) & opt-in firewall helper | ✓ |
| Ephemeral in-memory chat log (no SQLite / no disk message database) | ✓ |

---

## Measured Performance (`v0.7.1`)

Binary size and CLI latency below were measured directly on `v0.7.1` (`rustc 1.99.1`, Windows 11 AMD64, Intel Core i7-1250U, Cargo `--release`), alongside the reproducible core protocol microbenchmarks (`cargo run --release -p bitchat-core --example bench_v070`). Full dataset: [`website/assets/data/benchmarks-v0.7.1.json`](website/assets/data/benchmarks-v0.7.1.json) · Methodology: [`docs/release/V0.7.0-PERFORMANCE-METHODOLOGY.md`](docs/release/V0.7.0-PERFORMANCE-METHODOLOGY.md) · Interactive view: [Performance Dashboard](https://java-mx.github.io/bitchat-rustpy/performance.html).

| Metric | `v0.7.1` Native Rust (Measured) | Historical Baseline (`v0.3.3` Python) |
|---|---:|---:|
| **Windows Executable / Bundle Size** | **`5.58 MB`** (`bitchat.exe` incl. `rustls` Update Center; `4.10 MB` `.exe` installer; `0` Python DLLs) | `17.76 MB` (`BitChat-0.3.3-windows-x64.exe` PyInstaller bundle) |
| **Cold CLI Startup (`--help` / `--version`, 15 runs median)** | **`82.03 ms`** / **`99.96 ms`** (`67.31 ms` / `70.61 ms` min) | ~`600–1,200 ms` (CPython + PyInstaller unpack; not directly re-measured on this host) |
| **Peak Working Set RAM (`--configure`)** | **`13.12 MB`** (`13,754,368` B) | Higher (CPython interpreter + Textual; not directly re-measured on this host) |
| **Packet Decode (256 B wire packet)** | **`0.19 µs`** (`5,211,998 ops/s`) | — |
| **Packet Encode (256 B wire packet)** | **`0.43 µs`** (`2,313,904 ops/s`) | — |
| **Noise XX 3-Message Handshake** | **`602.38 µs`** (`1,660 handshakes/s`) | — |
| **Noise AEAD Roundtrip (220 B ChaCha20-Poly1305)** | **`9.12 µs`** (`109,706 ops/s`, `23.02 MB/s`) | — |
| **Full Inbound Encrypted DM Pipeline (220 B)** | **`10.14 µs`** (`98,657 msgs/s`) | — |
| **BLE Fragment + Reassemble (2 KB, MTU 247)** | **`10.84 µs`** (`92,289 ops/s`) | — |
| **SHA-256 LRU Deduplication** | **`0.81 µs`** (`1,233,395 ops/s`) | — |
| **LAN TCP `StreamFramer` (20 × 256 B batch)** | **`1.97 µs`** (`10,151,125 frames/s`) | — |
| **LAN Loopback Unicast (1,000 × 256 B TCP)** | **`32,394 frames/s`** (`7.91 MB/s`, `1000/1000` verified) | — |
| **LAN Loopback Broadcast (2 peers × 256 B TCP)** | **`43,701 deliveries/s`** (`10.67 MB/s`, `991/991` verified) | — |

---

## Architecture

```mermaid
graph TD
    A[bitchat-cli Entry Point] --> B[bitchat-tui — Ratatui + Crossterm TUI]
    A --> C[Headless CLI Mode — --cli / --configure / --uninstall]
    B --> D[bitchat-core — AsyncSessionRuntime]
    C --> D
    D --> E[Mesh Router · Deduplicator · Store & Forward]
    E --> F[Wire Protocol · Framing · Fragmentation / ATT Reassembly]
    F --> G{Native Rust Transport}
    G --> H[BLE — Windows WinRT / Linux BlueZ D-Bus]
    G --> I[LAN — Tokio UDP Discovery + Framed TCP]
    G --> J[Offline Mode]
    D --> K[Cryptography — Noise XX · Ed25519 · X25519 · ChaCha20-Poly1305]
```

| Workspace Crate | Path | Responsibilities |
|---|---|---|
| **`bitchat-cli`** | [`rust/bitchat-cli/`](rust/bitchat-cli/) | Primary standalone `bitchat` binary: CLI flags (`--tui`, `--cli`, `--version`, `--help`, `--configure`, `--startup`, `--repair-firewall`, `--uninstall`), launches embedded Ratatui TUI by default |
| **`bitchat-tui`** | [`rust/bitchat-tui/`](rust/bitchat-tui/) | Native Rust terminal UI (Ratatui + Crossterm): Home (pixel wordmark), Chat, Peer Sidebar, Peers, modal 8-category Settings, Commands, Help, Telemetry, Theme Editor, Connection & BLE Error dialogs, unified buttons, mouse + keyboard hit-testing |
| **`bitchat-core`** | [`rust/bitchat-core/`](rust/bitchat-core/) | Authoritative native engine: wire protocol codec, fragmentation/reassembly, Noise XX (`ChaCha20-Poly1305`), Ed25519/X25519/HKDF/PBKDF2/AES-GCM, mesh routing, deduplication, rate limiting, `AsyncSessionRuntime`, WinRT/BlueZ BLE, Tokio LAN (`LanTransportPhase`), hardened identity/config storage, PATH integration, startup & uninstaller |
| **`bitchat-fw-helper`** | [`rust/bitchat-fw-helper/`](rust/bitchat-fw-helper/) | Windows-only opt-in UAC firewall helper binary (`requireAdministrator` manifest), strictly separated from unelevated `bitchat.exe` and excluded from MSIX packages |

---

## Transports

### Bluetooth Low Energy

- **Central** — scans for peers advertising the BitChat GATT service UUID (`F47B5E2D-4A9E-4C5A-9B3F-8E1D2C3A4B5C`)
- **Peripheral / GATT server** — advertises and accepts inbound connections on Characteristic UUID (`A1B2C3D4-E5F6-4A5B-8C9D-0E1F2A3B4C5D`)
- **Fragmentation & ATT Reassembly** — accounts for the full 35-byte `FragmentHeader` overhead and reassembles split ATT notification/write PDUs before wire decoding
- **Per-Peer Unicast Routing & Security** — routes outbound notifications only to the intended subscribed peer and rejects unauthenticated GATT reads
- **Platform note:** GATT peripheral advertising requires driver and adapter support. On Windows hosts where WinRT rejects third-party GATT hosting (Status 3), BitChat surfaces a clean fallback dialog while keeping BLE Central scanning operational.

### LAN / Wi-Fi

- **UDP discovery** (default port `41234`) — zero-config JSON broadcast beacons (`DiscoveryPacket`), rate-limited, 30 s peer TTL
- **Framed TCP** (default port `41235`) — 8-byte length-prefix framing (`BC\x01\x00` magic + 4-byte big-endian length), 64 KB frame limit
- **Typed Lifecycle (`LanTransportPhase`)** — accurately distinguishes `Disabled`, `Stopped`, `Starting`, `Listening`, `DiscoveryOnly`, `Connected`, and `Error` across core telemetry and UI indicators
- Supports up to 32 concurrent peer connections

### Runtime Switching

Switch transport at any time via `/transport lan`, `/transport bluetooth`, or `/transport offline` (or press `F7` for the Connection modal). Switching tears down active connections and ephemeral `NoiseSession` handshakes while **preserving your persistent device identity** (`peer_id` and 64-character SHA-256 fingerprint in `~/.bitchat/identity.json`).

---

## Cryptography

```
Ed25519 keypair  ──── persistent identity & packet signatures
     │
     ▼
Noise XX  (Noise_XX_25519_ChaChaPoly_SHA256)
  ├── X25519             ephemeral + static key agreement (low-order points rejected)
  ├── SHA-256            Noise transcript hash & chaining key
  ├── HKDF-SHA256        per-step key derivation
  ├── ChaCha20-Poly1305  session AEAD (1024-entry replay window, empty-payload AEAD verified)
  └── TOFU Pinning       fail-closed peer static-key verification before session promotion

Legacy / channel encryption
  ├── AES-256-GCM        direct-message legacy compatibility path
  └── PBKDF2-HMAC-SHA256 channel key derivation
```

All key material is generated locally in Rust and zeroized on drop (`zeroize`). No key escrow and no third-party servers.
Identity persists to `~/.bitchat/identity.json` (mode `0600` on POSIX; owner-only Win32 DACL on Windows). This provides OS-level access control, not passphrase encryption of the key file.

> See [`docs/security/CRYPTOGRAPHY.md`](docs/security/CRYPTOGRAPHY.md) and [`docs/security/NOISE.md`](docs/security/NOISE.md) for complete protocol details.

---

## Platform Support

| Platform | Distribution | BLE Central | BLE Peripheral | LAN | Notes |
|---|:---:|:---:|:---:|:---:|---|
| **Windows 10 / 11 (`x64`)** | `.exe` / WinGet / `.msix` / Cargo | ✓ (WinRT) | Hardware/driver dependent | ✓ (Tokio) | Native Rust WinRT stack; single-host hardware probe verified |
| **Linux (`x86_64`, BlueZ)** | `.deb` / `AppImage` / `.flatpak` / Cargo | ✓ (BlueZ D-Bus) | ✓ (BlueZ D-Bus) | ✓ (Tokio) | Requires `bluez` + `dbus` daemon; standard user in `bluetooth` group |
| **macOS 12+ (`arm64` / Intel)** | `arm64` `.tar.gz` / Homebrew / Cargo | ❌ Not implemented | ❌ Not implemented | ✓ (Tokio) | LAN & Offline supported; native Rust CoreBluetooth planned for a future release |

**Verification status:** All local Rust workspace tests (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`), single-host Windows 11 WinRT probes, `cargo audit`, and packaging/website validation suites pass. Cross-platform GitHub Actions CI builds verify Linux/macOS/Windows packaging, while **physical two-device over-the-air BLE/LAN interoperability remains untested** and explicitly documented in [`docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md`](docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md).

---

## Troubleshooting

### Build & Environment (Rust / PATH)

#### `cargo` not found when building from source
- Install Rust `1.85+` from [rustup.rs](https://rustup.rs/), restart your terminal, and verify `rustc --version` and `cargo --version`.
- On Linux, ensure `libdbus-1-dev` (Debian/Ubuntu) or `dbus-devel` (Fedora) and `pkg-config` are installed for BlueZ D-Bus bindings.
- On Windows, ensure the Visual Studio C++ Build Tools workload is installed for the MSVC linker.

#### `bitchat` command not found on `PATH`
- Launch `bitchat` directly once (e.g., `.\target\release\bitchat.exe` or from your install folder), press **`F3`** (Settings) → **About & Diagnostics**, enable **Add BitChat to PATH**, and click **Save**, then open a new terminal.
- On Windows MSIX installs, Windows automatically manages the `bitchat.exe` App Execution Alias (Settings displays this status as read-only).

---

### Windows — Bluetooth & Firewall

#### Bluetooth adapter unavailable
1. Open **Settings → Bluetooth & devices** and turn Bluetooth **On**.
2. Check Device Manager for adapter warnings and confirm Airplane Mode is off.
3. Verify the **Bluetooth Support Service** is running in `services.msc`.

#### GATT service advertising failed with status 3
Windows reports `IsPeripheralRoleSupported = True` on some adapters (such as Intel Wi-Fi 6E AX211, USB VID `8087` / PID `0033`), yet the Windows Bluetooth stack aborts `GattServiceProvider.StartAdvertising()` with Status 3 (`Aborted`).

BitChat detects this automatically and displays the BLE fallback modal:
- **Retry Adapter** — re-checks capabilities and retries BLE startup
- **Continue with LAN** — switches cleanly to LAN / Wi-Fi transport
- **Continue Offline** — stays in Offline mode

BLE Central scanning remains operational regardless of GATT peripheral failure.

#### Windows Firewall blocking LAN
Run the opt-in firewall helper (`bitchat --repair-firewall`) or allow inbound UDP `41234` and TCP `41235` on your Private network profile:
```powershell
netsh advfirewall firewall add rule name="BitChat UDP" protocol=UDP dir=in localport=41234 action=allow profile=private
netsh advfirewall firewall add rule name="BitChat TCP" protocol=TCP dir=in localport=41235 action=allow profile=private
```

---

### Linux — Bluetooth & Firewall

- **BlueZ not running:** `sudo systemctl enable --now bluetooth && systemctl status bluetooth`
- **Permission denied:** `sudo usermod -aG bluetooth "$USER"` (log out and back in)
- **Soft-blocked adapter:** `rfkill unblock bluetooth && bluetoothctl power on`
- **Firewall blocking LAN:** Allow UDP `41234` and TCP `41235` from your local subnet in `ufw` or `firewalld`.

---

### LAN — Peer Discovery & Connectivity

- **Peer not discovered:** Ensure both nodes are on the same subnet, router **AP/client isolation** is disabled, VPN virtual adapters aren't intercepting broadcast traffic, and ports UDP `41234` / TCP `41235` are open. Run `/scan` to trigger discovery.
- **TCP connection refused:** Confirm the remote peer has LAN transport active (`/status`) and inbound TCP `41235` is permitted, or connect explicitly with `/connect <ip>:41235`.
- **Peers expire after 30 s:** Peers without UDP beacons for 30 s are pruned automatically; run `/scan` or wait for the next beacon.

---

## Project Structure

```
Cargo.toml                     Rust workspace root (authoritative version: 0.7.1)
Cargo.lock                     Pinned Rust workspace dependency lockfile

rust/
├── bitchat-core/              Authoritative Rust engine: protocol, crypto, Noise XX,
│   ├── src/                   BLE (WinRT/BlueZ), LAN (Tokio), mesh, storage, PATH, diagnostics
│   ├── examples/bench_v070.rs Reproducible --release performance benchmark harness
│   └── tests/                 Noise oracle, BLE/Noise integration, LAN state accuracy, E2E
├── bitchat-tui/               Native Rust Ratatui + Crossterm TUI (screens, widgets, themes, mouse/keys)
├── bitchat-cli/               Standalone `bitchat` binary entry point (--tui, --cli, --configure, --uninstall)
└── bitchat-fw-helper/         Windows opt-in UAC LAN firewall helper

packaging/
├── windows/                   Inno Setup (.iss), MSIX (build_msix.py), assets, WinGet singleton
├── linux/                     .deb, AppImage, Flatpak, RPM spec, Arch PKGBUILD, Snap, hicolor icons
└── macos/                     Standalone arm64 archive builder & Homebrew formula (bitchat.rb)

manifests/                     Official Microsoft WinGet multi-file manifests (Java-Mx.BitChat 0.7.1)
website-src/                   React/Vite + Liquid Glass + Instrument Dials build source
website/                       Published GitHub Pages static site (incl. performance.html & benchmarks JSON)
scripts/                       Version-consistency validator (check_versions.py) & diagnostics scripts
tests/unit/                    Packaging, website, MSIX, and version-consistency validation suites
docs/                          Architecture, protocol, security, platform guides & v0.7.1 release reports
```

---

## Uninstallation

BitChat includes a built-in native Rust uninstaller that cleans up binaries, shortcuts, startup registration, and BitChat-managed `PATH` entries:

```bash
# Preview what will be removed without modifying the system
bitchat --uninstall --dry-run

# Uninstall application binaries & launchers (preserves ~/.bitchat identity & config)
bitchat --uninstall

# Complete removal: uninstall application AND delete ~/.bitchat user data & keys
bitchat --uninstall --remove-user-data --yes
```

See [`docs/UNINSTALLATION.md`](docs/UNINSTALLATION.md) for full Windows (`.exe`, WinGet, `.msix`), Linux (`.deb`, `AppImage`, `Flatpak`), and macOS removal steps.

---

## Development

```bash
# Build and run the native Rust TUI in debug or release mode
cargo run -p bitchat-cli
cargo build --release -p bitchat-cli

# Formatting, strict Clippy lints, and full Rust workspace test suite
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace

# Run reproducible release-mode performance benchmarks
cargo run --release -p bitchat-core --example bench_v070

# Optional: run repository version-consistency & packaging/website validation suites
python scripts/check_versions.py --check-runtime
python -m pytest -q tests/unit/
```

---

## Documentation, Support & Legal

- **Documentation Index:** [`docs/INDEX.md`](docs/INDEX.md)
- **Support & Troubleshooting:** [`SUPPORT.md`](SUPPORT.md)
- **Rust Migration Roadmap:** [`docs/ROADMAP.md`](docs/ROADMAP.md)
- **`v0.7.1` Update Center, CLI Overhaul, Security Audit & Acceptance Reports:**
  - [`docs/release/V0.7.1-RELEASE-NOTES.md`](docs/release/V0.7.1-RELEASE-NOTES.md)
  - [`docs/release/V0.7.1-BASELINE-AUDIT.md`](docs/release/V0.7.1-BASELINE-AUDIT.md)
  - [`docs/audits/V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md`](docs/audits/V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md)
  - [`docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md`](docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md)
- **`v0.7.0` Stable Release, Python Retirement, Performance & Acceptance Reports (Historical):**
  - [`docs/release/V0.7.0-RELEASE-NOTES.md`](docs/release/V0.7.0-RELEASE-NOTES.md)
  - [`docs/release/V0.7.0-PYTHON-RETIREMENT-REPORT.md`](docs/release/V0.7.0-PYTHON-RETIREMENT-REPORT.md)
  - [`docs/release/V0.7.0-PERFORMANCE-METHODOLOGY.md`](docs/release/V0.7.0-PERFORMANCE-METHODOLOGY.md)
  - [`docs/release/V0.7.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](docs/release/V0.7.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md)
  - [`docs/release/V0.7.0-RELEASE-ACCEPTANCE-REPORT.md`](docs/release/V0.7.0-RELEASE-ACCEPTANCE-REPORT.md)
- **Historical Release Reports:** [`v0.6.0`](docs/release/V0.6.0-RELEASE-NOTES.md) · [`v0.5.1`](docs/release/V0.5.1-RELEASE-NOTES.md) · [`v0.5.0`](docs/release/V0.5.0-RELEASE-NOTES.md) · [`v0.4.2`](docs/release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) · [`v0.4.1`](docs/release/V0.4.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) · [`v0.4.0`](docs/release/V0.4.0-RELEASE-NOTES.md) · [`CHANGELOG.md`](CHANGELOG.md)
- **LAN Diagnostics:** [`scripts/diagnostics/windows-lan.ps1`](scripts/diagnostics/windows-lan.ps1) and [`docs/diagnostics/LAN-PACKET-CAPTURE-GUIDE.md`](docs/diagnostics/LAN-PACKET-CAPTURE-GUIDE.md)
- **Security Policy & Vulnerability Reporting:** [`SECURITY.md`](SECURITY.md) and [`docs/security/THREAT_MODEL.md`](docs/security/THREAT_MODEL.md)
- **Privacy Policy & Data Handling:** [`PRIVACY_POLICY.md`](PRIVACY_POLICY.md) *(Draft)* and [`docs/security/DATA_HANDLING.md`](docs/security/DATA_HANDLING.md)
- **Terms of Use:** [`TERMS_OF_USE.md`](TERMS_OF_USE.md) *(Draft)*
- **Contributing & Code of Conduct:** [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)

> **Security Notice:** This project has not undergone a formal independent third-party security audit. Do not use for life-safety or critical high-threat communications.

---

## Architecture & Reference Lineage

BitChat `v0.7.0` completes the transition from its original Python/Textual and PyO3 hybrid heritage (`bitchat-rustpy`) to a **100% native Rust application** (`rust/bitchat-core`, `rust/bitchat-tui`, `rust/bitchat-cli`, and `rust/bitchat-fw-helper`) with zero Python production runtime dependencies. The repository retains its established GitHub slug (`Java-Mx/bitchat-rustpy`) and wire-protocol compatibility with the BitChat mesh protocol while delivering the entire TUI, cryptography, Noise XX session engine, BLE (WinRT/BlueZ), LAN (Tokio), mesh router, storage, and platform lifecycle natively in Rust. See [`docs/ROADMAP.md`](docs/ROADMAP.md) and [`docs/protocol/COMPATIBILITY.md`](docs/protocol/COMPATIBILITY.md).

---

## License

[MIT](LICENSE)
