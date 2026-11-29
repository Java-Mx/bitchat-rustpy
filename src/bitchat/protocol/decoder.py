"""BitChat binary packet decoder backed authoritatively by Rust ``_bitchat_core``."""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import PacketDecodingError
from bitchat.protocol.constants import MessageType
from bitchat.protocol.packet import BitchatPacket


def unpad_packet_data(data: bytes) -> bytes:
    """Remove BitChat random block padding (PKCS#7-style length delimiter)."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketDecodingError(f"Expected bytes-like object, got {type(data)}")
    core = require_native_core("unpad_packet_data")
    return bytes(core.unpad_packet_data(data if type(data) is bytes else bytes(data)))


def decode_packet(data: bytes) -> BitchatPacket:
    """Decode raw binary data into a BitchatPacket with defensive validation."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketDecodingError(
            f"Packet data must be a bytes-like object, got {type(data)}"
        )
    core = require_native_core("decode_packet_raw")
    raw = data if type(data) is bytes else bytes(data)
    try:
        (
            version,
            msg_type_raw,
            ttl,
            timestamp,
            flags,
            sender_id,
            recipient_id,
            payload,
            signature,
        ) = core.decode_packet_raw(raw)
        return BitchatPacket._from_trusted(
            version=version,
            message_type=MessageType(msg_type_raw),
            ttl=ttl,
            timestamp=timestamp,
            flags=flags,
            sender_id=sender_id,
            recipient_id=recipient_id,
            payload=payload,
            signature=signature,
        )
    except ValueError as exc:
        raise_mapped_error(exc)
