"""Ed25519 digital signature wrapper backed by Rust ``bitchat._bitchat_core``.

Key and signature sizes:
  - Private key (seed): 32 bytes
  - Public key: 32 bytes
  - Signature: 64 bytes

Do NOT log or print private key bytes.
"""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import InvalidKeyError, InvalidSignatureError

ED25519_PRIVATE_KEY_SIZE: int = 32
"""Size of an Ed25519 private key seed in bytes."""

ED25519_PUBLIC_KEY_SIZE: int = 32
"""Size of an Ed25519 public key in bytes."""

ED25519_SIGNATURE_SIZE: int = 64
"""Size of an Ed25519 signature in bytes."""


def generate_signing_key() -> bytes:
    """Generate a new Ed25519 signing key and return the raw 32-byte private key."""
    core = require_native_core("ed25519_generate_signing_key")
    try:
        return bytes(core.ed25519_generate_signing_key())
    except ValueError as exc:
        raise_mapped_error(exc)


def public_key_from_private(private_key_bytes: bytes) -> bytes:
    """Derive the 32-byte Ed25519 public (verifying) key from a private key."""
    if not isinstance(private_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 private key must be bytes, got {type(private_key_bytes).__name__}"
        )
    core = require_native_core("ed25519_public_key_from_private")
    try:
        return bytes(core.ed25519_public_key_from_private(bytes(private_key_bytes)))
    except ValueError as exc:
        raise_mapped_error(exc)


def load_public_key(public_key_bytes: bytes) -> bytes:
    """Validate and normalise a raw 32-byte Ed25519 public key."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    core = require_native_core("ed25519_load_public_key")
    try:
        return bytes(core.ed25519_load_public_key(bytes(public_key_bytes)))
    except ValueError as exc:
        raise_mapped_error(exc)


def sign(private_key_bytes: bytes, data: bytes) -> bytes:
    """Sign ``data`` with the given Ed25519 private key."""
    if not isinstance(private_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 private key must be bytes, got {type(private_key_bytes).__name__}"
        )
    if not isinstance(data, (bytes, bytearray, memoryview)):
        raise TypeError(f"data must be bytes-like, got {type(data).__name__}")
    core = require_native_core("ed25519_sign")
    try:
        return bytes(core.ed25519_sign(bytes(private_key_bytes), bytes(data)))
    except ValueError as exc:
        raise_mapped_error(exc)


def verify(public_key_bytes: bytes, signature: bytes, data: bytes) -> None:
    """Verify an Ed25519 signature."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    if not isinstance(signature, (bytes, bytearray)):
        raise InvalidSignatureError(
            f"Signature must be bytes, got {type(signature).__name__}"
        )
    if not isinstance(data, (bytes, bytearray, memoryview)):
        raise TypeError(f"data must be bytes-like, got {type(data).__name__}")
    core = require_native_core("ed25519_verify")
    try:
        core.ed25519_verify(bytes(public_key_bytes), bytes(signature), bytes(data))
    except ValueError as exc:
        raise_mapped_error(exc)
