#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 65_536 {
        return;
    }
    if let Ok(mut resp) = _bitchat_core::noise::NativeNoiseHandshakeState::new_internal(
        _bitchat_core::noise::HandshakeRole::Responder,
        &[0x22u8; 32],
        None,
        None,
    ) {
        let _ = resp.read_message_internal(data);
    }
    let _ = _bitchat_core::noise::parse_noise_identity_announce_bytes(data);
});
