# macOS Platform Support & Status (`v0.6.0`)

> **Platform Classification:** On macOS (`sys.platform == "darwin"`), BitChat `v0.6.0` ships a standalone pure-Rust Apple Silicon (`arm64`) archive (`BitChat-0.6.0-macos-arm64.tar.gz`) and Homebrew formula (`packaging/macos/bitchat.rb`) with **zero Python runtime dependency**, alongside optional legacy Python ABI3 wheels for developer tooling. **Local Area Network (LAN)** messaging (powered by the native Rust/Tokio `NativeLanTransportManager` with POSIX `getifaddrs` interface/netmask enumeration), **Offline Mode**, the **authoritative Rust core**, and cryptography work natively on macOS. **Native Rust BLE (CoreBluetooth Central & Peripheral GATT server/advertising) is not implemented on macOS in `v0.6.0`** and does not restrict LAN functionality.

---

## 1. Capability Matrix on macOS (`v0.6.0`)

| Subsystem | macOS Status | Technical Details |
| :--- | :--- | :--- |
| **Local Area Network (LAN) Transport** | ✅ Implemented (Native Rust/Tokio) | Full native Rust/Tokio UDP discovery (`41234/UDP`), per-interface broadcast transmission using exact OS subnet masks (`getifaddrs` + `ifconfig`/`route`), and framed TCP streaming (`41235/TCP`). Recommended transport on macOS. |
| **Offline Mode** | ✅ Supported | Full local UI, configuration, identity management, and slash commands with zero radio activity. |
| **Rust Native Core (`bitchat._bitchat_core`)** | ✅ Supported (`arm64` Wheel / Source Build) | Precompiled Apple Silicon (`cp312-abi3-macosx_11_0_arm64`) wheel built in CI; compiles natively on `x86_64` and `arm64` via `cargo` and `maturin`. |
| **BLE Central Role (Scanning & Client)** | ⚠️ Experimental | Uses `bleak`'s `CoreBluetooth` runtime when Bluetooth permission is granted to your Terminal app; not hardware-validated in CI. |
| **BLE Peripheral Role (GATT Server & Advertising)** | ❌ Not Implemented | `peripheral_backend_implemented()` returns `False` on macOS. Only Windows (`WinRT`) and Linux (`BlueZ D-Bus`) implement the native Rust GATT peripheral server in `v0.6.0`. |
| **Standalone Rust Binary / Homebrew / `.dmg`** | ✅ Standalone `.tar.gz` + Homebrew formula (`packaging/macos/bitchat.rb`); ❌ No signed `.dmg` / `.pkg` | macOS Apple Silicon users can install the standalone Rust binary (`BitChat-0.6.0-macos-arm64.tar.gz`, zero Python) or build via Homebrew/Cargo. Optional legacy dev wheel: `pip install bitchat-0.6.0-cp312-abi3-macosx_11_0_arm64.whl`. |

---

## 2. Installing on macOS

### Option A — Prebuilt Apple Silicon ABI3 Wheel

```bash
pip install --upgrade bitchat-0.6.0-cp312-abi3-macosx_11_0_arm64.whl
bitchat --version
bitchat --configure
bitchat
```

### Option B — Building from Source (`arm64` or `x86_64`)

1. Install **Python 3.12+**, **Rust (`rustup`)**, and **uv**:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   curl -LsSf https://astral.sh/uv/install.sh | sh
   ```
2. Clone the repository and build the native Rust extension:
   ```bash
   git clone https://github.com/Java-Mx/bitchat-rustpy.git
   cd bitchat-rustpy
   uv sync --all-groups
   uv run --no-sync maturin develop --release
   ```
3. Run diagnostics and launch BitChat as a standard user:
   ```bash
   uv run --no-sync bitchat --version
   uv run --no-sync bitchat --configure
   uv run --no-sync bitchat --tui
   ```

---

## 3. macOS Local Network Privacy, Firewall & Bluetooth Notes

- **macOS Local Network Privacy (macOS Sequoia 15+):** macOS enforces Local Network privacy permissions per parent application (such as `Terminal.app`, `iTerm2`, `Alacritty`, or `VS Code`). On first LAN start, macOS may prompt whether to allow your terminal application to find devices on local networks.
  - If denied, outbound UDP `41234` sends fail with `EPERM`/`EHOSTUNREACH` or return `0` incoming peer beacons. BitChat surfaces `outbound_sends_failed`, `last_send_error`, and `LAN Peer Discovery: No Incoming Packets` honestly in Settings and Telemetry rather than reporting LAN as operational.
  - To enable access, open **System Settings → Privacy & Security → Local Network** and allow your terminal emulator.
- **macOS Application Firewall:** When using **Local Network (LAN)** mode, allow incoming connections for Python / `bitchat` if prompted (UDP port `41234` and TCP port `41235`).
- **Bluetooth Permissions (`CoreBluetooth`):** If experimenting with BLE Central scanning on macOS 12+, grant Bluetooth access to your terminal emulator under **System Settings → Privacy & Security → Bluetooth**. In `v0.6.0`, the Rust capability probe accurately distinguishes absent, powered-off, and powered-on controllers on headless Macs and CI runners. Because macOS cannot host the BitChat BLE GATT server in `v0.6.0`, two macOS devices should use **Local Network (LAN)** mode (`/transport lan`).
- **Local Storage Location:** Configuration and keys are stored in `~/.bitchat/` (`~/.bitchat/identity.json` with `0600` permissions, `~/.bitchat/config.json`, and `~/.bitchat/bitchat.log`).
