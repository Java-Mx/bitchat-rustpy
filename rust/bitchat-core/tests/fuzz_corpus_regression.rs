//! Deterministic CI regression replay for all 8 Rust fuzz targets.
//!
//! Replays every seed and regression input stored under `rust/bitchat-core/fuzz/corpus/`
//! through the exact byte-processing boundaries targeted by the libFuzzer harnesses,
//! enforcing zero panics, bounded allocations, and fail-closed authentication.

use std::fs;
use std::path::{Path, PathBuf};

use _bitchat_core::ble::advertisement::{
    bitchat_service_uuid_bytes, decode_ble_manufacturer_payload, extract_ble_service_data_peer_id,
};
use _bitchat_core::engine::decode_chat_payload_raw;
use _bitchat_core::fragmentation::{
    unpack_fragment_payload, NativeFragmentReassembler, MSG_FRAGMENT_CONTINUE, MSG_FRAGMENT_END,
    MSG_FRAGMENT_START,
};
use _bitchat_core::noise::{
    parse_noise_identity_announce_bytes, HandshakeRole, NativeNoiseCipherState,
    NativeNoiseHandshakeState,
};
use _bitchat_core::protocol::{
    decode_packet_slice, is_legacy_tui_peer_id_bytes, parse_peer_id_hex_bytes, unpad_slice,
};

fn corpus_dir(target: &str) -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("fuzz")
        .join("corpus")
        .join(target)
}

fn load_seeds(target: &str) -> Vec<(String, Vec<u8>)> {
    let dir = corpus_dir(target);
    assert!(
        dir.is_dir(),
        "Missing fuzz seed corpus directory for {target}: {}",
        dir.display()
    );
    let mut seeds = Vec::new();
    for entry in fs::read_dir(&dir).expect("read fuzz corpus dir") {
        let path = entry.expect("dir entry").path();
        if path.is_file() {
            let name = path
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("seed")
                .to_string();
            let bytes = fs::read(&path).expect("read fuzz seed file");
            seeds.push((name, bytes));
        }
    }
    assert!(
        !seeds.is_empty(),
        "Fuzz seed corpus directory for {target} must not be empty"
    );
    seeds.sort_by(|a, b| a.0.cmp(&b.0));
    seeds
}

#[test]
fn test_fuzz_corpus_decode_packet_raw() {
    for (_, data) in load_seeds("fuzz_decode_packet_raw") {
        let _ = decode_packet_slice(&data);
        let _ = unpad_slice(&data);
    }
}

#[test]
fn test_fuzz_corpus_ble_manufacturer_decoder() {
    let svc_uuid = bitchat_service_uuid_bytes();
    for (_, data) in load_seeds("fuzz_ble_manufacturer_decoder") {
        let _ = decode_ble_manufacturer_payload(&data, &svc_uuid);
    }
}

#[test]
fn test_fuzz_corpus_ble_service_data_peer_id() {
    for (_, data) in load_seeds("fuzz_ble_service_data_peer_id") {
        let _ = extract_ble_service_data_peer_id(&data);
    }
}

#[test]
fn test_fuzz_corpus_fragment_header_parser() {
    for (_, data) in load_seeds("fuzz_fragment_header_parser") {
        let _ = unpack_fragment_payload(&data);
    }
}

#[test]
fn test_fuzz_corpus_fragment_reassembly() {
    let sender = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];
    for (_, data) in load_seeds("fuzz_fragment_reassembly") {
        let mut reasm = NativeFragmentReassembler::new(64, 16, 16_384);
        if let Some((&first, rest)) = data.split_first() {
            let msg_type = match first % 3 {
                0 => MSG_FRAGMENT_START,
                1 => MSG_FRAGMENT_CONTINUE,
                _ => MSG_FRAGMENT_END,
            };
            let _ = reasm.add_fragment_internal(msg_type, &sender, rest);
            assert!(reasm.active_assembly_count() <= 16);
        }
    }
}

#[test]
fn test_fuzz_corpus_encrypted_payload_decoder() {
    for (name, data) in load_seeds("fuzz_encrypted_payload_decoder") {
        let mut cipher = NativeNoiseCipherState::new_internal(Some([0x42u8; 32]), true);
        // Arbitrary untrusted seeds must NEVER authenticate under an unrelated key
        assert!(
            cipher.decrypt_internal(&data, b"").is_err(),
            "Fuzz seed {name} unexpectedly bypassed AEAD authentication"
        );
        let _ = decode_chat_payload_raw(&data);
    }
}

#[test]
fn test_fuzz_corpus_noise_handshake_processor() {
    for (_, data) in load_seeds("fuzz_noise_handshake_processor") {
        let mut resp = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Responder,
            &[0x22u8; 32],
            None,
            None,
        )
        .unwrap();
        let _ = resp.read_message_internal(&data);
        let _ = parse_noise_identity_announce_bytes(&data);
    }
}

#[test]
fn test_fuzz_corpus_legacy_peer_id_normalization() {
    for (_, data) in load_seeds("fuzz_legacy_peer_id_normalization") {
        if let Ok(s) = std::str::from_utf8(&data) {
            if let Ok(parsed) = parse_peer_id_hex_bytes(s) {
                let _ = is_legacy_tui_peer_id_bytes(&parsed);
            }
        }
    }
}
