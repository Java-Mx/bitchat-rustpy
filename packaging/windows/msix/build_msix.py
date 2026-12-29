#!/usr/bin/env python3
"""BitChat Windows MSIX / Microsoft Store & Direct Website Packaging Pipeline.

Builds a separate x64 full-trust MSIX package from the standalone Rust-native
binary bundle (`dist/bitchat/bitchat.exe`) without replacing or altering the
existing Inno Setup `.exe` installer channel.

Key invariants:
- Zero CPython, zero PyInstaller `_internal/`, and zero `_bitchat_core*.pyd`
  in the MSIX payload.
- Never fabricates Microsoft Partner Center Package Identity or Publisher values.
  Staging defaults are explicitly labeled unsigned/dev and rejected in
  `--store-release` mode unless real Partner Center values are provided.
- Excludes `bitchat-fw-helper.exe` (which embeds `requireAdministrator` and is
  incompatible with Store MSIX packaging; MSIX runs strictly as standard user).
- Preserves existing `%USERPROFILE%\\.bitchat\\` user data and identity keys.
- Supports optional Authenticode signing when `WINDOWS_SIGNING_CERT` and
  `WINDOWS_SIGNING_PASSWORD` are configured (Windows refuses unsigned `.msix`
  packages downloaded directly from websites).
"""

from __future__ import annotations

import argparse
import hashlib
import os
import re
import shutil
import struct
import subprocess
import tomllib
import xml.etree.ElementTree as ET
import zlib
from pathlib import Path
from xml.sax.saxutils import escape

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
MSIX_DIR = Path(__file__).resolve().parent
DIST_DIR = REPO_ROOT / "dist"
BUILD_DIR = REPO_ROOT / "build" / "msix"
TEMPLATE_PATH = MSIX_DIR / "AppxManifest.xml.template"

DEFAULT_STAGING_IDENTITY = "Java-Mx.BitChat.DevStaging"
DEFAULT_STAGING_PUBLISHER = "CN=BitChat-DevStaging-Unsigned"
DEFAULT_STAGING_PUBLISHER_DISPLAY = "Java-Mx (Local Staging)"

REQUIRED_VISUAL_ASSETS: dict[str, tuple[int, int]] = {
    "StoreLogo.png": (50, 50),
    "Square44x44Logo.png": (44, 44),
    "Square150x150Logo.png": (150, 150),
    "Wide310x150Logo.png": (310, 150),
    "SplashScreen.png": (620, 300),
}

# BitChat brand colors: deep navy (#0A192F), cobalt (#0040A1),
# bright cyan (#05CDFF), white (#FFFFFF)
_BG_RGBA = (0x0A, 0x19, 0x2F, 0xFF)
_COBALT_RGBA = (0x00, 0x40, 0xA1, 0xFF)
_CYAN_RGBA = (0x05, 0xCD, 0xFF, 0xFF)
_WHITE_RGBA = (0xFF, 0xFF, 0xFF, 0xFF)

# 8x8 pixel BitChat geometric B-monogram bitmap for crisp stdlib PNG asset generation
_BITCHAT_GLYPH = (
    "11111100",
    "11000110",
    "11000110",
    "11111100",
    "11000110",
    "11000110",
    "11000110",
    "11111100",
)


def get_authoritative_version() -> str:
    """Return authoritative version from root Cargo.toml."""
    data = tomllib.loads((REPO_ROOT / "Cargo.toml").read_text(encoding="utf-8"))
    version = str(data["workspace"]["package"]["version"]).strip()
    if not re.match(r"^\d+\.\d+\.\d+$", version):
        raise ValueError(
            f"Unsupported version format for MSIX 4-part conversion: {version!r}"
        )
    return version


def to_msix_four_part_version(version: str, revision: int = 0) -> str:
    """Convert semantic version `X.Y.Z` to MSIX four-part version `X.Y.Z.R`."""
    if not re.match(r"^\d+\.\d+\.\d+$", version):
        raise ValueError(f"Invalid semantic version for MSIX: {version!r}")
    if not (0 <= revision <= 65535):
        raise ValueError(f"MSIX revision must be 0..65535, got {revision}")
    return f"{version}.{revision}"


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def generate_brand_png(output_path: Path, width: int, height: int) -> None:
    """Generate a crisp RGBA PNG brand tile with zero external image dependencies."""
    pixels = bytearray(width * height * 4)

    # Fill background
    for i in range(0, len(pixels), 4):
        pixels[i : i + 4] = bytes(_BG_RGBA)

    # Centered square cobalt badge frame
    badge_size = max(16, int(min(width, height) * 0.62))
    bx0 = (width - badge_size) // 2
    by0 = (height - badge_size) // 2
    bx1 = bx0 + badge_size
    by1 = by0 + badge_size
    border = max(1, badge_size // 18)

    for y in range(by0, by1):
        for x in range(bx0, bx1):
            is_edge = (
                x < bx0 + border
                or x >= bx1 - border
                or y < by0 + border
                or y >= by1 - border
            )
            rgba = _CYAN_RGBA if is_edge else _COBALT_RGBA
            off = (y * width + x) * 4
            pixels[off : off + 4] = bytes(rgba)

    # Centered 8x8 pixel monogram inside badge
    glyph_area = max(8, int(badge_size * 0.56))
    cell = max(1, glyph_area // 8)
    gw = cell * 8
    gh = cell * 8
    gx0 = (width - gw) // 2
    gy0 = (height - gh) // 2

    for row_idx, row in enumerate(_BITCHAT_GLYPH):
        for col_idx, ch in enumerate(row):
            if ch != "1":
                continue
            rgba = _CYAN_RGBA if (row_idx < 3 and col_idx < 2) else _WHITE_RGBA
            for dy in range(cell):
                py = gy0 + row_idx * cell + dy
                if not (0 <= py < height):
                    continue
                for dx in range(cell):
                    px = gx0 + col_idx * cell + dx
                    if 0 <= px < width:
                        off = (py * width + px) * 4
                        pixels[off : off + 4] = bytes(rgba)

    raw_rows = bytearray()
    stride = width * 4
    for y in range(height):
        raw_rows.append(0)  # Filter type 0 (None)
        raw_rows.extend(pixels[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", zlib.compress(bytes(raw_rows), level=9))
        + _png_chunk(b"IEND", b"")
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_bytes(png_bytes)


def render_appx_manifest(
    *,
    version: str,
    identity_name: str,
    publisher: str,
    publisher_display_name: str,
    revision: int = 0,
    store_release: bool = False,
) -> str:
    """Render AppxManifest.xml with strict Store-release identity validation."""
    if not publisher.strip().startswith("CN="):
        raise ValueError(
            "MSIX Publisher must be a valid X.509 distinguished name "
            f"starting with 'CN=', got {publisher!r}"
        )
    if store_release and (
        identity_name == DEFAULT_STAGING_IDENTITY
        or publisher == DEFAULT_STAGING_PUBLISHER
        or "DevStaging" in identity_name
        or "Unsigned" in publisher
    ):
        raise ValueError(
            "Refusing --store-release with local staging identity/publisher. "
            "Provide real Microsoft Partner Center MSIX_PACKAGE_IDENTITY_NAME "
            "and MSIX_PUBLISHER values."
        )

    msix_version = to_msix_four_part_version(version, revision=revision)
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    return template.format(
        identity_name=escape(identity_name.strip()),
        publisher=escape(publisher.strip()),
        publisher_display_name=escape(publisher_display_name.strip()),
        msix_version=msix_version,
    )


def validate_staged_msix_layout(
    staging_dir: Path,
    *,
    expected_version: str,
    require_python_free: bool = True,
) -> None:
    """Validate AppxManifest.xml invariants, visual assets, and payload layout."""
    manifest_path = staging_dir / "AppxManifest.xml"
    if not manifest_path.is_file():
        raise FileNotFoundError(f"Missing AppxManifest.xml in {staging_dir}")

    root = ET.parse(manifest_path).getroot()
    ns = {
        "m": "http://schemas.microsoft.com/appx/manifest/foundation/windows10",
        "uap": "http://schemas.microsoft.com/appx/manifest/uap/windows10",
        "uap5": "http://schemas.microsoft.com/appx/manifest/uap/windows10/5",
        "rescap": "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities",
    }

    identity = root.find("m:Identity", ns)
    if identity is None:
        raise ValueError("AppxManifest.xml missing <Identity> element")
    expected_four_part = to_msix_four_part_version(expected_version)
    if identity.attrib.get("Version") != expected_four_part:
        found_ver = identity.attrib.get("Version")
        raise ValueError(
            f"MSIX Identity Version mismatch: {found_ver!r} != {expected_four_part!r}"
        )
    if identity.attrib.get("ProcessorArchitecture") != "x64":
        raise ValueError("MSIX ProcessorArchitecture must be 'x64'")

    # Capabilities check
    caps = {
        el.attrib.get("Name") for el in root.findall("m:Capabilities/m:Capability", ns)
    }
    rescaps = {
        el.attrib.get("Name")
        for el in root.findall("m:Capabilities/rescap:Capability", ns)
    }
    devcaps = {
        el.attrib.get("Name")
        for el in root.findall("m:Capabilities/m:DeviceCapability", ns)
    }
    for req in ("internetClientServer", "privateNetworkClientServer"):
        if req not in caps:
            raise ValueError(f"MSIX manifest missing required capability: {req}")
    if "runFullTrust" not in rescaps:
        raise ValueError(
            "MSIX manifest missing required restricted capability: runFullTrust"
        )
    if "bluetooth" not in devcaps:
        raise ValueError("MSIX manifest missing required device capability: bluetooth")

    # Visual assets check (existence + PNG header + exact expected dimensions)
    for asset_name, (exp_w, exp_h) in REQUIRED_VISUAL_ASSETS.items():
        asset_path = staging_dir / "Assets" / asset_name
        if not asset_path.is_file():
            raise FileNotFoundError(f"Missing required MSIX visual asset: {asset_path}")
        raw = asset_path.read_bytes()
        if raw[:8] != b"\x89PNG\r\n\x1a\n" or len(raw) < 24:
            raise ValueError(f"Invalid PNG asset: {asset_path}")
        actual_w, actual_h = struct.unpack(">II", raw[16:24])
        if (actual_w, actual_h) != (exp_w, exp_h):
            raise ValueError(
                f"MSIX asset {asset_name} dimensions "
                f"{(actual_w, actual_h)} != {(exp_w, exp_h)}"
            )

    # Payload checks
    app_dir = staging_dir / "app"
    exe_path = app_dir / "bitchat.exe"
    if not exe_path.is_file():
        raise FileNotFoundError(f"Staged MSIX payload missing executable: {exe_path}")

    # Elevated helper must NEVER be bundled in MSIX Store packages
    forbidden_helper = app_dir / "bitchat-fw-helper.exe"
    if forbidden_helper.exists():
        raise ValueError(
            "Elevated bitchat-fw-helper.exe must be excluded from MSIX packages"
        )

    if require_python_free:
        forbidden: list[str] = []
        if (app_dir / "_internal").exists():
            forbidden.append("_internal/")
        for pat in ("python*.dll", "_bitchat_core*.pyd", "*.pyc"):
            for match in app_dir.rglob(pat):
                forbidden.append(str(match.relative_to(app_dir)))
        if forbidden:
            raise ValueError(
                "Standalone Rust-native MSIX payload must not bundle CPython / "
                "PyInstaller artifacts, found: " + ", ".join(sorted(forbidden))
            )


def stage_msix_payload(
    *,
    source_bundle: Path,
    staging_dir: Path,
    version: str,
    identity_name: str,
    publisher: str,
    publisher_display_name: str,
    revision: int = 0,
    store_release: bool = False,
) -> Path:
    """Assemble a clean MSIX staging dir from the standalone Rust-native payload."""
    if not source_bundle.is_dir():
        raise FileNotFoundError(
            f"Standalone Rust-native payload not found at {source_bundle}. "
            "Run `uv run python packaging/windows/build.py "
            "--skip-installer --skip-winget --skip-fw-helper` first."
        )

    if staging_dir.exists():
        shutil.rmtree(staging_dir)
    staging_dir.mkdir(parents=True, exist_ok=True)

    app_dest = staging_dir / "app"
    shutil.copytree(
        source_bundle,
        app_dest,
        ignore=shutil.ignore_patterns("bitchat-fw-helper.exe", "*.pdb"),
    )

    # Bundle legal docs alongside payload
    for doc_name in ("LICENSE", "PRIVACY_POLICY.md", "TERMS_OF_USE.md", "SECURITY.md"):
        doc_src = REPO_ROOT / doc_name
        if doc_src.is_file():
            shutil.copy2(doc_src, staging_dir / doc_name)

    # Generate required visual assets
    assets_dir = staging_dir / "Assets"
    for filename, (w, h) in REQUIRED_VISUAL_ASSETS.items():
        generate_brand_png(assets_dir / filename, w, h)

    # Write AppxManifest.xml
    manifest_xml = render_appx_manifest(
        version=version,
        identity_name=identity_name,
        publisher=publisher,
        publisher_display_name=publisher_display_name,
        revision=revision,
        store_release=store_release,
    )
    (staging_dir / "AppxManifest.xml").write_text(manifest_xml, encoding="utf-8")

    validate_staged_msix_layout(
        staging_dir,
        expected_version=version,
        require_python_free=True,
    )
    return staging_dir


def locate_makeappx() -> Path | None:
    """Find Windows SDK makeappx.exe across PATH and Windows Kits directories."""
    found = shutil.which("makeappx") or shutil.which("makeappx.exe")
    if found:
        return Path(found)
    kits_root = (
        Path(os.environ.get("PROGRAMFILES(X86)", "C:/Program Files (x86)"))
        / "Windows Kits"
        / "10"
        / "bin"
    )
    if kits_root.is_dir():
        matches = sorted(kits_root.glob("**/x64/makeappx.exe"), reverse=True)
        for match in matches:
            if match.is_file():
                return match
    return None


def calculate_sha256(file_path: Path) -> str:
    sha = hashlib.sha256()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            sha.update(chunk)
    return sha.hexdigest().upper()


def locate_signtool() -> Path | None:
    """Find Windows SDK signtool.exe across PATH and Windows Kits directories."""
    found = shutil.which("signtool") or shutil.which("signtool.exe")
    if found:
        return Path(found)
    kits_root = (
        Path(os.environ.get("PROGRAMFILES(X86)", "C:/Program Files (x86)"))
        / "Windows Kits"
        / "10"
        / "bin"
    )
    if kits_root.is_dir():
        matches = sorted(kits_root.glob("**/x64/signtool.exe"), reverse=True)
        for match in matches:
            if match.is_file():
                return match
    return None


def sign_msix_if_configured(msix_path: Path) -> bool:
    """Sign the MSIX package with Authenticode if signing credentials are present."""
    import base64
    import tempfile

    cert_b64 = os.environ.get("WINDOWS_SIGNING_CERT", "").strip()
    cert_pass = os.environ.get("WINDOWS_SIGNING_PASSWORD", "").strip()
    timestamp_url = (
        os.environ.get("WINDOWS_TIMESTAMP_URL", "").strip()
        or "http://timestamp.digicert.com"
    )

    if not cert_b64:
        print(
            "[i] WINDOWS_SIGNING_CERT not configured — MSIX left unsigned "
            "(suitable for local staging or Partner Center upload; direct website "
            "install requires a trusted code-signing certificate)."
        )
        return False

    signtool_exe = locate_signtool()
    if signtool_exe is None:
        raise FileNotFoundError(
            "WINDOWS_SIGNING_CERT is set but signtool.exe was not found in PATH "
            "or Windows Kits 10 SDK."
        )

    with tempfile.NamedTemporaryFile(suffix=".pfx", delete=False) as tf:
        tf.write(base64.b64decode(cert_b64))
        pfx_path = Path(tf.name)

    try:
        cmd = [
            str(signtool_exe),
            "sign",
            "/fd",
            "SHA256",
            "/tr",
            timestamp_url,
            "/td",
            "SHA256",
            "/f",
            str(pfx_path),
        ]
        if cert_pass:
            cmd.extend(["/p", cert_pass])
        cmd.append(str(msix_path))
        res = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=False,
        )
        if res.returncode != 0:
            raise RuntimeError(
                f"signtool sign failed for MSIX (exit {res.returncode}): "
                f"{res.stderr or res.stdout}"
            )
        print(f"[+] MSIX package signed with Authenticode: {msix_path}")
        return True
    finally:
        pfx_path.unlink(missing_ok=True)


def pack_msix(staging_dir: Path, output_path: Path, makeappx_exe: Path) -> Path:
    """Pack staging_dir into an .msix package using Windows SDK makeappx.exe."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        str(makeappx_exe),
        "pack",
        "/d",
        str(staging_dir),
        "/p",
        str(output_path),
        "/o",
    ]
    res = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if res.returncode != 0 or not output_path.is_file():
        raise RuntimeError(
            f"makeappx pack failed (exit {res.returncode}): {res.stderr or res.stdout}"
        )
    sign_msix_if_configured(output_path)
    sha = calculate_sha256(output_path)
    sha_file = output_path.with_name(f"{output_path.name}.sha256")
    sha_file.write_text(f"{sha} *{output_path.name}\n", encoding="utf-8")
    print(f"[+] MSIX package built: {output_path} (SHA-256: {sha})")
    return output_path


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Build and validate BitChat Windows x64 MSIX package"
    )
    parser.add_argument(
        "--source-dir",
        type=Path,
        default=DIST_DIR / "bitchat",
        help="Path to standalone Rust-native payload (default: dist/bitchat)",
    )
    parser.add_argument(
        "--staging-dir",
        type=Path,
        default=BUILD_DIR / "staging",
        help="Staging directory for MSIX layout",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="Output .msix path (default: dist/BitChat-<ver>-windows-x64.msix)",
    )
    parser.add_argument(
        "--identity-name",
        default=(
            os.environ.get("MSIX_PACKAGE_IDENTITY_NAME", "").strip()
            or DEFAULT_STAGING_IDENTITY
        ),
        help="Partner Center Package Identity Name",
    )
    parser.add_argument(
        "--publisher",
        default=(
            os.environ.get("MSIX_PUBLISHER", "").strip() or DEFAULT_STAGING_PUBLISHER
        ),
        help="Partner Center Publisher DN (CN=...)",
    )
    parser.add_argument(
        "--publisher-display-name",
        default=(
            os.environ.get("MSIX_PUBLISHER_DISPLAY_NAME", "").strip()
            or DEFAULT_STAGING_PUBLISHER_DISPLAY
        ),
        help="Publisher Display Name",
    )
    parser.add_argument(
        "--revision",
        type=int,
        default=0,
        help="Fourth part of MSIX version (default: 0)",
    )
    parser.add_argument(
        "--store-release",
        action="store_true",
        help="Enforce real Partner Center identity/publisher (reject staging defaults)",
    )
    parser.add_argument(
        "--stage-only",
        action="store_true",
        help="Stage and validate MSIX directory without invoking makeappx.exe",
    )
    args = parser.parse_args()

    version = get_authoritative_version()
    stage_msix_payload(
        source_bundle=args.source_dir,
        staging_dir=args.staging_dir,
        version=version,
        identity_name=args.identity_name,
        publisher=args.publisher,
        publisher_display_name=args.publisher_display_name,
        revision=args.revision,
        store_release=args.store_release,
    )
    print(f"[+] MSIX staging and manifest validation passed for v{version}.0")

    if args.stage_only:
        return 0

    makeappx_exe = locate_makeappx()
    if makeappx_exe is None:
        raise FileNotFoundError(
            "makeappx.exe not found on PATH or in Windows Kits 10 SDK. "
            "Install Windows 10/11 SDK or run with --stage-only."
        )

    out_path = args.output or (DIST_DIR / f"BitChat-{version}-windows-x64.msix")
    pack_msix(args.staging_dir, out_path, makeappx_exe)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
