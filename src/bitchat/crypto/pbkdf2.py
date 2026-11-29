"""PBKDF2-HMAC-SHA256 key derivation backed by Rust ``bitchat._bitchat_core``."""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core

PBKDF2_ITERATIONS: int = 100_000
"""Iteration count matching Rust ``derive_channel_key`` (encryption.rs line 290)."""

PBKDF2_OUTPUT_LENGTH: int = 32
"""Output key length in bytes (AES-256 key)."""


def derive_channel_key(password: str, channel_name: str) -> bytes:
    """Derive a 32-byte AES-256 channel key from a password and channel name."""
    if not isinstance(password, str):
        raise TypeError(f"password must be str, got {type(password).__name__}")
    if not isinstance(channel_name, str):
        raise TypeError(f"channel_name must be str, got {type(channel_name).__name__}")
    core = require_native_core("pbkdf2_derive_channel_key")
    try:
        return bytes(core.pbkdf2_derive_channel_key(password, channel_name))
    except ValueError as exc:
        raise_mapped_error(exc)
