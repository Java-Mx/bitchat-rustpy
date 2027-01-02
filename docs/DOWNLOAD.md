# Download BitChat for Windows (x64)

<p align="center">
  <img src="download/assets/bitchat-wordmark-dark.png" alt="BitChat" width="280" />
</p>

## Official Windows Release Package

| Field | Value |
|---|---|
| **Application** | BitChat (`Java-Mx.BitChat`) |
| **Version** | `0.7.2` |
| **Publisher** | `Java-Mx` |
| **Platform / Architecture** | Windows 10 (1809+) & Windows 11 (`x64`) |
| **Installer Filename** | `BitChat-0.7.2-windows-x64.exe` |
| **Portable Archive Filename** | `BitChat-0.7.2-windows-x64.zip` |
| **Installer File Size** | 4.12 MB (4,318,919 bytes) |
| **Release Date** | `2027-01-01` |
| **SHA-256 Checksum** | `5670B71975143C3E81165E4DBB6C6DB6325D1DC7269DF49B52825CC2CF412C35` |
| **Digital Signature Status** | NotSigned — No commercial code-signing certificate configured yet. GitHub SLSA build-provenance attestations (`actions/attest-build-provenance@v4`) and `SHA256SUMS.txt` are published with every release. Always verify the SHA-256 checksum below. |
| **Official Download URL** | [https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.2/BitChat-0.7.2-windows-x64.exe](https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.2/BitChat-0.7.2-windows-x64.exe) |
| **All Releases** | [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases) |

---

## Legal Notices & Pre-Download Review

Before downloading or installing BitChat, please review:

1. **[BitChat Terms of Use](../TERMS_OF_USE.md)** *(Draft — pending publisher/legal review)*
2. **[BitChat Privacy Policy](../PRIVACY_POLICY.md)** *(Draft — audited zero-telemetry, no accounts, local-only identity keys)*
3. **[MIT License](../LICENSE)** and **[Security Policy](../SECURITY.md)**

> **Privacy Commitment:** No personal information, email address, account creation, tracking, or marketing consent is required to download or use BitChat. Acknowledging the Privacy Policy during download or installation is informational only and never authorizes optional data collection.

---

## System Requirements

- **Operating System:** Windows 10 version 1809 (build 17763) or later, or Windows 11 (x64).
- **Hardware / Network:** Bluetooth 4.0+ Low Energy (BLE) adapter with Windows WinRT support, and/or Wi-Fi or Ethernet Local Area Network (LAN).
- **Disk Space:** At least 80 MB of free disk space.
- **Permissions:** Standard user account (installs to `%LOCALAPPDATA%\Programs\BitChat` by default; no Administrator privileges required).
- **Dependencies:** None — 100% standalone native Rust executable (`bitchat.exe` with embedded Ratatui TUI, built-in Update Center, upgraded CLI, Tokio LAN, and WinRT BLE; zero Python runtime required).

---

## All Official `v0.7.2` Release Assets & SHA-256 Checksums

All official release artifacts are available on the [Official GitHub Release (`v0.7.2`)](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.2):

| Platform / Format | Asset Filename | SHA-256 Checksum |
|---|---|---|
| **Windows x64 Installer** | `BitChat-0.7.2-windows-x64.exe` | `5670B71975143C3E81165E4DBB6C6DB6325D1DC7269DF49B52825CC2CF412C35` |
| **Windows x64 Portable ZIP** | `BitChat-0.7.2-windows-x64.zip` | `FCA2584F82984AAA9993CC6F0C5CB68471F3A3AB276EAC273008A65081792D9C` |
| **Windows x64 MSIX** | `BitChat-0.7.2-windows-x64.msix` | `3F14BFB33F0A856F72DFA9783051E54D923C2C1D8460F2DDE3D57EE5EFCDF264` |
| **Linux Debian/Ubuntu (`amd64`)** | `bitchat_0.7.2_amd64.deb` | `8C07463A8BD97C601A8B66D3D208E37D49492C63A06BA57D7E75AF3A138BCE31` |
| **Linux ELF Type 2 AppImage (`x86_64`)** | `BitChat-0.7.2-x86_64.AppImage` | `BCF26728F15BD0CBD03BE209A23312F70DC694EF970D239E26D53206F60C58C9` |
| **Linux Flatpak (`x86_64`)** | `io.github.java_mx.bitchat.flatpak` | `0C9C75A7E2F83BD681749752D51DF87FE1E3F0CD5C1856BA27CBCC2E56E1EA40` |
| **macOS Apple Silicon (`arm64`)** | `BitChat-0.7.2-macos-arm64.tar.gz` | `2490E4055B97C70E8B795E6288A60EA4DA33B591F69FD5C69F3F84EEC09B348E` |

> **Additional Distribution Channel — Rustyard Store (Officially Listed · Verified Build):** BitChat is officially listed on the [Rustyard Store](https://rustyard.store/apps/bitchat/) (`rustyard install bitchat`, merged in [`rustyardorg/rustyard#947`](https://github.com/rustyardorg/rustyard/pull/947)). Rustyard installs directly from official GitHub Release assets (`BitChat-*-windows-x64.zip`, `BitChat-*-x86_64.AppImage`, and `BitChat-*-macos-arm64.tar.gz`) with publisher SHA-256 verification and GitHub SLSA build-provenance attestations. BitChat itself is a 100% native Rust application; supporting website, documentation, and release tooling are maintained in the same repository.

---

## Checksum & Provenance Verification

After downloading `BitChat-0.7.2-windows-x64.exe` (or `BitChat-0.7.2-windows-x64.zip`), verify its integrity in PowerShell before running:

```powershell
# 1. Verify SHA-256 Checksum against SHA256SUMS.txt
Get-FileHash .\BitChat-0.7.2-windows-x64.exe -Algorithm SHA256
Get-Content .\BitChat-0.7.2-windows-x64.exe.sha256

# 2. Verify GitHub SLSA Build Provenance (requires GitHub CLI `gh`)
gh attestation verify .\BitChat-0.7.2-windows-x64.exe --repo Java-Mx/bitchat-rustpy
```

---

## Installation, Startup, Upgrade & Uninstallation

### Interactive Setup Wizard
Run `BitChat-0.7.2-windows-x64.exe` to step through the 7-screen setup wizard:
1. **Welcome** — BitChat branding, version `0.7.2`, and publisher (`Java-Mx`).
2. **Terms of Use** — Scrollable Terms of Use with required acceptance checkbox.
3. **Privacy Policy** — Scrollable Privacy Policy with required acknowledgment checkbox.
4. **Installation Location** — Defaults to `%LOCALAPPDATA%\Programs\BitChat` with permission, disk-space, and conflict validation.
5. **Installation Options** — Configure Desktop shortcut (enabled), Start Menu shortcut (enabled), user `PATH` integration (enabled), Launch after installation (enabled), Start with Windows after sign-in (disabled by default), and Windows Installed Apps uninstaller entry (enabled).
6. **Installation Progress** — Real-time extraction progress and automatic rollback on interruption.
7. **Completion** — Summary of installed version, path, `PATH` status, startup configuration, and immediate launch option.

### Command-Line & WinGet Usage
```powershell
# Launch interactive TUI
bitchat --tui

# Launch headless CLI mode
bitchat --cli

# Inspect version, help, and hardware diagnostics
bitchat --version
bitchat --help
bitchat --configure

# Check or toggle per-user Windows sign-in startup
bitchat --startup status
bitchat --startup enable
bitchat --startup disable

# Preview or run uninstallation (see docs/UNINSTALLATION.md)
bitchat --uninstall --dry-run
bitchat --uninstall
bitchat --uninstall --remove-user-data --yes
```

### Troubleshooting
- **`bitchat` command not recognized:** Reopen your PowerShell or Command Prompt window after installation so the updated user `PATH` environment variable is loaded.
- **Uninstalling completely:** See [`docs/UNINSTALLATION.md`](UNINSTALLATION.md) for normal vs. complete removal (`--remove-user-data`).
- **Windows Defender SmartScreen:** See [`docs/platform/WINDOWS.md`](platform/WINDOWS.md) for the distinction between Authenticode signature validity, publisher identity, and SmartScreen download reputation. Never disable Windows Defender or SmartScreen; always verify the SHA-256 checksum above.
