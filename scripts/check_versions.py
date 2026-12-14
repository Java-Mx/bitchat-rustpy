#!/usr/bin/env python3
"""Authoritative version consistency gate across all active BitChat release surfaces.

Validates that every active release manifest, package definition, installer
script, website metadata file, and (optionally) compiled runtime reports the
exact same version as ``pyproject.toml`` without false positives on historical
release records (such as ``v0.4.0`` archives or changelogs).
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import tomllib
import xml.etree.ElementTree as ET
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


def _read_text(rel_path: str) -> str:
    path = REPO_ROOT / rel_path
    if not path.is_file():
        raise FileNotFoundError(f"Missing required release file: {rel_path}")
    return path.read_text(encoding="utf-8")


def _expect_regex(rel_path: str, pattern: str, expected: str, label: str) -> None:
    text = _read_text(rel_path)
    match = re.search(pattern, text, re.MULTILINE)
    if match is None:
        raise AssertionError(f"{rel_path}: missing {label} (pattern {pattern!r})")
    actual = match.group(1).strip()
    if actual != expected:
        raise AssertionError(
            f"{rel_path}: {label} mismatch: found {actual!r}, expected {expected!r}"
        )


def _expect_all_regex(rel_path: str, pattern: str, expected: str, label: str) -> None:
    text = _read_text(rel_path)
    matches = [m.group(1).strip() for m in re.finditer(pattern, text, re.MULTILINE)]
    if not matches:
        raise AssertionError(f"{rel_path}: missing {label} (pattern {pattern!r})")
    mismatches = [actual for actual in matches if actual != expected]
    if mismatches:
        raise AssertionError(
            f"{rel_path}: {label} mismatch: found {mismatches!r}, expected all {expected!r}"
        )


def check_all_versions(*, check_runtime: bool = False) -> str:
    """Validate all active release surfaces and return the authoritative version."""
    pyproject = tomllib.loads(_read_text("pyproject.toml"))
    version = str(pyproject["project"]["version"]).strip()
    if not re.match(r"^\d+\.\d+\.\d+(?:[a-zA-Z0-9._-]*)?$", version):
        raise AssertionError(f"Invalid version format in pyproject.toml: {version!r}")

    cargo = tomllib.loads(_read_text("Cargo.toml"))
    cargo_version = str(cargo["workspace"]["package"]["version"]).strip()
    if cargo_version != version:
        raise AssertionError(
            f"Cargo.toml workspace version {cargo_version!r} != pyproject.toml {version!r}"
        )

    # Core Python package version
    _expect_regex(
        "src/bitchat/__init__.py",
        r'^__version__\s*=\s*[\'"]([^\'"]+)[\'"]',
        version,
        "__version__",
    )

    # Windows Inno Setup script & version resource
    _expect_regex(
        "packaging/windows/bitchat.iss",
        r'^#define\s+MyAppVersion\s+"([^"]+)"',
        version,
        "MyAppVersion",
    )
    _expect_regex(
        "packaging/windows/bitchat.iss",
        r'^#define\s+MyOutputBaseFilename\s+"([^"]+)"',
        f"BitChat-{version}-windows-x64",
        "MyOutputBaseFilename",
    )
    _expect_regex(
        "packaging/windows/version_info.txt",
        r"StringStruct\('ProductVersion',\s*'([^']+)'\)",
        version,
        "ProductVersion",
    )
    _expect_regex(
        "packaging/windows/version_info.txt",
        r"StringStruct\('FileVersion',\s*'([^']+)'\)",
        f"{version}.0",
        "FileVersion",
    )
    _expect_regex(
        "packaging/windows/assets.py",
        r'def\s+ensure_windows_assets\(version:\s*str\s*=\s*"([^"]+)"\)',
        version,
        "ensure_windows_assets default version",
    )
    _expect_regex(
        "packaging/windows/legal/PRIVACY_POLICY.txt",
        r"^Applicable Release:\s*BitChat v(\S+)",
        version,
        "installer PRIVACY_POLICY.txt Applicable Release",
    )
    _expect_regex(
        "packaging/windows/legal/TERMS_OF_USE.txt",
        r"^Applicable Release:\s*BitChat v(\S+)",
        version,
        "installer TERMS_OF_USE.txt Applicable Release",
    )
    _expect_regex(
        "packaging/windows/legal/TERMS_OF_USE.txt",
        r"not saved to disk in v(\d+\.\d+\.\d+(?:[a-zA-Z0-9_-]+)?)\.",
        version,
        "installer TERMS_OF_USE.txt ephemeral chat history release version",
    )

    # WinGet singleton + multi-file manifests
    _expect_regex(
        "packaging/windows/winget/Java-Mx.BitChat.yaml",
        r"^PackageIdentifier:\s*(\S+)",
        "Java-Mx.BitChat",
        "WinGet singleton PackageIdentifier",
    )
    _expect_regex(
        "packaging/windows/winget/Java-Mx.BitChat.yaml",
        r"^PackageVersion:\s*(\S+)",
        version,
        "WinGet singleton PackageVersion",
    )
    _expect_regex(
        "packaging/windows/winget/Java-Mx.BitChat.yaml",
        r"^Moniker:\s*(\S+)",
        "bitchat-rustpy",
        "WinGet singleton Moniker",
    )
    _expect_regex(
        "packaging/windows/winget/Java-Mx.BitChat.yaml",
        r"InstallerUrl:\s*\S+/(BitChat-[^\s/]+-windows-x64\.exe)",
        f"BitChat-{version}-windows-x64.exe",
        "WinGet singleton InstallerUrl filename",
    )

    manifest_dir = f"manifests/j/Java-Mx/BitChat/{version}"
    _expect_regex(
        f"{manifest_dir}/Java-Mx.BitChat.yaml",
        r"^PackageVersion:\s*(\S+)",
        version,
        "WinGet version manifest PackageVersion",
    )
    _expect_regex(
        f"{manifest_dir}/Java-Mx.BitChat.installer.yaml",
        r"^PackageVersion:\s*(\S+)",
        version,
        "WinGet installer manifest PackageVersion",
    )
    _expect_regex(
        f"{manifest_dir}/Java-Mx.BitChat.installer.yaml",
        r"InstallerUrl:\s*\S+/(BitChat-[^\s/]+-windows-x64\.exe)",
        f"BitChat-{version}-windows-x64.exe",
        "WinGet installer manifest InstallerUrl filename",
    )
    _expect_regex(
        f"{manifest_dir}/Java-Mx.BitChat.locale.en-US.yaml",
        r"^PackageVersion:\s*(\S+)",
        version,
        "WinGet locale manifest PackageVersion",
    )
    _expect_regex(
        f"{manifest_dir}/Java-Mx.BitChat.locale.en-US.yaml",
        r"^Moniker:\s*(\S+)",
        "bitchat-rustpy",
        "WinGet locale manifest Moniker",
    )

    # Linux packaging metadata
    _expect_regex(
        "packaging/linux/rpm/bitchat.spec",
        r"^Version:\s*(\S+)",
        version,
        "RPM spec Version",
    )
    _expect_regex(
        "packaging/linux/arch/PKGBUILD",
        r"^pkgver=(\S+)",
        version,
        "Arch PKGBUILD pkgver",
    )
    _expect_regex(
        "packaging/linux/snap/snapcraft.yaml",
        r"^version:\s*['\"]?([^'\"\s]+)['\"]?",
        version,
        "Snapcraft version",
    )
    _expect_regex(
        "packaging/linux/snap/README.md",
        r"sudo snap install bitchat_([^\s_]+)_amd64\.snap",
        version,
        "Snap README install command version",
    )

    metainfo_root = ET.fromstring(
        _read_text("packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml")
    )
    first_release = metainfo_root.find("./releases/release")
    if first_release is None or first_release.attrib.get("version") != version:
        found_meta = (
            first_release.attrib.get("version") if first_release is not None else None
        )
        raise AssertionError(
            "packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml: "
            f"latest <release version> is {found_meta!r}, expected {version!r}"
        )

    # Active changelog top heading
    _expect_regex(
        "CHANGELOG.md",
        r"^##\s+\[([^\]]+)\]",
        version,
        "CHANGELOG.md top release heading",
    )

    # Active website release metadata
    releases_data = json.loads(_read_text("website/assets/data/releases.json"))
    if releases_data.get("version") != version:
        raise AssertionError(
            f"website/assets/data/releases.json version={releases_data.get('version')!r} != {version!r}"
        )
    if releases_data.get("release_tag") != f"v{version}":
        raise AssertionError(
            f"website/assets/data/releases.json release_tag={releases_data.get('release_tag')!r} != v{version!r}"
        )
    _expect_regex(
        "website/index.html",
        r'"softwareVersion":\s*"([^"]+)"',
        version,
        "website/index.html JSON-LD softwareVersion",
    )
    _expect_regex(
        "website/index.html",
        r'<span class="brand-badge">v([^<]+)</span>',
        version,
        "website/index.html brand-badge",
    )
    _expect_regex(
        "website/index.html",
        r"Release v(\d+\.\d+\.\d+(?:[a-zA-Z0-9._-]*)?)",
        version,
        "website/index.html hero release version",
    )
    _expect_regex(
        "website/index.html",
        r"BitChat-([^\s<\"']+)-windows-x64\.exe",
        version,
        "website/index.html Windows release installer version",
    )
    _expect_regex(
        "website/downloads.html",
        r'<span class="brand-badge">v([^<]+)</span>',
        version,
        "website/downloads.html brand-badge",
    )
    _expect_regex(
        "website/roadmap.html",
        r'<span class="brand-badge">v([^<]+)</span>',
        version,
        "website/roadmap.html brand-badge",
    )
    for page in (
        "website/about.html",
        "website/privacy.html",
        "website/security.html",
        "website/terms.html",
        "website/404.html",
    ):
        _expect_regex(
            page,
            r'<span class="brand-badge">v([^<]+)</span>',
            version,
            f"{page} brand-badge",
        )
    _expect_regex(
        "docs/RELEASE_PROCESS.md",
        r"^# BitChat Release Engineering Process \(`v([^`]+)`\)",
        version,
        "docs/RELEASE_PROCESS.md heading version",
    )
    msix_tpl = _read_text("packaging/windows/msix/AppxManifest.xml.template")
    if 'Version="{msix_version}"' not in msix_tpl:
        raise AssertionError(
            'packaging/windows/msix/AppxManifest.xml.template missing Version="{msix_version}" placeholder'
        )
    _expect_regex(
        "README.md",
        r"\*\*What's New in `v(\d+\.\d+\.\d+)`:\*\*",
        version,
        "README.md What's New release version",
    )
    _expect_regex(
        "README.md",
        r"WinGet-Java--Mx\.BitChat%20v(\d+\.\d+\.\d+)-",
        version,
        "README.md WinGet badge version",
    )
    _expect_regex(
        "docs/DOWNLOAD.md",
        r"releases/download/v([^/]+)/BitChat-",
        version,
        "docs/DOWNLOAD.md latest installer tag URL",
    )
    _expect_regex(
        "website/docs.html",
        r'<span class="brand-badge">v([^<]+)</span>',
        version,
        "website/docs.html brand-badge",
    )
    _expect_regex(
        "website/docs.html",
        r'href="https://github\.com/Java-Mx/bitchat-rustpy/releases/tag/v([^"]+)"',
        version,
        "website/docs.html Production GitHub Release tag URL",
    )
    _expect_regex(
        "website/docs.html",
        r'<span class="doc-list-title">v([^<\s]+) Production GitHub Release Notes &amp; Checksums</span>',
        version,
        "website/docs.html Production GitHub Release Notes title",
    )
    _expect_regex(
        "website/docs.html",
        r'<span class="doc-list-path">releases/tag/v([^<\s]+)</span>',
        version,
        "website/docs.html Production GitHub Release path label",
    )

    # Active standalone Windows download page & platform guides
    _expect_regex(
        "docs/download/index.html",
        r"<title>Download BitChat ([^\s<]+) for Windows \(x64\)",
        version,
        "docs/download/index.html title version",
    )
    _expect_regex(
        "docs/download/index.html",
        r'<div class="meta-label">Version</div>\s*<div class="meta-value">([^<]+)</div>',
        version,
        "docs/download/index.html Version metadata",
    )
    _expect_regex(
        "docs/download/index.html",
        r"releases/download/v([^/]+)/BitChat-",
        version,
        "docs/download/index.html download tag URL",
    )
    _expect_all_regex(
        "docs/download/index.html",
        r'BitChat-([^\s<"]+)-windows-x64\.exe',
        version,
        "docs/download/index.html Windows installer filenames",
    )
    _expect_regex(
        "docs/download/index.html",
        r"<strong>v([^\s<]+) Highlights:</strong>",
        version,
        "docs/download/index.html Highlights heading",
    )
    _expect_all_regex(
        "docs/platform/WINDOWS.md",
        r"BitChat-(\d+\.\d+\.\d+(?:[a-zA-Z0-9._-]*)?)-windows-x64\.exe",
        version,
        "docs/platform/WINDOWS.md Windows installer filenames",
    )
    _expect_regex(
        "docs/platform/LINUX.md",
        r"BitChat `v([^`]+)` operates across two independent local transport stacks",
        version,
        "docs/platform/LINUX.md runtime architecture version",
    )
    _expect_all_regex(
        "docs/platform/LINUX.md",
        r"bitchat_([^\s_]+)_amd64\.deb",
        version,
        "docs/platform/LINUX.md .deb package filenames",
    )
    _expect_all_regex(
        "docs/platform/LINUX.md",
        r"BitChat-([^\s-]+)-x86_64\.AppImage",
        version,
        "docs/platform/LINUX.md AppImage filenames",
    )
    _expect_regex(
        "docs/platform/LINUX.md",
        r"bitchat-([^\s-]+)-1\.\*\.x86_64\.rpm",
        version,
        "docs/platform/LINUX.md RPM filename",
    )
    _expect_regex(
        "docs/platform/MACOS.md",
        r"^# macOS Platform Support & Status \(`v([^`]+)`\)",
        version,
        "docs/platform/MACOS.md heading version",
    )
    _expect_regex(
        "docs/platform/MACOS.md",
        r"^## 1\. Capability Matrix on macOS \(`v([^`]+)`\)",
        version,
        "docs/platform/MACOS.md capability matrix version",
    )
    _expect_all_regex(
        "docs/platform/MACOS.md",
        r"bitchat-([^\s-]+)-cp312-abi3-macosx_11_0_arm64\.whl",
        version,
        "docs/platform/MACOS.md arm64 wheel filenames",
    )
    _expect_regex(
        "PRIVACY_POLICY.md",
        r"^\*\*Applicable Release:\*\*\s*BitChat\s*`v([^`]+)`",
        version,
        "PRIVACY_POLICY.md Applicable Release",
    )
    _expect_regex(
        "TERMS_OF_USE.md",
        r"^\*\*Applicable Release:\*\*\s*BitChat\s*`v([^`]+)`",
        version,
        "TERMS_OF_USE.md Applicable Release",
    )

    if check_runtime:
        import bitchat
        from bitchat._native import HAS_NATIVE_CORE, _core

        if bitchat.__version__ != version:
            raise AssertionError(
                f"bitchat.__version__={bitchat.__version__!r} != {version!r}"
            )
        if not HAS_NATIVE_CORE or _core is None:
            raise AssertionError("Native Rust core (bitchat._bitchat_core) not loaded")
        native_ver = str(_core.native_core_version())
        if native_ver != version:
            raise AssertionError(
                f"_bitchat_core.native_core_version()={native_ver!r} != {version!r}"
            )
        cli = subprocess.run(
            [sys.executable, "-m", "bitchat", "--version"],
            capture_output=True,
            text=True,
            check=False,
        )
        cli_out = (cli.stdout or cli.stderr).strip()
        if cli.returncode != 0 or version not in cli_out:
            raise AssertionError(
                f"CLI --version failed or mismatched: rc={cli.returncode}, out={cli_out!r}"
            )

    return version


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate BitChat version consistency."
    )
    parser.add_argument(
        "--check-runtime",
        action="store_true",
        help="Also verify imported bitchat.__version__, native Rust core version, and CLI --version.",
    )
    args = parser.parse_args()
    try:
        ver = check_all_versions(check_runtime=args.check_runtime)
    except Exception as exc:
        print(f"VERSION CONSISTENCY CHECK FAILED: {exc}", file=sys.stderr)
        return 1
    mode = "metadata + runtime" if args.check_runtime else "metadata"
    print(f"Version consistency OK ({mode}): {ver}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
