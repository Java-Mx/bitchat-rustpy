"""BitChat protocol packet fragmentation backed authoritatively by Rust core."""

from __future__ import annotations

import os

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import (
    FragmentLimitExceededError,
    FragmentPayloadError,
    InvalidFragmentError,
    PacketEncodingError,
)
from bitchat.protocol.constants import (
    FRAGMENT_CHUNK_SIZE,
    FRAGMENT_HEADER_SIZE,
    FRAGMENT_ID_SIZE,
    FRAGMENTATION_THRESHOLD,
    MAX_FRAGMENTS_PER_ASSEMBLY,
    SENDER_ID_SIZE,
    MessageType,
)

__all__ = [
    "FRAGMENTATION_THRESHOLD",
    "FRAGMENT_CHUNK_SIZE",
    "FRAGMENT_HEADER_SIZE",
    "FRAGMENT_ID_SIZE",
    "MAX_FRAGMENTS_PER_ASSEMBLY",
    "create_fragment_payload",
    "encode_fragment_packets",
    "fragment_encoded_packet",
    "fragment_packet",
    "generate_fragment_id",
    "parse_fragment_payload",
    "should_fragment",
    "split_chunks",
]
from bitchat.protocol.encoder import encode_packet
from bitchat.protocol.packet import BitchatPacket


def should_fragment(packet_or_bytes: BitchatPacket | bytes) -> bool:
    """Return True if encoded packet wire size strictly exceeds 500 bytes."""
    if isinstance(packet_or_bytes, BitchatPacket):
        data = encode_packet(packet_or_bytes)
    elif isinstance(packet_or_bytes, (bytes, bytearray)):
        data = (
            packet_or_bytes
            if type(packet_or_bytes) is bytes
            else bytes(packet_or_bytes)
        )
    else:
        raise TypeError(
            f"Expected BitchatPacket or bytes, got {type(packet_or_bytes).__name__}"
        )
    core = require_native_core("should_fragment_bytes")
    return bool(core.should_fragment_bytes(data, FRAGMENTATION_THRESHOLD))


def generate_fragment_id() -> bytes:
    """Generate an 8-byte random fragment ID."""
    return os.urandom(FRAGMENT_ID_SIZE)


def split_chunks(data: bytes, chunk_size: int = FRAGMENT_CHUNK_SIZE) -> list[bytes]:
    """Split data into chunks of chunk_size."""
    if not isinstance(data, (bytes, bytearray)):
        raise TypeError(f"Expected bytes, got {type(data).__name__}")
    if chunk_size < 1:
        raise ValueError(f"chunk_size must be >= 1, got {chunk_size}")
    if not data:
        return []
    total_chunks = (len(data) + chunk_size - 1) // chunk_size
    if total_chunks > MAX_FRAGMENTS_PER_ASSEMBLY:
        msg = (
            f"Data requires {total_chunks} chunks, "
            f"exceeding max {MAX_FRAGMENTS_PER_ASSEMBLY}"
        )
        raise FragmentLimitExceededError(msg)
    core = require_native_core("split_chunks")
    raw = data if type(data) is bytes else bytes(data)
    return list(core.split_chunks(raw, chunk_size))


def create_fragment_payload(
    fragment_id: bytes,
    index: int,
    total: int,
    original_message_type: int | MessageType,
    chunk_data: bytes,
) -> bytes:
    """Create a 13-byte fragment metadata header and append chunk data."""
    if not isinstance(fragment_id, (bytes, bytearray)):
        raise InvalidFragmentError("fragment_id must be bytes")
    if not isinstance(index, int) or isinstance(index, bool):
        raise InvalidFragmentError("index must be an integer")
    if not isinstance(total, int) or isinstance(total, bool):
        raise InvalidFragmentError("total must be an integer")
    if not isinstance(chunk_data, (bytes, bytearray)):
        raise InvalidFragmentError("chunk_data must be bytes")
    core = require_native_core("create_fragment_payload")
    fid_b = fragment_id if type(fragment_id) is bytes else bytes(fragment_id)
    chunk_b = chunk_data if type(chunk_data) is bytes else bytes(chunk_data)
    try:
        return bytes(
            core.create_fragment_payload(
                fid_b,
                index,
                total,
                int(original_message_type),
                chunk_b,
            )
        )
    except ValueError as exc:
        raise_mapped_error(exc)


def parse_fragment_payload(payload: bytes) -> tuple[bytes, int, int, int, bytes]:
    """Parse 13-byte fragment header returning (id, index, total, orig_type, data)."""
    if not isinstance(payload, (bytes, bytearray)):
        raise FragmentPayloadError(f"Expected bytes, got {type(payload).__name__}")
    core = require_native_core("parse_fragment_payload")
    raw = payload if type(payload) is bytes else bytes(payload)
    try:
        fid, idx, total, orig_type, data = core.parse_fragment_payload(raw)
        return bytes(fid), int(idx), int(total), int(orig_type), bytes(data)
    except ValueError as exc:
        raise_mapped_error(exc)


def fragment_encoded_packet(
    encoded_packet: bytes,
    sender_id: bytes,
    original_message_type: int | MessageType,
    fragment_id: bytes | None = None,
    ttl: int = 7,
    timestamp: int | None = None,
    chunk_size: int = FRAGMENT_CHUNK_SIZE,
    force: bool = False,
) -> list[BitchatPacket]:
    """Split an encoded packet into ordered fragment packets."""
    if not isinstance(encoded_packet, (bytes, bytearray)):
        raise PacketEncodingError("encoded_packet must be bytes")
    encoded_bytes = (
        encoded_packet if type(encoded_packet) is bytes else bytes(encoded_packet)
    )

    if not force and len(encoded_bytes) <= FRAGMENTATION_THRESHOLD:
        return []

    if (
        not isinstance(sender_id, (bytes, bytearray))
        or len(sender_id) != SENDER_ID_SIZE
    ):
        raise PacketEncodingError(f"sender_id must be {SENDER_ID_SIZE} bytes")

    if fragment_id is not None and (
        not isinstance(fragment_id, (bytes, bytearray))
        or len(fragment_id) != FRAGMENT_ID_SIZE
    ):
        raise InvalidFragmentError(f"fragment_id must be {FRAGMENT_ID_SIZE} bytes")

    if type(ttl) is not int or not (0 <= ttl <= 255):
        raise PacketEncodingError(f"ttl must be an integer in 0..255, got {ttl!r}")

    if timestamp is not None and (type(timestamp) is not int or timestamp < 0):
        raise PacketEncodingError(
            f"timestamp must be a non-negative integer, got {timestamp!r}"
        )

    core = require_native_core("fragment_encoded_packet_raw")
    sender_b = sender_id if type(sender_id) is bytes else bytes(sender_id)
    fid_b = (
        None
        if fragment_id is None
        else (fragment_id if type(fragment_id) is bytes else bytes(fragment_id))
    )
    try:
        raw_frags = core.fragment_encoded_packet_raw(
            encoded_bytes,
            sender_b,
            int(original_message_type),
            ttl,
            timestamp,
            chunk_size,
            fid_b,
        )
        return [
            BitchatPacket._from_trusted(
                version=ver,
                message_type=MessageType(mtype),
                ttl=fttl,
                timestamp=fts,
                flags=fflags,
                sender_id=fsender,
                recipient_id=None,
                payload=fpayload,
                signature=None,
            )
            for (ver, mtype, fttl, fts, fflags, fsender, fpayload) in raw_frags
        ]
    except ValueError as exc:
        raise_mapped_error(exc)


def fragment_packet(
    packet: BitchatPacket, fragment_id: bytes | None = None
) -> list[BitchatPacket]:
    """Fragment a BitchatPacket if its encoded size strictly exceeds 500 bytes."""
    if not isinstance(packet, BitchatPacket):
        raise PacketEncodingError(
            f"Expected BitchatPacket, got {type(packet).__name__}"
        )
    encoded = encode_packet(packet)
    if len(encoded) <= FRAGMENTATION_THRESHOLD:
        return []
    return fragment_encoded_packet(
        encoded_packet=encoded,
        sender_id=packet.sender_id,
        original_message_type=packet.message_type,
        fragment_id=fragment_id,
        ttl=packet.ttl,
        timestamp=packet.timestamp,
    )


def encode_fragment_packets(fragments: list[BitchatPacket]) -> list[bytes]:
    """Encode a list of fragment packets to padded wire bytes."""
    return [encode_packet(f) for f in fragments]
