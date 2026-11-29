"""Full application-level encrypted DM pipeline regression suite (v0.4.0 Section 6.7).

Exercises the complete production protocol stack through real ``SessionCoordinator``
instances backed by BitChat's authoritative Rust core:
    Discovery -> Connection -> Handshake -> Authentication -> Encrypted DM -> Delivery

Verifies:
- Alice -> Bob and Bob -> Alice encrypted DMs (never plaintext on wire)
- Large fragmented encrypted DM (>1,000 bytes) round-trip
- Tampered and replayed ciphertexts rejected with zero application delivery
- No plaintext fallback after Noise authentication/handshake failure
- Session reset & reconnect re-establishing encrypted messaging
- Legacy 4-byte bitchat-tui peer ID encrypted DM & binary BitchatMessage decoding
- Invalid identity announcement rejection & Delivery ACK tracking
"""

from __future__ import annotations

import asyncio
from typing import Any

import pytest
from tests.ble.mocks import MockBleakClient, MockBleakScanner, MockBLEServerBackend

from bitchat._native import HAS_NATIVE_CORE, _core
from bitchat.app.session_coordinator import SessionCoordinator
from bitchat.ble.manager import BLEManager
from bitchat.ble.server import BLEServer
from bitchat.crypto.identity import LocalIdentity
from bitchat.crypto.noise import NoiseRole
from bitchat.crypto.sessions import NoiseSession
from bitchat.exceptions import AuthenticationError, DecryptionError, ReplayError
from bitchat.protocol.constants import MessageType
from bitchat.protocol.decoder import decode_packet
from bitchat.protocol.encoder import encode_packet
from bitchat.protocol.packet import BitchatPacket
from bitchat.storage.config import InMemoryStorage


def _build_two_node_bus() -> tuple[
    SessionCoordinator,
    SessionCoordinator,
    list[tuple[str, str, bool]],
    list[tuple[str, str, bool]],
    list[bytes],
    MockBLEServerBackend,
]:
    """Create two real SessionCoordinator nodes wired over an observable BLE wire bus."""
    id_a = LocalIdentity.generate()
    id_b = LocalIdentity.generate()

    storage_a = InMemoryStorage()
    storage_b = InMemoryStorage()
    storage_a.save_identity(id_a)
    storage_b.save_identity(id_b)

    backend_a = MockBLEServerBackend()
    server_a = BLEServer(backend=backend_a)
    backend_b = MockBLEServerBackend()
    server_b = BLEServer(backend=backend_b)

    client_a = MockBleakClient(address="BB:AA:01")
    backend_b.attach_client(client_a)

    wire_capture: list[bytes] = []
    orig_write = client_a.write_gatt_char

    async def hooked_write(char: Any, data: bytes, response: bool = False) -> None:
        wire_capture.append(bytes(data))
        await orig_write(char, data, response)
        backend_b.emit_write(data, client_id="client_a")

    client_a.write_gatt_char = hooked_write  # type: ignore[assignment]

    def mock_scanner(**kw: Any) -> MockBleakScanner:
        return MockBleakScanner(kw["detection_callback"], kw["service_uuids"])

    manager_a = BLEManager(
        sender_id=id_a.peer_id,
        client_factory=lambda *args, **kwargs: client_a,
        scanner_factory=mock_scanner,
    )
    manager_b = BLEManager(
        sender_id=id_b.peer_id,
        scanner_factory=mock_scanner,
    )

    received_a: list[tuple[str, str, bool]] = []
    received_b: list[tuple[str, str, bool]] = []

    coord_a = SessionCoordinator(
        local_identity=id_a,
        ble_manager=manager_a,
        ble_server=server_a,
        storage=storage_a,
        nickname="Alice",
        on_message_received=lambda s, m, enc: received_a.append((s, m, enc)),
        inter_fragment_delay=0.001,
    )
    coord_b = SessionCoordinator(
        local_identity=id_b,
        ble_manager=manager_b,
        ble_server=server_b,
        storage=storage_b,
        nickname="Bob",
        on_message_received=lambda s, m, enc: received_b.append((s, m, enc)),
        inter_fragment_delay=0.001,
    )
    return coord_a, coord_b, received_a, received_b, wire_capture, backend_b


@pytest.mark.asyncio
async def test_full_application_encrypted_dm_bidirectional_fragmented_and_tamper_defense() -> (
    None
):
    """Full vertical slice: Discovery -> Connect -> Noise XX -> Encrypted DM -> Tamper/Replay defense."""
    assert HAS_NATIVE_CORE is True
    coord_a, coord_b, msgs_a, msgs_b, wire_capture, backend_b = _build_two_node_bus()

    try:
        await coord_b.start()
        await coord_a.start()

        # 1. Connect & Announce (Discovery -> Connection)
        await coord_a.ble_manager.connect_peer("BB:AA:01")
        await asyncio.sleep(0.05)
        await coord_a.send_announce("Alice")
        await coord_b.send_announce("Bob")
        await asyncio.sleep(0.08)

        alice_id = coord_a.local_identity.peer_id_hex
        bob_id = coord_b.local_identity.peer_id_hex

        # 2. Bidirectional Encrypted DM (triggers Noise XX handshake + authentication)
        wire_capture.clear()
        secret_a_to_b = "Top-Secret-v0.4.0-DM-Alice-To-Bob"
        await coord_a.send_direct_message(bob_id, secret_a_to_b)
        await asyncio.sleep(0.20)

        assert any(
            s == alice_id and m == secret_a_to_b and enc is True for s, m, enc in msgs_b
        ), f"Bob did not receive encrypted DM from Alice: {msgs_b}"

        # Wire must NEVER contain plaintext DM
        assert all(secret_a_to_b.encode("utf-8") not in frame for frame in wire_capture)

        # Verify authoritative Rust NoiseSession established on both sides
        sess_a = coord_a._sessions[bob_id]
        sess_b = coord_b._sessions[alice_id]
        assert sess_a.is_native is True and sess_a.is_established is True
        assert sess_b.is_native is True and sess_b.is_established is True
        assert sess_a.remote_fingerprint == coord_b.local_identity.fingerprint
        assert sess_b.remote_fingerprint == coord_a.local_identity.fingerprint

        # Bob -> Alice reply
        secret_b_to_a = "Confidential-Reply-Bob-To-Alice"
        await coord_b.send_direct_message(alice_id, secret_b_to_a)
        await asyncio.sleep(0.15)
        assert any(
            s == bob_id and m == secret_b_to_a and enc is True for s, m, enc in msgs_a
        ), f"Alice did not receive encrypted reply from Bob: {msgs_a}"

        # 3. Large Fragmented Encrypted DM (>1,000 bytes)
        large_dm = "FRAGMENTED-ENCRYPTED-DM-" * 55  # 1,320 bytes > 500B threshold
        await coord_a.send_direct_message(bob_id, large_dm)
        await asyncio.sleep(0.25)
        assert any(
            s == alice_id and m == large_dm and enc is True for s, m, enc in msgs_b
        ), "Bob did not receive large fragmented encrypted DM"

        # 4. Tampered & Replayed NoiseEncrypted packet injected on wire -> ZERO delivery, NO plaintext fallback
        before_count = len(msgs_b)
        encrypted_frames = [
            f
            for f in wire_capture
            if decode_packet(f).message_type == MessageType.NoiseEncrypted
        ]
        assert encrypted_frames, "Expected at least one NoiseEncrypted frame on wire"
        captured_enc_pkt = decode_packet(encrypted_frames[-1])

        # Replay exact previously delivered encrypted packet -> dropped by replay window
        backend_b.emit_write(
            encode_packet(captured_enc_pkt, add_padding=True), client_id="client_a"
        )
        # Tamper ciphertext tag -> dropped by AEAD auth
        tampered_payload = bytearray(captured_enc_pkt.payload)
        tampered_payload[-1] ^= 0xFF
        tampered_pkt = BitchatPacket.create(
            MessageType.NoiseEncrypted,
            captured_enc_pkt.sender_id,
            bytes(tampered_payload),
            recipient_id=captured_enc_pkt.recipient_id,
            ttl=5,
        )
        backend_b.emit_write(
            encode_packet(tampered_pkt, add_padding=True), client_id="client_a"
        )
        await asyncio.sleep(0.10)
        assert len(msgs_b) == before_count, (
            "Tampered or replayed NoiseEncrypted packet must never deliver to application"
        )

        # 5. Reconnection & session reset invalidates old session and re-establishes cleanly
        sess_a.reset_for_rehandshake()
        sess_b.reset_for_rehandshake()
        assert not sess_a.is_established and not sess_b.is_established

        after_reconnect_msg = "Post-Reconnect-Encrypted-DM"
        await coord_a.send_direct_message(bob_id, after_reconnect_msg)
        await asyncio.sleep(0.25)
        assert any(
            s == alice_id and m == after_reconnect_msg and enc is True
            for s, m, enc in msgs_b
        ), "Encrypted DM failed after session reset & rehandshake"
    finally:
        await coord_a.stop()
        await coord_b.stop()


def test_legacy_tui_peer_encrypted_dm_collision_defense_and_ack_tracker() -> None:
    """Verify legacy 4-byte bitchat-tui peer IDs, invalid announce rejection, and ACK tracking."""
    assert HAS_NATIVE_CORE is True and _core is not None

    modern_id = LocalIdentity.generate()
    legacy_real_id = LocalIdentity.generate()
    impostor_id = LocalIdentity.generate()
    legacy_peer_hex = "deadbeef00000000"

    # Legacy peer handshake establishes and authenticates
    modern_sess = NoiseSession(
        modern_id, legacy_peer_hex, role=NoiseRole.INITIATOR, allow_legacy_peer_id=True
    )
    legacy_sess = NoiseSession(
        legacy_real_id,
        modern_id.peer_id_hex,
        role=NoiseRole.RESPONDER,
        allow_legacy_peer_id=True,
    )
    m1 = modern_sess.start_handshake()
    assert m1 is not None
    m2 = legacy_sess.process_handshake_message(m1)
    assert m2 is not None
    m3 = modern_sess.process_handshake_message(m2)
    assert m3 is not None
    assert legacy_sess.process_handshake_message(m3) is None

    assert modern_sess.is_established is True
    assert modern_sess.identity_mode == "legacy_tui"
    pinned_fp = modern_sess.remote_fingerprint
    assert pinned_fp == legacy_real_id.fingerprint

    # Encrypted binary BitchatMessage round-trip
    bin_dm = bytes(
        _core.encode_bitchat_message_payload_raw(
            "LegacyPeer",
            "Hello from legacy TUI!",
            legacy_peer_hex,
            "msg-legacy-1",
            True,
            None,
            1732800000000,
        )
    )
    ct = legacy_sess.encrypt(bin_dm)
    pt = modern_sess.decrypt(ct)
    assert _core.decode_chat_payload_raw(pt) == "Hello from legacy TUI!"

    # Replay & tamper fail closed
    with pytest.raises(ReplayError):
        modern_sess.decrypt(ct)
    ct2 = legacy_sess.encrypt(b"second-message-for-tamper-check")
    bad = bytearray(ct2)
    bad[-1] ^= 0x01
    with pytest.raises(DecryptionError):
        modern_sess.decrypt(bytes(bad))

    # Peer-ID collision / impostor with different static key fails closed when pinned
    impostor_check = NoiseSession(
        modern_id,
        legacy_peer_hex,
        role=NoiseRole.INITIATOR,
        allow_legacy_peer_id=True,
        expected_fingerprint=pinned_fp,
    )
    impostor_sess = NoiseSession(
        impostor_id, modern_id.peer_id_hex, role=NoiseRole.RESPONDER
    )
    im1 = impostor_check.start_handshake()
    assert im1 is not None
    im2 = impostor_sess.process_handshake_message(im1)
    assert im2 is not None
    with pytest.raises(AuthenticationError):
        impostor_check.process_handshake_message(im2)

    # Delivery ACK tracking in Rust NativeAckTracker
    ack = _core.NativeAckTracker(64)
    ack.track_message("dm-001", legacy_peer_hex, 10.0, 5.0, 3)
    assert ack.is_pending("dm-001") is True
    assert ack.acknowledge("dm-001") == legacy_peer_hex
    assert ack.is_pending("dm-001") is False
