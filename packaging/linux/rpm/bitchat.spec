Name:           bitchat
Version:        0.5.1
Release:        1%{?dist}
Summary:        Decentralized encrypted peer-to-peer BLE and LAN mesh terminal chat

License:        MIT
URL:            https://github.com/Java-Mx/bitchat-rustpy
Source0:        %{url}/archive/refs/tags/v%{version}/%{name}-%{version}.tar.gz

BuildRequires:  cargo
BuildRequires:  desktop-file-utils
BuildRequires:  gcc
BuildRequires:  maturin
BuildRequires:  pkgconfig(dbus-1)
BuildRequires:  python3-devel >= 3.12
BuildRequires:  python3-pip
BuildRequires:  python3-wheel
BuildRequires:  rust

Requires:       bluez
Requires:       dbus
Requires:       hicolor-icon-theme
Requires:       python3 >= 3.12
Requires:       python3-bleak
Requires:       python3-dbus-fast
Requires:       python3-textual

%description
BitChat RustPy is a decentralized, encrypted peer-to-peer terminal chat client
operating over Bluetooth Low Energy (BLE) and Local Area Networks (LAN) using
the Noise Protocol Framework (X25519 / ChaCha20-Poly1305 / SHA-256) and a
native Rust core exposed to Python via PyO3.

%prep
%autosetup -n bitchat-rustpy-%{version}

%build
maturin build --release --interpreter %{python3} --out dist

%install
python3 -m pip install --no-deps --no-build-isolation --root=%{buildroot} --prefix=%{_prefix} dist/bitchat-%{version}-*.whl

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
%{python3_sitearch}/bitchat/
%{python3_sitearch}/bitchat-%{version}.dist-info/
%{_datadir}/applications/bitchat.desktop
%{_datadir}/metainfo/io.github.java_mx.bitchat.metainfo.xml
%{_datadir}/icons/hicolor/*/apps/bitchat.png
%{_datadir}/icons/hicolor/scalable/apps/bitchat.svg

%changelog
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
