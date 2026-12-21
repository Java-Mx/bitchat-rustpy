"""Unit tests for Linux packaging (.deb, Flatpak, AppImage, Snap)."""

from __future__ import annotations

import importlib.util
import io
import shutil
import struct
import subprocess
import sys
import tarfile
import tomllib
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
LINUX_PKG_DIR = REPO_ROOT / "packaging" / "linux"

# Dynamically import packaging scripts
deb_spec = importlib.util.spec_from_file_location(
    "build_deb", LINUX_PKG_DIR / "deb" / "build_deb.py"
)
assert deb_spec is not None and deb_spec.loader is not None
build_deb = importlib.util.module_from_spec(deb_spec)
deb_spec.loader.exec_module(build_deb)

appimage_spec = importlib.util.spec_from_file_location(
    "build_appimage", LINUX_PKG_DIR / "appimage" / "build_appimage.py"
)
assert appimage_spec is not None and appimage_spec.loader is not None
build_appimage = importlib.util.module_from_spec(appimage_spec)
appimage_spec.loader.exec_module(build_appimage)

build_master_spec = importlib.util.spec_from_file_location(
    "linux_build", LINUX_PKG_DIR / "build.py"
)
assert build_master_spec is not None and build_master_spec.loader is not None
linux_build = importlib.util.module_from_spec(build_master_spec)
build_master_spec.loader.exec_module(linux_build)


def test_version_consistency() -> None:
    """Version matches across root Cargo.toml, Snapcraft, Flatpak, and Linux builder."""
    version = linux_build.get_authoritative_version()
    assert isinstance(version, str)
    assert len(version.split(".")) >= 2

    # Check Cargo.toml
    with open(REPO_ROOT / "Cargo.toml", "rb") as f:
        cargo_ver = tomllib.load(f)["workspace"]["package"]["version"]
    assert cargo_ver == version

    # Check snapcraft.yaml
    snap_yaml = (LINUX_PKG_DIR / "snap" / "snapcraft.yaml").read_text(encoding="utf-8")
    assert f"version: '{version}'" in snap_yaml

    # Check Flatpak metainfo
    metainfo_file = LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.metainfo.xml"
    tree = ET.parse(metainfo_file)
    release_elem = tree.getroot().find("releases/release")
    assert release_elem is not None
    assert release_elem.get("version") == version


def test_flatpak_manifest_and_metadata_validity() -> None:
    """Flatpak manifest adheres to Flathub least-privilege standards."""
    manifest_path = LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.yaml"
    desktop_path = LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.desktop"
    metainfo_path = LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.metainfo.xml"

    assert manifest_path.is_file()
    assert desktop_path.is_file()
    assert metainfo_path.is_file()

    content = manifest_path.read_text(encoding="utf-8")
    assert "app-id: io.github.java_mx.bitchat" in content
    assert "command: bitchat" in content
    assert "--share=network" in content
    assert "--system-talk-name=org.bluez" in content

    # Security check: broad host permissions must NOT be granted
    assert "--filesystem=host" not in content
    assert "--filesystem=home" not in content

    # Desktop entry check
    desktop_content = desktop_path.read_text(encoding="utf-8")
    assert "Terminal=true" in desktop_content
    assert "Exec=bitchat" in desktop_content
    assert "Icon=io.github.java_mx.bitchat" in desktop_content


def test_snap_metadata_and_security_interfaces() -> None:
    """Snapcraft configuration specifies strictly needed interfaces."""
    snap_path = LINUX_PKG_DIR / "snap" / "snapcraft.yaml"
    readme_path = LINUX_PKG_DIR / "snap" / "README.md"

    assert snap_path.is_file()
    assert readme_path.is_file()

    snap_content = snap_path.read_text(encoding="utf-8")
    assert "name: bitchat" in snap_content
    assert "confinement: strict" in snap_content
    assert "- network" in snap_content
    assert "- network-bind" in snap_content
    assert "- bluez" in snap_content


def test_build_deb_pure_python(tmp_path: Path) -> None:
    """Debian package (.deb) is generated with correct ar/tar structure."""
    version = linux_build.get_authoritative_version()

    # Create dummy source bundle simulating PyInstaller output
    source_dir = tmp_path / "bitchat_bundle"
    source_dir.mkdir()
    (source_dir / "bitchat").write_text("#!/bin/sh\necho bitchat\n", encoding="utf-8")
    internal_dir = source_dir / "_internal"
    internal_dir.mkdir()
    (internal_dir / "libtest.so").write_bytes(b"dummy binary")

    output_dir = tmp_path / "dist"
    output_dir.mkdir()

    deb_file = build_deb.build_deb_package(
        source_dir=source_dir,
        output_dir=output_dir,
        force_pure_python=True,
    )

    assert deb_file.is_file()
    assert deb_file.name == f"bitchat_{version}_amd64.deb"

    # Verify SHA-256 file
    sha_file = output_dir / f"{deb_file.name}.sha256"
    assert sha_file.is_file()
    expected_hash = build_deb.calculate_sha256(deb_file)
    assert f"{expected_hash} *{deb_file.name}" in sha_file.read_text(encoding="utf-8")

    # Read .deb as ar archive
    deb_bytes = deb_file.read_bytes()
    assert deb_bytes.startswith(b"!<arch>\n")
    assert b"debian-binary" in deb_bytes
    assert b"control.tar.gz" in deb_bytes
    assert b"data.tar.gz" in deb_bytes


def test_build_appimage_package(tmp_path: Path) -> None:
    """AppImage bundle is generated with AppRun and correct permissions."""
    version = linux_build.get_authoritative_version()

    source_dir = tmp_path / "bitchat_bundle"
    source_dir.mkdir()
    (source_dir / "bitchat").write_text("#!/bin/sh\necho bitchat\n", encoding="utf-8")
    (source_dir / "app.tcss").write_text("/* styles */", encoding="utf-8")

    output_dir = tmp_path / "dist"
    output_dir.mkdir()

    appimage_file = build_appimage.build_appimage_package(
        source_dir=source_dir,
        output_dir=output_dir,
    )

    assert appimage_file.is_file()
    assert appimage_file.name == f"BitChat-{version}-x86_64.AppImage"

    # Verify SHA-256 file
    sha_file = output_dir / f"{appimage_file.name}.sha256"
    assert sha_file.is_file()
    expected_hash = build_appimage.calculate_sha256(appimage_file)
    assert f"{expected_hash} *{appimage_file.name}" in sha_file.read_text(
        encoding="utf-8"
    )

    # Check that AppImage header contains the universal shell runtime
    content = appimage_file.read_bytes()
    assert b"BitChat Universal Portable" in content
    assert b"__APPIMAGE_PAYLOAD_BELOW__" in content
    assert b"EXE_HASH" in content
    assert b".extracted" in content


def test_deb_package_metadata_fields(tmp_path: Path) -> None:
    """Debian package control file and data directory contain all required metadata."""
    version = linux_build.get_authoritative_version()

    source_dir = tmp_path / "bitchat_bundle"
    source_dir.mkdir()
    (source_dir / "bitchat").write_text("#!/bin/sh\necho bitchat\n", encoding="utf-8")

    output_dir = tmp_path / "dist"
    output_dir.mkdir()

    deb_file = build_deb.build_deb_package(
        source_dir=source_dir,
        output_dir=output_dir,
        force_pure_python=True,
    )

    deb_bytes = deb_file.read_bytes()
    ctrl_marker = b"control.tar.gz"
    idx = deb_bytes.find(ctrl_marker)
    assert idx != -1

    hdr = deb_bytes[idx : idx + 60]
    size = int(hdr[48:58].decode("ascii").strip())
    content_start = idx + 60
    ctrl_tar_bytes = deb_bytes[content_start : content_start + size]

    with tarfile.open(fileobj=io.BytesIO(ctrl_tar_bytes), mode="r:gz") as tar:
        names = tar.getnames()
        assert "./control" in names or "control" in names
        ctrl_f = tar.extractfile("./control" if "./control" in names else "control")
        assert ctrl_f is not None
        control_text = ctrl_f.read().decode("utf-8")

    assert "Package: bitchat" in control_text
    assert f"Version: {version}" in control_text
    assert "Architecture: amd64" in control_text
    assert "Maintainer: BitChat Contributors" in control_text
    assert "Homepage: https://github.com/Java-Mx/bitchat-rustpy" in control_text
    assert "Section: net" in control_text


def test_executable_entry_point_version_and_help() -> None:
    """Standalone Rust CLI binary supports --version, --help, and --configure."""
    exe_name = "bitchat.exe" if sys.platform == "win32" else "bitchat"
    release_exe = REPO_ROOT / "target" / "release" / exe_name
    if not release_exe.is_file():
        pytest.skip(f"Release binary not built yet at {release_exe}")

    version = linux_build.get_authoritative_version()

    # 1. --version
    res_ver = subprocess.run(
        [str(release_exe), "--version"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert res_ver.returncode == 0
    assert version in res_ver.stdout or version in res_ver.stderr

    # 2. --help
    res_help = subprocess.run(
        [str(release_exe), "--help"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert res_help.returncode == 0
    assert "BitChat" in res_help.stdout
    assert "--configure" in res_help.stdout

    # 3. --configure
    res_cfg = subprocess.run(
        [str(release_exe), "--configure"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert res_cfg.returncode == 0
    assert "System Configuration" in res_cfg.stdout
    assert "Runtime Engine: Native Rust" in res_cfg.stdout
    assert "Bluetooth" in res_cfg.stdout
    assert "Network" in res_cfg.stdout
    assert "LAN" in res_cfg.stdout


HICOLOR_PNG_SIZES: tuple[int, ...] = (16, 22, 24, 32, 48, 64, 128, 256, 512)


def _extract_ar_member(deb_bytes: bytes, member_name: str) -> bytes:
    """Extract a named member payload from a Debian ar archive."""
    assert deb_bytes.startswith(b"!<arch>\n")
    pos = 8
    while pos + 60 <= len(deb_bytes):
        hdr = deb_bytes[pos : pos + 60]
        name = hdr[:16].decode("ascii").strip().rstrip("/")
        size = int(hdr[48:58].decode("ascii").strip())
        data_start = pos + 60
        data_end = data_start + size
        if name == member_name:
            return deb_bytes[data_start:data_end]
        pos = data_end + (size % 2)
    raise AssertionError(f"Member {member_name!r} not found in .deb archive")


def test_canonical_linux_hicolor_icons_exist_and_valid() -> None:
    """Canonical hicolor PNG sizes and scalable SVG exist and have valid headers."""
    hicolor_dir = LINUX_PKG_DIR / "icons" / "hicolor"
    svg_path = hicolor_dir / "scalable" / "apps" / "bitchat.svg"
    assert svg_path.is_file()
    svg_text = svg_path.read_text(encoding="utf-8")
    assert "#F3F3F3" in svg_text
    assert "#22D3EE" in svg_text
    ET.fromstring(svg_text)

    for size in HICOLOR_PNG_SIZES:
        png_path = hicolor_dir / f"{size}x{size}" / "apps" / "bitchat.png"
        assert png_path.is_file(), f"Missing canonical hicolor icon: {png_path}"
        raw = png_path.read_bytes()
        assert raw[:8] == b"\x89PNG\r\n\x1a\n"
        width, height, bit_depth, color_type = struct.unpack(">IIBB", raw[16:26])
        assert (width, height) == (size, size)
        assert bit_depth == 8
        assert color_type == 6  # 8-bit RGBA with transparency


def test_all_linux_desktop_entries_valid_and_reference_installed_icons() -> None:
    """Every Linux desktop entry passes validation and declares Terminal=true + valid Icon."""
    desktop_specs = (
        (LINUX_PKG_DIR / "deb" / "bitchat.desktop", "bitchat"),
        (LINUX_PKG_DIR / "appimage" / "bitchat.desktop", "bitchat"),
        (
            LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.desktop",
            "io.github.java_mx.bitchat",
        ),
        (LINUX_PKG_DIR / "snap" / "bitchat.desktop", "bitchat"),
    )
    validator = shutil.which("desktop-file-validate")
    for desktop_path, expected_icon in desktop_specs:
        assert desktop_path.is_file(), f"Missing desktop file: {desktop_path}"
        content = desktop_path.read_text(encoding="utf-8")
        assert "Type=Application" in content
        assert "Name=BitChat" in content
        assert "Exec=bitchat" in content
        assert f"Icon={expected_icon}" in content
        assert "Terminal=true" in content
        assert "StartupNotify=false" in content
        if validator:
            res = subprocess.run(
                [validator, str(desktop_path)],
                capture_output=True,
                text=True,
                check=False,
            )
            assert res.returncode == 0, (
                f"desktop-file-validate failed for {desktop_path}: {res.stdout} {res.stderr}"
            )


def test_deb_package_contains_hicolor_icons_and_desktop_entry(tmp_path: Path) -> None:
    """Built .deb embeds desktop entry with Icon=bitchat, all hicolor icons, and cache hooks."""
    source_dir = tmp_path / "bitchat_bundle"
    source_dir.mkdir()
    (source_dir / "bitchat").write_text("#!/bin/sh\necho bitchat\n", encoding="utf-8")
    output_dir = tmp_path / "dist"
    output_dir.mkdir()

    deb_file = build_deb.build_deb_package(
        source_dir=source_dir,
        output_dir=output_dir,
        force_pure_python=True,
    )
    deb_bytes = deb_file.read_bytes()
    data_tar_bytes = _extract_ar_member(deb_bytes, "data.tar.gz")

    with tarfile.open(fileobj=io.BytesIO(data_tar_bytes), mode="r:gz") as tar:
        names = set(tar.getnames())
        assert "./usr/share/applications/bitchat.desktop" in names
        assert "./usr/share/icons/hicolor/scalable/apps/bitchat.svg" in names
        for size in HICOLOR_PNG_SIZES:
            expected = f"./usr/share/icons/hicolor/{size}x{size}/apps/bitchat.png"
            assert expected in names, f"Missing icon in .deb: {expected}"
        desktop_f = tar.extractfile("./usr/share/applications/bitchat.desktop")
        assert desktop_f is not None
        assert "Icon=bitchat" in desktop_f.read().decode("utf-8")

    postinst_text = (LINUX_PKG_DIR / "deb" / "postinst").read_text(encoding="utf-8")
    postrm_text = (LINUX_PKG_DIR / "deb" / "postrm").read_text(encoding="utf-8")
    assert "gtk-update-icon-cache" in postinst_text
    assert "gtk-update-icon-cache" in postrm_text


def test_appimage_payload_contains_root_icon_diricon_and_hicolor_theme(
    tmp_path: Path,
) -> None:
    """Built AppImage payload includes bitchat.desktop, .DirIcon, bitchat.png/svg, and hicolor."""
    source_dir = tmp_path / "bitchat_bundle"
    source_dir.mkdir()
    (source_dir / "bitchat").write_text("#!/bin/sh\necho bitchat\n", encoding="utf-8")
    output_dir = tmp_path / "dist"
    output_dir.mkdir()

    appimage_file = build_appimage.build_appimage_package(
        source_dir=source_dir,
        output_dir=output_dir,
    )
    raw = appimage_file.read_bytes()
    marker = b"__APPIMAGE_PAYLOAD_BELOW__\n"
    idx = raw.find(marker)
    assert idx != -1
    payload = raw[idx + len(marker) :]

    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as tar:
        names = set(tar.getnames())
        assert "bitchat.desktop" in names
        assert "usr/share/applications/bitchat.desktop" in names
        assert "bitchat.png" in names
        assert "bitchat.svg" in names
        assert ".DirIcon" in names
        assert "usr/share/icons/hicolor/scalable/apps/bitchat.svg" in names
        for size in HICOLOR_PNG_SIZES:
            expected = f"usr/share/icons/hicolor/{size}x{size}/apps/bitchat.png"
            assert expected in names, f"Missing icon in AppImage: {expected}"


def test_flatpak_arch_rpm_and_snap_install_canonical_icons() -> None:
    """Flatpak, Arch PKGBUILD, Fedora RPM spec, and Snapcraft all install existing icons."""
    version = linux_build.get_authoritative_version()

    # Flatpak
    flatpak_yaml = (
        LINUX_PKG_DIR / "flatpak" / "io.github.java_mx.bitchat.yaml"
    ).read_text(encoding="utf-8")
    assert "/app/share/icons/hicolor/" in flatpak_yaml
    assert "io.github.java_mx.bitchat.png" in flatpak_yaml
    assert "io.github.java_mx.bitchat.svg" in flatpak_yaml

    # Arch PKGBUILD
    pkgbuild = (LINUX_PKG_DIR / "arch" / "PKGBUILD").read_text(encoding="utf-8")
    assert f"pkgver={version}" in pkgbuild
    assert "assets/branding/bitchat_logo.png" not in pkgbuild
    assert "packaging/linux/icons/hicolor/" in pkgbuild
    assert "io.github.java_mx.bitchat.png" in pkgbuild
    assert "io.github.java_mx.bitchat.svg" in pkgbuild
    assert "hicolor-icon-theme" in pkgbuild

    # Fedora RPM spec
    rpm_spec_path = LINUX_PKG_DIR / "rpm" / "bitchat.spec"
    assert rpm_spec_path.is_file()
    rpm_spec = rpm_spec_path.read_text(encoding="utf-8")
    assert f"Version:        {version}" in rpm_spec
    assert "%{_datadir}/applications/bitchat.desktop" in rpm_spec
    assert "%{_datadir}/icons/hicolor/*/apps/bitchat.png" in rpm_spec
    assert "%{_datadir}/icons/hicolor/scalable/apps/bitchat.svg" in rpm_spec
    assert "desktop-file-validate" in rpm_spec

    # Snapcraft
    snap_yaml = (LINUX_PKG_DIR / "snap" / "snapcraft.yaml").read_text(encoding="utf-8")
    assert "icon: packaging/linux/icons/hicolor/256x256/apps/bitchat.png" in snap_yaml
    assert (
        REPO_ROOT / "packaging/linux/icons/hicolor/256x256/apps/bitchat.png"
    ).is_file()
    assert "desktop: usr/share/applications/bitchat.desktop" in snap_yaml
    assert "usr/share/icons/hicolor/" in snap_yaml
