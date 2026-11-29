#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 4096 {
        return;
    }
    let svc = _bitchat_core::ble::advertisement::bitchat_service_uuid_bytes();
    let _ = _bitchat_core::ble::advertisement::decode_ble_manufacturer_payload(data, &svc);
});
