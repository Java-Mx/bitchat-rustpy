Name:           bitchat
Version:        0.7.2
Release:        1%{?dist}
Summary:        Decentralized encrypted peer-to-peer BLE and LAN mesh terminal chat

License:        MIT
URL:            https://github.com/Java-Mx/bitchat-rustpy
Source0:        %{url}/archive/refs/tags/v%{version}/%{name}-%{version}.tar.gz

BuildRequires:  cargo
BuildRequires:  desktop-file-utils
BuildRequires:  gcc
BuildRequires:  pkgconfig(dbus-1)
BuildRequires:  rust

Requires:       bluez
Requires:       dbus
Requires:       hicolor-icon-theme

%description
BitChat RustPy is a decentralized, encrypted peer-to-peer terminal chat client
operating over Bluetooth Low Energy (BLE) and Local Area Networks (LAN) using
the Noise Protocol Framework (X25519 / ChaCha20-Poly1305 / SHA-256) and a
standalone native Rust runtime with zero Python runtime dependency.

%prep
%autosetup -n bitchat-rustpy-%{version}

%build
cargo build --release --manifest-path Cargo.toml -p bitchat-cli

%install
install -Dm755 target/release/bitchat %{buildroot}%{_bindir}/bitchat

install -Dm644 packaging/linux/deb/bitchat.desktop \
  %{buildroot}%{_datadir}/applications/bitchat.desktop
install -Dm644 packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml \
  %{buildroot}%{_datadir}/metainfo/io.github.java_mx.bitchat.metainfo.xml

for sz in 16x16 22x22 24x24 32x32 48x48 64x64 128x128 256x256 512x512; do
  install -Dm644 "packaging/linux/icons/hicolor/${sz}/apps/bitchat.png" \
    "%{buildroot}%{_datadir}/icons/hicolor/${sz}/apps/bitchat.png"
done
install -Dm644 packaging/linux/icons/hicolor/scalable/apps/bitchat.svg \
  %{buildroot}%{_datadir}/icons/hicolor/scalable/apps/bitchat.svg

%check
desktop-file-validate %{buildroot}%{_datadir}/applications/bitchat.desktop
%{buildroot}%{_bindir}/bitchat --version

%post
if [ -x /usr/bin/update-desktop-database ]; then
  /usr/bin/update-desktop-database -q %{_datadir}/applications >/dev/null 2>&1 || :
fi
if [ -x /usr/bin/gtk-update-icon-cache ]; then
  /usr/bin/gtk-update-icon-cache -f -t %{_datadir}/icons/hicolor >/dev/null 2>&1 || :
fi

%postun
if [ -x /usr/bin/update-desktop-database ]; then
  /usr/bin/update-desktop-database -q %{_datadir}/applications >/dev/null 2>&1 || :
fi
if [ -x /usr/bin/gtk-update-icon-cache ]; then
  /usr/bin/gtk-update-icon-cache -f -t %{_datadir}/icons/hicolor >/dev/null 2>&1 || :
fi

%files
%license LICENSE
%doc README.md CHANGELOG.md
%{_bindir}/bitchat
%{_datadir}/applications/bitchat.desktop
%{_datadir}/metainfo/io.github.java_mx.bitchat.metainfo.xml
%{_datadir}/icons/hicolor/*/apps/bitchat.png
%{_datadir}/icons/hicolor/scalable/apps/bitchat.svg

%changelog
* Fri Jan 01 2027 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.7.2-1
- Release Engineering, Supply-Chain Hardening & Cross-Platform Distribution Update (v0.7.2): Upgraded zbus 6.12 (native zbus wire types, zero unmaintained zvariant/zbus_names), ratatui 0.30.2 + crossterm 0.29.0 (lru 0.18.5, zero unsound warnings), aes-gcm 0.11.1, tokio 1.55.1, and libc 0.2.192 achieving zero cargo audit vulnerabilities and zero warnings; upgraded Linux AppImage pipeline to genuine ELF 64-bit Type 2 AppImages via appimagetool; added standard-user Windows x64 portable ZIP distribution (BitChat-0.7.2-windows-x64.zip); added GitHub SLSA build-provenance attestations (actions/attest-build-provenance@v4) and automated release asset verification; synchronized website (Vite 8.4.6), README, and all documentation
* Tue Dec 29 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.7.1-1
- Update Center, CLI Overhaul & Security Hardening (v0.7.1): Added native Rust Update Center in Settings and CLI with HTTPS-only official GitHub Releases discovery, SemVer channel filtering, SHA-256 + optional Ed25519 verification, offline ETag cache, and install-method guidance; upgraded bitchat-cli with shared TUI design tokens, Essential/Additional settings CRUD, update/status/peers/diagnostics subcommands, --json/--no-color/NO_COLOR support, terminal escape-sequence sanitization, and 16 KiB bounded stdin; hardened TCP stream framing and startup path escaping; resolved RUSTSEC-2026-0724 (zbus 5.19.1), yanked serde, and removed unmaintained chrono
* Mon Dec 21 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.7.0-1
- Rust-only Stable Release (v0.7.0): Complete retirement of Python production runtime, PyO3, and PyInstaller; full native Rust Ratatui/Crossterm TUI with mouse/keyboard parity and theme-adaptable pixel wordmark; resolved Windows WinRT GATT Peripheral and Noise XX reliability defects; added platform-aware PATH/MSIX integration in Settings and truthful LAN transport phase reporting
* Tue Dec 15 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.6.0-1
- Rust-native transition release (v0.6.0): standalone Rust executable (bitchat-cli) with zero Python runtime dependency, unified Tokio runtime, cross-runtime OS advisory file locking, pure-Rust BLE MTU fragmentation, TOFU persistence, non-blocking AsyncSessionRuntime, and Python-free cross-platform installers
* Mon Dec 14 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.5.1-1
- Stabilization release (v0.5.1): fixed PeersScreen DataTable mount-race crash, normalized Noise XX peer-ID casing and sequential FIFO DM flush, isolated native LAN/BLE event pump exceptions, hardened corrupt identity backup ACLs and fail-closed OSError handling, added deterministic Tokio peer task cleanup and non-blocking Rust LAN send/broadcast fast paths, fixed CLI LAN routing and Debian/Flatpak packaging, and added Windows MSIX Store pipeline
* Tue Dec 08 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.5.0-1
- Hybrid stabilization release (v0.5.0): hardened Stage 6 Win32 DACL identity storage and fail-closed I/O recovery, accurate macOS Bluetooth capability probe, PeersScreen trust/fingerprint verification integrity, AppConfig LAN port-conflict guard, modal live theme refresh, unified SHA256SUMS.txt releases, and isolated experimental Rust TUI prototype
* Mon Dec 07 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.4.2-1
- Phase 4.2 release: authoritative Rust backend for Connect, Settings, Peers, Commands, System Telemetry, and Quit/shutdown, redesigned 8-category Settings, and Platinum Black theme
* Mon Nov 30 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.4.1-1
- Phase 4.1 release: native Rust/Tokio LAN transport and discovery runtime, exact subnet broadcast calculation, and standard-user LAN reliability
* Sun Nov 29 2026 Java-Mx <96059233+Java-Mx@users.noreply.github.com> - 0.3.5-1
- Add Fedora RPM spec with full hicolor PNG/SVG application icon and desktop launcher integration
