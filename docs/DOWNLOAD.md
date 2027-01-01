# Download BitChat for Windows (x64)

<p align="center">
  <img src="download/assets/bitchat-wordmark-dark.png" alt="BitChat" width="280" />
</p>

## Official Windows Release Package

| Field | Value |
|---|---|
| **Application** | BitChat (`Java-Mx.BitChat`) |
| **Version** | `0.7.1` |
| **Publisher** | `Java-Mx` |
| **Platform / Architecture** | Windows 10 (1809+) & Windows 11 (`x64`) |
| **Installer Filename** | `BitChat-0.7.1-windows-x64.exe` |
| **Installer File Size** | 4.10 MB (4,300,620 bytes) |
| **Release Date** | `2026-12-29` |
| **SHA-256 Checksum** | `32EFDA7AE7308CC795871CD08C90DAD3D9A0021DD8A9D6D8EAF430429B487454` |
| **Digital Signature Status** | NotSigned — No commercial code-signing certificate configured yet. Do not treat as a Microsoft-verified publisher until a real certificate signature is verified. Always verify the SHA-256 checksum below. |
| **Official Download URL** | [https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-windows-x64.exe](https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.7.1/BitChat-0.7.1-windows-x64.exe) |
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

## All Official `v0.7.1` Release Assets & SHA-256 Checksums

All official release artifacts are available on the [Official GitHub Release (`v0.7.1`)](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.7.1):

| Platform / Format | Asset Filename | SHA-256 Checksum |
|---|---|---|
| **Windows x64 Installer** | `BitChat-0.7.1-windows-x64.exe` | `32EFDA7AE7308CC795871CD08C90DAD3D9A0021DD8A9D6D8EAF430429B487454` |
| **Windows x64 MSIX** | `BitChat-0.7.1-windows-x64.msix` | `1D6A91BB653D558AEB7753CE761EF3340A410D5C1B8F0A3D0B68AD40950B410E` |
| **Linux Debian/Ubuntu (`amd64`)** | `bitchat_0.7.1_amd64.deb` | `9313B502F477EB3C57DCFEE42D7D7F067EB30B0AAE232A8C7BC414241C99F393` |
| **Linux AppImage (`x86_64`)** | `BitChat-0.7.1-x86_64.AppImage` | `FAFE6671B26718D5D2F851E19D4F13C9CAE6AB1889BC7C1C2BC195E07029EB22` |
| **Linux Flatpak (`x86_64`)** | `io.github.java_mx.bitchat.flatpak` | `BB0F6FD57F1FE48153A85C9128E7E886A1C201643682321C37ABCA0366272AB2` |
| **macOS Apple Silicon (`arm64`)** | `BitChat-0.7.1-macos-arm64.tar.gz` | `71C7C2260D3EA51170E99C6D2395B2B967794167CBE108FB7CD6B8E5ABD9B517` |

> **Additional Distribution Channel — Rustyard Store:** BitChat has been submitted to the official [Rustyard Store](https://rustyard.store/#apps) external registry (`rustyardorg/rustyard`). Rustyard installs directly from the official GitHub Release assets above (`BitChat-*-windows-x64.exe`, `BitChat-*-x86_64.AppImage`, and `BitChat-*-macos-arm64.tar.gz`) with SHA-256 verification. Once the upstream listing PR merges, BitChat will also be installable via `rustyard install bitchat`.

---

## Checksum & Signature Verification

After downloading `BitChat-0.7.1-windows-x64.exe`, verify its integrity in PowerShell before running Setup:

```powershell
# 1. Verify SHA-256 Checksum
Get-FileHash .\BitChat-0.7.1-windows-x64.exe -Algorithm SHA256
# Expected: 32EFDA7AE7308CC795871CD08C90DAD3D9A0021DD8A9D6D8EAF430429B487454

# 2. Inspect Authenticode Signature
Get-AuthenticodeSignature .\BitChat-0.7.1-windows-x64.exe | Format-List *
```

---

## Installation, Startup, Upgrade & Uninstallation

### Interactive Setup Wizard
Run `BitChat-0.7.1-windows-x64.exe` to step through the 7-screen setup wizard:
1. **Welcome** — BitChat branding, version `0.7.1`, and publisher (`Java-Mx`).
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
