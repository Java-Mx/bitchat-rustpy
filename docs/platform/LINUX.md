# Linux Platform Architecture & Packaging Guide

This document details BitChat's Linux runtime architecture, D-Bus/BlueZ subsystem integration, LAN mesh networking, hardware capability detection, and distribution packages.

---

## 1. Runtime Architecture

BitChat `v0.4.1` operates across two independent local transport stacks on Linux, powered by the single authoritative native Rust core (`bitchat._bitchat_core`):
1. **Bluetooth Low Energy (BLE) Mesh:** Powered natively in Rust via `NativeBleTransportManager` (`rust/bitchat-core/src/ble/linux_bluez.rs` using `zbus 5`) communicating directly with the Linux kernel's BlueZ daemon over the system D-Bus bus (with `dbus-fast` retained for `bitchat --configure` diagnostics and fake-BlueZ test harnesses).
2. **Local Area Network (LAN) Mesh:** Powered natively in Rust/Tokio via `NativeLanTransportManager` (`rust/bitchat-core/src/lan/`) with POSIX `getifaddrs` interface enumeration, exact directed subnet broadcast discovery (default runtime port `41234`, configurable via `lan_discovery_port` in `~/.bitchat/config.json`), and direct framed TCP streaming connections (default runtime port `41235`, configurable via `lan_tcp_port`).

All private unicast user data transferred over both transports is secured end-to-end using the Noise Protocol Framework (`Noise_XX_25519_ChaChaPoly_SHA256` handshake with Curve25519, ChaCha20-Poly1305, and SHA-256).

---

## 2. Bluetooth & BlueZ Subsystem

### BlueZ Daemon & D-Bus Bus
On Linux, Bluetooth adapters are managed exclusively by the `bluetoothd` service communicating over the system D-Bus bus:
- **Service Name:** `org.bluez`
- **Adapter Interface:** `org.bluez.Adapter1` (e.g., `/org/bluez/hci0`)
- **LE Advertising Interface:** `org.bluez.LEAdvertisingManager1`
- **GATT Service Manager:** `org.bluez.GattManager1`

### Capability Distinctions
BitChat strictly avoids the assumption that an existing Bluetooth adapter supports all BLE roles. At runtime, BitChat performs capability classification:
- **BLE Central (Scanning & Inbound Connections):** Supported when `Adapter1` is powered on and `StartDiscovery` succeeds.
- **BLE Peripheral (Hosting Announcements):** Requires `LEAdvertisingManager1` on the adapter. On older kernels or adapters lacking LE advertisement offload, peripheral hosting is disabled while central scanning remains active.
- **GATT Hosting:** Requires `GattManager1` on the adapter.

### BitChat's Linux BLE Role Support
Linux is selected centrally by `bitchat.platform.detection.detect_platform()` (`sys.platform.startswith("linux")`); no WinRT module is imported.
- **Central (scanning, outbound connections):** Supported through Bleak's BlueZ backend when BlueZ is running and the adapter is powered.
- **Peripheral (GATT server & LE advertising):** Fully implemented natively via BlueZ D-Bus APIs using `dbus-fast`. BitChat exports a GATT application (`org.freedesktop.DBus.ObjectManager`), registers the BitChat primary service and characteristic with `org.bluez.GattManager1`, and broadcasts connectable peripheral advertisements with manufacturer data via `org.bluez.LEAdvertisingManager1`.
- **Capability Inspection & Graceful Fallback:** BitChat inspects the adapter's actual D-Bus interfaces rather than assuming peripheral support. If the adapter or BlueZ daemon lacks `GattManager1` or `LEAdvertisingManager1`, peripheral mode is cleanly disabled with specific diagnostics while retaining active central scanning and LAN fallback.
- Hardware, BlueZ, permission, or missing-`dbus-fast` problems mark the adapter unavailable; they are never treated as working Bluetooth. Retry rechecks the adapter and releases scanner/monitor tasks first.
- Prerequisites are system services, not Python packages: a running `bluetoothd` (BlueZ), a present, unblocked adapter, and D-Bus access for your user. Python packages (`bleak`, with `dbus-fast` on Linux) install via `uv sync` or package dependencies; BlueZ is installed with your distribution's package manager.
- The CLI keeps one asyncio event loop for the whole session so D-Bus connections are not orphaned between commands.

### User Permissions & D-Bus Policy
Access to the system Bluetooth D-Bus endpoints is controlled by `/etc/dbus-1/system.d/bluetooth.conf`.
- Standard non-root users must belong to the `bluetooth` or `netdev` group, or possess an active seat granted by `systemd-logind` / polkit.
- If a user runs BitChat without permissions, D-Bus returns `org.freedesktop.DBus.Error.AccessDenied`. BitChat catches this and marks Bluetooth as `Permission denied` without crashing.

To grant user access:
```bash
sudo usermod -aG bluetooth $USER
```

---

## 3. LAN Subsystem & Firewall Rules

LAN transport operates directly over local subnets (Wi-Fi and Ethernet) as a **standard unprivileged user** (never launch `bitchat` with `sudo`):
- **Peer Discovery (Runtime Default):** Per-interface UDP broadcasts sent to each interface's exact directed subnet broadcast address and `255.255.255.255` on port `41234` (configurable via `lan_discovery_port`).
- **Peer Messaging (Runtime Default):** Framed TCP server bound to port `41235` (configurable via `lan_tcp_port`).

### Firewall Ports (Scoped to Local Subnet)
Only the active runtime LAN ports (`41234/UDP` and `41235/TCP`) need inbound firewall permission. Do **not** expose unrelated ports. Where supported, scope rules to your local subnet (replace `192.168.1.0/24` with your actual LAN CIDR):
```bash
# UFW (local subnet scoped — recommended)
sudo ufw allow from 192.168.1.0/24 to any port 41234 proto udp comment 'BitChat LAN Discovery'
sudo ufw allow from 192.168.1.0/24 to any port 41235 proto tcp comment 'BitChat LAN Transport'

# Firewalld (local subnet rich rules — recommended)
sudo firewall-cmd --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="41234" protocol="udp" accept' --permanent
sudo firewall-cmd --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="41235" protocol="tcp" accept' --permanent
sudo firewall-cmd --reload
```

Normal BitChat commands always run as a standard user without `sudo`:
```bash
bitchat --version
bitchat --configure
bitchat
```

---

## 4. Hardware Diagnostics (`/configure`)

BitChat includes an automated hardware discovery and capability diagnostics engine (`src/bitchat/platform/capabilities.py`).

Running `/configure` within the chat or `bitchat --configure` from the shell inspects:
- **System:** OS, Linux distribution (via `platform.freedesktop_os_release`), machine architecture, and Python runtime.
- **Bluetooth:** Primary adapter, BlueZ daemon availability, BLE Central capability, BLE Peripheral capability, GATT support, and D-Bus permissions.
- **Network:** Active Wi-Fi SSID, Ethernet interface state, local IPv4, and IPv6 address.
- **LAN:** Local socket bindability probe for runtime UDP port `41234` and TCP port `41235` plus calculated directed broadcast targets (local socket check only — does not prove cross-device UDP discovery).
- **Transport Viability:** Evaluates and configures active transports according to detected hardware capabilities.

```bash
bitchat --configure
```

---

## 5. Linux Distribution Packages

### 1. Debian / Ubuntu Native Package (`.deb`)
- **Target:** Debian 12+, Ubuntu 22.04+, Ubuntu 24.04+, Ubuntu 26.04+, Linux Mint, Pop!_OS.
- **Architecture:** `amd64`.
- **Install Path:** `/usr/lib/bitchat/` with `/usr/bin/bitchat` launcher, `/usr/share/applications/bitchat.desktop`, `/usr/share/metainfo/io.github.java_mx.bitchat.metainfo.xml`, and full hicolor desktop icons (`16x16`–`512x512` PNG + scalable SVG under `/usr/share/icons/hicolor/`).
- **Installation & Upgrade (`v0.4.1`):**
  ```bash
  sha256sum -c bitchat_0.4.1_amd64.deb.sha256
  sudo apt install ./bitchat_0.4.1_amd64.deb
  ```
- **Removal:**
  ```bash
  sudo apt remove bitchat       # Preserves ~/.bitchat/identity.json & config.json
  ```
- **Builder:** [`packaging/linux/deb/build_deb.py`](../../packaging/linux/deb/build_deb.py) (supports `dpkg-deb` and pure-Python POSIX `ar` packaging).

### 2. Flathub Flatpak (`io.github.java_mx.bitchat`)
- **Target:** Universal sandboxed desktop.
- **Permissions:** `--share=network`, `--system-talk-name=org.bluez`.
- **Sandbox Security:** Strictly confined. No broad host filesystem permissions.
- **Manifest:** [`packaging/linux/flatpak/io.github.java_mx.bitchat.yaml`](../../packaging/linux/flatpak/io.github.java_mx.bitchat.yaml).
- **AppStream Metainfo:** [`packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml`](../../packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml).

### 3. Portable AppImage (`BitChat-0.4.1-x86_64.AppImage`)
- **Target:** Universal portable single-file binary.
- **Features:** Self-contained runtime (no runtime Python `cryptography` dependency), embedded `bitchat.desktop` and `bitchat.png` icon, universal POSIX runner.
- **Execution:**
  ```bash
  sha256sum -c BitChat-0.4.1-x86_64.AppImage.sha256
  chmod +x BitChat-0.4.1-x86_64.AppImage
  ./BitChat-0.4.1-x86_64.AppImage
  ```
- **Builder:** [`packaging/linux/appimage/build_appimage.py`](../../packaging/linux/appimage/build_appimage.py).

### 4. Canonical Snapcraft (`bitchat`)
- **Target:** Canonical Snap Store.
- **Confinement:** Strict.
- **Interfaces:** `network`, `network-bind`, `bluez`.
- **Evaluation:** Because `bluez` requires manual store assertion or manual user connection (`sudo snap connect bitchat:bluez`), Snap is maintained as a documented secondary target.
- **Manifest:** [`packaging/linux/snap/snapcraft.yaml`](../../packaging/linux/snap/snapcraft.yaml).

### 5. Fedora KDE & Red Hat Enterprise Linux / CentOS (`.rpm`)
- **Target:** Fedora 39+, Fedora KDE Spin, RHEL 9+, CentOS Stream.
- **RPM Spec:** [`packaging/linux/rpm/bitchat.spec`](../../packaging/linux/rpm/bitchat.spec).
- **Native Installation & Dependencies:**
  ```bash
  sudo dnf install -y bluez bluez-libs-devel python3-dbus-fast gcc
  sudo systemctl enable --now bluetooth
  sudo usermod -aG bluetooth $USER
  # If installing a built RPM package:
  sudo dnf install ./bitchat-0.4.1-1.*.x86_64.rpm
  ```
- **Firewalld Configuration:**
  ```bash
  sudo firewall-cmd --add-port=41234/udp --permanent
  sudo firewall-cmd --add-port=41235/tcp --permanent
  sudo firewall-cmd --reload
  ```
- **Portable Packages:** Universal `.AppImage` or sandboxed Flatpak (`io.github.java_mx.bitchat`).

### 6. Arch Linux (`bitchat-rustpy`)
- **Target:** Arch Linux, Manjaro, EndeavourOS.
- **PKGBUILD Location:** [`packaging/linux/arch/PKGBUILD`](../../packaging/linux/arch/PKGBUILD).
- **Dependencies:** `bluez`, `bluez-utils`, `dbus`, `gcc-libs`, `glibc`, `python>=3.12`.
- **Building & Installing:**
  ```bash
  cd packaging/linux/arch
  makepkg -si
  ```
- **BlueZ Service Activation:**
  ```bash
  sudo systemctl enable --now bluetooth
  ```
