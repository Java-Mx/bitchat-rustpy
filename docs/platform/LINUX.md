# Linux Platform Architecture & Packaging Guide (`v0.7.2`)

This document details BitChat's 100% native Rust Linux runtime architecture, BlueZ D-Bus integration (`zbus 6.12`), Tokio LAN mesh networking, hardware capability detection, and Linux distribution packages.

---

## 1. Runtime Architecture

BitChat `v0.7.2` operates across two independent local transport stacks on Linux, compiled into a single standalone Rust binary (`bitchat`, zero Python runtime):

1. **Bluetooth Low Energy (BLE) Mesh:** Powered natively in Rust via `NativeBleTransportManager` (`rust/bitchat-core/src/ble/linux_bluez.rs` using `zbus 6.12`) communicating directly with the Linux BlueZ daemon (`org.bluez`) over the system D-Bus bus.
2. **Local Area Network (LAN) Mesh:** Powered natively in Rust/Tokio via `NativeLanTransportManager` (`rust/bitchat-core/src/lan/`) with POSIX `getifaddrs` interface enumeration, exact directed subnet broadcast discovery (default port `41234`, configurable via `lan_discovery_port`), and direct framed TCP streaming connections (default port `41235`, configurable via `lan_tcp_port`).

All private unicast messages transferred over both transports are secured end-to-end using the Noise Protocol Framework (`Noise_XX_25519_ChaChaPoly_SHA256` with Curve25519, ChaCha20-Poly1305, and SHA-256).

---

## 2. Bluetooth & BlueZ Subsystem

### BlueZ Daemon & System D-Bus
On Linux, Bluetooth adapters are managed by `bluetoothd` over the system D-Bus bus:
- **Service Name:** `org.bluez`
- **Adapter Interface:** `org.bluez.Adapter1` (e.g., `/org/bluez/hci0`)
- **LE Advertising Interface:** `org.bluez.LEAdvertisingManager1`
- **GATT Service Manager:** `org.bluez.GattManager1`

### Native Rust BlueZ Role Support & Capability Probing
- **Central (scanning, outbound GATT client):** Implemented natively via `zbus 6.12` proxies to `Adapter1`, `Device1`, and `GattCharacteristic1`.
- **Peripheral (GATT server & LE advertising):** Implemented natively via `zbus 6.12` object server exporting `org.freedesktop.DBus.ObjectManager`, `org.bluez.GattService1`, `org.bluez.GattCharacteristic1`, and `org.bluez.LEAdvertisement1`.
- **Honest Capability Inspection:** BitChat inspects each adapter's real D-Bus interfaces at runtime. If `GattManager1` or `LEAdvertisingManager1` is unavailable, peripheral hosting degrades cleanly with actionable diagnostics while keeping Central scanning and LAN transport operational.
- **System Prerequisites:** A running `bluetoothd` (BlueZ 5.43+), an unblocked powered Bluetooth adapter, and system D-Bus permission for your user. Zero Python packages (`bleak`, `dbus-fast`) are required.

### User Permissions & D-Bus Policy
Access to system Bluetooth D-Bus endpoints is governed by `/etc/dbus-1/system.d/bluetooth.conf`. Standard non-root users typically belong to the `bluetooth` group (or hold an active `systemd-logind` / polkit seat):

```bash
sudo systemctl enable --now bluetooth
sudo usermod -aG bluetooth "$USER"    # Log out and back in to apply
rfkill list bluetooth && bluetoothctl power on
```

---

## 3. LAN Subsystem & Firewall Rules

LAN transport runs as a **standard unprivileged user** (never launch `bitchat` with `sudo`):
- **UDP Discovery:** Default port `41234/UDP` (directed subnet broadcast + `255.255.255.255`).
- **TCP Messaging:** Default port `41235/TCP` (length-prefixed `BC\x01\x00` frames).

Scope firewall rules to your local LAN subnet (replace `192.168.1.0/24` with your actual CIDR):

```bash
# UFW (Debian / Ubuntu)
sudo ufw allow from 192.168.1.0/24 to any port 41234 proto udp comment 'BitChat LAN Discovery'
sudo ufw allow from 192.168.1.0/24 to any port 41235 proto tcp comment 'BitChat LAN Transport'

# firewalld (Fedora / RHEL)
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="41234" protocol="udp" accept'
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="41235" protocol="tcp" accept'
sudo firewall-cmd --reload
```

---

## 4. Hardware Diagnostics (`--configure` / `diagnostics`)

Run `bitchat --configure` or `bitchat diagnostics` (or `/configure` inside the TUI/CLI) to inspect:
- **System:** OS, architecture, and native Rust runtime status.
- **Bluetooth:** BlueZ daemon reachability, primary adapter power state, BLE Central & Peripheral capability, GATT support, and D-Bus permissions.
- **Network & LAN:** Active IPv4 interfaces, local UDP `41234` and TCP `41235` bindability probes, and computed directed broadcast targets.

```bash
bitchat --version
bitchat --configure
bitchat diagnostics --json
```

---

## 5. Linux Distribution Packages (`v0.7.2`)

### 1. Debian / Ubuntu Native Package (`.deb`)
- **Target:** Debian 12+, Ubuntu 22.04+, Ubuntu 24.04+, Linux Mint, Pop!_OS (`amd64` / `x86_64`).
- **Install Path:** `/usr/lib/bitchat/bitchat` with `/usr/bin/bitchat` launcher, `/usr/share/applications/bitchat.desktop`, AppStream metainfo, and full hicolor icons (`16x16`–`512x512` PNG + scalable SVG).
- **Install & Verify:**
  ```bash
  sha256sum -c bitchat_0.7.2_amd64.deb.sha256
  sudo apt install ./bitchat_0.7.2_amd64.deb
  bitchat
  ```
- **Remove (preserves `~/.bitchat/`):**
  ```bash
  sudo apt remove bitchat
  ```

### 2. Universal Portable ELF Type 2 AppImage (`BitChat-0.7.2-x86_64.AppImage`)
- **Target:** Modern `x86_64` Linux distributions (Ubuntu 24.04 / glibc 2.39+ baseline built in CI).
- **Format:** Genuine ELF 64-bit Type 2 AppImage built with official `appimagetool` (embeds `AppRun`, desktop entry, AppStream metadata, and hicolor icons; zero Python runtime).
- **Run:**
  ```bash
  sha256sum -c BitChat-0.7.2-x86_64.AppImage.sha256
  chmod +x BitChat-0.7.2-x86_64.AppImage
  ./BitChat-0.7.2-x86_64.AppImage
  # On minimal containers/sandboxes without FUSE:
  APPIMAGE_EXTRACT_AND_RUN=1 ./BitChat-0.7.2-x86_64.AppImage
  ```

### 3. Sandboxed Flatpak (`io.github.java_mx.bitchat.flatpak`)
- **Permissions:** Strictly confined (`--share=network`, `--system-talk-name=org.bluez`; no host filesystem access).
- **Install & Run:**
  ```bash
  sha256sum -c io.github.java_mx.bitchat.flatpak.sha256
  flatpak install --user ./io.github.java_mx.bitchat.flatpak
  flatpak run io.github.java_mx.bitchat
  ```

### 4. Fedora / RHEL RPM Specification (`packaging/linux/rpm/bitchat.spec`)
BitChat maintains an RPM spec for building native packages on Fedora 39+ / RHEL 9+ (`x86_64`). Prebuilt `.rpm` assets are not attached to GitHub Releases in `v0.7.2`; Fedora users can install via `.AppImage`, `.flatpak`, or build from source/RPM:
```bash
sudo dnf install -y bluez dbus-devel gcc cargo rust desktop-file-utils
sudo systemctl enable --now bluetooth
sudo usermod -aG bluetooth "$USER"
# If installing a locally built RPM package:
sudo dnf install ./bitchat-0.7.2-1.*.x86_64.rpm
```

### 5. Arch Linux PKGBUILD (`packaging/linux/arch/PKGBUILD`)
Maintained locally (not published to AUR). Dependencies: `bluez`, `bluez-utils`, `dbus`, `gcc-libs`, `glibc`, `hicolor-icon-theme` (build deps: `cargo`, `rust`; zero Python):
```bash
cd packaging/linux/arch
makepkg -si
```

### 6. Canonical Snapcraft (`packaging/linux/snap/snapcraft.yaml`)
Maintained as a secondary local packaging target because the Snap Store marks `bluez` as a manual-connection interface (`sudo snap connect bitchat:bluez`).
