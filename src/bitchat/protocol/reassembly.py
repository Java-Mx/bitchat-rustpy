"""BitChat protocol packet reassembly backed authoritatively by Rust core."""

from __future__ import annotations

import time
from dataclasses import dataclass, field

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import FragmentPayloadError, InvalidFragmentError
from bitchat.protocol.constants import (
    MAX_ACTIVE_ASSEMBLIES,
    MAX_FRAGMENTS_PER_ASSEMBLY,
    MAX_REASSEMBLED_BYTES,
)
from bitchat.protocol.packet import BitchatPacket


@dataclass
class _AssemblyState:
    sender_id: bytes
    fragment_id: bytes
    total: int
    original_message_type: int
    chunks: dict[int, bytes] = field(default_factory=dict)
    created_at: float = field(default_factory=time.monotonic)
    total_bytes: int = 0
    _native_ref: object = field(default=None, repr=False, compare=False)

    def __setattr__(self, name: str, value: object) -> None:
        object.__setattr__(self, name, value)
        if name == "created_at" and getattr(self, "_native_ref", None) is not None:
            self._native_ref.set_created_at(  # type: ignore[attr-defined]
                self.sender_id,
                self.fragment_id,
                float(value),  # type: ignore[arg-type]
            )


class _NativeAssembliesView:
    """Compatibility view exposing `_AssemblyState` over `NativeFragmentReassembler`."""

    def __init__(self, native: object) -> None:
        self._native = native

    def __contains__(self, key: tuple[bytes, bytes]) -> bool:
        if not isinstance(key, tuple) or len(key) != 2:
            return False
        sender_id, fragment_id = key
        return (
            self._native.get_assembly_stats(sender_id, fragment_id) is not None  # type: ignore[attr-defined]
        )

    def __getitem__(self, key: tuple[bytes, bytes]) -> _AssemblyState:
        sender_id, fragment_id = key
        stats = self._native.get_assembly_stats(sender_id, fragment_id)  # type: ignore[attr-defined]
        if stats is None:
            raise KeyError(key)
        chunk_count, total_bytes, created_at, total, orig_type = stats
        return _AssemblyState(
            sender_id=sender_id,
            fragment_id=fragment_id,
            total=total,
            original_message_type=orig_type,
            chunks={i: b"" for i in range(chunk_count)},
            created_at=created_at,
            total_bytes=total_bytes,
            _native_ref=self._native,
        )


class FragmentReassembler:
    """Bounded, out-of-order fragment collector with sender isolation."""

    def __init__(
        self,
        max_active_assemblies: int = MAX_ACTIVE_ASSEMBLIES,
        max_fragments_per_assembly: int = MAX_FRAGMENTS_PER_ASSEMBLY,
        max_reassembled_bytes: int = MAX_REASSEMBLED_BYTES,
    ) -> None:
        self._max_active_assemblies = max_active_assemblies
        self._max_fragments_per_assembly = max_fragments_per_assembly
        self._max_reassembled_bytes = max_reassembled_bytes
        core = require_native_core("NativeFragmentReassembler")
        self._native = core.NativeFragmentReassembler(
            max_active_assemblies=max_active_assemblies,
            max_fragments_per_assembly=max_fragments_per_assembly,
            max_reassembled_bytes=max_reassembled_bytes,
        )

    @property
    def _assemblies(self) -> _NativeAssembliesView:
        return _NativeAssembliesView(self._native)

    def _insert_chunk(
        self,
        sender_id: bytes,
        fragment_id: bytes,
        index: int,
        total: int,
        original_message_type: int,
        chunk_data: bytes,
    ) -> bytes | None:
        """Internal chunk insertion helper delegating directly to Rust."""
        sender_b = sender_id if type(sender_id) is bytes else bytes(sender_id)
        fid_b = fragment_id if type(fragment_id) is bytes else bytes(fragment_id)
        chunk_b = chunk_data if type(chunk_data) is bytes else bytes(chunk_data)
        try:
            res = self._native.insert_chunk_raw(
                sender_b,
                fid_b,
                int(index),
                int(total),
                int(original_message_type) & 0xFF,
                chunk_b,
            )
            return bytes(res) if res is not None else None
        except ValueError as exc:
            raise_mapped_error(exc)

    @property
    def active_assembly_count(self) -> int:
        """Return number of currently active in-progress assemblies."""
        return int(self._native.active_assembly_count)

    def clear(self) -> None:
        """Clear all in-flight assemblies."""
        self._native.clear()

    def prune_stale(self, max_age_seconds: float = 60.0) -> int:
        """Remove assemblies older than max_age_seconds, returning count removed."""
        return int(self._native.prune_stale(max_age_seconds=max_age_seconds))

    def add_fragment_packet(self, packet: BitchatPacket) -> bytes | None:
        """Process a fragment packet and return reassembled bytes when complete."""
        if not isinstance(packet, BitchatPacket):
            raise InvalidFragmentError(
                f"Expected BitchatPacket, got {type(packet).__name__}"
            )
        try:
            res = self._native.add_fragment_raw(
                int(packet.message_type),
                packet.sender_id,
                packet.payload,
            )
            return bytes(res) if res is not None else None
        except ValueError as exc:
            raise_mapped_error(exc)

    def add_fragment(self, sender_id: bytes, payload: bytes) -> bytes | None:
        """Process a raw fragment payload and return reassembled bytes when complete."""
        if not isinstance(sender_id, (bytes, bytearray)):
            raise InvalidFragmentError("sender_id must be bytes")
        if not isinstance(payload, (bytes, bytearray)):
            raise FragmentPayloadError(f"Expected bytes, got {type(payload).__name__}")
        sender_b = sender_id if type(sender_id) is bytes else bytes(sender_id)
        payload_b = payload if type(payload) is bytes else bytes(payload)
        try:
            res = self._native.add_fragment(sender_b, payload_b)
            return bytes(res) if res is not None else None
        except ValueError as exc:
            raise_mapped_error(exc)
