"""HKDF implementations backed by Rust ``bitchat._bitchat_core``."""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core


def noise_hkdf(chaining_key: bytes, ikm: bytes, num_outputs: int) -> list[bytes]:
    """Compute the Noise-protocol HKDF via authoritative Rust core."""
    if num_outputs < 1 or num_outputs > 255:
        raise ValueError(f"num_outputs must be in [1, 255], got {num_outputs}")
    core = require_native_core("noise_hkdf_raw")
    try:
        return [
            bytes(b)
            for b in core.noise_hkdf_raw(bytes(chaining_key), bytes(ikm), num_outputs)
        ]
    except ValueError as exc:
        raise_mapped_error(exc)


def legacy_hkdf(
    ikm: bytes,
    *,
    salt: bytes = b"bitchat-v1",
    info: bytes = b"",
    length: int = 32,
) -> bytes:
    """Derive a symmetric key using standard HKDF-SHA256 via Rust core."""
    core = require_native_core("legacy_hkdf_raw")
    try:
        return bytes(core.legacy_hkdf_raw(bytes(ikm), bytes(salt), bytes(info), length))
    except ValueError as exc:
        raise_mapped_error(exc)
