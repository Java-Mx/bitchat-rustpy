#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 262_144 {
        return;
    }
    let _ = _bitchat_core::protocol::decode_packet_slice(data);
    let _ = _bitchat_core::protocol::unpad_slice(data);
});
