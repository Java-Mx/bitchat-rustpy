# macOS Platform Support & Status (`v0.7.2`)

> **Platform Classification:** On macOS (`sys.platform == "darwin"`), BitChat `v0.7.2` ships a standalone pure-Rust Apple Silicon (`arm64`) archive (`BitChat-0.7.2-macos-arm64.tar.gz`) and Homebrew formula (`packaging/macos/bitchat.rb`) with **zero Python runtime dependency**. Intel macOS (`x86_64`) prebuilt archives are not published in CI in `v0.7.2` (Intel users can build from source with Cargo). **Local Area Network (LAN)** messaging (powered by the native Rust/Tokio `NativeLanTransportManager` with POSIX `getifaddrs` interface/netmask enumeration), **Offline Mode**, the **authoritative Rust core**, and cryptography work natively on macOS. **Native Rust BLE (CoreBluetooth Central & Peripheral GATT server/advertising) is not implemented on macOS in `v0.7.2`** and does not restrict LAN functionality.

---

## 1. Capability Matrix on macOS (`v0.7.2`)

| Subsystem | macOS Status | Technical Details |
| :--- | :--- | :--- |
| **Local Area Network (LAN) Transport** | ✅ Implemented (Native Rust/Tokio) | Full native Rust/Tokio UDP discovery (`41234/UDP`), per-interface broadcast transmission using exact OS subnet masks (`getifaddrs` + `ifconfig`/`route`), and framed TCP streaming (`41235/TCP`). Recommended transport on macOS. |
| **Offline Mode** | ✅ Supported | Full local UI, configuration, identity management, and slash commands with zero radio activity. |
| **Rust Native Core (`rust/bitchat-core`)** | ✅ Supported (`arm64` Standalone / Source Build) | Precompiled Apple Silicon (`BitChat-0.7.2-macos-arm64.tar.gz`) binary built in CI; compiles natively on `arm64` and `x86_64` via `cargo`. |
| **BLE Central & Peripheral Role (CoreBluetooth)** | ❌ Not Implemented in `v0.7.2` | Native Rust CoreBluetooth Central/Peripheral is not yet implemented on macOS. Only Windows (`WinRT`) and Linux (`BlueZ D-Bus`) ship native Rust BLE in `v0.7.2`. |
| **Standalone Rust Binary / Homebrew / `.dmg`** | ✅ Standalone `.tar.gz` + Homebrew formula (`packaging/macos/bitchat.rb`); ❌ No signed `.dmg` / `.pkg` | macOS Apple Silicon users can install the standalone Rust binary (`BitChat-0.7.2-macos-arm64.tar.gz`, zero Python) directly or build via Cargo/Homebrew. |

---

## 2. Installing on macOS

### Option A — Prebuilt Apple Silicon Standalone Archive (`arm64`)

```bash
shasum -a 256 -c BitChat-0.7.2-macos-arm64.tar.gz.sha256
tar -xzf BitChat-0.7.2-macos-arm64.tar.gz
./BitChat-0.7.2-macos-arm64/bitchat --version
./BitChat-0.7.2-macos-arm64/bitchat --configure
./BitChat-0.7.2-macos-arm64/bitchat
```

### Option B — Building from Source (`arm64` or `x86_64`)

1. Install **Rust 1.85+** (`rustup`) and Xcode Command Line Tools:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```
2. Clone the repository and build the standalone native Rust binary:
   ```bash
   git clone https://github.com/Java-Mx/bitchat-rustpy.git
   cd bitchat-rustpy
   cargo build --release -p bitchat-cli
   ```
3. Run diagnostics and launch BitChat as a standard user:
   ```bash
   ./target/release/bitchat --version
   ./target/release/bitchat --configure
   ./target/release/bitchat
   ```

---

## 3. macOS Local Network Privacy, Firewall & Bluetooth Notes

- **macOS Local Network Privacy (macOS Sequoia 15+):** macOS enforces Local Network privacy permissions per parent application (such as `Terminal.app`, `iTerm2`, `Alacritty`, or `VS Code`). On first LAN start, macOS may prompt whether to allow your terminal application to find devices on local networks.
  - If denied, outbound UDP `41234` sends fail with `EPERM`/`EHOSTUNREACH` or return `0` incoming peer beacons. BitChat surfaces `outbound_sends_failed`, `last_send_error`, and `LAN Peer Discovery: No Incoming Packets` honestly in Settings and Telemetry rather than reporting LAN as operational.
  - To enable access, open **System Settings → Privacy & Security → Local Network** and allow your terminal emulator.
- **macOS Application Firewall:** When using **Local Network (LAN)** mode, allow incoming connections for Python / `bitchat` if prompted (UDP port `41234` and TCP port `41235`).
- **Bluetooth Permissions (`CoreBluetooth`):** If experimenting with BLE Central scanning on macOS 12+, grant Bluetooth access to your terminal emulator under **System Settings → Privacy & Security → Bluetooth**. In `v0.7.2`, the Rust capability probe accurately distinguishes absent, powered-off, and powered-on controllers on headless Macs and CI runners. Because macOS cannot host the BitChat BLE GATT server in `v0.7.2`, two macOS devices should use **Local Network (LAN)** mode (`/transport lan`).
- **Local Storage Location:** Configuration and keys are stored in `~/.bitchat/` (`~/.bitchat/identity.json` with `0600` permissions, `~/.bitchat/config.json`, and `~/.bitchat/bitchat.log`).
