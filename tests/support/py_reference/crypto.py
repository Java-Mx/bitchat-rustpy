"""Test-only pure-Python cryptography and Noise XX reference implementations.

Relocated out of production `src/bitchat/crypto/` in v0.4.0 so BitChat ships a
single authoritative Rust cryptographic engine with zero competing production
crypto stack. Uses the dev-only `cryptography` package strictly for differential
and interoperability verification.
"""

from __future__ import annotations

import hashlib
import hmac
import os
import time
from typing import TYPE_CHECKING

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)
from cryptography.hazmat.primitives.asymmetric.x25519 import (
    X25519PrivateKey,
    X25519PublicKey,
)
from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

from bitchat.crypto.aes_gcm import (
    _MIN_CIPHERTEXT_SIZE,
    AES_NONCE_SIZE,
    _validate_key,
)
from bitchat.crypto.ed25519 import (
    ED25519_PRIVATE_KEY_SIZE,
    ED25519_PUBLIC_KEY_SIZE,
    ED25519_SIGNATURE_SIZE,
)
from bitchat.crypto.noise import (
    _DH_KEY_SIZE,
    _NONCE_SIZE_BYTES,
    _TAG_SIZE,
    NOISE_MAX_TRANSPORT_NONCE,
    NOISE_NONCE_REKEY_WARNING_THRESHOLD,
    NOISE_PROTOCOL_NAME,
    NOISE_REPLAY_WINDOW_SIZE,
    NoiseRole,
    NoiseSessionState,
    ObservableSessionPhase,
)
from bitchat.crypto.pbkdf2 import PBKDF2_ITERATIONS, PBKDF2_OUTPUT_LENGTH
from bitchat.crypto.x25519 import (
    X25519_KEY_SIZE,
    X25519_SHARED_SECRET_SIZE,
    _validate_private_key_input,
)
from bitchat.exceptions import (
    AuthenticationError,
    CryptoError,
    DecryptionError,
    EncryptionError,
    InvalidKeyError,
    InvalidNonceError,
    InvalidSignatureError,
    KeyExchangeError,
    NoiseError,
    NoiseStateError,
    ReplayError,
    SignatureVerificationError,
)

if TYPE_CHECKING:
    from bitchat.crypto.identity import LocalIdentity


def py_encrypt(key: bytes, plaintext: bytes) -> bytes:
    """Pure-Python AES-256-GCM encryption."""
    _validate_key(key)
    nonce = os.urandom(AES_NONCE_SIZE)
    try:
        aesgcm = AESGCM(bytes(key))
        ciphertext_and_tag = aesgcm.encrypt(nonce, bytes(plaintext), None)
    except (ValueError, TypeError) as exc:
        raise EncryptionError(f"AES-256-GCM encryption failed: {exc}") from exc
    return nonce + ciphertext_and_tag


def py_decrypt(key: bytes, data: bytes) -> bytes:
    """Pure-Python AES-256-GCM decryption."""
    _validate_key(key)
    if not isinstance(data, (bytes, bytearray)):
        raise DecryptionError(f"AES-GCM input must be bytes, got {type(data).__name__}")
    if len(data) < _MIN_CIPHERTEXT_SIZE:
        raise DecryptionError(
            f"AES-GCM data too short: need at least {_MIN_CIPHERTEXT_SIZE} bytes "
            f"(nonce + tag), got {len(data)}"
        )
    nonce = bytes(data[:AES_NONCE_SIZE])
    ciphertext_and_tag = bytes(data[AES_NONCE_SIZE:])
    try:
        aesgcm = AESGCM(bytes(key))
        return aesgcm.decrypt(nonce, ciphertext_and_tag, None)
    except Exception as exc:
        raise DecryptionError(
            "AES-256-GCM decryption or authentication failed"
        ) from exc


def py_generate_signing_key() -> bytes:
    """Pure-Python Ed25519 signing key generation."""
    private_key = Ed25519PrivateKey.generate()
    return private_key.private_bytes_raw()


def py_ed25519_public_key_from_private(private_key_bytes: bytes) -> bytes:
    """Pure-Python Ed25519 public key derivation from private key."""
    if not isinstance(private_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 private key must be bytes, got {type(private_key_bytes).__name__}"
        )
    if len(private_key_bytes) != ED25519_PRIVATE_KEY_SIZE:
        raise InvalidKeyError(
            f"Ed25519 private key must be {ED25519_PRIVATE_KEY_SIZE} bytes, "
            f"got {len(private_key_bytes)}"
        )
    try:
        private_key = Ed25519PrivateKey.from_private_bytes(bytes(private_key_bytes))
        return private_key.public_key().public_bytes_raw()
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(f"Invalid Ed25519 private key: {exc}") from exc


def py_load_public_key(public_key_bytes: bytes) -> bytes:
    """Pure-Python Ed25519 public key validation."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    if len(public_key_bytes) != ED25519_PUBLIC_KEY_SIZE:
        raise InvalidKeyError(
            f"Ed25519 public key must be {ED25519_PUBLIC_KEY_SIZE} bytes, "
            f"got {len(public_key_bytes)}"
        )
    try:
        Ed25519PublicKey.from_public_bytes(bytes(public_key_bytes))
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(f"Invalid Ed25519 public key: {exc}") from exc
    return bytes(public_key_bytes)


def py_sign(private_key_bytes: bytes, data: bytes) -> bytes:
    """Pure-Python Ed25519 signing."""
    if not isinstance(private_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 private key must be bytes, got {type(private_key_bytes).__name__}"
        )
    if len(private_key_bytes) != ED25519_PRIVATE_KEY_SIZE:
        raise InvalidKeyError(
            f"Ed25519 private key must be {ED25519_PRIVATE_KEY_SIZE} bytes, "
            f"got {len(private_key_bytes)}"
        )
    if not isinstance(data, (bytes, bytearray, memoryview)):
        raise TypeError(f"data must be bytes-like, got {type(data).__name__}")
    try:
        private_key = Ed25519PrivateKey.from_private_bytes(bytes(private_key_bytes))
        sig = private_key.sign(bytes(data))
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(
            f"Invalid Ed25519 private key during signing: {exc}"
        ) from exc
    assert len(sig) == ED25519_SIGNATURE_SIZE, (
        f"Ed25519 produced unexpected signature length {len(sig)}"
    )
    return sig


def py_verify(public_key_bytes: bytes, signature: bytes, data: bytes) -> None:
    """Pure-Python Ed25519 verification."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"Ed25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    if len(public_key_bytes) != ED25519_PUBLIC_KEY_SIZE:
        raise InvalidKeyError(
            f"Ed25519 public key must be {ED25519_PUBLIC_KEY_SIZE} bytes, "
            f"got {len(public_key_bytes)}"
        )
    if not isinstance(signature, (bytes, bytearray)):
        raise InvalidSignatureError(
            f"Signature must be bytes, got {type(signature).__name__}"
        )
    if len(signature) != ED25519_SIGNATURE_SIZE:
        raise InvalidSignatureError(
            f"Ed25519 signature must be {ED25519_SIGNATURE_SIZE} bytes, "
            f"got {len(signature)}"
        )
    if not isinstance(data, (bytes, bytearray, memoryview)):
        raise TypeError(f"data must be bytes-like, got {type(data).__name__}")
    try:
        public_key = Ed25519PublicKey.from_public_bytes(bytes(public_key_bytes))
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(f"Invalid Ed25519 public key: {exc}") from exc
    try:
        public_key.verify(bytes(signature), bytes(data))
    except InvalidSignature as exc:
        raise SignatureVerificationError(
            "Ed25519 signature verification failed"
        ) from exc


_LOW_ORDER_POINTS: frozenset[bytes] = frozenset(
    [
        bytes(32),  # All zeros — point at infinity
        bytes(
            [
                0x01,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x01,
            ]
        ),
        bytes(
            [
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x00,
                0x01,
            ]
        ),
        bytes(
            [
                0xE0,
                0xEB,
                0x7A,
                0x7C,
                0x3B,
                0x41,
                0xB8,
                0xAE,
                0x16,
                0x56,
                0xE3,
                0xFA,
                0xF1,
                0x9F,
                0xC4,
                0x6A,
                0xDA,
                0x09,
                0x8D,
                0xEB,
                0x9C,
                0x32,
                0xB1,
                0xFD,
                0x86,
                0x62,
                0x05,
                0x16,
                0x5F,
                0x49,
                0xB8,
                0x00,
            ]
        ),
        bytes(
            [
                0x5F,
                0x9C,
                0x95,
                0xBC,
                0xA3,
                0x50,
                0x8C,
                0x24,
                0xB1,
                0xD0,
                0xB1,
                0x55,
                0x9C,
                0x83,
                0xEF,
                0x5B,
                0x04,
                0x44,
                0x5C,
                0xC4,
                0x58,
                0x1C,
                0x8E,
                0x86,
                0xD8,
                0x22,
                0x4E,
                0xDD,
                0xD0,
                0x9F,
                0x11,
                0x57,
            ]
        ),
        bytes([0xFF] * 32),
        bytes(
            [
                0xDA,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
            ]
        ),
        bytes(
            [
                0xDB,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
                0xFF,
            ]
        ),
    ]
)


def py_generate_private_key() -> bytes:
    """Pure-Python X25519 private key generation."""
    private_key = X25519PrivateKey.generate()
    return private_key.private_bytes_raw()


def py_x25519_public_key_from_private(private_key_bytes: bytes) -> bytes:
    """Pure-Python X25519 public key derivation."""
    _validate_private_key_input(private_key_bytes)
    try:
        private_key = X25519PrivateKey.from_private_bytes(bytes(private_key_bytes))
        return private_key.public_key().public_bytes_raw()
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(f"Invalid X25519 private key: {exc}") from exc


def py_validate_public_key(public_key_bytes: bytes) -> bytes:
    """Pure-Python X25519 public key validation."""
    if not isinstance(public_key_bytes, (bytes, bytearray)):
        raise InvalidKeyError(
            f"X25519 public key must be bytes, got {type(public_key_bytes).__name__}"
        )
    if len(public_key_bytes) != X25519_KEY_SIZE:
        raise InvalidKeyError(
            f"X25519 public key must be {X25519_KEY_SIZE} bytes, "
            f"got {len(public_key_bytes)}"
        )
    key_bytes = bytes(public_key_bytes)
    if key_bytes in _LOW_ORDER_POINTS:
        raise InvalidKeyError("X25519 public key is a known low-order/weak point")
    try:
        X25519PublicKey.from_public_bytes(key_bytes)
    except (ValueError, TypeError) as exc:
        raise InvalidKeyError(f"Invalid X25519 public key: {exc}") from exc
    return key_bytes


def py_diffie_hellman(local_private_bytes: bytes, remote_public_bytes: bytes) -> bytes:
    """Pure-Python X25519 Diffie-Hellman exchange."""
    _validate_private_key_input(local_private_bytes)
    remote_validated = py_validate_public_key(remote_public_bytes)
    try:
        private_key = X25519PrivateKey.from_private_bytes(bytes(local_private_bytes))
        remote_pub = X25519PublicKey.from_public_bytes(remote_validated)
        shared = private_key.exchange(remote_pub)
    except InvalidKeyError:
        raise
    except (ValueError, TypeError) as exc:
        raise KeyExchangeError(f"X25519 Diffie-Hellman exchange failed: {exc}") from exc
    if len(shared) != X25519_SHARED_SECRET_SIZE:
        raise KeyExchangeError(
            f"X25519 produced unexpected shared secret length {len(shared)}"
        )
    return shared


def py_noise_hkdf(chaining_key: bytes, ikm: bytes, num_outputs: int) -> list[bytes]:
    """Pure-Python Noise-protocol HKDF matching Rust `noise_protocol.rs`."""
    if num_outputs < 1 or num_outputs > 255:
        raise ValueError(f"num_outputs must be in [1, 255], got {num_outputs}")

    temp_key = hmac.new(
        bytes(chaining_key), msg=bytes(ikm), digestmod=hashlib.sha256
    ).digest()

    outputs: list[bytes] = []
    current: bytes = b""
    for i in range(1, num_outputs + 1):
        current = hmac.new(
            temp_key, msg=current + bytes([i]), digestmod=hashlib.sha256
        ).digest()
        outputs.append(current)

    return outputs


def py_legacy_hkdf(
    ikm: bytes,
    *,
    salt: bytes = b"bitchat-v1",
    info: bytes = b"",
    length: int = 32,
) -> bytes:
    """Pure-Python standard HKDF-SHA256 matching Rust `encryption.rs`."""
    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=length,
        salt=bytes(salt),
        info=bytes(info),
    )
    return hkdf.derive(bytes(ikm))


def py_derive_channel_key(password: str, channel_name: str) -> bytes:
    """Pure-Python PBKDF2-HMAC-SHA256 channel key derivation."""
    if not isinstance(password, str):
        raise TypeError(f"password must be str, got {type(password).__name__}")
    if not isinstance(channel_name, str):
        raise TypeError(f"channel_name must be str, got {type(channel_name).__name__}")

    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=PBKDF2_OUTPUT_LENGTH,
        salt=channel_name.encode("utf-8"),
        iterations=PBKDF2_ITERATIONS,
    )
    return kdf.derive(password.encode("utf-8"))


def py_calculate_fingerprint(x25519_public_key: bytes) -> str:
    """Pure-Python peer fingerprint calculation."""
    return hashlib.sha256(bytes(x25519_public_key)).hexdigest()


def py_determine_handshake_role(
    my_peer_id_hex: str, remote_peer_id_hex: str
) -> NoiseRole:
    """Pure-Python handshake role determination."""
    if not my_peer_id_hex:
        raise ValueError("my_peer_id_hex must not be empty")
    if not remote_peer_id_hex:
        raise ValueError("remote_peer_id_hex must not be empty")
    if my_peer_id_hex < remote_peer_id_hex:
        return NoiseRole.INITIATOR
    return NoiseRole.RESPONDER


class PyNoiseCipherState:
    """Pure-Python symmetric AEAD cipher state for Noise protocol."""

    def __init__(
        self,
        key: bytes | None = None,
        *,
        use_extracted_nonce: bool = False,
    ) -> None:
        self._key: bytes | None = bytes(key) if key is not None else None
        self._nonce: int = 0
        self._use_extracted_nonce: bool = use_extracted_nonce
        self._replay_window: set[int] = set()
        self._highest_received_nonce: int = 0

    def has_key(self) -> bool:
        return self._key is not None

    def initialize_key(self, key: bytes) -> None:
        self._key = bytes(key)
        self._nonce = 0
        self._replay_window.clear()
        self._highest_received_nonce = 0

    def clear_key(self) -> None:
        self._key = None
        self._nonce = 0
        self._replay_window.clear()
        self._highest_received_nonce = 0

    def _build_chacha_nonce(self, counter: int) -> bytes:
        nonce_bytes = bytearray(12)
        nonce_bytes[4:12] = counter.to_bytes(8, "little")
        return bytes(nonce_bytes)

    def _counter_to_wire_bytes(self, counter: int) -> bytes:
        return counter.to_bytes(8, "little")[:_NONCE_SIZE_BYTES]

    def _extract_wire_nonce(self, data: bytes) -> tuple[int, bytes]:
        if len(data) < _NONCE_SIZE_BYTES:
            raise InvalidNonceError(
                f"Ciphertext too short to contain 4-byte nonce prefix "
                f"(got {len(data)} bytes)"
            )
        counter_bytes = data[:_NONCE_SIZE_BYTES]
        counter = int.from_bytes(counter_bytes, "little")
        return counter, data[_NONCE_SIZE_BYTES:]

    def _is_valid_nonce(self, received_nonce: int) -> bool:
        if received_nonce + NOISE_REPLAY_WINDOW_SIZE <= self._highest_received_nonce:
            return False
        if received_nonce > self._highest_received_nonce:
            return True
        return received_nonce not in self._replay_window

    def _mark_nonce_seen(self, received_nonce: int) -> None:
        if received_nonce > self._highest_received_nonce:
            shift = received_nonce - self._highest_received_nonce
            if shift >= NOISE_REPLAY_WINDOW_SIZE:
                self._replay_window.clear()
            else:
                self._replay_window = {
                    n
                    for n in self._replay_window
                    if n + NOISE_REPLAY_WINDOW_SIZE > received_nonce
                }
            self._highest_received_nonce = received_nonce
        self._replay_window.add(received_nonce)

    def is_nonce_exhausted(self) -> bool:
        if self._use_extracted_nonce:
            return self._nonce >= NOISE_MAX_TRANSPORT_NONCE
        return self._nonce >= (1 << 64) - 1

    def needs_rekey(self) -> bool:
        return (
            self._use_extracted_nonce
            and self._nonce >= NOISE_NONCE_REKEY_WARNING_THRESHOLD
        )

    def encrypt(self, plaintext: bytes, aad: bytes) -> bytes:
        if self._key is None:
            raise NoiseStateError("NoiseCipherState: no key initialised (encrypt)")
        if self.is_nonce_exhausted():
            raise InvalidNonceError(
                "Noise transport nonce exhausted; session rekey or termination required"
            )
        current_nonce = self._nonce
        chacha_nonce = self._build_chacha_nonce(current_nonce)
        try:
            cipher = ChaCha20Poly1305(self._key)
            ciphertext = cipher.encrypt(chacha_nonce, bytes(plaintext), bytes(aad))
        except Exception as exc:
            raise EncryptionError(
                f"ChaCha20-Poly1305 encryption failed: {exc}"
            ) from exc
        self._nonce += 1
        if self._use_extracted_nonce:
            return self._counter_to_wire_bytes(current_nonce) + ciphertext
        return ciphertext

    def decrypt(self, ciphertext: bytes, aad: bytes) -> bytes:
        if self._key is None:
            raise NoiseStateError("NoiseCipherState: no key initialised (decrypt)")

        if self._use_extracted_nonce:
            counter, payload = self._extract_wire_nonce(bytes(ciphertext))
            if counter >= 0 and not self._is_valid_nonce(counter):
                raise ReplayError(
                    f"Replay detected: nonce {counter} has already been seen "
                    f"or is outside the replay window"
                )
            chacha_nonce = self._build_chacha_nonce(counter)
        else:
            counter = self._nonce
            payload = bytes(ciphertext)
            chacha_nonce = self._build_chacha_nonce(counter)

        try:
            cipher = ChaCha20Poly1305(self._key)
            plaintext = cipher.decrypt(chacha_nonce, payload, bytes(aad))
        except Exception as exc:
            raise DecryptionError(
                "ChaCha20-Poly1305 decryption or authentication failed"
            ) from exc

        if self._use_extracted_nonce:
            if counter >= 0:
                self._mark_nonce_seen(counter)
        else:
            self._nonce += 1

        return plaintext


class PyNoiseSymmetricState:
    """Pure-Python running cryptographic state during a Noise handshake."""

    def __init__(self, protocol_name: str) -> None:
        name_bytes = protocol_name.encode("utf-8")
        if len(name_bytes) <= 32:
            h = bytearray(32)
            h[: len(name_bytes)] = name_bytes
            initial_hash = bytes(h)
        else:
            initial_hash = hashlib.sha256(name_bytes).digest()

        self._hash: bytes = initial_hash
        self._chaining_key: bytes = initial_hash
        self._cipher_state: PyNoiseCipherState = PyNoiseCipherState()

    def has_cipher_key(self) -> bool:
        return self._cipher_state.has_key()

    def get_handshake_hash(self) -> bytes:
        return self._hash

    def mix_key(self, ikm: bytes) -> None:
        outputs = py_noise_hkdf(self._chaining_key, ikm, 2)
        self._chaining_key = outputs[0]
        self._cipher_state.initialize_key(outputs[1])

    def mix_hash(self, data: bytes) -> None:
        self._hash = hashlib.sha256(self._hash + bytes(data)).digest()

    def mix_key_and_hash(self, ikm: bytes) -> None:
        outputs = py_noise_hkdf(self._chaining_key, ikm, 3)
        self._chaining_key = outputs[0]
        self.mix_hash(outputs[1])
        self._cipher_state.initialize_key(outputs[2])

    def encrypt_and_hash(self, plaintext: bytes) -> bytes:
        if self._cipher_state.has_key():
            ciphertext = self._cipher_state.encrypt(bytes(plaintext), self._hash)
            self.mix_hash(ciphertext)
            return ciphertext
        else:
            self.mix_hash(bytes(plaintext))
            return bytes(plaintext)

    def decrypt_and_hash(self, ciphertext: bytes) -> bytes:
        if self._cipher_state.has_key():
            if len(ciphertext) == 0:
                self.mix_hash(b"")
                return b""
            try:
                plaintext = self._cipher_state.decrypt(bytes(ciphertext), self._hash)
            except (DecryptionError, ReplayError) as exc:
                raise AuthenticationError(
                    "Noise handshake payload authentication failed"
                ) from exc
            self.mix_hash(bytes(ciphertext))
            return plaintext
        else:
            self.mix_hash(bytes(ciphertext))
            return bytes(ciphertext)

    def split(self) -> tuple[PyNoiseCipherState, PyNoiseCipherState]:
        outputs = py_noise_hkdf(self._chaining_key, b"", 2)
        c1 = PyNoiseCipherState(outputs[0], use_extracted_nonce=True)
        c2 = PyNoiseCipherState(outputs[1], use_extracted_nonce=True)
        return c1, c2


class PyNoiseHandshakeState:
    """Pure-Python Noise XX handshake state machine."""

    _XX_PATTERNS: tuple[list[str], ...] = (
        ["E"],
        ["E", "EE", "S", "ES"],
        ["S", "SE"],
    )

    def __init__(
        self,
        role: NoiseRole,
        local_static_private: bytes,
        remote_static_public: bytes | None = None,
        *,
        fixed_ephemeral_private: bytes | None = None,
    ) -> None:
        self._role = role
        self._local_static_private = bytes(local_static_private)
        self._local_static_public = py_x25519_public_key_from_private(
            local_static_private
        )
        self._local_ephemeral_private: bytes | None = None
        self._local_ephemeral_public: bytes | None = None
        self._remote_static_public: bytes | None = (
            bytes(remote_static_public) if remote_static_public is not None else None
        )
        self._remote_ephemeral_public: bytes | None = None
        self._fixed_ephemeral_private: bytes | None = (
            bytes(fixed_ephemeral_private)
            if fixed_ephemeral_private is not None
            else None
        )

        self._symmetric_state = PyNoiseSymmetricState(NOISE_PROTOCOL_NAME)
        self._patterns = self._XX_PATTERNS
        self._current_pattern = 0
        self._symmetric_state.mix_hash(b"")

    def is_handshake_complete(self) -> bool:
        return self._current_pattern >= len(self._patterns)

    def get_transport_ciphers(
        self,
    ) -> tuple[PyNoiseCipherState, PyNoiseCipherState]:
        if not self.is_handshake_complete():
            raise NoiseStateError(
                "Handshake is not complete; cannot get transport ciphers"
            )
        c1, c2 = self._symmetric_state.split()
        if self._role == NoiseRole.INITIATOR:
            return c1, c2
        else:
            return c2, c1

    def get_remote_static_public_key(self) -> bytes | None:
        return self._remote_static_public

    def get_handshake_hash(self) -> bytes:
        return self._symmetric_state.get_handshake_hash()

    def write_message(self, payload: bytes) -> bytes:
        if self.is_handshake_complete():
            raise NoiseStateError("Handshake is complete; cannot write more messages")

        message_buffer = bytearray()
        patterns = self._patterns[self._current_pattern]

        for token in patterns:
            match token:
                case "E":
                    if self._fixed_ephemeral_private is not None:
                        self._local_ephemeral_private = self._fixed_ephemeral_private
                        self._fixed_ephemeral_private = None
                    else:
                        self._local_ephemeral_private = py_generate_private_key()
                    self._local_ephemeral_public = py_x25519_public_key_from_private(
                        self._local_ephemeral_private
                    )
                    message_buffer.extend(self._local_ephemeral_public)
                    self._symmetric_state.mix_hash(self._local_ephemeral_public)

                case "S":
                    encrypted_static = self._symmetric_state.encrypt_and_hash(
                        self._local_static_public
                    )
                    message_buffer.extend(encrypted_static)

                case "EE":
                    self._dh_mix_key(
                        self._local_ephemeral_private,
                        self._remote_ephemeral_public,
                        "EE",
                    )

                case "ES":
                    if self._role == NoiseRole.INITIATOR:
                        self._dh_mix_key(
                            self._local_ephemeral_private,
                            self._remote_static_public,
                            "ES(initiator)",
                        )
                    else:
                        self._dh_mix_key(
                            self._local_static_private,
                            self._remote_ephemeral_public,
                            "ES(responder)",
                        )

                case "SE":
                    if self._role == NoiseRole.INITIATOR:
                        self._dh_mix_key(
                            self._local_static_private,
                            self._remote_ephemeral_public,
                            "SE(initiator)",
                        )
                    else:
                        self._dh_mix_key(
                            self._local_ephemeral_private,
                            self._remote_static_public,
                            "SE(responder)",
                        )

        encrypted_payload = self._symmetric_state.encrypt_and_hash(bytes(payload))
        message_buffer.extend(encrypted_payload)
        self._current_pattern += 1
        return bytes(message_buffer)

    def read_message(self, message: bytes) -> bytes:
        if self.is_handshake_complete():
            raise NoiseStateError("Handshake is complete; cannot read more messages")

        patterns = self._patterns[self._current_pattern]
        offset = 0
        message = bytes(message)

        for token in patterns:
            match token:
                case "E":
                    if offset + _DH_KEY_SIZE > len(message):
                        raise NoiseError(
                            f"Message too short for ephemeral key at offset {offset}"
                        )
                    ephemeral_bytes = message[offset : offset + _DH_KEY_SIZE]
                    offset += _DH_KEY_SIZE
                    self._remote_ephemeral_public = ephemeral_bytes
                    self._symmetric_state.mix_hash(ephemeral_bytes)

                case "S":
                    key_len = (
                        _DH_KEY_SIZE + _TAG_SIZE
                        if self._symmetric_state.has_cipher_key()
                        else _DH_KEY_SIZE
                    )
                    if offset + key_len > len(message):
                        raise NoiseError(
                            f"Message too short for static key at offset {offset}"
                        )
                    static_data = message[offset : offset + key_len]
                    offset += key_len
                    decrypted_static = self._symmetric_state.decrypt_and_hash(
                        static_data
                    )
                    if len(decrypted_static) != _DH_KEY_SIZE:
                        msg = (
                            f"Decrypted static key has wrong length: "
                            f"{len(decrypted_static)}"
                        )
                        raise AuthenticationError(msg)
                    try:
                        validated = py_validate_public_key(decrypted_static)
                    except InvalidKeyError as exc:
                        raise AuthenticationError(
                            "Static public key validation failed"
                        ) from exc
                    self._remote_static_public = validated

                case "EE":
                    self._dh_mix_key(
                        self._local_ephemeral_private,
                        self._remote_ephemeral_public,
                        "EE",
                    )

                case "ES":
                    if self._role == NoiseRole.INITIATOR:
                        self._dh_mix_key(
                            self._local_ephemeral_private,
                            self._remote_static_public,
                            "ES(initiator)",
                        )
                    else:
                        self._dh_mix_key(
                            self._local_static_private,
                            self._remote_ephemeral_public,
                            "ES(responder)",
                        )

                case "SE":
                    if self._role == NoiseRole.INITIATOR:
                        self._dh_mix_key(
                            self._local_static_private,
                            self._remote_ephemeral_public,
                            "SE(initiator)",
                        )
                    else:
                        self._dh_mix_key(
                            self._local_ephemeral_private,
                            self._remote_static_public,
                            "SE(responder)",
                        )

        payload_bytes = message[offset:]
        decrypted_payload = self._symmetric_state.decrypt_and_hash(payload_bytes)
        self._current_pattern += 1
        return decrypted_payload

    def _dh_mix_key(
        self,
        local_private: bytes | None,
        remote_public: bytes | None,
        label: str,
    ) -> None:
        if local_private is None:
            raise NoiseError(f"Missing local private key for DH operation: {label}")
        if remote_public is None:
            raise NoiseError(f"Missing remote public key for DH operation: {label}")
        shared = py_diffie_hellman(local_private, remote_public)
        self._symmetric_state.mix_key(shared)


def py_parse_noise_identity_announce(payload: bytes) -> tuple[bytes, str]:
    """Pure-Python parser for `0x13 NoiseIdentityAnnounce` payloads."""
    raw = bytes(payload)
    if len(raw) not in (32, 64):
        raise AuthenticationError(
            "Invalid NoiseIdentityAnnounce payload length: "
            f"expected 32 or 64 bytes, got {len(raw)}"
        )
    try:
        validated = py_validate_public_key(raw[:32])
    except InvalidKeyError as exc:
        raise AuthenticationError(
            "NoiseIdentityAnnounce contains invalid X25519 static public key"
        ) from exc
    digest = hashlib.sha256(validated).digest()
    if len(raw) == 64:
        import hmac

        if not hmac.compare_digest(digest, raw[32:64]):
            raise AuthenticationError(
                "NoiseIdentityAnnounce identity hash does not match static public key"
            )
    return validated, digest.hex()


def _is_legacy_tui_peer_id(peer_id_bytes: bytes) -> bool:
    """Return True for a 4-byte random legacy TUI ID zero-extended to 8 bytes."""
    return (
        len(peer_id_bytes) == 8
        and peer_id_bytes[4:8] == b"\x00\x00\x00\x00"
        and peer_id_bytes[0:4] != b"\x00\x00\x00\x00"
    )


def py_classify_peer_id(hex_str: str) -> str:
    """Pure-Python peer ID classification (`legacy_tui` vs `modern`)."""
    clean = hex_str.strip().lower()
    if len(clean) != 16:
        raise ValueError("Remote peer ID must be 16 hexadecimal characters")
    raw = bytes.fromhex(clean)
    if raw == b"\x00" * 8:
        raise ValueError("Peer ID must not be all zeros")
    if raw == b"\xff" * 8:
        raise ValueError("Broadcast ID is not a valid unicast peer ID")
    return "legacy_tui" if _is_legacy_tui_peer_id(raw) else "modern"


class PyNoiseSession:
    """Pure-Python reference Noise XX session (for differential tests & fallback)."""

    def __init__(
        self,
        local_identity: LocalIdentity,
        remote_peer_id: str,
        role: NoiseRole | None = None,
        transport: str = "lan",
        *,
        allow_legacy_peer_id: bool = True,
        expected_fingerprint: str | None = None,
    ) -> None:
        self._local_identity = local_identity
        self._remote_peer_id = remote_peer_id
        self._transport = transport
        self._role: NoiseRole = (
            role
            if role is not None
            else py_determine_handshake_role(local_identity.peer_id_hex, remote_peer_id)
        )
        self._state: NoiseSessionState = NoiseSessionState.UNINITIALIZED
        self._handshake_state: PyNoiseHandshakeState | None = None
        self._send_cipher: PyNoiseCipherState | None = None
        self._recv_cipher: PyNoiseCipherState | None = None
        self._remote_static_public: bytes | None = None
        self._handshake_hash: bytes | None = None
        self._remote_fingerprint: str | None = None
        self._expected_fingerprint: str | None = (
            expected_fingerprint.strip().lower()
            if expected_fingerprint is not None
            else None
        )
        self._allow_legacy_peer_id: bool = allow_legacy_peer_id
        self._identity_mode: str = "modern"
        self._trust_level: str = "observed"
        self._handshake_started_at: float | None = None
        self._observable_phase: ObservableSessionPhase = (
            ObservableSessionPhase.DISCOVERED
        )
        self._diagnostic_reason: str = "Peer discovered"
        self._history: list[tuple[str, float, str]] = [
            (self._observable_phase.value, time.monotonic(), self._diagnostic_reason)
        ]

    @property
    def state(self) -> NoiseSessionState:
        return self._state

    @property
    def observable_phase(self) -> ObservableSessionPhase:
        return self._observable_phase

    @property
    def diagnostic_reason(self) -> str:
        return self._diagnostic_reason

    @property
    def role(self) -> NoiseRole:
        return self._role

    @property
    def remote_peer_id(self) -> str:
        return self._remote_peer_id

    @property
    def remote_fingerprint(self) -> str | None:
        return self._remote_fingerprint

    @property
    def expected_fingerprint(self) -> str | None:
        return self._expected_fingerprint

    @expected_fingerprint.setter
    def expected_fingerprint(self, fp: str | None) -> None:
        self._expected_fingerprint = fp.strip().lower() if fp is not None else None

    @property
    def identity_mode(self) -> str:
        return self._identity_mode

    @property
    def trust_level(self) -> str:
        return self._trust_level

    @property
    def handshake_hash(self) -> bytes | None:
        return self._handshake_hash

    @property
    def is_established(self) -> bool:
        return self._state == NoiseSessionState.ESTABLISHED

    @property
    def send_nonce(self) -> int:
        return self._send_cipher._nonce if self._send_cipher is not None else 0

    @property
    def highest_received_nonce(self) -> int:
        return (
            self._recv_cipher._highest_received_nonce
            if self._recv_cipher is not None
            else 0
        )

    def needs_rekey(self) -> bool:
        return self._send_cipher is not None and self._send_cipher.needs_rekey()

    def mark_user_verified(self) -> None:
        if self._remote_fingerprint is None:
            raise NoiseStateError(
                "Cannot mark peer verified before authenticating a remote static key"
            )
        self._trust_level = "verified"

    def record_phase(self, phase: ObservableSessionPhase, reason: str = "") -> None:
        self._observable_phase = phase
        self._diagnostic_reason = reason or phase.value
        if len(self._history) >= 32:
            self._history.pop(0)
        self._history.append((phase.value, time.monotonic(), self._diagnostic_reason))

    def phase_history(self) -> list[tuple[str, float, str]]:
        return list(self._history)

    def reset_for_rehandshake(self, new_role: NoiseRole | None = None) -> None:
        if new_role is not None:
            self._role = new_role
        self._state = NoiseSessionState.UNINITIALIZED
        self._handshake_state = None
        self._send_cipher = None
        self._recv_cipher = None
        self._remote_static_public = None
        self._handshake_hash = None
        self._remote_fingerprint = None
        self._trust_level = "observed"
        self._handshake_started_at = None
        self.record_phase(
            ObservableSessionPhase.HANDSHAKE_INITIATED,
            "Session reset for fresh handshake",
        )

    def start_handshake(self) -> bytes | None:
        if self._state != NoiseSessionState.UNINITIALIZED:
            raise NoiseStateError(
                f"start_handshake() called in invalid state: {self._state.value}"
            )
        self._handshake_state = PyNoiseHandshakeState(
            role=self._role,
            local_static_private=self._local_identity.x25519_private,
        )
        self._state = NoiseSessionState.HANDSHAKING
        self._handshake_started_at = time.monotonic()
        self.record_phase(
            ObservableSessionPhase.HANDSHAKE_INITIATED,
            f"Handshake started as {self._role.value}",
        )
        if self._role == NoiseRole.INITIATOR:
            msg1 = self._handshake_state.write_message(b"")
            self.record_phase(
                ObservableSessionPhase.AWAITING_MESSAGE_2,
                "Noise XX Message 1 [E] generated",
            )
            return msg1
        return None

    def process_handshake_message(self, message: bytes) -> bytes | None:
        try:
            if (
                self._state == NoiseSessionState.UNINITIALIZED
                and self._role == NoiseRole.RESPONDER
            ):
                self._handshake_state = PyNoiseHandshakeState(
                    role=self._role,
                    local_static_private=self._local_identity.x25519_private,
                )
                self._state = NoiseSessionState.HANDSHAKING
                self._handshake_started_at = time.monotonic()
                self.record_phase(
                    ObservableSessionPhase.HANDSHAKE_INITIATED,
                    "Responder auto-initialized on inbound Message 1",
                )

            if self._state != NoiseSessionState.HANDSHAKING:
                raise NoiseStateError(
                    f"process_handshake_message() called in invalid state: "
                    f"{self._state.value}"
                )
            if self._handshake_state is None:
                raise NoiseStateError("Handshake state is not initialised")

            _payload = self._handshake_state.read_message(bytes(message))

            response: bytes | None = None
            if not self._handshake_state.is_handshake_complete():
                response = self._handshake_state.write_message(b"")
                if self._role == NoiseRole.RESPONDER:
                    self.record_phase(
                        ObservableSessionPhase.AWAITING_MESSAGE_3,
                        "Noise XX Message 2 [E, EE, S, ES] generated",
                    )

            if self._handshake_state.is_handshake_complete():
                self.record_phase(
                    ObservableSessionPhase.AUTHENTICATING_IDENTITY,
                    "Verifying remote static key and peer-ID binding",
                )
                self._finalise_handshake()

            return response
        except (NoiseError, CryptoError, Exception) as exc:
            self._handshake_state = None
            self._send_cipher = None
            self._recv_cipher = None
            self._state = NoiseSessionState.FAILED
            self.record_phase(
                ObservableSessionPhase.FAILED,
                f"Handshake failed: {type(exc).__name__}",
            )
            raise

    def _finalise_handshake(self) -> None:
        assert self._handshake_state is not None
        remote_static_public = self._handshake_state.get_remote_static_public_key()
        if remote_static_public is None:
            self._state = NoiseSessionState.FAILED
            self._handshake_state = None
            raise AuthenticationError(
                "Noise handshake did not authenticate a remote key"
            )
        try:
            clean_remote = self._remote_peer_id.strip().lower()
            if len(clean_remote) != 16:
                raise ValueError("Remote peer ID must be 16 hexadecimal characters")
            claimed_peer_id = bytes.fromhex(clean_remote)
        except ValueError as err:
            self._state = NoiseSessionState.FAILED
            self._handshake_state = None
            raise AuthenticationError(
                "Remote peer ID is not valid hexadecimal"
            ) from err

        if hmac.compare_digest(
            remote_static_public, self._local_identity.x25519_public
        ):
            self._state = NoiseSessionState.FAILED
            self._handshake_state = None
            raise AuthenticationError(
                "Self-connection rejected: remote peer authenticated "
                "with local device identity"
            )

        authenticated_peer_id = hashlib.sha256(remote_static_public).digest()[:8]
        fp = py_calculate_fingerprint(remote_static_public)
        modern_matches = len(claimed_peer_id) == len(
            authenticated_peer_id
        ) and hmac.compare_digest(authenticated_peer_id, claimed_peer_id)

        if modern_matches:
            self._identity_mode = "modern"
        elif self._allow_legacy_peer_id and _is_legacy_tui_peer_id(claimed_peer_id):
            self._identity_mode = "legacy_tui"
        else:
            self._state = NoiseSessionState.FAILED
            self._handshake_state = None
            raise AuthenticationError(
                "Authenticated Noise static key does not match claimed peer ID"
            )

        if self._expected_fingerprint is not None and not hmac.compare_digest(
            self._expected_fingerprint.encode("ascii"),
            fp.encode("ascii"),
        ):
            self._state = NoiseSessionState.FAILED
            self._handshake_state = None
            raise AuthenticationError(
                "Conflicting identity mapping: authenticated Noise static key "
                "does not match pinned fingerprint"
            )

        send_cipher, recv_cipher = self._handshake_state.get_transport_ciphers()
        self._send_cipher = send_cipher
        self._recv_cipher = recv_cipher
        self._remote_static_public = remote_static_public
        self._handshake_hash = self._handshake_state.get_handshake_hash()
        self._remote_fingerprint = fp
        self._trust_level = "authenticated"
        self._handshake_state = None
        self._state = NoiseSessionState.ESTABLISHED
        self.record_phase(
            ObservableSessionPhase.ESTABLISHED,
            "Noise XX transport established and peer identity verified",
        )

    def encrypt(self, plaintext: bytes) -> bytes:
        if self._state != NoiseSessionState.ESTABLISHED:
            raise NoiseStateError(
                f"encrypt() requires ESTABLISHED state, got {self._state.value}"
            )
        if self._send_cipher is None:
            raise NoiseStateError("No send cipher available")
        try:
            return self._send_cipher.encrypt(bytes(plaintext), b"")
        except InvalidNonceError:
            self._send_cipher = None
            self._recv_cipher = None
            self._state = NoiseSessionState.FAILED
            self.record_phase(
                ObservableSessionPhase.FAILED,
                "Transport nonce exhausted; rekey required",
            )
            raise

    def decrypt(self, ciphertext: bytes) -> bytes:
        if self._state != NoiseSessionState.ESTABLISHED:
            raise NoiseStateError(
                f"decrypt() requires ESTABLISHED state, got {self._state.value}"
            )
        if self._recv_cipher is None:
            raise NoiseStateError("No receive cipher available")
        return self._recv_cipher.decrypt(bytes(ciphertext), b"")

    def close(self) -> None:
        self.record_phase(ObservableSessionPhase.CLOSING, "Session closing")
        self._send_cipher = None
        self._recv_cipher = None
        self._handshake_state = None
        self._state = NoiseSessionState.CLOSED
        self.record_phase(ObservableSessionPhase.CLOSED, "Session closed")
