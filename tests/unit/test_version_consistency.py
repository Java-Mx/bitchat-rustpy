"""Automated repository-wide version consistency & anti-drift tests."""

from __future__ import annotations

import importlib.util
import re
import tomllib
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]


def _load_check_versions_module():
    script_path = REPO_ROOT / "scripts" / "check_versions.py"
    spec = importlib.util.spec_from_file_location("check_versions", script_path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _authoritative_version() -> str:
    cargo = tomllib.loads((REPO_ROOT / "Cargo.toml").read_text(encoding="utf-8"))
    return str(cargo["workspace"]["package"]["version"]).strip()


def test_python_production_manifests_are_retired() -> None:
    """v0.7.0 is Rust-only: pyproject.toml, uv.lock, and src/bitchat/*.py must not exist."""
    assert not (REPO_ROOT / "pyproject.toml").exists()
    assert not (REPO_ROOT / "uv.lock").exists()
    src_bitchat = REPO_ROOT / "src" / "bitchat"
    assert not (src_bitchat.exists() and any(src_bitchat.rglob("*.py")))


def test_check_versions_script_passes_full_metadata_and_runtime_gate() -> None:
    """scripts/check_versions.py must pass across all active surfaces and runtime."""
    mod = _load_check_versions_module()
    verified = mod.check_all_versions(check_runtime=True)
    assert verified == _authoritative_version()


def test_active_markdown_headings_carry_no_stale_release_versions() -> None:
    """Active non-historical Markdown docs must never carry stale top-level version headings."""
    expected = _authoritative_version()
    active_docs = [
        "SECURITY.md",
        "SUPPORT.md",
        "PRIVACY_POLICY.md",
        "TERMS_OF_USE.md",
        "docs/INDEX.md",
        "docs/DEVELOPMENT.md",
        "docs/REQUIREMENTS.md",
        "docs/RELEASE_PROCESS.md",
        "docs/UNINSTALLATION.md",
        "docs/platform/WINDOWS.md",
        "docs/platform/LINUX.md",
        "docs/platform/MACOS.md",
        "docs/protocol/COMPATIBILITY.md",
        "docs/protocol/OVERVIEW.md",
        "docs/protocol/ROUTING.md",
        "docs/security/CRYPTOGRAPHY.md",
        "docs/security/DATA_HANDLING.md",
        "docs/security/NOISE.md",
    ]
    heading_ver_re = re.compile(r"^#{1,3}\s+.*\(`?v(0\.\d+\.\d+)`?\)")
    for rel in active_docs:
        text = (REPO_ROOT / rel).read_text(encoding="utf-8")
        for lineno, line in enumerate(text.splitlines(), 1):
            m = heading_ver_re.match(line)
            if m is not None:
                assert m.group(1) == expected, (
                    f"{rel}:{lineno} has stale heading version v{m.group(1)} "
                    f"(expected v{expected}): {line!r}"
                )


def test_security_policy_reflects_actual_rust_crypto_and_ci_gates() -> None:
    """SECURITY.md must not advertise removed Python crypto fallbacks or wrong Noise cipher."""
    text = (REPO_ROOT / "SECURITY.md").read_text(encoding="utf-8")
    assert "Noise_XX_25519_AESGCM_SHA256" not in text
    assert "Python Protocol & Mesh Fallback" not in text
    assert "bandit" not in text.lower()
    assert "Noise_XX_25519_ChaChaPoly_SHA256" in text
