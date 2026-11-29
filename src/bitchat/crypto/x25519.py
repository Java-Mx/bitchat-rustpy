"""X25519 Diffie-Hellman key exchange wrapper backed by Rust ``bitchat._bitchat_core``.

Key sizes:
  - Private key: 32 bytes
  - Public key: 32 bytes
  - Shared secret: 32 bytes

Do NOT log or print private key bytes.
"""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import InvalidKeyError

X25519_KEY_SIZE: int = 32
"""Size of an X25519 public or private key in bytes."""

X25519_SHARED_SECRET_SIZE: int = 32
"""Size of the X25519 Diffie-Hellman shared secret in bytes."""


def generate_private_key() -> bytes:
    """Generate a new X25519 private key using the OS CSPRNG."""
    core = require_native_core("x25519_generate_private_key")
    try:
        return bytes(core.x25519_generate_private_key())
    except ValueError as exc:
        raise_mapped_error(exc)


def public_key_from_private(private_key_bytes: bytes) -> bytes:
    """Derive the 32-byte X25519 public key from a raw private key."""
    _validate_private_key_input(private_key_bytes)
    core = require_native_core("x25519_public_key_from_private")
    try:
        return bytes(core.x25519_public_key_from_private(bytes(private_key_bytes)))
    except ValueError as exc:
        raise_mapped_error(exc)


def validate_public_key(public_key_bytes: bytes) -> bytes:
    """Validate a raw 32-byte X25519 public key."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"X25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    core = require_native_core("x25519_validate_public_key")
    try:
        return bytes(core.x25519_validate_public_key(bytes(public_key_bytes)))
    except ValueError as exc:
        raise_mapped_error(exc)


def diffie_hellman(local_private_bytes: bytes, remote_public_bytes: bytes) -> bytes:
    """Perform an X25519 Diffie-Hellman key exchange."""
    _validate_private_key_input(local_private_bytes)
    if not isinstance(remote_public_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"X25519 public key must be bytes, got {type(remote_public_bytes).__name__}"
        )
    core = require_native_core("x25519_diffie_hellman")
    try:
        return bytes(
            core.x25519_diffie_hellman(
                bytes(local_private_bytes), bytes(remote_public_bytes)
            )
        )
    except ValueError as exc:
        raise_mapped_error(exc)


def _validate_private_key_input(private_key_bytes: object) -> None:
    """Raise InvalidKeyError if the private key input is not valid bytes."""
    if not isinstance(private_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"X25519 private key must be bytes, got {type(private_key_bytes).__name__}"
        )
    if len(private_key_bytes) != X25519_KEY_SIZE:  # type: ignore[arg-type]
        raise InvalidKeyError(
            f"X25519 private key must be {X25519_KEY_SIZE} bytes, "
            f"got {len(private_key_bytes)}"  # type: ignore[arg-type]
        )
