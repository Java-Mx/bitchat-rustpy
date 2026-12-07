//! Immutable golden vector verification against BitChat's Rust core.
//!
//! Reads `tests/vectors/v0_4_0_golden_vectors.json` without ever regenerating expected
//! bytes, verifying packet serialization, Ed25519 signature, fragmentation, TCP framing,
//! BLE manufacturer payloads, Noise XX M1/M2/M3/hash/transport ciphertexts, legacy TUI
//! binary message decoding, nonce-0 replay rejection, and u32::MAX exhaustion.

use std::fs;
use std::path::Path;

use _bitchat_core::ble::advertisement::{
    bitchat_service_uuid_bytes, decode_ble_manufacturer_payload,
    encode_ble_manufacturer_payload_bytes,
};
use _bitchat_core::ble::types::{BITCHAT_CHARACTERISTIC_UUID_STR, BITCHAT_SERVICE_UUID_STR};
use _bitchat_core::crypto::{
    ed25519_public_from_private_slice, ed25519_sign_slice, ed25519_verify_slice, sha256_hex,
    x25519_public_from_private_slice,
};
use _bitchat_core::engine::decode_chat_payload_raw;
use _bitchat_core::fragmentation::{
    build_fragment_payload, unpack_fragment_payload, NativeFragmentReassembler, MSG_FRAGMENT_END,
    MSG_FRAGMENT_START,
};
use _bitchat_core::framing::{encode_frame_vec, FRAME_MAGIC, MAX_FRAME_SIZE};
use _bitchat_core::noise::{
    HandshakeRole, NativeNoiseCipherState, NativeNoiseHandshakeState, NOISE_MAX_TRANSPORT_NONCE,
};
use _bitchat_core::protocol::{
    decode_packet_slice, encode_packet_bytes, is_legacy_tui_peer_id_bytes, parse_peer_id_hex_bytes,
};
use serde_json::Value;

fn load_vectors() -> Value {
    let path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .join("tests")
        .join("vectors")
        .join("v0_4_0_golden_vectors.json");
    let text = fs::read_to_string(&path).expect("read immutable golden vectors JSON");
    serde_json::from_str(&text).expect("parse golden vectors JSON")
}

fn from_hex(s: &str) -> Vec<u8> {
    assert_eq!(s.len() % 2, 0, "hex string must have even length");
    (0..s.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&s[i..i + 2], 16).expect("valid hex byte"))
        .collect()
}

#[test]
fn test_golden_packet_ed25519_framing_and_ble_vectors() {
    let v = load_vectors();

    assert_eq!(
        v["constants"]["bitchat_service_uuid"].as_str().unwrap(),
        BITCHAT_SERVICE_UUID_STR
    );
    assert_eq!(
        v["constants"]["bitchat_characteristic_uuid"]
            .as_str()
            .unwrap(),
        BITCHAT_CHARACTERISTIC_UUID_STR
    );

    // Ed25519 signature vector
    let p = &v["packet"];
    let ed_seed = from_hex(p["ed25519_seed_hex"].as_str().unwrap());
    let ed_pub = from_hex(p["ed25519_public_hex"].as_str().unwrap());
    let sig = from_hex(p["signature_hex"].as_str().unwrap());
    let payload = p["payload_utf8"].as_str().unwrap().as_bytes();
    assert_eq!(
        ed25519_public_from_private_slice(&ed_seed)
            .unwrap()
            .as_slice(),
        ed_pub.as_slice()
    );
    assert_eq!(
        ed25519_sign_slice(&ed_seed, payload).unwrap().as_slice(),
        sig.as_slice()
    );
    ed25519_verify_slice(&ed_pub, &sig, payload).unwrap();

    // Packet serialization (unpadded + padded 256B)
    let sender = from_hex(p["sender_id_hex"].as_str().unwrap());
    let recip = from_hex(p["recipient_id_hex"].as_str().unwrap());
    let expected_unpadded = from_hex(p["unpadded_hex"].as_str().unwrap());
    let expected_padded = from_hex(p["padded_256_hex"].as_str().unwrap());

    let encoded_unpadded = encode_packet_bytes(
        p["version"].as_i64().unwrap(),
        p["message_type"].as_i64().unwrap(),
        p["ttl"].as_i64().unwrap(),
        i128::from(p["timestamp"].as_u64().unwrap()),
        p["flags"].as_i64().unwrap(),
        &sender,
        Some(&recip),
        payload,
        Some(&sig),
        false,
    )
    .unwrap();
    assert_eq!(encoded_unpadded, expected_unpadded);

    let encoded_padded = encode_packet_bytes(
        p["version"].as_i64().unwrap(),
        p["message_type"].as_i64().unwrap(),
        p["ttl"].as_i64().unwrap(),
        i128::from(p["timestamp"].as_u64().unwrap()),
        p["flags"].as_i64().unwrap(),
        &sender,
        Some(&recip),
        payload,
        Some(&sig),
        true,
    )
    .unwrap();
    assert_eq!(encoded_padded.len(), 256);
    assert_eq!(
        &encoded_padded[..expected_unpadded.len()],
        expected_unpadded.as_slice()
    );
    assert_eq!(
        *encoded_padded.last().unwrap(),
        (256 - expected_unpadded.len()) as u8
    );
    assert_eq!(
        decode_packet_slice(&encoded_padded).unwrap(),
        decode_packet_slice(&expected_padded).unwrap()
    );

    let decoded = decode_packet_slice(&expected_padded).unwrap();
    assert_eq!(decoded.0, 1);
    assert_eq!(decoded.1, 4);
    assert_eq!(decoded.2, 7);
    assert_eq!(decoded.3, p["timestamp"].as_u64().unwrap());
    assert_eq!(decoded.5, sender);
    assert_eq!(decoded.6, Some(recip));
    assert_eq!(decoded.7, payload);
    assert_eq!(decoded.8, Some(sig));

    // Peer ID classification (modern vs legacy bitchat-tui)
    let modern = parse_peer_id_hex_bytes(v["peer_ids"]["modern_hex"].as_str().unwrap()).unwrap();
    let legacy =
        parse_peer_id_hex_bytes(v["peer_ids"]["legacy_tui_hex"].as_str().unwrap()).unwrap();
    assert!(!is_legacy_tui_peer_id_bytes(&modern));
    assert!(is_legacy_tui_peer_id_bytes(&legacy));

    // Fragmentation + reassembly golden vector
    let f = &v["fragmentation"];
    let frag_id = from_hex(f["fragment_id_hex"].as_str().unwrap());
    let frag0 = from_hex(f["frag_0_hex"].as_str().unwrap());
    let frag1 = from_hex(f["frag_1_hex"].as_str().unwrap());
    let (_, idx0, tot0, otype0, c0) = unpack_fragment_payload(&frag0).unwrap();
    assert_eq!((idx0, tot0, otype0), (0, 2, 4));
    assert_eq!(
        build_fragment_payload(&frag_id, 0, 2, 4, c0).unwrap(),
        frag0
    );
    let mut reasm = NativeFragmentReassembler::new(1000, 100, 150_000);
    assert!(reasm
        .add_fragment_internal(MSG_FRAGMENT_START, &sender, &frag0)
        .unwrap()
        .is_none());
    let full = reasm
        .add_fragment_internal(MSG_FRAGMENT_END, &sender, &frag1)
        .unwrap()
        .expect("complete reassembly");
    assert_eq!(
        String::from_utf8(full).unwrap(),
        f["reassembled_utf8"].as_str().unwrap()
    );

    // TCP Framing golden vector
    assert_eq!(
        FRAME_MAGIC.as_slice(),
        from_hex(v["framing"]["magic_hex"].as_str().unwrap()).as_slice()
    );
    let framed = encode_frame_vec(&expected_unpadded, MAX_FRAME_SIZE).unwrap();
    assert_eq!(
        framed,
        from_hex(v["framing"]["framed_packet_hex"].as_str().unwrap())
    );

    // BLE manufacturer payload golden vectors
    let b = &v["ble"];
    let svc_bytes = bitchat_service_uuid_bytes();
    assert_eq!(
        svc_bytes.as_slice(),
        from_hex(b["service_uuid_bytes_hex"].as_str().unwrap()).as_slice()
    );
    let mfg_peer = from_hex(b["manufacturer_payload_with_peer_hex"].as_str().unwrap());
    let mfg_legacy = from_hex(b["manufacturer_payload_legacy_hex"].as_str().unwrap());
    assert_eq!(
        encode_ble_manufacturer_payload_bytes(&svc_bytes, Some(&sender)).unwrap(),
        mfg_peer
    );
    assert_eq!(
        encode_ble_manufacturer_payload_bytes(&svc_bytes, None).unwrap(),
        mfg_legacy
    );
    assert_eq!(
        decode_ble_manufacturer_payload(&mfg_peer, &svc_bytes),
        (true, Some(b["peer_id_hex"].as_str().unwrap().to_string()))
    );
    assert_eq!(
        decode_ble_manufacturer_payload(&mfg_legacy, &svc_bytes),
        (true, None)
    );

    // Legacy bitchat-tui binary BitchatMessage decoding
    let tui_bytes = from_hex(
        v["legacy_tui"]["binary_bitchat_message_hex"]
            .as_str()
            .unwrap(),
    );
    assert_eq!(
        decode_chat_payload_raw(&tui_bytes),
        v["legacy_tui"]["expected_decoded_content"]
            .as_str()
            .unwrap()
    );
}

#[test]
fn test_golden_noise_xx_handshake_transport_and_negative_cases() {
    let v = load_vectors();
    let n = &v["noise_xx"];

    let alice_s = from_hex(n["alice_static_priv_hex"].as_str().unwrap());
    let bob_s = from_hex(n["bob_static_priv_hex"].as_str().unwrap());
    let alice_e = from_hex(n["alice_ephemeral_priv_hex"].as_str().unwrap());
    let bob_e = from_hex(n["bob_ephemeral_priv_hex"].as_str().unwrap());

    let alice_pub = x25519_public_from_private_slice(&alice_s).unwrap();
    let bob_pub = x25519_public_from_private_slice(&bob_s).unwrap();
    assert_eq!(
        alice_pub.as_slice(),
        from_hex(n["alice_static_pub_hex"].as_str().unwrap()).as_slice()
    );
    assert_eq!(
        bob_pub.as_slice(),
        from_hex(n["bob_static_pub_hex"].as_str().unwrap()).as_slice()
    );
    assert_eq!(
        sha256_hex(&alice_pub),
        n["alice_fingerprint_hex"].as_str().unwrap()
    );
    assert_eq!(
        sha256_hex(&bob_pub),
        n["bob_fingerprint_hex"].as_str().unwrap()
    );

    let mut init = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Initiator,
        &alice_s,
        None,
        Some(&alice_e),
    )
    .unwrap();
    let mut resp = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Responder,
        &bob_s,
        None,
        Some(&bob_e),
    )
    .unwrap();

    let m1 = init.write_message_internal(b"").unwrap();
    assert_eq!(m1, from_hex(n["m1_hex"].as_str().unwrap()));
    resp.read_message_internal(&m1).unwrap();

    let m2 = resp.write_message_internal(b"").unwrap();
    assert_eq!(m2, from_hex(n["m2_hex"].as_str().unwrap()));
    init.read_message_internal(&m2).unwrap();

    let m3 = init.write_message_internal(b"").unwrap();
    assert_eq!(m3, from_hex(n["m3_hex"].as_str().unwrap()));
    resp.read_message_internal(&m3).unwrap();

    let expected_hash = from_hex(n["handshake_hash_hex"].as_str().unwrap());
    assert_eq!(init.get_handshake_hash(), expected_hash);
    assert_eq!(resp.get_handshake_hash(), expected_hash);

    let (mut i_send, mut i_recv) = init.get_transport_ciphers_internal().unwrap();
    let (mut r_send, mut r_recv) = resp.get_transport_ciphers_internal().unwrap();

    let dm_pt = from_hex(n["dm_plaintext_hex"].as_str().unwrap());
    let expected_dm_wire = from_hex(n["dm_wire_nonce0_hex"].as_str().unwrap());
    let actual_dm_wire = i_send.encrypt_internal(&dm_pt, b"").unwrap();
    assert_eq!(actual_dm_wire, expected_dm_wire);

    let decrypted_dm = r_recv.decrypt_internal(&expected_dm_wire, b"").unwrap();
    assert_eq!(decrypted_dm, dm_pt);
    assert_eq!(
        decode_chat_payload_raw(&decrypted_dm),
        n["dm_plaintext_text"].as_str().unwrap()
    );

    // Nonce-0 replay must fail closed
    assert!(r_recv.decrypt_internal(&expected_dm_wire, b"").is_err());

    // Responder -> Initiator transport golden vector
    let reply_pt = from_hex(n["reply_plaintext_hex"].as_str().unwrap());
    let expected_reply_wire = from_hex(n["reply_wire_nonce0_hex"].as_str().unwrap());
    let actual_reply_wire = r_send.encrypt_internal(&reply_pt, b"").unwrap();
    assert_eq!(actual_reply_wire, expected_reply_wire);
    let decrypted_reply = i_recv.decrypt_internal(&expected_reply_wire, b"").unwrap();
    assert_eq!(decrypted_reply, reply_pt);

    // Tampered tag fails closed
    let mut bad_reply = expected_reply_wire.clone();
    let last = bad_reply.len() - 1;
    bad_reply[last] ^= 0x01;
    assert!(i_recv.decrypt_internal(&bad_reply, b"").is_err());

    // Nonce exhaustion at u32::MAX fails closed
    let mut exhausted = NativeNoiseCipherState::new_internal(Some([0x11u8; 32]), true);
    exhausted.set_nonce(NOISE_MAX_TRANSPORT_NONCE);
    assert!(exhausted.encrypt_internal(b"overflow", b"").is_err());
}
