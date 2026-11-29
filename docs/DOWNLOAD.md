# Download BitChat (`v0.4.0`)

<p align="center">
  <img src="download/assets/bitchat-wordmark-dark.png" alt="BitChat" width="280" />
</p>

## Official Release Summary (`v0.4.0`)

| Field | Value |
|---|---|
| **Application** | BitChat RustPy (`Java-Mx.BitChat`) |
| **Version** | `0.4.0` |
| **Publisher** | `Java-Mx` |
| **WinGet Identifier / Moniker** | `Java-Mx.BitChat` / `bitchat-rustpy` (`v0.3.5` live in [microsoft/winget-pkgs#492183](https://github.com/microsoft/winget-pkgs/pull/492183); `v0.4.0` submitted in [microsoft/winget-pkgs#492464](https://github.com/microsoft/winget-pkgs/pull/492464)) |
| **Windows Installer Filename** | `BitChat-0.4.0-windows-x64.exe` (`15.27 MB`, SHA-256 `EDE1BA35C33E3FDA1AB10E9DF98AB05DC37BE17113C97F25B09EC3E61DD96541`) |
| **Linux Debian/Ubuntu Package** | `bitchat_0.4.0_amd64.deb` (`15.64 MB`, SHA-256 `F597056B15FDDBDFA53280BEE9F970D1854F403F016A68284FECC52FB22E4A7C`) |
| **Linux AppImage** | `BitChat-0.4.0-x86_64.AppImage` (`17.55 MB`, SHA-256 `94047E116F3353A30A33CB878A8000BAB42CA9C9C9256AA88077BFBF530ECAC4`) |
| **Linux Flatpak Bundle** | `io.github.java_mx.bitchat.flatpak` (`14.97 MB`, SHA-256 `5F307D984C0F4BDFBE264AD5C522B642BCEC89F1C7BFE11F90128BBBC32C8734`) |
| **Release Date** | `2026-11-29` |
| **Digital Signature Status (Windows)** | NotSigned — No commercial code-signing certificate configured yet. Always verify the official SHA-256 checksum from GitHub Releases. |
| **Official Release Page** | [https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.4.0](https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.4.0) |
| **All Releases** | [GitHub Releases](https://github.com/Java-Mx/bitchat-rustpy/releases) |

---

## Legal Notices & Pre-Download Review

Before downloading or installing BitChat, please review:

1. **[BitChat Terms of Use](../TERMS_OF_USE.md)** *(Draft — pending publisher/legal review)*
2. **[BitChat Privacy Policy](../PRIVACY_POLICY.md)** *(Draft — audited zero-telemetry, no accounts, local-only identity keys, no SQLite database)*
3. **[MIT License](../LICENSE)** and **[Security Policy](../SECURITY.md)**

> **Privacy Commitment:** No personal information, email address, account creation, tracking, or marketing consent is required to download or use BitChat. Chat messages are held in memory only (no SQLite database in any version nor future).

---

## All Official `v0.4.0` Release Assets & SHA-256 Checksums

| Platform / Format | Asset Filename | SHA-256 Checksum |
|---|---|---|
| **Windows x64 Installer** | `BitChat-0.4.0-windows-x64.exe` | `EDE1BA35C33E3FDA1AB10E9DF98AB05DC37BE17113C97F25B09EC3E61DD96541` |
| **Windows Wheel (`cp312-abi3`)** | `bitchat-0.4.0-cp312-abi3-win_amd64.whl` | `18CB96B803AA0883A02CF304AE98500671D4EC83A1F8D52395D8C16588A21859` |
| **Linux Debian/Ubuntu (`amd64`)** | `bitchat_0.4.0_amd64.deb` | `F597056B15FDDBDFA53280BEE9F970D1854F403F016A68284FECC52FB22E4A7C` |
| **Linux AppImage (`x86_64`)** | `BitChat-0.4.0-x86_64.AppImage` | `94047E116F3353A30A33CB878A8000BAB42CA9C9C9256AA88077BFBF530ECAC4` |
| **Linux Flatpak (`x86_64`)** | `io.github.java_mx.bitchat.flatpak` | `5F307D984C0F4BDFBE264AD5C522B642BCEC89F1C7BFE11F90128BBBC32C8734` |
| **Linux Wheel (`cp312-abi3`)** | `bitchat-0.4.0-cp312-abi3-linux_x86_64.whl` | `6ECBBDE57AD997661F2D4FB9058D5065C74B9CD03EE858A75C10EBD26EA7DF31` |
| **macOS Apple Silicon Wheel (`cp312-abi3`)** | `bitchat-0.4.0-cp312-abi3-macosx_11_0_arm64.whl` | `82C8CE29E3A9E7210F83BEA1752F15750C6E7FBAB43043347722ED46C3313741` |
| **Source Archive (`sdist`)** | `bitchat-0.4.0.tar.gz` | `ED8189C5B1884580474C86CE98C9DA25F835652D732BC6A705AA28C0CD9514F7` |

---

## Standardized Installation & Upgrade Commands (`v0.4.0`)

### Linux (Debian / Ubuntu, AppImage, Fedora RPM, Arch, Flatpak, Snap)

```bash
# Debian / Ubuntu (.deb) — recommended (handles desktop icons & dependencies)
sha256sum -c bitchat_0.4.0_amd64.deb.sha256
sudo apt install ./bitchat_0.4.0_amd64.deb

# Universal Linux AppImage
sha256sum -c BitChat-0.4.0-x86_64.AppImage.sha256
chmod +x BitChat-0.4.0-x86_64.AppImage
./BitChat-0.4.0-x86_64.AppImage

# Python ABI3 Wheel (Linux x86_64, Python 3.12+ — no runtime cryptography dependency)
pip install --upgrade bitchat-0.4.0-cp312-abi3-linux_x86_64.whl

# Fedora / RHEL (build from packaging/linux/rpm/bitchat.spec)
sudo dnf install ./bitchat-0.4.0-1.*.x86_64.rpm

# Arch Linux (from packaging/linux/arch/PKGBUILD)
cd packaging/linux/arch && makepkg -si
```

### Windows (WinGet & Inno Setup Installer)

```powershell
# Install or upgrade via Microsoft WinGet
winget install bitchat-rustpy
winget upgrade --id Java-Mx.BitChat --exact

# Verify downloaded Inno Setup installer checksum
Get-FileHash .\BitChat-0.4.0-windows-x64.exe -Algorithm SHA256
Get-AuthenticodeSignature .\BitChat-0.4.0-windows-x64.exe | Format-List *

# Silent user-scope installation / in-place upgrade (preserves ~/.bitchat/identity.json & config.json)
.\BitChat-0.4.0-windows-x64.exe /VERYSILENT /SUPPRESSMSGBOXES
```

### Command-Line Verification & Uninstallation

```bash
bitchat --version
bitchat --help
bitchat --configure
bitchat --uninstall --dry-run
bitchat --uninstall
```

See [`docs/platform/LINUX.md`](platform/LINUX.md), [`docs/platform/WINDOWS.md`](platform/WINDOWS.md), [`docs/platform/MACOS.md`](platform/MACOS.md), and [`docs/UNINSTALLATION.md`](UNINSTALLATION.md) for platform details.
