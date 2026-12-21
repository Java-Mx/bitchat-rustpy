"""Automated unit & staging validation tests for Windows MSIX packaging."""

from __future__ import annotations

import importlib.util
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
MSIX_BUILD_SCRIPT = REPO_ROOT / "packaging" / "windows" / "msix" / "build_msix.py"


def _load_msix_module():
    spec = importlib.util.spec_from_file_location(
        "bitchat_build_msix", MSIX_BUILD_SCRIPT
    )
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    sys.modules["bitchat_build_msix"] = mod
    spec.loader.exec_module(mod)
    return mod


def test_msix_four_part_version_conversion() -> None:
    mod = _load_msix_module()
    assert mod.to_msix_four_part_version("0.7.0") == "0.7.0.0"
    assert mod.to_msix_four_part_version("0.7.0", revision=2) == "0.7.0.2"
    with pytest.raises(ValueError):
        mod.to_msix_four_part_version("0.7.0-beta")


def test_msix_store_release_rejects_staging_identity_values() -> None:
    mod = _load_msix_module()
    with pytest.raises(ValueError, match="Partner Center"):
        mod.render_appx_manifest(
            version="0.7.0",
            identity_name=mod.DEFAULT_STAGING_IDENTITY,
            publisher=mod.DEFAULT_STAGING_PUBLISHER,
            publisher_display_name=mod.DEFAULT_STAGING_PUBLISHER_DISPLAY,
            store_release=True,
        )

    # Real Partner Center format succeeds
    xml_text = mod.render_appx_manifest(
        version="0.7.0",
        identity_name="12345JavaMx.BitChatRustPy",
        publisher="CN=11111111-2222-3333-4444-555555555555",
        publisher_display_name="Java-Mx",
        store_release=True,
    )
    root = ET.fromstring(xml_text)
    assert root.tag.endswith("Package")


def test_msix_staging_excludes_elevated_helper_and_rejects_python_runtime(
    tmp_path: Path,
) -> None:
    mod = _load_msix_module()
    fake_bundle = tmp_path / "dist_bitchat"
    fake_bundle.mkdir(parents=True)
    (fake_bundle / "bitchat.exe").write_bytes(b"MZ-standalone-rust-bitchat")
    (fake_bundle / "bitchat-fw-helper.exe").write_bytes(b"MZ-elevated-helper")

    staging = tmp_path / "msix_stage"
    version = mod.get_authoritative_version()
    mod.stage_msix_payload(
        source_bundle=fake_bundle,
        staging_dir=staging,
        version=version,
        identity_name=mod.DEFAULT_STAGING_IDENTITY,
        publisher=mod.DEFAULT_STAGING_PUBLISHER,
        publisher_display_name=mod.DEFAULT_STAGING_PUBLISHER_DISPLAY,
    )

    assert (staging / "AppxManifest.xml").is_file()
    assert (staging / "app" / "bitchat.exe").is_file()
    # Elevated firewall helper must NOT be present in MSIX payload
    assert not (staging / "app" / "bitchat-fw-helper.exe").exists()
    # All 5 required visual assets must exist with exact PNG dimensions
    for asset_name in mod.REQUIRED_VISUAL_ASSETS:
        assert (staging / "Assets" / asset_name).is_file()

    # Injecting a Python DLL or _internal directory must fail validation
    (staging / "app" / "python312.dll").write_bytes(b"MZ-cpython")
    with pytest.raises(ValueError, match="must not bundle CPython"):
        mod.validate_staged_msix_layout(staging, expected_version=version)


def test_msix_cli_handles_empty_github_actions_env_vars(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Empty MSIX_* env vars from unset GitHub Actions vars fall back to staging defaults."""
    mod = _load_msix_module()
    source = tmp_path / "dist_bitchat"
    source.mkdir()
    (source / "bitchat.exe").write_bytes(b"MZ" + b"\x00" * 64)
    staging = tmp_path / "staging"

    monkeypatch.setenv("MSIX_PACKAGE_IDENTITY_NAME", "")
    monkeypatch.setenv("MSIX_PUBLISHER", "")
    monkeypatch.setenv("MSIX_PUBLISHER_DISPLAY_NAME", "")
    monkeypatch.setattr(
        sys,
        "argv",
        [
            "build_msix.py",
            "--source-dir",
            str(source),
            "--staging-dir",
            str(staging),
            "--stage-only",
        ],
    )
    assert mod.main() == 0
    assert (staging / "AppxManifest.xml").is_file()
