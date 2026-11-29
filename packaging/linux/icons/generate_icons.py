#!/usr/bin/env python3
"""Generate canonical Linux hicolor icons from the official BitChat framed SVG.

Uses ``packaging/windows/assets/Bitchat-Icon-Framed.svg`` as the single
authoritative brand artwork and writes:

- ``packaging/linux/icons/hicolor/scalable/apps/bitchat.svg`` (centered square SVG)
- ``packaging/linux/icons/hicolor/<N>x<N>/apps/bitchat.png`` for
  ``N`` in ``(16, 22, 24, 32, 48, 64, 128, 256, 512)``

All generated PNGs are 32-bit RGBA with preserved outer transparency and
analytical signed-distance anti-aliasing.
"""

from __future__ import annotations

import importlib.util
import struct
import sys
import xml.etree.ElementTree as ET
import zlib
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
CANONICAL_SVG = (
    REPO_ROOT / "packaging" / "windows" / "assets" / "Bitchat-Icon-Framed.svg"
)
HICOLOR_DIR = Path(__file__).resolve().parent / "hicolor"

HICOLOR_PNG_SIZES: tuple[int, ...] = (
    16,
    22,
    24,
    32,
    48,
    64,
    128,
    256,
    512,
)


def _load_windows_assets_module():
    mod_path = REPO_ROOT / "packaging" / "windows" / "assets.py"
    spec = importlib.util.spec_from_file_location("_bitchat_win_assets", mod_path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def encode_png_rgba(width: int, height: int, rows: list[bytearray]) -> bytes:
    """Encode a list of RGBA scanlines into a valid 8-bit RGBA PNG byte stream."""

    def _chunk(chunk_type: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)

    raw = bytearray()
    for row in rows:
        raw.append(0)  # Filter type 0 (None)
        raw.extend(row)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=9)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _chunk(b"IHDR", ihdr)
        + _chunk(b"IDAT", idat)
        + _chunk(b"IEND", b"")
    )


def build_square_scalable_svg(source_svg: Path) -> str:
    """Wrap the canonical 245x257 framed SVG in a centered 256x256 square viewBox."""
    svg_text = source_svg.read_text(encoding="utf-8").strip()
    root = ET.fromstring(svg_text)
    view_box = root.attrib.get("viewBox", "0 0 245 257").split()
    vb_w = float(view_box[2])
    vb_h = float(view_box[3])
    canvas = 256.0
    scale = min(canvas / vb_w, canvas / vb_h)
    tx = (canvas - vb_w * scale) * 0.5
    ty = (canvas - vb_h * scale) * 0.5

    inner_lines: list[str] = []
    for child in root:
        tag = child.tag.split("}")[-1]
        attrs = " ".join(f'{k}="{v}"' for k, v in child.attrib.items())
        inner_lines.append(f"    <{tag} {attrs}/>")

    inner = "\n".join(inner_lines)
    return (
        '<svg width="256" height="256" viewBox="0 0 256 256" fill="none" '
        'xmlns="http://www.w3.org/2000/svg">\n'
        f'  <g transform="translate({tx:.4f} {ty:.4f}) scale({scale:.6f})">\n'
        f"{inner}\n"
        "  </g>\n"
        "</svg>\n"
    )


def generate_linux_hicolor_icons(
    output_hicolor_dir: Path = HICOLOR_DIR,
    source_svg: Path = CANONICAL_SVG,
) -> list[Path]:
    """Generate the complete Linux hicolor PNG + scalable SVG icon hierarchy."""
    if not source_svg.is_file():
        raise FileNotFoundError(f"Canonical BitChat SVG not found at {source_svg}")

    win_assets = _load_windows_assets_module()
    written: list[Path] = []

    # 1. Scalable centered square SVG
    scalable_dir = output_hicolor_dir / "scalable" / "apps"
    scalable_dir.mkdir(parents=True, exist_ok=True)
    svg_dest = scalable_dir / "bitchat.svg"
    svg_dest.write_text(build_square_scalable_svg(source_svg), encoding="utf-8")
    written.append(svg_dest)

    # 2. All standard hicolor PNG sizes rasterized cleanly from canonical SVG
    for size in HICOLOR_PNG_SIZES:
        size_dir = output_hicolor_dir / f"{size}x{size}" / "apps"
        size_dir.mkdir(parents=True, exist_ok=True)
        rows = win_assets.render_framed_svg_rgba(source_svg, size=size)
        png_bytes = encode_png_rgba(size, size, rows)
        png_dest = size_dir / "bitchat.png"
        png_dest.write_bytes(png_bytes)
        written.append(png_dest)

    return written


def main() -> int:
    paths = generate_linux_hicolor_icons()
    print(f"Generated {len(paths)} canonical Linux hicolor icon files:")
    for path in paths:
        print(f"  - {path.relative_to(REPO_ROOT)} ({path.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
