"""AES-256-GCM encryption wrapper backed by Rust ``bitchat._bitchat_core``.

Wire format (matching Rust):
    ``nonce(12 bytes) || ciphertext+tag(N+16 bytes)``
"""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import DecryptionError, EncryptionError

AES_KEY_SIZE: int = 32
"""Required AES-256 key size in bytes."""

AES_NONCE_SIZE: int = 12
"""Required AES-GCM nonce size in bytes (96-bit random nonce)."""

AES_TAG_SIZE: int = 16
"""AES-GCM authentication tag size appended to ciphertext."""

_MIN_CIPHERTEXT_SIZE: int = AES_NONCE_SIZE + AES_TAG_SIZE
"""Minimum valid AES-GCM payload size: nonce(12) + tag(16)."""


def encrypt(key: bytes, plaintext: bytes) -> bytes:
    """Encrypt ``plaintext`` with AES-256-GCM using a fresh random nonce."""
    _validate_key(key)
    if not isinstance(plaintext, (bytes, bytearray, memoryview)):
        raise EncryptionError(
            f"AES-256-GCM plaintext must be bytes, got {type(plaintext).__name__}"
        )
    core = require_native_core("aes_gcm_encrypt")
    try:
        return bytes(core.aes_gcm_encrypt(bytes(key), bytes(plaintext)))
    except ValueError as exc:
        raise_mapped_error(exc)


def encrypt_with_key(key: bytes, plaintext: bytes) -> bytes:
    """Encrypt with an explicit channel key. Alias for ``encrypt``."""
    return encrypt(key, plaintext)


def decrypt(key: bytes, data: bytes) -> bytes:
    """Decrypt an AES-256-GCM payload in ``nonce || ciphertext+tag`` format."""
    _validate_key(key)
    if not isinstance(data, (bytes, bytearray)):
        raise DecryptionError(f"AES-GCM input must be bytes, got {type(data).__name__}")
    core = require_native_core("aes_gcm_decrypt")
    try:
        return bytes(core.aes_gcm_decrypt(bytes(key), bytes(data)))
    except ValueError as exc:
        raise_mapped_error(exc)


def decrypt_with_key(key: bytes, data: bytes) -> bytes:
    """Decrypt a channel-key-encrypted payload. Alias for ``decrypt``."""
    return decrypt(key, data)


def _validate_key(key: object) -> None:
    """Raise EncryptionError if the AES key is not valid."""
    if not isinstance(key, (bytes, bytearray)):
        raise EncryptionError(f"AES key must be bytes, got {type(key).__name__}")
    if len(key) != AES_KEY_SIZE:  # type: ignore[arg-type]
        raise EncryptionError(
            f"AES-256 key must be {AES_KEY_SIZE} bytes, got {len(key)}"  # type: ignore[arg-type]
        )
