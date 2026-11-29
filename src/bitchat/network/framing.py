"""TCP stream packet framing backed authoritatively by Rust ``_bitchat_core``."""

from __future__ import annotations

from bitchat._native import raise_mapped_error, require_native_core
from bitchat.exceptions import FramingError

__all__ = [
    "FRAME_MAGIC",
    "HEADER_SIZE",
    "MAX_FRAME_SIZE",
    "FramingError",
    "StreamFramer",
    "encode_frame",
]

FRAME_MAGIC: bytes = b"BC\x01\x00"
HEADER_SIZE: int = 8  # 4 bytes magic + 4 bytes length
MAX_FRAME_SIZE: int = 65536  # 64 KB safety ceiling


def encode_frame(payload: bytes) -> bytes:
    """Wrap raw packet bytes in an 8-byte length-prefixed frame."""
    core = require_native_core("encode_frame_bytes")
    raw = payload if type(payload) is bytes else bytes(payload)
    try:
        return bytes(core.encode_frame_bytes(raw, MAX_FRAME_SIZE))
    except ValueError as exc:
        raise_mapped_error(exc)


class StreamFramer:
    """Accumulates incoming TCP stream bytes and extracts bounded framed packets."""

    def __init__(self, max_frame_size: int = MAX_FRAME_SIZE) -> None:
        self._max_frame_size = max_frame_size
        core = require_native_core("NativeStreamFramer")
        self._native = core.NativeStreamFramer(max_frame_size=max_frame_size)

    @property
    def max_frame_size(self) -> int:
        return self._max_frame_size

    @max_frame_size.setter
    def max_frame_size(self, value: int) -> None:
        self._max_frame_size = value
        self._native.max_frame_size = value

    @property
    def buffered_bytes(self) -> int:
        return int(self._native.buffered_bytes)

    def feed(self, chunk: bytes) -> list[bytes]:
        """Feed incoming bytes into buffer and return all complete payloads."""
        raw = chunk if type(chunk) is bytes else bytes(chunk)
        try:
            return list(self._native.feed(raw))
        except ValueError as exc:
            raise_mapped_error(exc)

    def clear(self) -> None:
        """Clear internal stream buffer."""
        self._native.clear()
