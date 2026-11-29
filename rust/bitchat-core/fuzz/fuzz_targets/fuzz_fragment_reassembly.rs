#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if data.len() > 65_536 || data.is_empty() {
        return;
    }
    let mut reasm = _bitchat_core::fragmentation::NativeFragmentReassembler::new(64, 16, 16_384);
    let sender = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];
    let msg_type = match data[0] % 3 {
        0 => _bitchat_core::fragmentation::MSG_FRAGMENT_START,
        1 => _bitchat_core::fragmentation::MSG_FRAGMENT_CONTINUE,
        _ => _bitchat_core::fragmentation::MSG_FRAGMENT_END,
    };
    let _ = reasm.add_fragment_internal(msg_type, &sender, &data[1..]);
});
