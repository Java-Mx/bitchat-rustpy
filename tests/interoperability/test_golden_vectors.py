"""Immutable golden vector verification through Python's public PyO3 API.

Verifies `tests/vectors/v0_4_0_golden_vectors.json` directly against BitChat's
authoritative Rust native extension (`HAS_NATIVE_CORE is True`) without ever
regenerating expected bytes from code under test.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from bitchat._native import HAS_NATIVE_CORE, _core
from bitchat.crypto import ed25519, x25519
from bitchat.crypto.identity import calculate_fingerprint
from bitchat.crypto.noise import NoiseHandshakeState, NoiseRole
from bitchat.crypto.sessions import classify_peer_id
from bitchat.exceptions import DecryptionError, ReplayError
from bitchat.network.framing import StreamFramer, encode_frame
from bitchat.protocol.constants import (
    BITCHAT_CHARACTERISTIC_UUID,
    BITCHAT_SERVICE_UUID,
    MessageType,
)
from bitchat.protocol.decoder import decode_packet
from bitchat.protocol.encoder import encode_packet
from bitchat.protocol.packet import BitchatPacket
from bitchat.protocol.reassembly import FragmentReassembler

VECTORS_PATH = (
    Path(__file__).resolve().parent.parent / "vectors" / "v0_4_0_golden_vectors.json"
)


def _load_vectors() -> dict:
    assert VECTORS_PATH.is_file(), f"Missing golden vectors file: {VECTORS_PATH}"
    return json.loads(VECTORS_PATH.read_text(encoding="utf-8"))


def test_golden_vectors_run_against_compiled_rust_core() -> None:
    """Confirm golden vector tests validate the real compiled Rust extension."""
    assert HAS_NATIVE_CORE is True
    assert _core is not None


def test_golden_packet_ed25519_framing_fragmentation_and_ble() -> None:
    """Verify immutable wire, Ed25519, fragment, TCP frame, and BLE vectors."""
    v = _load_vectors()

    assert BITCHAT_SERVICE_UUID.lower() == v["constants"]["bitchat_service_uuid"]
    assert (
        BITCHAT_CHARACTERISTIC_UUID.lower()
        == v["constants"]["bitchat_characteristic_uuid"]
    )

    p = v["packet"]
    ed_seed = bytes.fromhex(p["ed25519_seed_hex"])
    ed_pub = bytes.fromhex(p["ed25519_public_hex"])
    sig = bytes.fromhex(p["signature_hex"])
    payload = p["payload_utf8"].encode("utf-8")

    assert ed25519.public_key_from_private(ed_seed) == ed_pub
    assert ed25519.sign(ed_seed, payload) == sig
    ed25519.verify(ed_pub, sig, payload)

    pkt = BitchatPacket(
        version=p["version"],
        message_type=MessageType(p["message_type"]),
        ttl=p["ttl"],
        timestamp=p["timestamp"],
        flags=p["flags"],
        sender_id=bytes.fromhex(p["sender_id_hex"]),
        recipient_id=bytes.fromhex(p["recipient_id_hex"]),
        payload=payload,
        signature=sig,
    )
    expected_unpadded = bytes.fromhex(p["unpadded_hex"])
    expected_padded = bytes.fromhex(p["padded_256_hex"])
    assert encode_packet(pkt, add_padding=False) == expected_unpadded
    actual_padded = encode_packet(pkt, add_padding=True)
    assert len(actual_padded) == 256
    assert actual_padded[: len(expected_unpadded)] == expected_unpadded
    assert actual_padded[-1] == 256 - len(expected_unpadded)
    assert decode_packet(actual_padded) == pkt
    assert decode_packet(expected_padded) == pkt

    # Peer ID classification
    assert classify_peer_id(v["peer_ids"]["modern_hex"]) == "modern"
    assert classify_peer_id(v["peer_ids"]["legacy_tui_hex"]) == "legacy_tui"

    # Fragmentation & reassembly
    f = v["fragmentation"]
    reasm = FragmentReassembler()
    sender = bytes.fromhex(p["sender_id_hex"])
    frag0_pkt = BitchatPacket.create(
        MessageType.FragmentStart, sender, bytes.fromhex(f["frag_0_hex"])
    )
    frag1_pkt = BitchatPacket.create(
        MessageType.FragmentEnd, sender, bytes.fromhex(f["frag_1_hex"])
    )
    assert reasm.add_fragment_packet(frag0_pkt) is None
    reassembled = reasm.add_fragment_packet(frag1_pkt)
    assert reassembled == f["reassembled_utf8"].encode("utf-8")

    # TCP Stream framing
    expected_frame = bytes.fromhex(v["framing"]["framed_packet_hex"])
    assert encode_frame(expected_unpadded) == expected_frame
    framer = StreamFramer()
    assert framer.feed(expected_frame[:10]) == []
    assert framer.feed(expected_frame[10:]) == [expected_unpadded]

    # BLE manufacturer payload & legacy bitchat-tui decoding
    b = v["ble"]
    svc_bytes = bytes.fromhex(b["service_uuid_bytes_hex"])
    assert bytes(
        _core.encode_ble_manufacturer_payload(svc_bytes, sender)
    ) == bytes.fromhex(b["manufacturer_payload_with_peer_hex"])
    assert _core.decode_ble_manufacturer_payload(
        bytes.fromhex(b["manufacturer_payload_with_peer_hex"]), svc_bytes
    ) == (True, b["peer_id_hex"])
    assert (
        _core.decode_chat_payload_raw(
            bytes.fromhex(v["legacy_tui"]["binary_bitchat_message_hex"])
        )
        == v["legacy_tui"]["expected_decoded_content"]
    )


def test_golden_noise_xx_and_security_rejection_vectors() -> None:
    """Verify immutable Noise XX M1/M2/M3, hash, transport DM, replay & tamper."""
    v = _load_vectors()
    n = v["noise_xx"]

    alice_s = bytes.fromhex(n["alice_static_priv_hex"])
    bob_s = bytes.fromhex(n["bob_static_priv_hex"])
    alice_e = bytes.fromhex(n["alice_ephemeral_priv_hex"])
    bob_e = bytes.fromhex(n["bob_ephemeral_priv_hex"])

    assert x25519.public_key_from_private(alice_s) == bytes.fromhex(
        n["alice_static_pub_hex"]
    )
    assert x25519.public_key_from_private(bob_s) == bytes.fromhex(
        n["bob_static_pub_hex"]
    )
    assert (
        calculate_fingerprint(bytes.fromhex(n["alice_static_pub_hex"]))
        == n["alice_fingerprint_hex"]
    )
    assert (
        calculate_fingerprint(bytes.fromhex(n["bob_static_pub_hex"]))
        == n["bob_fingerprint_hex"]
    )

    init = NoiseHandshakeState(
        NoiseRole.INITIATOR, alice_s, fixed_ephemeral_private=alice_e
    )
    resp = NoiseHandshakeState(
        NoiseRole.RESPONDER, bob_s, fixed_ephemeral_private=bob_e
    )

    m1 = init.write_message(b"")
    assert m1 == bytes.fromhex(n["m1_hex"])
    assert resp.read_message(m1) == b""

    m2 = resp.write_message(b"")
    assert m2 == bytes.fromhex(n["m2_hex"])
    assert init.read_message(m2) == b""

    m3 = init.write_message(b"")
    assert m3 == bytes.fromhex(n["m3_hex"])
    assert resp.read_message(m3) == b""

    expected_hash = bytes.fromhex(n["handshake_hash_hex"])
    assert init.get_handshake_hash() == expected_hash
    assert resp.get_handshake_hash() == expected_hash

    i_send, i_recv = init.get_transport_ciphers()
    r_send, r_recv = resp.get_transport_ciphers()

    dm_pt = bytes.fromhex(n["dm_plaintext_hex"])
    expected_dm_wire = bytes.fromhex(n["dm_wire_nonce0_hex"])
    assert i_send.encrypt(dm_pt, b"") == expected_dm_wire
    assert r_recv.decrypt(expected_dm_wire, b"") == dm_pt

    # Nonce-0 replay must raise ReplayError
    with pytest.raises(ReplayError):
        r_recv.decrypt(expected_dm_wire, b"")

    # Tampered tag must raise DecryptionError
    reply_pt = bytes.fromhex(n["reply_plaintext_hex"])
    expected_reply_wire = bytes.fromhex(n["reply_wire_nonce0_hex"])
    assert r_send.encrypt(reply_pt, b"") == expected_reply_wire
    tampered = bytearray(expected_reply_wire)
    tampered[-1] ^= 0x01
    with pytest.raises(DecryptionError):
        i_recv.decrypt(bytes(tampered), b"")
    assert i_recv.decrypt(expected_reply_wire, b"") == reply_pt
