"""Test-only pure-Python protocol, fragmentation, and reassembly references."""

from __future__ import annotations

import os
import struct
import time
from collections import OrderedDict
from dataclasses import dataclass, field

from bitchat.exceptions import (
    FragmentLimitExceededError,
    FragmentPayloadError,
    InvalidFragmentError,
    InvalidPacketError,
    PacketDecodingError,
    PacketEncodingError,
    UnknownMessageTypeError,
    UnsupportedProtocolVersionError,
)
from bitchat.protocol.constants import (
    BLOCK_SIZES,
    CURRENT_PROTOCOL_VERSION,
    FIXED_HEADER_SIZE,
    FLAG_HAS_RECIPIENT,
    FLAG_HAS_SIGNATURE,
    FRAGMENT_CHUNK_SIZE,
    FRAGMENT_HEADER_SIZE,
    FRAGMENT_ID_SIZE,
    FRAGMENTATION_THRESHOLD,
    MAX_ACTIVE_ASSEMBLIES,
    MAX_FRAGMENTS_PER_ASSEMBLY,
    MAX_PADDING_SIZE,
    MAX_REASSEMBLED_BYTES,
    MINIMUM_PACKET_SIZE,
    PADDING_OVERHEAD_ESTIMATE,
    RECIPIENT_ID_SIZE,
    SENDER_ID_SIZE,
    SIGNATURE_SIZE,
    MessageType,
)
from bitchat.protocol.fragmentation import generate_fragment_id
from bitchat.protocol.packet import BitchatPacket


def py_peer_id_to_hex(peer_id: bytes) -> str:
    """Pure-Python reference implementation of peer_id_to_hex."""
    if not isinstance(peer_id, (bytes, bytearray)):
        raise InvalidPacketError(
            f"Peer ID must be a bytes-like object, got {type(peer_id)}"
        )
    if len(peer_id) != SENDER_ID_SIZE:
        raise InvalidPacketError(
            f"Peer ID must be exactly {SENDER_ID_SIZE} bytes, got {len(peer_id)}"
        )
    return bytes(peer_id).hex()


def py_peer_id_from_hex(hex_str: str) -> bytes:
    """Pure-Python reference implementation of peer_id_from_hex."""
    if not isinstance(hex_str, str):
        raise InvalidPacketError(
            f"Hexadecimal peer ID must be a str, got {type(hex_str)}"
        )
    try:
        raw = bytes.fromhex(hex_str)
    except ValueError as e:
        raise InvalidPacketError(f"Invalid hexadecimal peer ID '{hex_str}': {e}") from e
    if len(raw) != SENDER_ID_SIZE:
        raise InvalidPacketError(
            f"Hexadecimal peer ID must represent {SENDER_ID_SIZE} bytes "
            f"(16 hex chars), got {len(raw)}"
        )
    return raw


def py_get_optimal_block_size(unpadded_size: int) -> int:
    """Pure-Python reference implementation of get_optimal_block_size."""
    total_size = unpadded_size + PADDING_OVERHEAD_ESTIMATE
    for block_size in BLOCK_SIZES:
        if total_size <= block_size:
            return block_size
    return unpadded_size


def py_pad_packet_data(data: bytes, target_size: int | None = None) -> bytes:
    """Pure-Python reference implementation of pad_packet_data."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketEncodingError(f"Expected bytes-like object, got {type(data)}")
    data_bytes = bytes(data)

    if target_size is None:
        target_size = py_get_optimal_block_size(len(data_bytes))

    if len(data_bytes) >= target_size:
        return data_bytes

    padding_needed = target_size - len(data_bytes)
    if padding_needed > MAX_PADDING_SIZE:
        return data_bytes

    random_bytes = os.urandom(padding_needed - 1)
    return data_bytes + random_bytes + bytes([padding_needed])


def py_encode_packet(packet: BitchatPacket, add_padding: bool = True) -> bytes:
    """Pure-Python reference implementation of encode_packet."""
    if not isinstance(packet, BitchatPacket):
        raise PacketEncodingError(
            f"Expected BitchatPacket instance, got {type(packet)}"
        )

    try:
        header = struct.pack(
            ">BBBQBH",
            packet.version,
            int(packet.message_type),
            packet.ttl,
            packet.timestamp,
            packet.flags,
            len(packet.payload),
        )
    except struct.error as e:
        raise PacketEncodingError(f"Failed to serialize packet header: {e}") from e

    parts = [header, packet.sender_id]

    if packet.has_recipient:
        if packet.recipient_id is None or len(packet.recipient_id) != RECIPIENT_ID_SIZE:
            raise PacketEncodingError(
                "FLAG_HAS_RECIPIENT is set but recipient_id is invalid or missing"
            )
        parts.append(packet.recipient_id)

    parts.append(packet.payload)

    if packet.has_signature:
        if packet.signature is None or len(packet.signature) != SIGNATURE_SIZE:
            raise PacketEncodingError(
                "FLAG_HAS_SIGNATURE is set but signature is invalid or missing"
            )
        parts.append(packet.signature)

    raw_unpadded = b"".join(parts)

    if add_padding:
        return py_pad_packet_data(raw_unpadded)
    return raw_unpadded


def py_unpad_packet_data(data: bytes) -> bytes:
    """Pure-Python reference implementation of unpad_packet_data."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketDecodingError(f"Expected bytes-like object, got {type(data)}")
    if not data:
        return b""

    padding_length = data[-1]
    if (
        padding_length == 0
        or padding_length > len(data)
        or padding_length > MAX_PADDING_SIZE
    ):
        return bytes(data)

    return bytes(data[:-padding_length])


def py_decode_packet(data: bytes) -> BitchatPacket:
    """Pure-Python reference implementation of decode_packet."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketDecodingError(
            f"Packet data must be a bytes-like object, got {type(data)}"
        )

    if len(data) < MINIMUM_PACKET_SIZE:
        raise PacketDecodingError(
            f"Packet too small: {len(data)} bytes, "
            f"minimum required is {MINIMUM_PACKET_SIZE} bytes"
        )

    try:
        version, msg_type_raw, ttl, timestamp, flags, payload_len = struct.unpack(
            ">BBBQBH", data[:FIXED_HEADER_SIZE]
        )
    except struct.error as e:
        raise PacketDecodingError(
            f"Failed to unpack {FIXED_HEADER_SIZE}-byte packet header: {e}"
        ) from e

    if version != CURRENT_PROTOCOL_VERSION:
        raise UnsupportedProtocolVersionError(
            f"Unsupported protocol version: {version}. "
            f"Expected version {CURRENT_PROTOCOL_VERSION}."
        )

    try:
        message_type = MessageType(msg_type_raw)
    except ValueError as e:
        raise UnknownMessageTypeError(
            f"Unknown message type: 0x{msg_type_raw:02X} ({msg_type_raw})"
        ) from e

    has_recipient = bool(flags & FLAG_HAS_RECIPIENT)
    has_signature = bool(flags & FLAG_HAS_SIGNATURE)

    expected_unpadded_size = (
        FIXED_HEADER_SIZE
        + SENDER_ID_SIZE
        + (RECIPIENT_ID_SIZE if has_recipient else 0)
        + payload_len
        + (SIGNATURE_SIZE if has_signature else 0)
    )

    if len(data) < expected_unpadded_size:
        raise PacketDecodingError(
            f"Packet data shorter than expected: got {len(data)} bytes, "
            f"expected at least {expected_unpadded_size} bytes"
        )

    if len(data) == expected_unpadded_size:
        unpadded = bytes(data)
    else:
        padding_needed = len(data) - expected_unpadded_size
        last_byte = data[-1]
        if (
            padding_needed > MAX_PADDING_SIZE
            or last_byte != padding_needed
            or last_byte == 0
        ):
            raise PacketDecodingError(
                f"Malformed packet padding: packet has {padding_needed} extra bytes, "
                f"but final padding byte indicates {last_byte}"
            )
        unpadded = bytes(data[:expected_unpadded_size])

    offset = FIXED_HEADER_SIZE
    sender_id = unpadded[offset : offset + SENDER_ID_SIZE]
    offset += SENDER_ID_SIZE

    recipient_id: bytes | None = None
    if has_recipient:
        recipient_id = unpadded[offset : offset + RECIPIENT_ID_SIZE]
        offset += RECIPIENT_ID_SIZE

    payload = unpadded[offset : offset + payload_len]
    offset += payload_len

    signature: bytes | None = None
    if has_signature:
        signature = unpadded[offset : offset + SIGNATURE_SIZE]
        offset += SIGNATURE_SIZE

    try:
        return BitchatPacket(
            version=version,
            message_type=message_type,
            ttl=ttl,
            timestamp=timestamp,
            flags=flags,
            sender_id=sender_id,
            recipient_id=recipient_id,
            payload=payload,
            signature=signature,
        )
    except InvalidPacketError as e:
        raise PacketDecodingError(f"Decoded packet failed validation: {e}") from e


def py_split_chunks(data: bytes, chunk_size: int = FRAGMENT_CHUNK_SIZE) -> list[bytes]:
    """Pure-Python reference implementation of split_chunks."""
    if not isinstance(data, (bytes, bytearray)):
        raise TypeError(f"Expected bytes, got {type(data).__name__}")
    if chunk_size < 1:
        raise ValueError(f"chunk_size must be >= 1, got {chunk_size}")

    data_bytes = bytes(data)
    if not data_bytes:
        return []

    chunks = [
        data_bytes[i : i + chunk_size] for i in range(0, len(data_bytes), chunk_size)
    ]
    if len(chunks) > 0xFFFF:
        raise FragmentLimitExceededError(
            f"Data requires {len(chunks)} chunks, exceeding 16-bit total limit"
        )
    if len(chunks) > MAX_FRAGMENTS_PER_ASSEMBLY:
        msg = (
            f"Data requires {len(chunks)} chunks, "
            f"exceeding max {MAX_FRAGMENTS_PER_ASSEMBLY}"
        )
        raise FragmentLimitExceededError(msg)
    return chunks


def py_create_fragment_payload(
    fragment_id: bytes,
    index: int,
    total: int,
    original_message_type: int | MessageType,
    chunk_data: bytes,
) -> bytes:
    """Pure-Python reference implementation of create_fragment_payload."""
    if not isinstance(fragment_id, (bytes, bytearray)):
        raise InvalidFragmentError("fragment_id must be bytes")
    if len(fragment_id) != FRAGMENT_ID_SIZE:
        raise InvalidFragmentError(
            f"fragment_id must be {FRAGMENT_ID_SIZE} bytes, got {len(fragment_id)}"
        )
    if not isinstance(index, int) or isinstance(index, bool):
        raise InvalidFragmentError("index must be an integer")
    if not isinstance(total, int) or isinstance(total, bool):
        raise InvalidFragmentError("total must be an integer")
    if total <= 0:
        raise InvalidFragmentError(f"total must be > 0, got {total}")
    if total > 0xFFFF:
        raise FragmentLimitExceededError(f"total exceeds 0xFFFF: {total}")
    if total > MAX_FRAGMENTS_PER_ASSEMBLY:
        raise FragmentLimitExceededError(
            f"total exceeds limit {MAX_FRAGMENTS_PER_ASSEMBLY}: {total}"
        )
    if not (0 <= index < total):
        raise InvalidFragmentError(f"index out of bounds: index={index}, total={total}")

    orig_type_int = int(original_message_type)
    if not (0 <= orig_type_int <= 255):
        raise InvalidFragmentError(
            f"original_message_type out of range (0..255): {orig_type_int}"
        )

    if not isinstance(chunk_data, (bytes, bytearray)):
        raise InvalidFragmentError("chunk_data must be bytes")

    try:
        header = struct.pack(">8sHHB", bytes(fragment_id), index, total, orig_type_int)
    except struct.error as exc:
        raise InvalidFragmentError(f"Failed to pack fragment header: {exc}") from exc

    return header + bytes(chunk_data)


def py_parse_fragment_payload(payload: bytes) -> tuple[bytes, int, int, int, bytes]:
    """Pure-Python reference implementation of parse_fragment_payload."""
    if not isinstance(payload, (bytes, bytearray)):
        raise FragmentPayloadError(f"Expected bytes, got {type(payload).__name__}")
    if len(payload) < FRAGMENT_HEADER_SIZE:
        msg = (
            f"Fragment payload too short: {len(payload)} bytes, "
            f"need at least {FRAGMENT_HEADER_SIZE}"
        )
        raise FragmentPayloadError(msg)

    try:
        fragment_id, index, total, orig_type = struct.unpack(
            ">8sHHB", payload[:FRAGMENT_HEADER_SIZE]
        )
    except struct.error as exc:
        raise FragmentPayloadError(f"Malformed fragment header: {exc}") from exc

    if total <= 0:
        raise InvalidFragmentError(f"Invalid fragment total: {total}")
    if not (0 <= index < total):
        raise InvalidFragmentError(
            f"Invalid fragment index: index={index}, total={total}"
        )
    if total > MAX_FRAGMENTS_PER_ASSEMBLY:
        raise FragmentLimitExceededError(
            f"Fragment total {total} exceeds maximum limit {MAX_FRAGMENTS_PER_ASSEMBLY}"
        )

    return fragment_id, index, total, orig_type, bytes(payload[FRAGMENT_HEADER_SIZE:])


def py_fragment_encoded_packet(
    encoded_packet: bytes,
    sender_id: bytes,
    original_message_type: int | MessageType,
    fragment_id: bytes | None = None,
    ttl: int = 7,
    timestamp: int | None = None,
    chunk_size: int = FRAGMENT_CHUNK_SIZE,
    force: bool = False,
) -> list[BitchatPacket]:
    """Pure-Python reference implementation of fragment_encoded_packet."""
    if not isinstance(encoded_packet, (bytes, bytearray)):
        raise PacketEncodingError("encoded_packet must be bytes")
    encoded_bytes = bytes(encoded_packet)

    if not force and len(encoded_bytes) <= FRAGMENTATION_THRESHOLD:
        return []

    if (
        not isinstance(sender_id, (bytes, bytearray))
        or len(sender_id) != SENDER_ID_SIZE
    ):
        raise PacketEncodingError(f"sender_id must be {SENDER_ID_SIZE} bytes")

    frag_id = generate_fragment_id() if fragment_id is None else bytes(fragment_id)
    if len(frag_id) != FRAGMENT_ID_SIZE:
        raise InvalidFragmentError(f"fragment_id must be {FRAGMENT_ID_SIZE} bytes")

    chunks = py_split_chunks(encoded_bytes, chunk_size)
    total = len(chunks)
    ts = int(time.time() * 1000) if timestamp is None else timestamp
    orig_type_int = int(original_message_type)

    fragments: list[BitchatPacket] = []
    for index, chunk in enumerate(chunks):
        if index == 0:
            frag_type = MessageType.FragmentStart
        elif index == total - 1:
            frag_type = MessageType.FragmentEnd
        else:
            frag_type = MessageType.FragmentContinue

        payload = py_create_fragment_payload(
            frag_id, index, total, orig_type_int, chunk
        )
        frag_packet = BitchatPacket(
            version=CURRENT_PROTOCOL_VERSION,
            message_type=frag_type,
            ttl=ttl,
            timestamp=ts,
            flags=0,
            sender_id=bytes(sender_id),
            recipient_id=None,
            payload=payload,
            signature=None,
        )
        fragments.append(frag_packet)

    return fragments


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


class PyFragmentReassembler:
    """Pure-Python reference implementation of FragmentReassembler."""

    def __init__(
        self,
        max_active_assemblies: int = MAX_ACTIVE_ASSEMBLIES,
        max_fragments_per_assembly: int = MAX_FRAGMENTS_PER_ASSEMBLY,
        max_reassembled_bytes: int = MAX_REASSEMBLED_BYTES,
    ) -> None:
        self._max_active_assemblies = max_active_assemblies
        self._max_fragments_per_assembly = max_fragments_per_assembly
        self._max_reassembled_bytes = max_reassembled_bytes
        self._assemblies: OrderedDict[tuple[bytes, bytes], _AssemblyState] = (
            OrderedDict()
        )

    @property
    def active_assembly_count(self) -> int:
        """Return number of currently active in-progress assemblies."""
        return len(self._assemblies)

    def clear(self) -> None:
        """Clear all in-flight assemblies."""
        self._assemblies.clear()

    def prune_stale(self, max_age_seconds: float = 60.0) -> int:
        """Remove assemblies older than max_age_seconds, returning count removed."""
        now = time.monotonic()
        stale_keys = [
            key
            for key, state in self._assemblies.items()
            if now - state.created_at > max_age_seconds
        ]
        for key in stale_keys:
            del self._assemblies[key]
        return len(stale_keys)

    def add_fragment_packet(self, packet: BitchatPacket) -> bytes | None:
        """Process a fragment packet and return reassembled bytes when complete."""
        if not isinstance(packet, BitchatPacket):
            raise InvalidFragmentError(
                f"Expected BitchatPacket, got {type(packet).__name__}"
            )

        if packet.message_type not in (
            MessageType.FragmentStart,
            MessageType.FragmentContinue,
            MessageType.FragmentEnd,
        ):
            raise InvalidFragmentError(
                f"Packet message type {packet.message_type} is not a fragment type"
            )

        frag_id, index, total, orig_type, data = py_parse_fragment_payload(
            packet.payload
        )

        if index == 0 and packet.message_type != MessageType.FragmentStart:
            msg = (
                f"Index 0 fragment must be FragmentStart, "
                f"got {packet.message_type.name}"
            )
            raise InvalidFragmentError(msg)
        if index == total - 1 and packet.message_type != MessageType.FragmentEnd:
            msg = (
                f"Final fragment (index {index}) must be FragmentEnd, "
                f"got {packet.message_type.name}"
            )
            raise InvalidFragmentError(msg)
        if (
            0 < index < total - 1
            and packet.message_type != MessageType.FragmentContinue
        ):
            msg = (
                f"Intermediate fragment (index {index}) must be "
                f"FragmentContinue, got {packet.message_type.name}"
            )
            raise InvalidFragmentError(msg)

        return self._insert_chunk(
            sender_id=packet.sender_id,
            fragment_id=frag_id,
            index=index,
            total=total,
            original_message_type=orig_type,
            chunk_data=data,
        )

    def add_fragment(self, sender_id: bytes, payload: bytes) -> bytes | None:
        """Process a raw fragment payload and return reassembled bytes when complete."""
        if not isinstance(sender_id, (bytes, bytearray)):
            raise InvalidFragmentError("sender_id must be bytes")
        frag_id, index, total, orig_type, data = py_parse_fragment_payload(payload)
        return self._insert_chunk(
            sender_id=bytes(sender_id),
            fragment_id=frag_id,
            index=index,
            total=total,
            original_message_type=orig_type,
            chunk_data=data,
        )

    def _insert_chunk(
        self,
        sender_id: bytes,
        fragment_id: bytes,
        index: int,
        total: int,
        original_message_type: int,
        chunk_data: bytes,
    ) -> bytes | None:
        """Store chunk, validate metadata, and return reassembled bytes if finished."""
        if total <= 0:
            raise InvalidFragmentError(f"total must be > 0, got {total}")
        if not (0 <= index < total):
            raise InvalidFragmentError(
                f"index out of bounds: index={index}, total={total}"
            )
        if total > self._max_fragments_per_assembly:
            raise FragmentLimitExceededError(
                f"Total {total} exceeds maximum {self._max_fragments_per_assembly}"
            )

        key = (sender_id, fragment_id)

        if key in self._assemblies:
            state = self._assemblies[key]
            self._assemblies.move_to_end(key)

            if state.total != total:
                del self._assemblies[key]
                raise InvalidFragmentError(
                    f"Inconsistent fragment total: expected {state.total}, got {total}"
                )
            if state.original_message_type != original_message_type:
                del self._assemblies[key]
                msg = (
                    f"Inconsistent original_message_type: "
                    f"expected {state.original_message_type}, "
                    f"got {original_message_type}"
                )
                raise InvalidFragmentError(msg)

            if index in state.chunks:
                if state.chunks[index] == chunk_data:
                    return None
                del self._assemblies[key]
                raise InvalidFragmentError(
                    f"Conflicting chunk data received for index {index}"
                )
        else:
            if len(self._assemblies) >= self._max_active_assemblies:
                self._assemblies.popitem(last=False)

            state = _AssemblyState(
                sender_id=sender_id,
                fragment_id=fragment_id,
                total=total,
                original_message_type=original_message_type,
            )
            self._assemblies[key] = state

        if state.total_bytes + len(chunk_data) > self._max_reassembled_bytes:
            del self._assemblies[key]
            raise FragmentLimitExceededError(
                f"Reassembled size exceeds limit {self._max_reassembled_bytes}"
            )

        state.chunks[index] = chunk_data
        state.total_bytes += len(chunk_data)

        if len(state.chunks) == state.total:
            for i in range(state.total):
                if i not in state.chunks:
                    return None

            assembled_data = b"".join(state.chunks[i] for i in range(state.total))
            del self._assemblies[key]
            return assembled_data

        return None
