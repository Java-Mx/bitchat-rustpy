# BitChat Windows MSIX / Microsoft Store Packaging Channel

This directory provides a **separate, dedicated Windows MSIX packaging pipeline** for Microsoft Store distribution alongside (never replacing) the existing Inno Setup `.exe` installer and WinGet channel (`Java-Mx.BitChat`).

## Target Profile
- **Format:** MSIX (`x64`), `Windows.FullTrustApplication` (`runFullTrust`)
- **Supported OS:** Windows 10 22H2 (`10.0.19045.0`) and Windows 11 (`10.0.26100.0`)
- **Runtime Payload:** Bundles the standalone Rust-native executable (`dist/bitchat/bitchat.exe`, compiled from `rust/bitchat-cli` with `--no-default-features`) with **zero** CPython, zero PyInstaller `_internal/`, zero `_bitchat_core*.pyd`, and zero developer toolchains required on end-user machines.
- **Standard-User Invariant:** Explicitly excludes `bitchat-fw-helper.exe` (which embeds `requireAdministrator`). MSIX never triggers silent UAC prompts or silently modifies Windows Defender Firewall.
- **CLI Integration:** Registers `uap5:AppExecutionAlias` (`bitchat.exe`) so Store users can run `bitchat` directly from Windows Terminal / PowerShell.
- **User Data & Identity Preservation:** Continues storing configuration and keys in `%USERPROFILE%\.bitchat\` (`identity.json` protected by Win32 owner-only DACL, `config.json`). MSIX upgrades preserve `%USERPROFILE%\.bitchat\`; uninstalling the MSIX package removes packaged app binaries while preserving `%USERPROFILE%\.bitchat\` so cryptographic identity keys are never accidentally destroyed.

## Capabilities Declared (`AppxManifest.xml`)
- `runFullTrust` — desktop terminal application execution
- `bluetooth` — WinRT BLE Central & Peripheral access
- `privateNetworkClientServer` & `internetClientServer` — local subnet LAN discovery (`41234/UDP`) and framed TCP peer transport (`41235/TCP`)

## Windows Defender Firewall Note for MSIX Users
Existing Inno Setup firewall rules do **not** automatically transfer to an MSIX package (which executes from `%ProgramFiles%\WindowsApps\...`). When first activating **Local Network (LAN)** mode, Windows Defender Firewall will prompt the user to allow private-network access, or users can add local-subnet inbound rules for UDP `41234` and TCP `41235` manually.

## Partner Center Identity Configuration
BitChat **never** commits or invents Microsoft Partner Center Identity or Publisher strings.
- Local/staging builds default to `Java-Mx.BitChat.DevStaging` / `CN=BitChat-DevStaging-Unsigned`.
- Store-release builds (`--store-release`) fail closed unless real Partner Center values are injected via environment variables or repository secrets/variables:
  - `MSIX_PACKAGE_IDENTITY_NAME` (from Partner Center → Product Identity → Package/Identity/Name)
  - `MSIX_PUBLISHER` (from Partner Center → Product Identity → Package/Identity/Publisher, e.g. `CN=XXXXXXXX-...`)
  - `MSIX_PUBLISHER_DISPLAY_NAME` (from Partner Center → Product Identity → PublisherDisplayName)

## Local Build & Verification (Windows 10/11 SDK Required)
```powershell
# 1. Build standalone Rust-native payload (without Inno Setup or firewall helper)
uv run python packaging/windows/build.py --skip-installer --skip-winget --skip-fw-helper

# 2. Stage, validate, and pack .msix (signs automatically if WINDOWS_SIGNING_CERT is set)
uv run python packaging/windows/msix/build_msix.py

# 3. Direct website distribution vs. Microsoft Store:
#    - Windows refuses to install unsigned .msix packages downloaded from websites;
#      direct website installs require a trusted Authenticode certificate (matching
#      AppxManifest Publisher CN) or importing the signing certificate locally.
#    - Microsoft Store certification requires Partner Center credentials, WACK
#      validation, and manual Store approval (never claim Store approval before certification).
# 4. Run Windows App Certification Kit (WACK) before Store submission:
& "C:\Program Files (x86)\Windows Kits\10\App Certification Kit\appcert.exe" test -apptype desktop -appxpackagepath .\dist\BitChat-0.6.0-windows-x64.msix -reportoutputpath .\wack-report.xml
```

## CI Workflow & Manual Approval Gate
`.github/workflows/msix-store.yml` runs **only** on manual `workflow_dispatch` and produces a validated `.msix` artifact + `.sha256` checksum for manual project-owner review, WACK verification, physical BLE testing, and manual Partner Center upload. It never automatically publishes an unverified package to Microsoft Store.
