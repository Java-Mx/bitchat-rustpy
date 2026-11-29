"""High-level Noise session abstraction backed authoritatively by Rust.

``NoiseSession`` delegates exclusively and fail-closed to ``NativeNoiseSession``
in ``bitchat._bitchat_core`` (which owns the Noise XX handshake state, transport
ciphers, replay window, nonce counters, key zeroization, legacy TUI peer-ID
policy, and 12-phase observable state machine).

The pure-Python reference session (``PyNoiseSession``) lives strictly in
``tests/support/py_reference/crypto.py`` for differential verification and is
never used as a production fallback.
"""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.crypto.noise import NoiseRole, NoiseSessionState, ObservableSessionPhase

if TYPE_CHECKING:
    from bitchat.crypto.identity import LocalIdentity


def _is_legacy_tui_peer_id(peer_id_bytes: bytes) -> bool:
    """Return True for a 4-byte random legacy TUI ID zero-extended to 8 bytes."""
    return (
        len(peer_id_bytes) == 8
        and peer_id_bytes[4:8] == b"\x00\x00\x00\x00"
        and peer_id_bytes[0:4] != b"\x00\x00\x00\x00"
    )


def classify_peer_id(hex_str: str) -> str:
    """Classify a 16-hex-char peer ID as 'legacy_tui' or 'modern' via Rust core."""
    core = require_native_core("classify_peer_id_raw")
    try:
        return str(core.classify_peer_id_raw(hex_str))
    except ValueError as exc:
        raise_mapped_error(exc)


_STATE_FROM_STR: dict[str, NoiseSessionState] = {s.value: s for s in NoiseSessionState}
_PHASE_FROM_STR: dict[str, ObservableSessionPhase] = {
    p.value: p for p in ObservableSessionPhase
}


class NoiseSession:
    """Authoritative Noise XX session backed by Rust ``NativeNoiseSession``."""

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
        core = require_native_core("NativeNoiseSession")
        try:
            self._native: Any = core.NativeNoiseSession(
                bytes(local_identity.x25519_private),
                local_identity.peer_id_hex,
                remote_peer_id,
                role.value if role is not None else None,
                transport,
                time.monotonic(),
                allow_legacy_peer_id,
                expected_fingerprint,
            )
        except ValueError as exc:
            raise_mapped_error(exc)

    @property
    def is_native(self) -> bool:
        """Return True (always backed directly by Rust ``NativeNoiseSession``)."""
        return True

    @property
    def _state(self) -> NoiseSessionState:
        return _STATE_FROM_STR.get(str(self._native.state), NoiseSessionState.FAILED)

    @_state.setter
    def _state(self, val: NoiseSessionState) -> None:
        self._native.state = val.value

    @property
    def _remote_fingerprint(self) -> str | None:
        fp = self._native.remote_fingerprint
        return str(fp) if fp is not None else None

    @_remote_fingerprint.setter
    def _remote_fingerprint(self, fp: str | None) -> None:
        self._native.remote_fingerprint = fp

    @property
    def _handshake_started_at(self) -> float | None:
        ts = self._native.handshake_started_at
        return float(ts) if ts is not None else None

    @_handshake_started_at.setter
    def _handshake_started_at(self, ts: float | None) -> None:
        self._native.handshake_started_at = ts

    @property
    def _send_cipher(self) -> Any | None:
        """Never expose raw native transport cipher handles to Python."""
        return None

    @property
    def _recv_cipher(self) -> Any | None:
        """Never expose raw native transport cipher handles to Python."""
        return None

    @property
    def state(self) -> NoiseSessionState:
        """Current lifecycle state of this session."""
        return self._state

    @property
    def observable_phase(self) -> ObservableSessionPhase:
        """Detailed 12-phase observable handshake phase."""
        return _PHASE_FROM_STR.get(
            str(self._native.observable_phase),
            ObservableSessionPhase.DISCOVERED,
        )

    @property
    def diagnostic_reason(self) -> str:
        """Redacted diagnostic reason for the current phase."""
        return str(self._native.diagnostic_reason)

    def record_phase(self, phase: ObservableSessionPhase, reason: str = "") -> None:
        """Transition the observable session phase and record diagnostic metadata."""
        self._native.record_phase(phase.value, reason, time.monotonic())

    def phase_history(self) -> list[tuple[str, float, str]]:
        """Return recent observable phase transition history."""
        return list(self._native.phase_history())

    @property
    def role(self) -> NoiseRole:
        """Noise role (INITIATOR or RESPONDER) for this session."""
        return (
            NoiseRole.INITIATOR
            if str(self._native.role) == "initiator"
            else NoiseRole.RESPONDER
        )

    @property
    def remote_peer_id(self) -> str:
        """Hex-encoded remote peer ID."""
        return self._remote_peer_id

    @property
    def remote_fingerprint(self) -> str | None:
        """64-char hex fingerprint of the remote peer's X25519 static key."""
        return self._remote_fingerprint

    @property
    def expected_fingerprint(self) -> str | None:
        """Pinned expected fingerprint for collision-safe identity verification."""
        fp = self._native.expected_fingerprint
        return str(fp) if fp is not None else None

    @expected_fingerprint.setter
    def expected_fingerprint(self, fp: str | None) -> None:
        self._native.expected_fingerprint = fp

    @property
    def identity_mode(self) -> str:
        """Peer identity mode: ``'modern'`` or ``'legacy_tui'``."""
        return str(self._native.identity_mode)

    @property
    def trust_level(self) -> str:
        """Trust distinction: ``'observed'``, ``'authenticated'``, or ``'verified'``."""
        return str(self._native.trust_level)

    @property
    def handshake_hash(self) -> bytes | None:
        """32-byte handshake transcript hash for channel binding."""
        raw = self._native.handshake_hash
        return bytes(raw) if raw is not None else None

    @property
    def is_established(self) -> bool:
        """Return True if the session is in the ESTABLISHED state."""
        return bool(self._native.is_established)

    @property
    def send_nonce(self) -> int:
        """Current outbound Noise transport nonce counter (read-only)."""
        return int(self._native.send_nonce)

    @property
    def highest_received_nonce(self) -> int:
        """Highest authenticated inbound transport nonce (read-only)."""
        return int(self._native.highest_received_nonce)

    def needs_rekey(self) -> bool:
        """Return True if the send cipher has crossed the rekey warning threshold."""
        return bool(self._native.needs_rekey())

    def mark_user_verified(self) -> None:
        """Explicitly mark this peer's authenticated static key as user-verified."""
        try:
            self._native.mark_user_verified()
        except ValueError as exc:
            raise_mapped_error(exc)

    def reset_for_rehandshake(self, new_role: NoiseRole | None = None) -> None:
        """Reset an unestablished or failed session for a clean handshake attempt."""
        try:
            self._native.reset_for_rehandshake(
                new_role.value if new_role is not None else None,
                time.monotonic(),
            )
        except ValueError as exc:
            raise_mapped_error(exc)

    def start_handshake(self) -> bytes | None:
        """Initialise the handshake and return Message 1 if Initiator."""
        try:
            out = self._native.start_handshake(time.monotonic())
            return bytes(out) if out is not None else None
        except ValueError as exc:
            raise_mapped_error(exc)

    def process_handshake_message(self, message: bytes) -> bytes | None:
        """Process an inbound handshake message and return response if needed."""
        try:
            out = self._native.process_handshake_message(
                bytes(message), time.monotonic()
            )
            return bytes(out) if out is not None else None
        except ValueError as exc:
            raise_mapped_error(exc)

    def encrypt(self, plaintext: bytes) -> bytes:
        """Encrypt a transport message via authoritative Rust ChaCha20-Poly1305."""
        try:
            return bytes(self._native.encrypt(bytes(plaintext)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def decrypt(self, ciphertext: bytes) -> bytes:
        """Decrypt a transport message via authoritative Rust ChaCha20-Poly1305."""
        try:
            return bytes(self._native.decrypt(bytes(ciphertext)))
        except ValueError as exc:
            raise_mapped_error(exc)

    def close(self) -> None:
        """Close the session and zeroize all cryptographic state."""
        self._native.close(time.monotonic())
