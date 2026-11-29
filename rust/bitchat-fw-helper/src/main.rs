//! BitChat Windows Defender Firewall Configuration Helper (`bitchat-fw-helper`).
//!
//! Narrowly scoped elevated helper executable that ONLY manages BitChat LAN
//! inbound firewall rules (`UDP 41234` discovery and `TCP 41235` messaging by
//! default, `LocalSubnet` only) via the supported Windows Firewall COM API
//! (`INetFwPolicy2` / `INetFwRule`). Never launches `bitchat.exe`.

fn main() {
    std::process::exit(bitchat_fw_helper_lib::run_cli(std::env::args().skip(1)));
}
