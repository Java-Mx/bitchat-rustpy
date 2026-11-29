"""Test-only pure-Python TCP stream framing reference (relocated from bitchat.network.framing)."""

from __future__ import annotations

import struct

from bitchat.exceptions import FramingError
from bitchat.network.framing import FRAME_MAGIC, HEADER_SIZE, MAX_FRAME_SIZE


def py_encode_frame(payload: bytes) -> bytes:
    """Pure-Python reference implementation of encode_frame."""
    length = len(payload)
    if length > MAX_FRAME_SIZE:
        raise FramingError(
            f"Payload size {length} exceeds maximum frame limit of "
            f"{MAX_FRAME_SIZE} bytes"
        )
    return FRAME_MAGIC + struct.pack(">I", length) + payload


class PyStreamFramer:
    """Pure-Python reference implementation of StreamFramer."""

    def __init__(self, max_frame_size: int = MAX_FRAME_SIZE) -> None:
        self.max_frame_size = max_frame_size
        self._buffer = bytearray()

    @property
    def buffered_bytes(self) -> int:
        return len(self._buffer)

    def feed(self, chunk: bytes) -> list[bytes]:
        """Feed incoming bytes into buffer and return all complete payloads."""
        self._buffer.extend(chunk)
        frames: list[bytes] = []

        while len(self._buffer) >= HEADER_SIZE:
            magic = bytes(self._buffer[:4])
            if magic != FRAME_MAGIC:
                raise FramingError(
                    f"Invalid frame magic: {magic.hex()} (expected {FRAME_MAGIC.hex()})"
                )

            (payload_length,) = struct.unpack(">I", self._buffer[4:8])
            if payload_length > self.max_frame_size:
                raise FramingError(
                    f"Frame length {payload_length} exceeds limit of "
                    f"{self.max_frame_size}"
                )

            total_frame_len = HEADER_SIZE + payload_length
            if len(self._buffer) < total_frame_len:
                break

            payload = bytes(self._buffer[HEADER_SIZE:total_frame_len])
            del self._buffer[:total_frame_len]
            frames.append(payload)

        return frames

    def clear(self) -> None:
        """Clear internal stream buffer."""
        self._buffer.clear()
