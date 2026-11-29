#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 1024 {
        return;
    }
    if let Ok(s) = std::str::from_utf8(data) {
        if let Ok(parsed) = _bitchat_core::protocol::parse_peer_id_hex_bytes(s) {
            let _ = _bitchat_core::protocol::is_legacy_tui_peer_id_bytes(&parsed);
        }
    }
});
