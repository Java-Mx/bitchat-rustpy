"""BitChat binary packet encoder backed authoritatively by Rust ``_bitchat_core``."""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import PacketEncodingError
from bitchat.protocol.constants import BLOCK_SIZES
from bitchat.protocol.packet import BitchatPacket


def get_optimal_block_size(unpadded_size: int) -> int:
    """Find the smallest block size in BLOCK_SIZES that fits data plus overhead.

    Accounts for 16 bytes of encryption overhead. For messages larger than
    2048 - 16 bytes, returns unpadded_size (no padding applied).
    """
    core = require_native_core("get_optimal_block_size")
    if unpadded_size < 0:
        return BLOCK_SIZES[0]
    return int(core.get_optimal_block_size(unpadded_size))


def pad_packet_data(data: bytes, target_size: int | None = None) -> bytes:
    """Apply BitChat random block padding (PKCS#7-style length delimiter)."""
    if not isinstance(data, (bytes, bytearray)):
        raise PacketEncodingError(f"Expected bytes-like object, got {type(data)}")
    data_bytes = data if type(data) is bytes else bytes(data)

    if target_size is None:
        target_size = get_optimal_block_size(len(data_bytes))

    if target_size <= 0 or len(data_bytes) >= target_size:
        return data_bytes

    core = require_native_core("pad_packet_data")
    return bytes(core.pad_packet_data(data_bytes, target_size))


def encode_packet(packet: BitchatPacket, add_padding: bool = True) -> bytes:
    """Encode a BitchatPacket into its wire binary representation."""
    if not isinstance(packet, BitchatPacket):
        raise PacketEncodingError(
            f"Expected BitchatPacket instance, got {type(packet)}"
        )
    core = require_native_core("encode_packet_raw")
    try:
        return bytes(
            core.encode_packet_raw(
                packet.version,
                int(packet.message_type),
                packet.ttl,
                packet.timestamp,
                packet.flags,
                packet.sender_id,
                packet.recipient_id,
                packet.payload,
                packet.signature,
                add_padding,
            )
        )
    except ValueError as exc:
        raise_mapped_error(exc)
