"""Noise protocol wrapper for BitChat: Noise_XX_25519_ChaChaPoly_SHA256.

Delegates authoritatively and fail-closed to the native Rust
``Noise_XX_25519_ChaChaPoly_SHA256`` engine in ``bitchat._bitchat_core``.
Pure-Python reference state machines live strictly in test support
(``tests/support/py_reference/crypto.py``) and are never exposed as a
production fallback.

Do NOT log Noise cipher key material, shared secrets, or handshake state.
"""

from __future__ import annotations

import enum
from typing import Any

from bitchat._native import raise_mapped_error, require_native_core

NOISE_PROTOCOL_NAME: str = "Noise_XX_25519_ChaChaPoly_SHA256"
"""Full protocol name string (exactly 32 bytes as UTF-8)."""

NOISE_REPLAY_WINDOW_SIZE: int = 1024
"""Sliding window size for replay protection (matching Rust constant)."""

NOISE_NONCE_REKEY_WARNING_THRESHOLD: int = 1_000_000_000
"""Soft rekey advisory threshold (matching Rust constant)."""

NOISE_MAX_TRANSPORT_NONCE: int = 0xFFFF_FFFF
"""Hard transport nonce ceiling (u32::MAX) preventing 4-byte wire nonce wraparound."""

_NONCE_SIZE_BYTES: int = 4
"""Wire size of the nonce prefix prepended to transport ciphertext (4 bytes LE)."""

_CHACHA_NONCE_SIZE: int = 12
"""ChaCha20-Poly1305 requires a 12-byte nonce."""

_DH_KEY_SIZE: int = 32
"""X25519 key size in bytes."""

_TAG_SIZE: int = 16
"""ChaCha20-Poly1305 authentication tag size in bytes."""


class NoiseRole(enum.Enum):
    """Role in a Noise handshake."""

    INITIATOR = "initiator"
    RESPONDER = "responder"


class NoiseSessionState(enum.Enum):
    """Lifecycle state of a Noise session."""

    UNINITIALIZED = "uninitialized"
    HANDSHAKING = "handshaking"
    ESTABLISHED = "established"
    FAILED = "failed"
    CLOSED = "closed"


class ObservableSessionPhase(enum.Enum):
    """Explicit observable connection and handshake phases (Section 7)."""

    DISCOVERED = "Discovered"
    CONNECTING = "Connecting"
    TRANSPORT_CONNECTED = "TransportConnected"
    GATT_READY = "GattReady"
    HANDSHAKE_INITIATED = "HandshakeInitiated"
    AWAITING_MESSAGE_2 = "AwaitingMessage2"
    AWAITING_MESSAGE_3 = "AwaitingMessage3"
    AUTHENTICATING_IDENTITY = "AuthenticatingIdentity"
    ESTABLISHED = "Established"
    FAILED = "Failed"
    CLOSING = "Closing"
    CLOSED = "Closed"


def determine_handshake_role(my_peer_id_hex: str, remote_peer_id_hex: str) -> NoiseRole:
    """Determine the Noise role based on lexicographic peer ID comparison."""
    core = require_native_core("determine_handshake_role_raw")
    try:
        role_str = core.determine_handshake_role_raw(my_peer_id_hex, remote_peer_id_hex)
        return NoiseRole.INITIATOR if role_str == "initiator" else NoiseRole.RESPONDER
    except ValueError as exc:
        raise_mapped_error(exc)


class NoiseCipherState:
    """Symmetric AEAD cipher state backed authoritatively by Rust ``_bitchat_core``."""

    def __init__(
        self,
        key: bytes | None = None,
        *,
        use_extracted_nonce: bool = False,
        _native_instance: Any | None = None,
    ) -> None:
        self._use_extracted_nonce: bool = use_extracted_nonce
        if _native_instance is not None:
            self._native: Any = _native_instance
        else:
            core = require_native_core("NativeNoiseCipherState")
            try:
                self._native = core.NativeNoiseCipherState(
                    bytes(key) if key is not None else None,
                    use_extracted_nonce,
                )
            except ValueError as exc:
                raise_mapped_error(exc)

    @property
    def _key(self) -> bytes | None:
        raw = self._native.key
        return bytes(raw) if raw is not None else None

    @_key.setter
    def _key(self, val: bytes | None) -> None:
        if val is None:
            self._native.clear_key()
        else:
            prev_nonce = int(self._native.nonce)
            prev_highest = int(self._native.highest_received_nonce)
            prev_window = set(self._native.replay_window)
            try:
                self._native.initialize_key(bytes(val))
            except ValueError as exc:
                raise_mapped_error(exc)
            self._native.nonce = prev_nonce
            self._native.highest_received_nonce = prev_highest
            self._native.replay_window = prev_window

    @property
    def _nonce(self) -> int:
        return int(self._native.nonce)

    @_nonce.setter
    def _nonce(self, val: int) -> None:
        self._native.nonce = int(val)

    @property
    def _highest_received_nonce(self) -> int:
        return int(self._native.highest_received_nonce)

    @_highest_received_nonce.setter
    def _highest_received_nonce(self, val: int) -> None:
        self._native.highest_received_nonce = int(val)

    @property
    def _replay_window(self) -> set[int]:
        return set(self._native.replay_window)

    @_replay_window.setter
    def _replay_window(self, window: set[int]) -> None:
        self._native.replay_window = {int(x) for x in window}

    def has_key(self) -> bool:
        """Return True if a cipher key has been initialised."""
        return bool(self._native.has_key())

    def initialize_key(self, key: bytes) -> None:
        """Set (or reset) the cipher key."""
        try:
            self._native.initialize_key(bytes(key))
        except ValueError as exc:
            raise_mapped_error(exc)

    def clear_key(self) -> None:
        """Clear and zeroize the cipher key."""
        self._native.clear_key()

    def needs_rekey(self) -> bool:
        """Return True if transport nonce has crossed the rekey warning threshold."""
        return bool(self._native.needs_rekey())

    def is_nonce_exhausted(self) -> bool:
        """Return True if transport nonce has reached the hard ceiling."""
        return bool(self._native.is_nonce_exhausted())

    def encrypt(self, plaintext: bytes, aad: bytes) -> bytes:
        """Encrypt with the current nonce, then advance the counter."""
        try:
            return bytes(self._native.encrypt(bytes(plaintext), bytes(aad)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def decrypt(self, ciphertext: bytes, aad: bytes) -> bytes:
        """Decrypt and authenticate, advancing the nonce counter."""
        try:
            return bytes(self._native.decrypt(bytes(ciphertext), bytes(aad)))
        except ValueError as exc:
            raise_mapped_error(exc)


class NoiseSymmetricState:
    """Manages the running cryptographic state during a Noise handshake via Rust."""

    def __init__(self, protocol_name: str) -> None:
        core = require_native_core("NativeNoiseSymmetricState")
        self._native: Any = core.NativeNoiseSymmetricState(protocol_name)

    def has_cipher_key(self) -> bool:
        return bool(self._native.has_cipher_key())

    def get_handshake_hash(self) -> bytes:
        return bytes(self._native.get_handshake_hash())

    def mix_key(self, ikm: bytes) -> None:
        try:
            self._native.mix_key(bytes(ikm))
        except ValueError as exc:
            raise_mapped_error(exc)

    def mix_hash(self, data: bytes) -> None:
        self._native.mix_hash(bytes(data))

    def mix_key_and_hash(self, ikm: bytes) -> None:
        try:
            self._native.mix_key_and_hash(bytes(ikm))
        except ValueError as exc:
            raise_mapped_error(exc)

    def encrypt_and_hash(self, plaintext: bytes) -> bytes:
        try:
            return bytes(self._native.encrypt_and_hash(bytes(plaintext)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def decrypt_and_hash(self, ciphertext: bytes) -> bytes:
        try:
            return bytes(self._native.decrypt_and_hash(bytes(ciphertext)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def split(self) -> tuple[NoiseCipherState, NoiseCipherState]:
        try:
            c1_nat, c2_nat = self._native.split()
            return (
                NoiseCipherState(use_extracted_nonce=True, _native_instance=c1_nat),
                NoiseCipherState(use_extracted_nonce=True, _native_instance=c2_nat),
            )
        except ValueError as exc:
            raise_mapped_error(exc)


class NoiseHandshakeState:
    """Orchestrates the Noise XX handshake message exchange via Rust core."""

    def __init__(
        self,
        role: NoiseRole,
        local_static_private: bytes,
        remote_static_public: bytes | None = None,
        *,
        fixed_ephemeral_private: bytes | None = None,
    ) -> None:
        self._role = role
        core = require_native_core("NativeNoiseHandshakeState")
        try:
            self._native: Any = core.NativeNoiseHandshakeState(
                role.value,
                bytes(local_static_private),
                bytes(remote_static_public)
                if remote_static_public is not None
                else None,
                bytes(fixed_ephemeral_private)
                if fixed_ephemeral_private is not None
                else None,
            )
        except ValueError as exc:
            raise_mapped_error(exc)

    def is_handshake_complete(self) -> bool:
        return bool(self._native.is_handshake_complete())

    def get_transport_ciphers(self) -> tuple[NoiseCipherState, NoiseCipherState]:
        try:
            c1_nat, c2_nat = self._native.get_transport_ciphers()
            return (
                NoiseCipherState(use_extracted_nonce=True, _native_instance=c1_nat),
                NoiseCipherState(use_extracted_nonce=True, _native_instance=c2_nat),
            )
        except ValueError as exc:
            raise_mapped_error(exc)

    def get_remote_static_public_key(self) -> bytes | None:
        res = self._native.get_remote_static_public_key()
        return bytes(res) if res is not None else None

    def get_handshake_hash(self) -> bytes:
        return bytes(self._native.get_handshake_hash())

    def write_message(self, payload: bytes) -> bytes:
        try:
            return bytes(self._native.write_message(bytes(payload)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def read_message(self, message: bytes) -> bytes:
        try:
            return bytes(self._native.read_message(bytes(message)))
        except ValueError as exc:
            raise_mapped_error(exc)


def parse_noise_identity_announce(payload: bytes) -> tuple[bytes, str]:
    """Validate and decode a ``0x13 NoiseIdentityAnnounce`` payload via Rust core."""
    core = require_native_core("parse_noise_identity_announce_raw")
    try:
        pk, fp = core.parse_noise_identity_announce_raw(bytes(payload))
        return bytes(pk), str(fp)
    except ValueError as exc:
        raise_mapped_error(exc)
