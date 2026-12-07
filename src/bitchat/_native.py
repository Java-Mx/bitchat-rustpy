"""Native Rust/PyO3 core loader and exception mapper for BitChat."""

from __future__ import annotations

from typing import Any, NoReturn

from bitchat.exceptions import (
    ApplicationError,
    AuthenticationError,
    BLEConnectionError,
    BLEError,
    BLEGATTError,
    BLEScanError,
    BLETransportError,
    CommandError,
    ConfigurationError,
    CorruptPaddingError,
    CryptoError,
    DecryptionError,
    EncryptionError,
    FragmentationError,
    FragmentLimitExceededError,
    FragmentPayloadError,
    FramingError,
    InsufficientPacketBytesError,
    InvalidFragmentError,
    InvalidKeyError,
    InvalidNonceError,
    InvalidPacketError,
    InvalidSignatureError,
    KeyExchangeError,
    NoiseError,
    NoiseStateError,
    PacketDecodingError,
    PacketEncodingError,
    ProtocolError,
    ReplayError,
    SignatureVerificationError,
    UnknownMessageTypeError,
    UnsupportedProtocolVersionError,
)

try:
    from bitchat import _bitchat_core as _core

    HAS_NATIVE_CORE: bool = True
except ImportError:
    _core = None  # type: ignore[assignment]
    HAS_NATIVE_CORE = False

_ERROR_PREFIX = "__BITCHAT_ERR__:"

_ERROR_MAP: dict[str, type[Exception]] = {
    "InvalidPacketError": InvalidPacketError,
    "PacketEncodingError": PacketEncodingError,
    "PacketDecodingError": PacketDecodingError,
    "UnsupportedProtocolVersionError": UnsupportedProtocolVersionError,
    "UnknownMessageTypeError": UnknownMessageTypeError,
    "InsufficientPacketBytesError": InsufficientPacketBytesError,
    "CorruptPaddingError": CorruptPaddingError,
    "FragmentationError": FragmentationError,
    "InvalidFragmentError": InvalidFragmentError,
    "FragmentPayloadError": FragmentPayloadError,
    "FragmentLimitExceededError": FragmentLimitExceededError,
    "FramingError": FramingError,
    "ProtocolError": ProtocolError,
    "CryptoError": CryptoError,
    "InvalidKeyError": InvalidKeyError,
    "InvalidSignatureError": InvalidSignatureError,
    "SignatureVerificationError": SignatureVerificationError,
    "KeyExchangeError": KeyExchangeError,
    "EncryptionError": EncryptionError,
    "DecryptionError": DecryptionError,
    "InvalidNonceError": InvalidNonceError,
    "NoiseError": NoiseError,
    "NoiseStateError": NoiseStateError,
    "ReplayError": ReplayError,
    "AuthenticationError": AuthenticationError,
    "BLEError": BLEError,
    "BLEScanError": BLEScanError,
    "BLEConnectionError": BLEConnectionError,
    "BLEGATTError": BLEGATTError,
    "BLETransportError": BLETransportError,
    "ConfigurationError": ConfigurationError,
    "ValidationError": ValueError,
    "CommandError": CommandError,
    "LifecycleError": ApplicationError,
    "PeerError": ValueError,
    "TelemetryError": ApplicationError,
    "ValueError": ValueError,
}


def require_native_core(symbol: str | None = None) -> Any:
    """Return the compiled Rust ``_bitchat_core`` module or fail closed.

    Raises a clear ``RuntimeError`` when the native extension is missing or
    out of date so security- and protocol-critical subsystems never silently
    downgrade to an unverified fallback.
    """
    if not HAS_NATIVE_CORE or _core is None:
        raise RuntimeError(
            "BitChat's compiled Rust native extension (`bitchat._bitchat_core`) "
            "is unavailable. Install a prebuilt BitChat wheel or build it from "
            "source with `uv run maturin develop --release`."
        )
    if symbol is not None and not hasattr(_core, symbol):
        raise RuntimeError(
            f"BitChat native core (`bitchat._bitchat_core`) is missing required "
            f"symbol `{symbol}`. Rebuild with `uv run maturin develop --release`."
        )
    return _core


def raise_mapped_error(exc: ValueError) -> NoReturn:
    """Translate a tagged Rust ValueError into a BitChat exception."""
    msg = str(exc)
    if msg.startswith(_ERROR_PREFIX):
        rest = msg[len(_ERROR_PREFIX) :]
        sep_idx = rest.find("::")
        if sep_idx > 0:
            tag = rest[:sep_idx]
            body = rest[sep_idx + 2 :]
            exc_cls = _ERROR_MAP.get(tag)
            if exc_cls is not None:
                raise exc_cls(body) from None
    raise exc


__all__ = [
    "HAS_NATIVE_CORE",
    "_core",
    "raise_mapped_error",
    "require_native_core",
]
