#!/usr/bin/env python3
"""Verify release asset naming, Rustyard pattern uniqueness, checksums, and purity.

Supports two modes:
1. ``--dist-dir <dir>`` (used in ``.github/workflows/release.yml`` before publishing):
   - Verifies each Rustyard platform wildcard pattern matches **exactly one** file.
   - Verifies every expected platform release asset exists and carries the exact
     ``Cargo.toml`` version.
   - Verifies ``SHA256SUMS.txt`` has valid 64-hex SHA-256 entries matching every
     staged binary on disk.
   - Verifies zero legacy Python runtime artifacts (``.whl``, ``python*.dll``,
     ``libpython*.so*``, ``_internal``) are present in ``dist/``.
2. ``--releases-json <path>`` (used in local/CI validation):
   - Verifies the published ``website/assets/data/releases.json`` catalog matches
     every Rustyard platform wildcard pattern uniquely (count == 1) with valid
     64-hex SHA-256 digests and consistent ``Cargo.toml`` version.
"""

from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
import re
import sys
import tomllib
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent

# Authoritative wildcard patterns consumed by Rustyard Store's registry manifest
# (`registry/apps/bitchat.toml` in `rustyardorg/rustyard`).
RUSTYARD_ASSET_PATTERNS: dict[str, str] = {
    "windows-x86_64": "BitChat-*-windows-x64.zip",
    "linux-x86_64": "BitChat-*-x86_64.AppImage",
    "macos-aarch64": "BitChat-*-macos-arm64.tar.gz",
}

# Full set of official binary artifacts expected in every BitChat release.
ALL_RELEASE_PATTERNS: dict[str, str] = {
    **RUSTYARD_ASSET_PATTERNS,
    "windows-exe": "BitChat-*-windows-x64.exe",
    "windows-msix": "BitChat-*-windows-x64.msix",
    "linux-deb": "bitchat_*_amd64.deb",
    "linux-flatpak": "io.github.java_mx.bitchat.flatpak",
}

FORBIDDEN_PYTHON_PATTERNS: tuple[str, ...] = (
    "*.whl",
    "*.pyc",
    "python*.dll",
    "libpython*.so*",
    "_bitchat_core*.so",
    "_bitchat_core*.pyd",
)

HEX64_RE = re.compile(r"^[0-9A-Fa-f]{64}$")


def get_cargo_version() -> str:
    cargo_toml = REPO_ROOT / "Cargo.toml"
    data = tomllib.loads(cargo_toml.read_text(encoding="utf-8"))
    return str(data["workspace"]["package"]["version"]).strip()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        while chunk := fh.read(65536):
            digest.update(chunk)
    return digest.hexdigest().upper()


def _match_unique(names: list[str], pattern: str, label: str) -> str:
    matches = [n for n in names if fnmatch.fnmatchcase(n, pattern)]
    if len(matches) != 1:
        raise AssertionError(
            f"Asset pattern for {label} ({pattern!r}) must match exactly 1 file; "
            f"found {len(matches)}: {matches!r}"
        )
    return matches[0]


def verify_dist_dir(dist_dir: Path, expected_version: str) -> list[str]:
    if not dist_dir.is_dir():
        raise FileNotFoundError(f"Release dist directory not found: {dist_dir}")

    # 1. Fail closed if any legacy Python runtime artifact exists anywhere under dist/
    forbidden_found: list[str] = []
    for item in dist_dir.rglob("*"):
        if item.name == "_internal":
            forbidden_found.append(str(item.relative_to(dist_dir)))
        elif item.is_file():
            for pat in FORBIDDEN_PYTHON_PATTERNS:
                if fnmatch.fnmatchcase(item.name, pat):
                    forbidden_found.append(str(item.relative_to(dist_dir)))
    if forbidden_found:
        raise AssertionError(
            "Release dist/ contains forbidden legacy Python artifacts: "
            + ", ".join(sorted(forbidden_found))
        )

    top_files = sorted(p.name for p in dist_dir.iterdir() if p.is_file())

    # 2. Verify every required release & Rustyard pattern matches unambiguously (count == 1)
    matched: dict[str, str] = {}
    for label, pattern in ALL_RELEASE_PATTERNS.items():
        fname = _match_unique(top_files, pattern, label)
        if "*" in pattern and expected_version not in fname:
            raise AssertionError(
                f"Matched {label} asset {fname!r} does not contain Cargo.toml version {expected_version!r}"
            )
        matched[label] = fname

    # 3. Verify SHA256SUMS.txt matches every matched artifact on disk
    sums_path = dist_dir / "SHA256SUMS.txt"
    if not sums_path.is_file():
        raise FileNotFoundError(f"Missing SHA256SUMS.txt in {dist_dir}")

    parsed_sums: dict[str, str] = {}
    for raw_line in sums_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line:
            continue
        parts = line.split(None, 1)
        if len(parts) != 2:
            raise AssertionError(f"Malformed SHA256SUMS.txt line: {line!r}")
        digest, fname = parts[0].upper(), parts[1].lstrip("*").strip()
        if not HEX64_RE.match(digest):
            raise AssertionError(f"Invalid SHA-256 hex digest for {fname!r}: {digest!r}")
        parsed_sums[fname] = digest

    for label, fname in matched.items():
        if fname not in parsed_sums:
            raise AssertionError(f"SHA256SUMS.txt is missing entry for {label} ({fname})")
        actual = sha256_file(dist_dir / fname)
        if parsed_sums[fname] != actual:
            raise AssertionError(
                f"SHA-256 mismatch for {fname}: SHA256SUMS.txt={parsed_sums[fname]} vs actual={actual}"
            )
        sidecar = dist_dir / f"{fname}.sha256"
        if not sidecar.is_file():
            raise AssertionError(f"Missing sidecar checksum file: {sidecar.name}")
        sidecar_tokens = sidecar.read_text(encoding="utf-8").strip().split()
        if not sidecar_tokens or sidecar_tokens[0].upper() != actual:
            raise AssertionError(
                f"Sidecar {sidecar.name} digest mismatch vs actual {actual}"
            )

    return [matched[k] for k in RUSTYARD_ASSET_PATTERNS]


def verify_releases_json(json_path: Path, expected_version: str) -> list[str]:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    if data.get("version") != expected_version:
        raise AssertionError(
            f"{json_path}: version={data.get('version')!r} != Cargo.toml {expected_version!r}"
        )
    packages = data.get("packages", [])
    filenames = [str(pkg["filename"]) for pkg in packages if isinstance(pkg, dict) and "filename" in pkg]
    matched_rustyard: list[str] = []
    for label, pattern in ALL_RELEASE_PATTERNS.items():
        fname = _match_unique(filenames, pattern, label)
        if "*" in pattern and expected_version not in fname:
            raise AssertionError(
                f"{json_path}: {label} asset {fname!r} does not contain version {expected_version!r}"
            )
        if label in RUSTYARD_ASSET_PATTERNS:
            matched_rustyard.append(fname)

    # Verify every listed binary package has either a valid 64-hex SHA-256 or
    # the canonical pre-tag placeholder before release.yml publishes the tag.
    pre_release_marker = f"Published in v{expected_version} SHA256SUMS.txt upon release"
    for pkg in packages:
        if not isinstance(pkg, dict):
            continue
        if pkg.get("platform") == "source":
            continue
        sha = str(pkg.get("sha256", "")).strip()
        if not HEX64_RE.match(sha) and sha != pre_release_marker:
            raise AssertionError(
                f"{json_path}: package {pkg.get('filename')!r} has invalid SHA-256: {sha!r}"
            )
    return matched_rustyard


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Verify BitChat release assets & Rustyard pattern uniqueness."
    )
    parser.add_argument(
        "--dist-dir",
        type=Path,
        default=None,
        help="Validate staged release binaries and SHA256SUMS.txt in this directory.",
    )
    parser.add_argument(
        "--releases-json",
        type=Path,
        default=None,
        help="Validate published release metadata JSON against Rustyard asset patterns.",
    )
    args = parser.parse_args()

    expected_version = get_cargo_version()
    if args.dist_dir is None and args.releases_json is None:
        args.releases_json = REPO_ROOT / "website" / "assets" / "data" / "releases.json"

    try:
        if args.dist_dir is not None:
            matched = verify_dist_dir(args.dist_dir, expected_version)
            print(
                f"Release dist verification OK (v{expected_version}): "
                + ", ".join(matched)
            )
        if args.releases_json is not None:
            matched = verify_releases_json(args.releases_json, expected_version)
            print(
                f"Release catalog Rustyard pattern check OK (v{expected_version}): "
                + ", ".join(matched)
            )
    except Exception as exc:
        print(f"RELEASE ASSET VERIFICATION FAILED: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
