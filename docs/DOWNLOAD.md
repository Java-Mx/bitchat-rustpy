# Download BitChat for Windows (x64)

<p align="center">
  <img src="download/assets/bitchat-wordmark-dark.png" alt="BitChat" width="280" />
</p>

## Official Windows Release Package

| Field | Value |
|---|---|
| **Application** | BitChat (`Java-Mx.BitChat`) |
| **Version** | `0.3.5` |
| **Publisher** | `Java-Mx` |
| **Platform / Architecture** | Windows 10 (1809+) & Windows 11 (`x64`) |
| **Installer Filename** | `BitChat-0.3.5-windows-x64.exe` |
| **Installer File Size** | `17.87 MB` (`18,739,993` bytes) |
| **Release Date** | `2026-11-29` |
| **SHA-256 Checksum** | `6B13585BDBC59F9C09F31E36BD59EC85C7876F2FA4B980F4C0AF2EE222298230` |
| **Digital Signature Status** | NotSigned — No commercial code-signing certificate configured yet. Do not treat as a Microsoft-verified publisher until a real certificate signature is verified. Always verify the SHA-256 checksum below. |
| **Official Download URL** | [https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.3.5/BitChat-0.3.5-windows-x64.exe](https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.3.5/BitChat-0.3.5-windows-x64.exe) |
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
- **Dependencies:** None (Python 3 runtime, Rust `bitchat._bitchat_core` native extension, Textual TUI, Bleak WinRT stack, and Cryptography are fully bundled).

---

## All Official `v0.3.5` Release Assets & SHA-256 Checksums

All official release artifacts are available on the [Official GitHub Release (`v0.3.5`)](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.3.5):

| Platform / Format | Asset Filename | SHA-256 Checksum |
|---|---|---|
| **Windows x64 Installer** | `BitChat-0.3.5-windows-x64.exe` | `6B13585BDBC59F9C09F31E36BD59EC85C7876F2FA4B980F4C0AF2EE222298230` |
| **Linux Debian/Ubuntu (`amd64`)** | `bitchat_0.3.5_amd64.deb` | `02A17DCC8D9A9D15EA4F28ED56A41C46E16B6922B43FC754E3AD3DFD6E9E781D` |
| **Linux AppImage (`x86_64`)** | `BitChat-0.3.5-x86_64.AppImage` | `92F14BB0E0EB74FC5D64797DD0823D1E9FF17FEC3C15294D00224FD857578607` |
| **Windows Wheel (`cp312-abi3`)** | `bitchat-0.3.5-cp312-abi3-win_amd64.whl` | `B3D45B3AE149D8C063560E713A5C7A4E518A0BDE4F49E7A635520DAD34390D5D` |
| **Linux Wheel (`cp312-abi3`)** | `bitchat-0.3.5-cp312-abi3-linux_x86_64.whl` | `A289BB0B884D89E682C168A8F70C12F6A5505AEE619D5B19D65BF8088264684A` |
| **macOS Apple Silicon Wheel (`cp312-abi3`)** | `bitchat-0.3.5-cp312-abi3-macosx_11_0_arm64.whl` | `9487D050122CA885CB86F063F40FD99668DB42C389B7CCA6754C6A2DBC438DC5` |
| **Source Archive (`sdist`)** | `bitchat-0.3.5.tar.gz` | `CB15A7644A5684738C7FA1A6B6D25C473E814467ECA6E427A4C5C6DF365D364A` |

---

## Checksum & Signature Verification

After downloading `BitChat-0.3.5-windows-x64.exe`, verify its integrity in PowerShell before running Setup:

```powershell
# 1. Verify SHA-256 Checksum
Get-FileHash .\BitChat-0.3.5-windows-x64.exe -Algorithm SHA256
# Expected: 6B13585BDBC59F9C09F31E36BD59EC85C7876F2FA4B980F4C0AF2EE222298230

# 2. Inspect Authenticode Signature
Get-AuthenticodeSignature .\BitChat-0.3.5-windows-x64.exe | Format-List *
```

---

## Installation, Startup, Upgrade & Uninstallation

### Interactive Setup Wizard
Run `BitChat-0.3.5-windows-x64.exe` to step through the 7-screen setup wizard:
1. **Welcome** — BitChat branding, version `0.3.5`, and publisher (`Java-Mx`).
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
