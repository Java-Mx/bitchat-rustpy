#!/usr/bin/env python3
"""BitChat macOS Native Rust Distribution Builder (v0.6.0).

Builds a standalone macOS Apple Silicon (arm64) or Intel (x86_64) native binary
via Cargo (`bitchat-cli`, zero CPython / PyO3 runtime) and packages a verified
`.tar.gz` archive + `.sha256` checksum.
"""

from __future__ import annotations

import argparse
import hashlib
import platform
import shutil
import subprocess
import tarfile
import tomllib
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DIST_DIR = REPO_ROOT / "dist"


def get_authoritative_version() -> str:
    cargo_toml = REPO_ROOT / "Cargo.toml"
    data = tomllib.loads(cargo_toml.read_text(encoding="utf-8"))
    return str(data["workspace"]["package"]["version"]).strip()


def calculate_sha256(file_path: Path) -> str:
    sha = hashlib.sha256()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            sha.update(chunk)
    return sha.hexdigest().upper()


def build_macos_archive(arch: str | None = None, skip_build: bool = False) -> Path:
    version = get_authoritative_version()
    resolved_arch = arch or (
        "arm64" if platform.machine() in ("arm64", "aarch64") else "x86_64"
    )

    if not skip_build:
        cmd = [
            "cargo",
            "build",
            "--release",
            "--manifest-path",
            str(REPO_ROOT / "Cargo.toml"),
            "-p",
            "bitchat-cli",
            "--no-default-features",
        ]
        res = subprocess.run(cmd, cwd=str(REPO_ROOT), check=False)
        if res.returncode != 0:
            raise RuntimeError(f"Cargo build for macOS failed (exit {res.returncode})")

    bin_path = REPO_ROOT / "target" / "release" / "bitchat"
    if not bin_path.is_file():
        raise FileNotFoundError(f"Standalone Rust binary not found at {bin_path}")

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    archive_stem = f"BitChat-{version}-macos-{resolved_arch}"
    stage_dir = DIST_DIR / archive_stem
    if stage_dir.exists():
        shutil.rmtree(stage_dir)
    stage_dir.mkdir(parents=True)

    staged_bin = stage_dir / "bitchat"
    shutil.copy2(bin_path, staged_bin)
    staged_bin.chmod(0o755)
    for doc in (
        "LICENSE",
        "README.md",
        "PRIVACY_POLICY.md",
        "TERMS_OF_USE.md",
        "SECURITY.md",
    ):
        src = REPO_ROOT / doc
        if src.is_file():
            shutil.copy2(src, stage_dir / doc)

    archive_path = DIST_DIR / f"{archive_stem}.tar.gz"
    with tarfile.open(archive_path, "w:gz") as tar:
        tar.add(stage_dir, arcname=archive_stem)

    sha = calculate_sha256(archive_path)
    sha_file = DIST_DIR / f"{archive_path.name}.sha256"
    sha_file.write_text(f"{sha} *{archive_path.name}\n", encoding="utf-8")
    shutil.rmtree(stage_dir)
    print(f"[+] macOS Rust-native archive ready: {archive_path} (SHA-256: {sha})")
    return archive_path


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Build standalone Rust macOS BitChat archive"
    )
    parser.add_argument(
        "--arch",
        default=None,
        help="Target arch label (arm64 or x86_64)",
    )
    parser.add_argument(
        "--skip-build",
        action="store_true",
        help="Reuse existing target/release/bitchat",
    )
    args = parser.parse_args()
    build_macos_archive(arch=args.arch, skip_build=args.skip_build)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
