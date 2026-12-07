//! Property-based regression tests (`proptest`) for BitChat's authoritative Rust core.
//!
//! Covers all five high-risk subsystems:
//! 1. Protocol codec, padding, and peer-ID parsing.
//! 2. Fragmentation and bounded reassembly.
//! 3. BLE advertisement parsing, UUID normalization, GATT validation, MTU sizing, and queues.
//! 4. Mesh routing, deduplication, rate limiting, and ACK tracking.
//! 5. Noise XX malformed inputs, replay defense, nonce exhaustion, and reconnect invalidation.

use _bitchat_core::ble::advertisement::{
    bitchat_service_uuid_bytes, compute_ble_write_chunk_size, decode_ble_manufacturer_payload,
    encode_ble_manufacturer_payload_bytes, extract_ble_service_data_peer_id, normalize_uuid,
    validate_gatt_characteristic,
};
use _bitchat_core::ble::connection::NativeBleConnectionEngine;
use _bitchat_core::ble::types::{
    BITCHAT_CHARACTERISTIC_UUID_STR, MAX_BLE_CHUNK_SIZE, MAX_BUFFERED_NOTIFICATIONS,
    MAX_PENDING_WRITES, MIN_BLE_CHUNK_SIZE,
};
use _bitchat_core::fragmentation::{
    build_fragment_payload, unpack_fragment_payload, NativeFragmentReassembler,
    MSG_FRAGMENT_CONTINUE, MSG_FRAGMENT_END, MSG_FRAGMENT_START,
};
use _bitchat_core::framing::encode_frame_vec;
use _bitchat_core::mesh::{
    compute_packet_id_bytes, NativeAckTracker, NativeMeshRouter, NativePacketDeduplicator,
    NativePeerRateLimiter,
};
use _bitchat_core::noise::{
    HandshakeRole, NativeNoiseCipherState, NativeNoiseHandshakeState, NativeNoiseSession,
    NOISE_MAX_TRANSPORT_NONCE,
};
use _bitchat_core::protocol::{
    decode_packet_slice, encode_packet_bytes, hex_encode_lower, optimal_block_size, pad_bytes,
    parse_peer_id_hex_bytes, unpad_slice, FLAG_HAS_RECIPIENT, FLAG_HAS_SIGNATURE, PROTOCOL_VERSION,
};
use proptest::prelude::*;

const VALID_MSG_TYPES: &[u8] = &[
    0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0A, 0x0B, 0x0C, 0x10, 0x11, 0x12, 0x13,
    0x20, 0x21, 0x22, 0x23, 0x24, 0x25,
];

proptest! {
    #![proptest_config(ProptestConfig::with_cases(128))]

    // -----------------------------------------------------------------------
    // 1. Protocol properties
    // -----------------------------------------------------------------------

    #[test]
    fn prop_decode_packet_never_panics_on_arbitrary_bytes(data in prop::collection::vec(any::<u8>(), 0..2048)) {
        let _ = decode_packet_slice(&data);
    }

    #[test]
    fn prop_protocol_packet_round_trip(
        msg_type_idx in 0usize..VALID_MSG_TYPES.len(),
        ttl in 0u8..=255u8,
        timestamp in any::<u64>(),
        sender_id in prop::array::uniform8(any::<u8>()),
        recipient in prop::option::of(prop::array::uniform8(any::<u8>())),
        signature in prop::option::of(prop::collection::vec(any::<u8>(), 64..=64)),
        payload in prop::collection::vec(any::<u8>(), 0..600),
        add_padding in any::<bool>(),
    ) {
        let msg_type = VALID_MSG_TYPES[msg_type_idx];
        let mut flags = 0u8;
        if recipient.is_some() {
            flags |= FLAG_HAS_RECIPIENT;
        }
        if signature.is_some() {
            flags |= FLAG_HAS_SIGNATURE;
        }
        let encoded = encode_packet_bytes(
            i64::from(PROTOCOL_VERSION),
            i64::from(msg_type),
            i64::from(ttl),
            i128::from(timestamp),
            i64::from(flags),
            &sender_id,
            recipient.as_ref().map(|r| r.as_slice()),
            &payload,
            signature.as_deref(),
            add_padding,
        ).unwrap();

        let (dec_ver, dec_type, dec_ttl, dec_ts, _dec_flags, dec_sender, dec_recip, dec_payload, dec_sig) =
            decode_packet_slice(&encoded).unwrap();
        prop_assert_eq!(dec_ver, PROTOCOL_VERSION);
        prop_assert_eq!(dec_type, msg_type);
        prop_assert_eq!(dec_ttl, ttl);
        prop_assert_eq!(dec_ts, timestamp);
        prop_assert_eq!(dec_sender.as_slice(), &sender_id);
        prop_assert_eq!(dec_recip.as_deref(), recipient.as_ref().map(|r| r.as_slice()));
        prop_assert_eq!(dec_payload, payload);
        prop_assert_eq!(dec_sig, signature);
    }

    #[test]
    fn prop_padding_round_trip(data in prop::collection::vec(any::<u8>(), 1..1500)) {
        let target = optimal_block_size(data.len());
        let padded = pad_bytes(&data, target);
        prop_assert!(padded.len() >= data.len());
        if target > data.len() && target - data.len() <= 255 {
            prop_assert_eq!(padded.len(), target);
            let unpadded = unpad_slice(&padded);
            prop_assert_eq!(unpadded, data.as_slice());
        } else {
            prop_assert_eq!(padded.as_slice(), data.as_slice());
        }
    }

    #[test]
    fn prop_peer_id_hex_round_trip(peer_id in prop::array::uniform8(any::<u8>())) {
        let hex = hex_encode_lower(&peer_id);
        let parsed = parse_peer_id_hex_bytes(&hex).unwrap();
        prop_assert_eq!(parsed, peer_id);
    }

    #[test]
    fn prop_peer_id_hex_parser_never_panics(s in ".*") {
        let _ = parse_peer_id_hex_bytes(&s);
    }

    #[test]
    fn prop_stream_frame_enforces_max_size(
        payload in prop::collection::vec(any::<u8>(), 0..512),
        max_size in 1usize..256usize,
    ) {
        let res = encode_frame_vec(&payload, max_size);
        if payload.len() > max_size {
            prop_assert!(res.is_err());
        } else {
            let framed = res.unwrap();
            prop_assert_eq!(framed.len(), 8 + payload.len());
        }
    }

    // -----------------------------------------------------------------------
    // 2. Fragmentation & Reassembly properties
    // -----------------------------------------------------------------------

    #[test]
    fn prop_fragment_header_parser_never_panics(raw in prop::collection::vec(any::<u8>(), 0..512)) {
        let _ = unpack_fragment_payload(&raw);
    }

    #[test]
    fn prop_fragment_reassembly_out_of_order_and_duplicates(
        frag_id in prop::array::uniform8(any::<u8>()),
        sender_id in prop::array::uniform8(any::<u8>()),
        chunks in prop::collection::vec(prop::collection::vec(any::<u8>(), 1..64), 2..12),
        reverse_order in any::<bool>(),
    ) {
        let total = chunks.len() as u16;
        let expected: Vec<u8> = chunks.iter().flat_map(|c| c.iter().copied()).collect();
        let mut reasm = NativeFragmentReassembler::new(1000, 100, 150_000);

        let mut indices: Vec<usize> = (0..chunks.len()).collect();
        if reverse_order {
            indices.reverse();
        }
        // Inject a duplicate of the first scheduled fragment to verify idempotence
        let dup_first = indices[0];
        indices.insert(1, dup_first);

        let mut completed = None;
        for idx in indices {
            let msg_type = if idx == 0 {
                MSG_FRAGMENT_START
            } else if idx == chunks.len() - 1 {
                MSG_FRAGMENT_END
            } else {
                MSG_FRAGMENT_CONTINUE
            };
            let payload = build_fragment_payload(
                &frag_id,
                idx as i64,
                i64::from(total),
                0x04,
                &chunks[idx],
            ).unwrap();
            if let Some(full) = reasm.add_fragment_internal(msg_type, &sender_id, &payload).unwrap() {
                completed = Some(full);
            }
        }
        prop_assert_eq!(completed, Some(expected));
        prop_assert_eq!(reasm.active_assembly_count(), 0);
    }

    #[test]
    fn prop_reassembler_rejects_oversized_payload(
        frag_id in prop::array::uniform8(any::<u8>()),
        sender_id in prop::array::uniform8(any::<u8>()),
    ) {
        let mut reasm = NativeFragmentReassembler::new(10, 4, 32);
        let p0 = build_fragment_payload(&frag_id, 0, 2, 0x04, &[0xAA; 20]).unwrap();
        let p1 = build_fragment_payload(&frag_id, 1, 2, 0x04, &[0xBB; 20]).unwrap();
        prop_assert!(reasm.add_fragment_internal(MSG_FRAGMENT_START, &sender_id, &p0).unwrap().is_none());
        prop_assert!(reasm.add_fragment_internal(MSG_FRAGMENT_END, &sender_id, &p1).is_err());
    }

    // -----------------------------------------------------------------------
    // 3. BLE properties
    // -----------------------------------------------------------------------

    #[test]
    fn prop_ble_decoders_never_panic(raw in prop::collection::vec(any::<u8>(), 0..512)) {
        let svc = bitchat_service_uuid_bytes();
        let _ = decode_ble_manufacturer_payload(&raw, &svc);
        let _ = extract_ble_service_data_peer_id(&raw);
    }

    #[test]
    fn prop_ble_manufacturer_round_trip(
        peer_id in prop::array::uniform8(any::<u8>()),
    ) {
        prop_assume!(peer_id != [0u8; 8] && peer_id != [0xffu8; 8]);
        let svc = bitchat_service_uuid_bytes();
        let peer_hex = hex_encode_lower(&peer_id);
        let encoded = encode_ble_manufacturer_payload_bytes(&svc, Some(&peer_id)).unwrap();
        let (matched, decoded_peer) = decode_ble_manufacturer_payload(&encoded, &svc);
        prop_assert!(matched);
        prop_assert_eq!(decoded_peer, Some(peer_hex));
    }

    #[test]
    fn prop_ble_mtu_chunk_size_clamped(mtu in 0usize..4096usize) {
        let chunk = compute_ble_write_chunk_size(mtu);
        prop_assert!(chunk >= MIN_BLE_CHUNK_SIZE);
        prop_assert!(chunk <= MAX_BLE_CHUNK_SIZE);
    }

    #[test]
    fn prop_ble_uuid_normalization_idempotent(s in "[0-9a-fA-F-{} ]{0,48}") {
        let n1 = normalize_uuid(&s);
        let n2 = normalize_uuid(&n1);
        prop_assert_eq!(n1, n2);
    }

    #[test]
    fn prop_ble_gatt_validation_enforces_notify_and_write(
        has_notify in any::<bool>(),
        has_write in any::<bool>(),
        has_wwr in any::<bool>(),
    ) {
        let mut props: Vec<String> = Vec::new();
        if has_notify {
            props.push("notify".to_string());
        }
        if has_write {
            props.push("write".to_string());
        }
        if has_wwr {
            props.push("write-without-response".to_string());
        }
        let res = validate_gatt_characteristic(
            BITCHAT_CHARACTERISTIC_UUID_STR,
            &props,
            None,
        );
        if has_notify && (has_write || has_wwr) {
            prop_assert!(res.is_ok());
        } else {
            prop_assert!(res.is_err());
        }
    }

    #[test]
    fn prop_ble_connection_engine_bounds(
        write_count in 0usize..200usize,
        notif_count in 0usize..120usize,
    ) {
        let mut eng = NativeBleConnectionEngine::new("AA:BB:CC:DD:EE:FF", 185, 8);
        eng.set_state("subscribing");
        for i in 0..notif_count {
            let immediate = eng.on_notification(&[i as u8, 0x55]);
            prop_assert!(immediate.is_none());
        }
        prop_assert!(eng.buffered_notification_count() <= MAX_BUFFERED_NOTIFICATIONS);
        let drained = eng.mark_ready_and_drain();
        prop_assert_eq!(drained.len(), notif_count.min(MAX_BUFFERED_NOTIFICATIONS));
        prop_assert_eq!(eng.state(), "ready");

        for i in 0..write_count {
            let _ = eng.enqueue_write(&[i as u8]);
        }
        prop_assert!(eng.pending_write_count() <= MAX_PENDING_WRITES);
    }

    // -----------------------------------------------------------------------
    // 4. Mesh properties
    // -----------------------------------------------------------------------

    #[test]
    fn prop_mesh_rate_limiter_enforces_exact_cap(
        limit in 1usize..20usize,
        attempts in 1usize..40usize,
    ) {
        let mut limiter = NativePeerRateLimiter::new(limit);
        let mut allowed = 0usize;
        for _ in 0..attempts {
            if !limiter.is_rate_limited("peer-a", 100.0) {
                allowed += 1;
            }
        }
        prop_assert_eq!(allowed, attempts.min(limit));
    }

    #[test]
    fn prop_mesh_dedup_and_routes_bounded(
        packets in prop::collection::vec(prop::collection::vec(any::<u8>(), 1..32), 1..40),
    ) {
        let mut dedup = NativePacketDeduplicator::new(16, 60.0).unwrap();
        let sender = [1u8; 8];
        for (i, payload) in packets.iter().enumerate() {
            let pid = compute_packet_id_bytes(&sender, 1000 + i as u64, 0x04, None, payload);
            let first = dedup.check_and_record_id(pid.clone(), 10.0);
            let second = dedup.check_and_record_id(pid, 10.0);
            prop_assert!(!first);
            prop_assert!(second);
            prop_assert!(dedup.size() <= 16);
        }

        let mut router = NativeMeshRouter::new(&sender, 7, 10, 8, 60.0, 32, 60.0).unwrap();
        for i in 0..20 {
            router.add_route(&format!("dest-{i:04}"), "hop-1", 1, 10.0 + i as f64);
        }
        prop_assert!(router.get_routes().len() <= 8);

        let mut acks = NativeAckTracker::new(8);
        for i in 0..15 {
            acks.track_message(&format!("m-{i}"), "peer-1", 10.0 + i as f64, 5.0, 3);
        }
        prop_assert!(acks.pending_count() <= 8);
    }

    // -----------------------------------------------------------------------
    // 5. Noise properties
    // -----------------------------------------------------------------------

    #[test]
    fn prop_noise_handshake_never_panics_on_arbitrary_input(
        garbage in prop::collection::vec(any::<u8>(), 0..512),
    ) {
        let mut resp = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Responder,
            &[0x22u8; 32],
            None,
            None,
        ).unwrap();
        let _ = resp.read_message_internal(&garbage);

        let mut init = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Initiator,
            &[0x11u8; 32],
            None,
            None,
        ).unwrap();
        let _ = init.write_message_internal(b"").unwrap();
        let _ = init.read_message_internal(&garbage);
    }

    #[test]
    fn prop_noise_cipher_rejects_duplicate_and_corrupted_ciphertexts(
        key in prop::array::uniform32(any::<u8>()),
        plaintext in prop::collection::vec(any::<u8>(), 1..256),
        flip_idx in 0usize..256usize,
    ) {
        let mut sender = NativeNoiseCipherState::new_internal(Some(key), true);
        let mut receiver = NativeNoiseCipherState::new_internal(Some(key), true);

        let ct = sender.encrypt_internal(&plaintext, b"").unwrap();
        // Corrupted copy must fail auth
        let mut bad = ct.clone();
        let idx = flip_idx % bad.len();
        bad[idx] ^= 0x01;
        prop_assert!(receiver.decrypt_internal(&bad, b"").is_err());

        // Authentic ciphertext succeeds once, then replay is rejected
        let dec = receiver.decrypt_internal(&ct, b"").unwrap();
        prop_assert_eq!(dec, plaintext);
        prop_assert!(receiver.decrypt_internal(&ct, b"").is_err());

        // Exhaustion boundary fails closed
        sender.set_nonce(NOISE_MAX_TRANSPORT_NONCE);
        prop_assert!(sender.encrypt_internal(b"blocked", b"").is_err());
    }

    #[test]
    fn prop_noise_session_reconnect_invalidates_prior_state(
        alice_priv in prop::array::uniform32(any::<u8>()),
        bob_priv in prop::array::uniform32(any::<u8>()),
    ) {
        // Ensure valid non-zero static keys (avoiding degenerate all-zero secret)
        prop_assume!(alice_priv != [0u8; 32] && bob_priv != [0u8; 32] && alice_priv != bob_priv);
        let alice_pub = _bitchat_core::crypto::x25519_public_from_private_slice(&alice_priv).unwrap();
        let bob_pub = _bitchat_core::crypto::x25519_public_from_private_slice(&bob_priv).unwrap();
        let alice_fp = _bitchat_core::crypto::sha256_hex(&alice_pub);
        let bob_fp = _bitchat_core::crypto::sha256_hex(&bob_pub);
        let alice_id = &alice_fp[..16];
        let bob_id = &bob_fp[..16];

        let mut sess_a = NativeNoiseSession::new_internal(
            &alice_priv,
            alice_id,
            bob_id,
            Some(HandshakeRole::Initiator),
            "ble",
            1.0,
            true,
            None,
        ).unwrap();
        let mut sess_b = NativeNoiseSession::new_internal(
            &bob_priv,
            bob_id,
            alice_id,
            Some(HandshakeRole::Responder),
            "ble",
            1.0,
            true,
            None,
        ).unwrap();

        let m1 = sess_a.start_handshake_internal(1.0).unwrap().unwrap();
        let m2 = sess_b.process_handshake_message_internal(&m1, 2.0).unwrap().unwrap();
        let m3 = sess_a.process_handshake_message_internal(&m2, 3.0).unwrap().unwrap();
        let _ = sess_b.process_handshake_message_internal(&m3, 4.0).unwrap();
        prop_assert!(sess_a.is_established_internal());
        prop_assert!(sess_b.is_established_internal());

        let old_ct = sess_a.encrypt_internal(b"before reconnect").unwrap();
        sess_b.reset_for_rehandshake_internal(Some(HandshakeRole::Responder), 5.0);
        prop_assert!(!sess_b.is_established_internal());
        prop_assert!(sess_b.decrypt_internal(&old_ct).is_err());
    }
}
