#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 4096 {
        return;
    }
    let _ = _bitchat_core::ble::advertisement::extract_ble_service_data_peer_id(data);
});
