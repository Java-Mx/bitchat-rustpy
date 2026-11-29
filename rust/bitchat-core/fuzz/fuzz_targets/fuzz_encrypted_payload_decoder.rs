#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 65_536 {
        return;
    }
    let mut cipher = _bitchat_core::noise::NativeNoiseCipherState::new_internal(
        Some([0x42u8; 32]),
        true,
    );
    // Untrusted ciphertext must never bypass authentication or panic
    let _ = cipher.decrypt_internal(data, b"");
    let _ = _bitchat_core::engine::decode_chat_payload_raw(data);
});
