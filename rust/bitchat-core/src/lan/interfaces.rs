//! Cross-platform native OS network interface enumeration, physical vs.
//! virtual/VPN scoring, and exact directed subnet broadcast calculation.
//!
//! - Windows: Win32 `GetAdaptersAddresses` (`AF_INET`, prefixes + gateways)
//! - Linux & macOS: POSIX `libc::getifaddrs` (exact netmask -> prefix length)
//! - Never silently fabricates a `/24` broadcast when the real interface prefix
//!   is different or unavailable.

use std::collections::HashSet;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr};

use serde::{Deserialize, Serialize};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::{PyDict, PyList};

const VIRTUAL_INTERFACE_KEYWORDS: &[&str] = &[
    "loopback",
    "vethernet",
    "wsl",
    "docker",
    "virbr",
    "veth",
    "br-",
    "tun",
    "tap",
    "tailscale",
    "wireguard",
    "wg",
    "zt",
    "zerotier",
    "utun",
    "vboxnet",
    "virtualbox",
    "host-only",
    "vmnet",
    "vmware",
    "hyper-v",
    "hamachi",
    "nordlynx",
    "proton",
    "openvpn",
    "teredo",
    "isatap",
    "wi-fi direct",
    "wintun",
    "npcap",
    "virtual",
    "awdl",
    "llw",
    "bridge",
    "anpi",
];

/// Detailed native representation of a single IPv4 interface address.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NativeLanInterface {
    pub name: String,
    pub description: String,
    pub kind: String,
    pub ipv4: Ipv4Addr,
    pub prefix_len: Option<u8>,
    pub broadcast: Option<Ipv4Addr>,
    pub gateway: Option<Ipv4Addr>,
    pub interface_index: u32,
    pub is_up: bool,
    pub is_virtual: bool,
    pub is_default_route: bool,
    pub score: i32,
    pub selection_reason: String,
}

/// Check if an interface name or description identifies a virtual, tunnel,
/// loopback, or VPN adapter.
pub fn is_virtual_or_vpn_label(label: &str) -> bool {
    let lower = label.to_ascii_lowercase();
    for kw in VIRTUAL_INTERFACE_KEYWORDS {
        if *kw == "wg" || *kw == "zt" || *kw == "tun" || *kw == "tap" {
            // Avoid false positives on substrings inside unrelated hardware names
            // (e.g. "networking", "adapter") by matching prefix or token boundaries.
            if lower == *kw
                || lower.starts_with(kw)
                    && lower
                        .as_bytes()
                        .get(kw.len())
                        .is_some_and(|b| b.is_ascii_digit() || *b == b'-' || *b == b'_')
                || lower.contains(&format!(" {}", kw))
                || lower.contains(&format!("-{}", kw))
                || lower.contains(&format!("_{}", kw))
            {
                return true;
            }
        } else if lower.contains(kw) {
            return true;
        }
    }
    false
}

#[cfg_attr(feature = "python", pyfunction)]
pub fn is_virtual_or_vpn_interface(name: &str) -> bool {
    is_virtual_or_vpn_label(name)
}

/// Compute the exact directed subnet broadcast IPv4 address for `(ip, prefix_len)`.
///
/// Supports all valid broadcastable prefix lengths (`1..=30`, including `/16`,
/// `/20`, `/23`, `/24`, `/25`, `/30`). Returns `None` for `/0`, `/31`, `/32`,
/// loopback, link-local, unspecified, or multicast addresses.
pub fn compute_subnet_broadcast_ip(ip: Ipv4Addr, prefix_len: u8) -> Option<Ipv4Addr> {
    if prefix_len == 0 || prefix_len >= 31 {
        return None;
    }
    if ip.is_loopback() || ip.is_link_local() || ip.is_unspecified() || ip.is_multicast() {
        return None;
    }
    let ip_u32 = u32::from(ip);
    let mask = !((1u32 << (32 - prefix_len)) - 1);
    let broadcast_u32 = ip_u32 | (!mask);
    let broadcast_ip = Ipv4Addr::from(broadcast_u32);
    if broadcast_ip == ip || broadcast_ip == Ipv4Addr::BROADCAST {
        return None;
    }
    Some(broadcast_ip)
}

#[cfg_attr(feature = "python", pyfunction)]
pub fn compute_subnet_broadcast(ip_str: &str, prefix_len: u8) -> Option<String> {
    let ip: Ipv4Addr = ip_str.parse().ok()?;
    compute_subnet_broadcast_ip(ip, prefix_len).map(|b| b.to_string())
}

fn is_physical_lan_name(name: &str, description: &str) -> bool {
    let combined = format!("{} {}", name, description).to_ascii_lowercase();
    if is_virtual_or_vpn_label(&combined) {
        return false;
    }
    let lower_name = name.to_ascii_lowercase();
    lower_name.contains("wi-fi")
        || lower_name.contains("wifi")
        || lower_name.contains("wlan")
        || lower_name.starts_with("wl")
        || lower_name.starts_with("eth")
        || lower_name.starts_with("enp")
        || lower_name.starts_with("eno")
        || lower_name.starts_with("ens")
        || (lower_name.starts_with("en")
            && lower_name
                .as_bytes()
                .get(2)
                .is_some_and(|b| b.is_ascii_digit()))
        || lower_name.contains("ethernet")
        || combined.contains("wi-fi")
        || combined.contains("wireless")
        || combined.contains("802.11")
        || combined.contains("gigabit")
        || combined.contains("ethernet")
}

/// Score a candidate LAN interface using name, description, IPv4 address,
/// operational state, gateway presence, default-route status, and an optional
/// OS-level virtual/tunnel hint (e.g. Win32 `IF_TYPE_TUNNEL`, POSIX `IFF_POINTOPOINT`).
pub fn score_lan_interface_with_virtual_hint(
    name: &str,
    description: &str,
    ip: Ipv4Addr,
    is_up: bool,
    has_gateway: bool,
    is_default_route: bool,
    os_is_virtual: bool,
) -> (i32, String) {
    if !is_up || ip.is_loopback() || ip.is_unspecified() || ip.is_multicast() {
        return (-1000, "inactive_or_non_routable".to_string());
    }

    let combined = format!("{} {}", name, description);
    let is_virtual = os_is_virtual || is_virtual_or_vpn_label(&combined);
    let mut score = 0i32;
    let mut reasons: Vec<&'static str> = Vec::new();

    if is_virtual {
        score -= 250;
        reasons.push("virtual_or_vpn");
    } else {
        score += 120;
        reasons.push("physical_adapter");
    }

    if is_default_route {
        score += 150;
        reasons.push("default_route");
    }
    if has_gateway {
        score += 80;
        reasons.push("has_gateway");
    }

    if !is_virtual && is_physical_lan_name(name, description) {
        score += 50;
        reasons.push("lan_media");
    }

    let octets = ip.octets();
    if octets[0] == 192 && octets[1] == 168 {
        score += 40;
        reasons.push("rfc1918_192_168");
    } else if octets[0] == 172 && (16..=31).contains(&octets[1]) {
        score += 25;
        reasons.push("rfc1918_172_16");
    } else if octets[0] == 10 {
        score += 20;
        reasons.push("rfc1918_10");
    } else if ip.is_link_local() {
        score -= 150;
        reasons.push("link_local");
    } else {
        score += 10;
        reasons.push("other_unicast");
    }

    (score, reasons.join("+"))
}

/// Score a candidate LAN interface using name, description, IPv4 address,
/// operational state, gateway presence, and default-route status.
pub fn score_lan_interface_detailed(
    name: &str,
    description: &str,
    ip: Ipv4Addr,
    is_up: bool,
    has_gateway: bool,
    is_default_route: bool,
) -> (i32, String) {
    score_lan_interface_with_virtual_hint(
        name,
        description,
        ip,
        is_up,
        has_gateway,
        is_default_route,
        false,
    )
}

fn classify_kind(name: &str, description: &str, os_hint: &str) -> String {
    let label = format!("{} {} {}", name, description, os_hint).to_ascii_lowercase();
    if is_virtual_or_vpn_label(&label) {
        return "Virtual".to_string();
    }
    if label.contains("wi-fi")
        || label.contains("wifi")
        || label.contains("wireless")
        || label.contains("802.11")
        || label.contains("wlan")
        || name.to_ascii_lowercase().starts_with("wl")
    {
        return "Wi-Fi".to_string();
    }
    if label.contains("ethernet")
        || label.contains("802.3")
        || label.contains("gigabit")
        || name.to_ascii_lowercase().starts_with("eth")
        || name.to_ascii_lowercase().starts_with("en")
    {
        return "Ethernet".to_string();
    }
    "Other".to_string()
}

/// Enumerate active/usable IPv4 interfaces natively on Windows, Linux, and macOS.
pub fn enumerate_lan_interfaces_native() -> Vec<NativeLanInterface> {
    let mut results = enumerate_platform_interfaces();
    results.sort_by(|a, b| {
        b.score
            .cmp(&a.score)
            .then_with(|| a.interface_index.cmp(&b.interface_index))
            .then_with(|| a.name.cmp(&b.name))
    });
    results
}

#[cfg(target_os = "windows")]
fn enumerate_platform_interfaces() -> Vec<NativeLanInterface> {
    use windows::Win32::Foundation::{ERROR_BUFFER_OVERFLOW, ERROR_SUCCESS};
    use windows::Win32::NetworkManagement::IpHelper::{
        GetAdaptersAddresses, GAA_FLAG_INCLUDE_GATEWAYS, GAA_FLAG_INCLUDE_PREFIX,
        IF_TYPE_ETHERNET_CSMACD, IF_TYPE_IEEE80211, IF_TYPE_SOFTWARE_LOOPBACK, IF_TYPE_TUNNEL,
        IP_ADAPTER_ADDRESSES_LH,
    };
    use windows::Win32::NetworkManagement::Ndis::IfOperStatusUp;
    use windows::Win32::Networking::WinSock::{AF_INET, SOCKADDR_IN};

    let flags = GAA_FLAG_INCLUDE_PREFIX | GAA_FLAG_INCLUDE_GATEWAYS;
    let mut buf_len: u32 = 16 * 1024;
    let mut buf: Vec<u8> = vec![0u8; buf_len as usize];
    let mut status = ERROR_BUFFER_OVERFLOW.0;

    // Microsoft recommends retrying up to 3 times if adapters change concurrently.
    for _ in 0..3 {
        status = unsafe {
            GetAdaptersAddresses(
                AF_INET.0 as u32,
                flags,
                None,
                Some(buf.as_mut_ptr() as *mut IP_ADAPTER_ADDRESSES_LH),
                &mut buf_len,
            )
        };
        if status != ERROR_BUFFER_OVERFLOW.0 {
            break;
        }
        buf.resize(buf_len as usize, 0u8);
    }

    if status != ERROR_SUCCESS.0 {
        return Vec::new();
    }

    let mut out = Vec::new();
    let mut ptr = buf.as_ptr() as *const IP_ADAPTER_ADDRESSES_LH;

    while !ptr.is_null() {
        let adapter = unsafe { &*ptr };
        ptr = adapter.Next;

        if adapter.IfType == IF_TYPE_SOFTWARE_LOOPBACK {
            continue;
        }

        let name = unsafe { adapter.FriendlyName.to_string().unwrap_or_default() };
        let description = unsafe { adapter.Description.to_string().unwrap_or_default() };
        let is_up = adapter.OperStatus == IfOperStatusUp;
        let if_index = unsafe { adapter.Anonymous1.Anonymous.IfIndex };

        let os_hint = match adapter.IfType {
            IF_TYPE_IEEE80211 => "wireless",
            IF_TYPE_ETHERNET_CSMACD => "ethernet",
            IF_TYPE_TUNNEL => "tunnel",
            _ => "",
        };

        // Find first IPv4 gateway if present
        let mut gateway: Option<Ipv4Addr> = None;
        let mut gw_ptr = adapter.FirstGatewayAddress;
        while !gw_ptr.is_null() {
            let gw = unsafe { &*gw_ptr };
            gw_ptr = gw.Next;
            let sa = gw.Address.lpSockaddr;
            if !sa.is_null() && unsafe { (*sa).sa_family } == AF_INET {
                let sin = unsafe { &*(sa as *const SOCKADDR_IN) };
                let octets = unsafe { sin.sin_addr.S_un.S_addr }.to_ne_bytes();
                let gw_ip = Ipv4Addr::from(octets);
                if !gw_ip.is_unspecified() && !gw_ip.is_loopback() {
                    gateway = Some(gw_ip);
                    break;
                }
            }
        }

        let has_gateway = gateway.is_some();
        let is_default_route = has_gateway && is_up;
        let kind = classify_kind(&name, &description, os_hint);
        let is_virtual = is_virtual_or_vpn_label(&format!("{} {}", name, description))
            || adapter.IfType == IF_TYPE_TUNNEL;

        let mut ua_ptr = adapter.FirstUnicastAddress;
        while !ua_ptr.is_null() {
            let ua = unsafe { &*ua_ptr };
            ua_ptr = ua.Next;
            let sa = ua.Address.lpSockaddr;
            if sa.is_null() || unsafe { (*sa).sa_family } != AF_INET {
                continue;
            }
            let sin = unsafe { &*(sa as *const SOCKADDR_IN) };
            let octets = unsafe { sin.sin_addr.S_un.S_addr }.to_ne_bytes();
            let ip = Ipv4Addr::from(octets);
            if ip.is_loopback() || ip.is_unspecified() {
                continue;
            }

            let prefix_len = if ua.OnLinkPrefixLength > 0 && ua.OnLinkPrefixLength <= 32 {
                Some(ua.OnLinkPrefixLength)
            } else {
                None
            };
            let broadcast = prefix_len.and_then(|p| compute_subnet_broadcast_ip(ip, p));
            let (score, selection_reason) = score_lan_interface_with_virtual_hint(
                &name,
                &description,
                ip,
                is_up,
                has_gateway,
                is_default_route,
                is_virtual,
            );

            out.push(NativeLanInterface {
                name: name.clone(),
                description: description.clone(),
                kind: kind.clone(),
                ipv4: ip,
                prefix_len,
                broadcast,
                gateway,
                interface_index: if_index,
                is_up,
                is_virtual,
                is_default_route,
                score,
                selection_reason,
            });
        }
    }

    out
}

#[cfg(unix)]
fn enumerate_platform_interfaces() -> Vec<NativeLanInterface> {
    use std::ffi::CStr;

    let mut ifap: *mut libc::ifaddrs = std::ptr::null_mut();
    if unsafe { libc::getifaddrs(&mut ifap) } != 0 || ifap.is_null() {
        return Vec::new();
    }

    let mut out = Vec::new();
    let mut cursor = ifap;
    while !cursor.is_null() {
        let ifa = unsafe { &*cursor };
        cursor = ifa.ifa_next;

        if ifa.ifa_addr.is_null() || ifa.ifa_name.is_null() {
            continue;
        }
        let family = unsafe { (*ifa.ifa_addr).sa_family as i32 };
        if family != libc::AF_INET {
            continue;
        }

        let flags = ifa.ifa_flags as i32;
        if (flags & libc::IFF_LOOPBACK) != 0 {
            continue;
        }
        let is_up = (flags & libc::IFF_UP) != 0 && (flags & libc::IFF_RUNNING) != 0;

        let name = unsafe { CStr::from_ptr(ifa.ifa_name) }
            .to_string_lossy()
            .into_owned();

        let sin = unsafe { &*(ifa.ifa_addr as *const libc::sockaddr_in) };
        let ip = Ipv4Addr::from(u32::from_be(sin.sin_addr.s_addr));
        if ip.is_loopback() || ip.is_unspecified() {
            continue;
        }

        let prefix_len = if !ifa.ifa_netmask.is_null() {
            let mask_u32 = {
                #[cfg(any(
                    target_os = "macos",
                    target_os = "ios",
                    target_os = "freebsd",
                    target_os = "openbsd",
                    target_os = "netbsd"
                ))]
                {
                    // BSD/macOS getifaddrs may return truncated sockaddr netmasks
                    // where sa_len < sizeof(sockaddr_in) (only leading non-zero
                    // bytes of sin_addr are present after the 4-byte header).
                    let sa_len = unsafe { (*ifa.ifa_netmask).sa_len as usize };
                    let mut octets = [0u8; 4];
                    if sa_len > 4 {
                        let copy_len = (sa_len - 4).min(4);
                        unsafe {
                            std::ptr::copy_nonoverlapping(
                                (ifa.ifa_netmask as *const u8).add(4),
                                octets.as_mut_ptr(),
                                copy_len,
                            );
                        }
                    }
                    u32::from_be_bytes(octets)
                }
                #[cfg(not(any(
                    target_os = "macos",
                    target_os = "ios",
                    target_os = "freebsd",
                    target_os = "openbsd",
                    target_os = "netbsd"
                )))]
                {
                    let mask_sin = unsafe { &*(ifa.ifa_netmask as *const libc::sockaddr_in) };
                    u32::from_be(mask_sin.sin_addr.s_addr)
                }
            };
            let ones = mask_u32.count_ones();
            if ones > 0 && ones <= 32 && mask_u32.leading_ones() == ones {
                Some(ones as u8)
            } else {
                None
            }
        } else {
            None
        };

        let broadcast = prefix_len.and_then(|p| compute_subnet_broadcast_ip(ip, p));
        let if_index = unsafe { libc::if_nametoindex(ifa.ifa_name) };
        let is_p2p = (flags & libc::IFF_POINTOPOINT) != 0;
        let is_virtual = is_virtual_or_vpn_label(&name) || is_p2p;
        let kind = classify_kind(&name, "", if is_p2p { "tunnel" } else { "" });

        // Note: POSIX getifaddrs does not carry gateway/default-route directly;
        // physical non-point-to-point UP interfaces with broadcast capability
        // are prioritized above virtual/tunnel interfaces.
        let has_bcast_flag = (flags & libc::IFF_BROADCAST) != 0 && !is_p2p;
        let (mut score, selection_reason) =
            score_lan_interface_with_virtual_hint(&name, "", ip, is_up, false, false, is_virtual);
        if has_bcast_flag && !is_virtual {
            score += 20;
        }
        if is_p2p {
            score -= 100;
        }

        out.push(NativeLanInterface {
            name,
            description: String::new(),
            kind,
            ipv4: ip,
            prefix_len,
            broadcast,
            gateway: None,
            interface_index: if_index,
            is_up,
            is_virtual,
            is_default_route: false,
            score,
            selection_reason,
        });
    }

    unsafe { libc::freeifaddrs(ifap) };
    out
}

#[cfg(not(any(target_os = "windows", unix)))]
fn enumerate_platform_interfaces() -> Vec<NativeLanInterface> {
    Vec::new()
}

/// Select the best LAN IPv4 address from a list of `(name, ipv4, prefix_len, is_up)` tuples.
///
/// Backwards-compatible PyO3 API. Note that callers can also pass `"Name | Description"`
/// or use `enumerate_lan_interfaces_raw()` for full OS metadata including gateways.
#[cfg_attr(feature = "python", pyfunction)]
pub fn select_best_lan_ip(interfaces: Vec<(String, String, u8, bool)>) -> String {
    let mut best_ip: Option<(i32, String)> = None;

    for (name, ip_str, _prefix, is_up) in interfaces {
        if let Ok(ip) = ip_str.parse::<Ipv4Addr>() {
            let (s, _) = score_lan_interface_detailed(&name, "", ip, is_up, false, false);
            if s > -500 {
                match &best_ip {
                    Some((best_score, _)) if *best_score >= s => {}
                    _ => {
                        best_ip = Some((s, ip.to_string()));
                    }
                }
            }
        }
    }

    best_ip
        .map(|(_, ip)| ip)
        .unwrap_or_else(|| "127.0.0.1".to_string())
}

/// Compute directed subnet broadcast targets using the ACTUAL supplied prefix
/// lengths (never silently fabricating a `/24` target) plus global `255.255.255.255`.
#[cfg_attr(feature = "python", pyfunction)]
pub fn compute_broadcast_targets(interfaces: Vec<(String, String, u8, bool)>) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut targets = Vec::new();

    let mut scored: Vec<(i32, Ipv4Addr, u8)> = Vec::new();
    for (name, ip_str, prefix_len, is_up) in interfaces {
        if let Ok(ip) = ip_str.parse::<Ipv4Addr>() {
            let (s, _) = score_lan_interface_detailed(&name, "", ip, is_up, false, false);
            if s > -500 {
                scored.push((s, ip, prefix_len));
            }
        }
    }
    scored.sort_by_key(|a| std::cmp::Reverse(a.0));

    for (_score, ip, prefix_len) in scored {
        if let Some(bcast) = compute_subnet_broadcast_ip(ip, prefix_len) {
            let bcast_str = bcast.to_string();
            if seen.insert(bcast_str.clone()) {
                targets.push(bcast_str);
            }
        }
    }

    if seen.insert("255.255.255.255".to_string()) {
        targets.push("255.255.255.255".to_string());
    }

    targets
}

/// Enumerate active OS IPv4 LAN interfaces natively and return a list of Python dicts.
#[cfg(feature = "python")]
#[pyfunction]
pub fn enumerate_lan_interfaces_raw(py: Python<'_>) -> PyResult<Py<PyList>> {
    let ifaces = py.detach(enumerate_lan_interfaces_native);
    let list = PyList::empty(py);
    for iface in ifaces {
        let d = PyDict::new(py);
        d.set_item("name", &iface.name)?;
        d.set_item("description", &iface.description)?;
        d.set_item("kind", &iface.kind)?;
        d.set_item("ipv4", iface.ipv4.to_string())?;
        d.set_item("prefix_len", iface.prefix_len)?;
        d.set_item("broadcast", iface.broadcast.map(|b| b.to_string()))?;
        d.set_item("gateway", iface.gateway.map(|g| g.to_string()))?;
        d.set_item("interface_index", iface.interface_index)?;
        d.set_item("is_up", iface.is_up)?;
        d.set_item("is_virtual", iface.is_virtual)?;
        d.set_item("is_default_route", iface.is_default_route)?;
        d.set_item("score", iface.score)?;
        d.set_item("selection_reason", &iface.selection_reason)?;
        list.append(d)?;
    }
    Ok(list.unbind())
}

// ---------------------------------------------------------------------------
// Rich Cross-Platform Host Network & Wi-Fi Diagnostics (Section 9)
// ---------------------------------------------------------------------------

/// Rich per-interface host network metadata collected directly from the OS.
#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct HostNetworkInterface {
    pub name: String,
    pub description: String,
    pub kind: String,
    pub operational_state: String,
    pub is_up: bool,
    pub is_virtual: bool,
    pub is_default_route: bool,
    pub interface_index: u32,
    pub ipv4_addresses: Vec<String>,
    pub ipv6_addresses: Vec<String>,
    pub subnet_prefixes: Vec<u8>,
    pub gateways: Vec<String>,
    pub dns_servers: Vec<String>,
    pub ssid: Option<String>,
    pub signal_percent: Option<u8>,
    pub connection_name: Option<String>,
}

/// Complete, real cross-platform host network & Wi-Fi snapshot.
/// Never fabricates SSIDs, addresses, gateways, or DNS servers.
#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct HostNetworkSnapshot {
    pub status: String,
    pub connection_name: Option<String>,
    pub connection_type: String,
    pub active_interface: Option<String>,
    pub adapter_description: Option<String>,
    pub interface_state: String,
    pub is_default_route: bool,
    pub ssid: Option<String>,
    pub signal_percent: Option<u8>,
    pub ipv4_addresses: Vec<String>,
    pub ipv6_addresses: Vec<String>,
    pub subnet_prefixes: Vec<u8>,
    pub default_gateway: Option<String>,
    pub dns_servers: Vec<String>,
    pub network_profile: Option<String>,
    pub provider_backend: String,
    pub availability_notes: Vec<String>,
    pub interfaces: Vec<HostNetworkInterface>,
}

/// Map of lowercase interface name -> `(ssid, profile_name, signal_percent)`.
pub type WlanInterfaceMap =
    std::collections::HashMap<String, (Option<String>, Option<String>, Option<u8>)>;

/// Parse read-only `netsh wlan show interfaces` output into `(iface_name_lower -> (ssid, profile, signal_pct))`.
/// Exposed cleanly for deterministic unit testing across all platforms.
pub fn parse_windows_netsh_wlan_output(output: &str) -> WlanInterfaceMap {
    let mut map = WlanInterfaceMap::new();
    let mut cur_name: Option<String> = None;
    let mut cur_connected = false;
    let mut cur_ssid: Option<String> = None;
    let mut cur_profile: Option<String> = None;
    let mut cur_signal: Option<u8> = None;

    let flush = |map: &mut WlanInterfaceMap,
                 name: &mut Option<String>,
                 connected: &mut bool,
                 ssid: &mut Option<String>,
                 profile: &mut Option<String>,
                 signal: &mut Option<u8>| {
        if let Some(n) = name.take() {
            if *connected {
                map.insert(
                    n.trim().to_ascii_lowercase(),
                    (ssid.take(), profile.take(), signal.take()),
                );
            }
        }
        *connected = false;
        *ssid = None;
        *profile = None;
        *signal = None;
    };

    for raw_line in output.lines() {
        let line = raw_line.trim();
        let Some((k_raw, v_raw)) = line.split_once(':') else {
            continue;
        };
        let key = k_raw.trim();
        let val = v_raw.trim();
        if key.eq_ignore_ascii_case("Name") {
            flush(
                &mut map,
                &mut cur_name,
                &mut cur_connected,
                &mut cur_ssid,
                &mut cur_profile,
                &mut cur_signal,
            );
            if !val.is_empty() {
                cur_name = Some(val.to_string());
            }
        } else if key.eq_ignore_ascii_case("State") {
            cur_connected = val.eq_ignore_ascii_case("connected");
        } else if key.eq_ignore_ascii_case("SSID") && !val.is_empty() {
            cur_ssid = Some(val.to_string());
        } else if key.eq_ignore_ascii_case("Profile") && !val.is_empty() {
            cur_profile = Some(val.to_string());
        } else if key.eq_ignore_ascii_case("Signal") {
            let digits: String = val.chars().take_while(|c| c.is_ascii_digit()).collect();
            if let Ok(pct) = digits.parse::<u8>() {
                cur_signal = Some(pct.min(100));
            }
        }
    }
    flush(
        &mut map,
        &mut cur_name,
        &mut cur_connected,
        &mut cur_ssid,
        &mut cur_profile,
        &mut cur_signal,
    );
    map
}

fn has_usable_ip(addrs: &[String]) -> bool {
    addrs.iter().any(|s| {
        if let Ok(ip) = s.parse::<IpAddr>() {
            match ip {
                IpAddr::V4(v4) => !v4.is_loopback() && !v4.is_unspecified() && !v4.is_link_local(),
                IpAddr::V6(v6) => !v6.is_loopback() && !v6.is_unspecified(),
            }
        } else {
            false
        }
    })
}

fn is_windows_deprecated_site_local_dns(v6: Ipv6Addr) -> bool {
    // Windows assigns fec0:0:0:ffff::1/2/3 as placeholder site-local DNS servers on unconfigured adapters.
    let segs = v6.segments();
    segs[0] == 0xfec0 && segs[1] == 0 && segs[2] == 0 && segs[3] == 0xffff
}

fn select_primary_host_interface(
    interfaces: &[HostNetworkInterface],
) -> Option<&HostNetworkInterface> {
    // 1. Physical UP interface with default route and usable address or SSID
    if let Some(i) = interfaces.iter().find(|i| {
        i.is_up
            && i.is_default_route
            && !i.is_virtual
            && (has_usable_ip(&i.ipv4_addresses)
                || has_usable_ip(&i.ipv6_addresses)
                || i.ssid.is_some())
    }) {
        return Some(i);
    }
    // 2. Physical UP Wi-Fi / Ethernet interface with usable address or SSID
    if let Some(i) = interfaces.iter().find(|i| {
        i.is_up
            && !i.is_virtual
            && matches!(i.kind.as_str(), "Wi-Fi" | "Ethernet")
            && (has_usable_ip(&i.ipv4_addresses)
                || has_usable_ip(&i.ipv6_addresses)
                || i.ssid.is_some())
    }) {
        return Some(i);
    }
    // 3. Any UP interface with default route
    if let Some(i) = interfaces.iter().find(|i| i.is_up && i.is_default_route) {
        return Some(i);
    }
    // 4. Any UP interface with usable address
    interfaces
        .iter()
        .find(|i| i.is_up && (has_usable_ip(&i.ipv4_addresses) || has_usable_ip(&i.ipv6_addresses)))
}

/// Build a `HostNetworkSnapshot` from enumerated interfaces and platform metadata.
pub fn build_host_network_snapshot(
    interfaces: Vec<HostNetworkInterface>,
    provider_backend: impl Into<String>,
    mut availability_notes: Vec<String>,
) -> HostNetworkSnapshot {
    let selected = select_primary_host_interface(&interfaces).cloned();

    let status = if let Some(ref sel) = selected {
        let usable_addr = has_usable_ip(&sel.ipv4_addresses) || has_usable_ip(&sel.ipv6_addresses);
        if sel.is_up && (usable_addr || sel.ssid.is_some()) {
            "Connected".to_string()
        } else if sel.is_up {
            "No IP Assigned".to_string()
        } else {
            "Disconnected".to_string()
        }
    } else if interfaces.iter().any(|i| i.is_up) {
        "Disconnected".to_string()
    } else if !interfaces.is_empty() {
        "Disabled".to_string()
    } else {
        "Unavailable".to_string()
    };

    if let Some(sel) = selected {
        if sel.kind == "Wi-Fi" && sel.ssid.is_none() {
            availability_notes.push(
                "Wi-Fi SSID was not exposed by the operating system or requires location/WLAN permissions."
                    .to_string(),
            );
        }
        if sel.gateways.is_empty() {
            availability_notes
                .push("Default gateway not reported by OS on active adapter.".to_string());
        }
        if sel.dns_servers.is_empty() {
            availability_notes
                .push("DNS servers not reported by OS on active adapter.".to_string());
        }
        let network_profile = sel.connection_name.clone().or_else(|| sel.ssid.clone());
        HostNetworkSnapshot {
            status,
            connection_name: network_profile.clone(),
            connection_type: sel.kind.clone(),
            active_interface: Some(sel.name.clone()),
            adapter_description: if sel.description.is_empty() {
                None
            } else {
                Some(sel.description.clone())
            },
            interface_state: sel.operational_state.clone(),
            is_default_route: sel.is_default_route,
            ssid: sel.ssid.clone(),
            signal_percent: sel.signal_percent,
            ipv4_addresses: sel.ipv4_addresses.clone(),
            ipv6_addresses: sel.ipv6_addresses.clone(),
            subnet_prefixes: sel.subnet_prefixes.clone(),
            default_gateway: sel.gateways.first().cloned(),
            dns_servers: sel.dns_servers.clone(),
            network_profile,
            provider_backend: provider_backend.into(),
            availability_notes,
            interfaces,
        }
    } else {
        availability_notes.push("No active non-loopback network interface detected.".to_string());
        HostNetworkSnapshot {
            status,
            connection_name: None,
            connection_type: "Unavailable".to_string(),
            active_interface: None,
            adapter_description: None,
            interface_state: "Unknown".to_string(),
            is_default_route: false,
            ssid: None,
            signal_percent: None,
            ipv4_addresses: Vec::new(),
            ipv6_addresses: Vec::new(),
            subnet_prefixes: Vec::new(),
            default_gateway: None,
            dns_servers: Vec::new(),
            network_profile: None,
            provider_backend: provider_backend.into(),
            availability_notes,
            interfaces,
        }
    }
}

/// Collect real cross-platform OS network, Wi-Fi, IPv4/IPv6, gateway, and DNS diagnostics.
pub fn collect_host_network_snapshot() -> HostNetworkSnapshot {
    collect_platform_host_network()
}

#[cfg(target_os = "windows")]
fn collect_platform_host_network() -> HostNetworkSnapshot {
    use std::os::windows::process::CommandExt;
    use std::process::Command;

    use windows::Win32::Foundation::{ERROR_BUFFER_OVERFLOW, ERROR_SUCCESS};
    use windows::Win32::NetworkManagement::IpHelper::{
        GetAdaptersAddresses, GAA_FLAG_INCLUDE_GATEWAYS, GAA_FLAG_INCLUDE_PREFIX,
        IF_TYPE_ETHERNET_CSMACD, IF_TYPE_IEEE80211, IF_TYPE_SOFTWARE_LOOPBACK, IF_TYPE_TUNNEL,
        IP_ADAPTER_ADDRESSES_LH,
    };
    use windows::Win32::NetworkManagement::Ndis::IfOperStatusUp;
    use windows::Win32::Networking::WinSock::{
        AF_INET, AF_INET6, AF_UNSPEC, SOCKADDR_IN, SOCKADDR_IN6,
    };

    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    let mut notes: Vec<String> = Vec::new();
    let wlan_map = match Command::new("netsh")
        .args(["wlan", "show", "interfaces"])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
    {
        Ok(out) if out.status.success() => {
            let stdout = String::from_utf8_lossy(&out.stdout);
            parse_windows_netsh_wlan_output(&stdout)
        }
        Ok(_) => {
            notes.push("WLAN service unavailable or no Wi-Fi adapter active.".to_string());
            std::collections::HashMap::new()
        }
        Err(_) => {
            notes.push("netsh wlan query unavailable on this host.".to_string());
            std::collections::HashMap::new()
        }
    };

    let flags = GAA_FLAG_INCLUDE_PREFIX | GAA_FLAG_INCLUDE_GATEWAYS;
    let mut buf_len: u32 = 32 * 1024;
    let mut buf: Vec<u8> = vec![0u8; buf_len as usize];
    let mut status = ERROR_BUFFER_OVERFLOW.0;

    for _ in 0..3 {
        status = unsafe {
            GetAdaptersAddresses(
                AF_UNSPEC.0 as u32,
                flags,
                None,
                Some(buf.as_mut_ptr() as *mut IP_ADAPTER_ADDRESSES_LH),
                &mut buf_len,
            )
        };
        if status != ERROR_BUFFER_OVERFLOW.0 {
            break;
        }
        buf.resize(buf_len as usize, 0u8);
    }

    if status != ERROR_SUCCESS.0 {
        notes.push(format!(
            "Win32 GetAdaptersAddresses failed (code {status})."
        ));
        return build_host_network_snapshot(
            Vec::new(),
            "Windows IPHelper (GetAdaptersAddresses) + netsh WLAN",
            notes,
        );
    }

    let mut interfaces = Vec::new();
    let mut ptr = buf.as_ptr() as *const IP_ADAPTER_ADDRESSES_LH;

    while !ptr.is_null() {
        let adapter = unsafe { &*ptr };
        ptr = adapter.Next;

        if adapter.IfType == IF_TYPE_SOFTWARE_LOOPBACK {
            continue;
        }

        let name = unsafe { adapter.FriendlyName.to_string().unwrap_or_default() };
        let description = unsafe { adapter.Description.to_string().unwrap_or_default() };
        let is_up = adapter.OperStatus == IfOperStatusUp;
        let operational_state = if is_up { "Up" } else { "Down" }.to_string();
        let if_index = unsafe { adapter.Anonymous1.Anonymous.IfIndex };

        let os_hint = match adapter.IfType {
            IF_TYPE_IEEE80211 => "wireless",
            IF_TYPE_ETHERNET_CSMACD => "ethernet",
            IF_TYPE_TUNNEL => "tunnel",
            _ => "",
        };
        let kind = classify_kind(&name, &description, os_hint);
        let is_virtual = is_virtual_or_vpn_label(&format!("{name} {description}"))
            || adapter.IfType == IF_TYPE_TUNNEL;

        let mut ipv4_addresses = Vec::new();
        let mut ipv6_addresses = Vec::new();
        let mut subnet_prefixes = Vec::new();

        let mut ua_ptr = adapter.FirstUnicastAddress;
        while !ua_ptr.is_null() {
            let ua = unsafe { &*ua_ptr };
            ua_ptr = ua.Next;
            let sa = ua.Address.lpSockaddr;
            if sa.is_null() {
                continue;
            }
            let family = unsafe { (*sa).sa_family };
            if family == AF_INET {
                let sin = unsafe { &*(sa as *const SOCKADDR_IN) };
                let octets = unsafe { sin.sin_addr.S_un.S_addr }.to_ne_bytes();
                let ip = Ipv4Addr::from(octets);
                if !ip.is_loopback() && !ip.is_unspecified() {
                    let s = ip.to_string();
                    if !ipv4_addresses.contains(&s) {
                        ipv4_addresses.push(s);
                    }
                    if ua.OnLinkPrefixLength > 0
                        && ua.OnLinkPrefixLength <= 32
                        && !subnet_prefixes.contains(&ua.OnLinkPrefixLength)
                    {
                        subnet_prefixes.push(ua.OnLinkPrefixLength);
                    }
                }
            } else if family == AF_INET6 {
                let sin6 = unsafe { &*(sa as *const SOCKADDR_IN6) };
                let bytes = unsafe { sin6.sin6_addr.u.Byte };
                let ip6 = Ipv6Addr::from(bytes);
                if !ip6.is_loopback() && !ip6.is_unspecified() {
                    let s = ip6.to_string();
                    if !ipv6_addresses.contains(&s) {
                        ipv6_addresses.push(s);
                    }
                    if ua.OnLinkPrefixLength > 0
                        && ua.OnLinkPrefixLength <= 128
                        && !subnet_prefixes.contains(&ua.OnLinkPrefixLength)
                    {
                        subnet_prefixes.push(ua.OnLinkPrefixLength);
                    }
                }
            }
        }

        let mut gateways = Vec::new();
        let mut gw_ptr = adapter.FirstGatewayAddress;
        while !gw_ptr.is_null() {
            let gw = unsafe { &*gw_ptr };
            gw_ptr = gw.Next;
            let sa = gw.Address.lpSockaddr;
            if sa.is_null() {
                continue;
            }
            let family = unsafe { (*sa).sa_family };
            if family == AF_INET {
                let sin = unsafe { &*(sa as *const SOCKADDR_IN) };
                let ip = Ipv4Addr::from(unsafe { sin.sin_addr.S_un.S_addr }.to_ne_bytes());
                if !ip.is_unspecified() && !ip.is_loopback() {
                    let s = ip.to_string();
                    if !gateways.contains(&s) {
                        gateways.push(s);
                    }
                }
            } else if family == AF_INET6 {
                let sin6 = unsafe { &*(sa as *const SOCKADDR_IN6) };
                let ip6 = Ipv6Addr::from(unsafe { sin6.sin6_addr.u.Byte });
                if !ip6.is_unspecified() && !ip6.is_loopback() {
                    let s = ip6.to_string();
                    if !gateways.contains(&s) {
                        gateways.push(s);
                    }
                }
            }
        }

        let mut dns_servers = Vec::new();
        let mut dns_ptr = adapter.FirstDnsServerAddress;
        while !dns_ptr.is_null() {
            let dns = unsafe { &*dns_ptr };
            dns_ptr = dns.Next;
            let sa = dns.Address.lpSockaddr;
            if sa.is_null() {
                continue;
            }
            let family = unsafe { (*sa).sa_family };
            if family == AF_INET {
                let sin = unsafe { &*(sa as *const SOCKADDR_IN) };
                let ip = Ipv4Addr::from(unsafe { sin.sin_addr.S_un.S_addr }.to_ne_bytes());
                if !ip.is_unspecified() {
                    let s = ip.to_string();
                    if !dns_servers.contains(&s) {
                        dns_servers.push(s);
                    }
                }
            } else if family == AF_INET6 {
                let sin6 = unsafe { &*(sa as *const SOCKADDR_IN6) };
                let ip6 = Ipv6Addr::from(unsafe { sin6.sin6_addr.u.Byte });
                if !ip6.is_unspecified() && !is_windows_deprecated_site_local_dns(ip6) {
                    let s = ip6.to_string();
                    if !dns_servers.contains(&s) {
                        dns_servers.push(s);
                    }
                }
            }
        }

        if ipv4_addresses.is_empty() && ipv6_addresses.is_empty() && !is_up {
            continue;
        }

        let (ssid, connection_name, signal_percent) = wlan_map
            .get(&name.trim().to_ascii_lowercase())
            .cloned()
            .unwrap_or((None, None, None));

        let is_default_route = is_up && !gateways.is_empty();
        interfaces.push(HostNetworkInterface {
            name,
            description,
            kind,
            operational_state,
            is_up,
            is_virtual,
            is_default_route,
            interface_index: if_index,
            ipv4_addresses,
            ipv6_addresses,
            subnet_prefixes,
            gateways,
            dns_servers,
            ssid,
            signal_percent,
            connection_name,
        });
    }

    // Sort physical UP default-route interfaces first for clear telemetry readability
    interfaces.sort_by(|a, b| {
        (b.is_up && b.is_default_route && !b.is_virtual)
            .cmp(&(a.is_up && a.is_default_route && !a.is_virtual))
            .then_with(|| (b.is_up && !b.is_virtual).cmp(&(a.is_up && !a.is_virtual)))
            .then_with(|| b.is_up.cmp(&a.is_up))
            .then_with(|| a.name.cmp(&b.name))
    });

    build_host_network_snapshot(
        interfaces,
        "Windows IPHelper (GetAdaptersAddresses) + netsh WLAN",
        notes,
    )
}

#[cfg(unix)]
fn parse_resolv_conf_dns() -> Vec<String> {
    let mut dns = Vec::new();
    if let Ok(content) = std::fs::read_to_string("/etc/resolv.conf") {
        for line in content.lines() {
            let trimmed = line.trim();
            if let Some(rest) = trimmed.strip_prefix("nameserver") {
                if let Some(addr) = rest.split_whitespace().next() {
                    if addr.parse::<IpAddr>().is_ok() && !dns.contains(&addr.to_string()) {
                        dns.push(addr.to_string());
                    }
                }
            }
        }
    }
    dns
}

#[cfg(target_os = "linux")]
fn parse_linux_default_route() -> (Option<String>, Option<String>) {
    if let Ok(content) = std::fs::read_to_string("/proc/net/route") {
        for line in content.lines().skip(1) {
            let cols: Vec<&str> = line.split_whitespace().collect();
            if cols.len() >= 3 && cols[1] == "00000000" {
                let iface = cols[0].to_string();
                let gw = u32::from_str_radix(cols[2], 16)
                    .ok()
                    .map(|raw| Ipv4Addr::from(raw.to_le_bytes()).to_string());
                return (Some(iface), gw);
            }
        }
    }
    (None, None)
}

#[cfg(unix)]
fn collect_platform_host_network() -> HostNetworkSnapshot {
    use std::collections::BTreeMap;
    use std::ffi::CStr;

    let mut notes = Vec::new();
    let dns_servers = parse_resolv_conf_dns();
    #[cfg(target_os = "linux")]
    let (default_iface, default_gw) = parse_linux_default_route();
    #[cfg(not(target_os = "linux"))]
    let (default_iface, default_gw): (Option<String>, Option<String>) = {
        let mut di = None;
        let mut dg = None;
        if let Ok(out) = std::process::Command::new("route")
            .args(["-n", "get", "default"])
            .output()
        {
            if out.status.success() {
                for line in String::from_utf8_lossy(&out.stdout).lines() {
                    let t = line.trim();
                    if let Some(v) = t.strip_prefix("gateway:") {
                        dg = Some(v.trim().to_string());
                    } else if let Some(v) = t.strip_prefix("interface:") {
                        di = Some(v.trim().to_string());
                    }
                }
            }
        }
        (di, dg)
    };

    let mut ifap: *mut libc::ifaddrs = std::ptr::null_mut();
    if unsafe { libc::getifaddrs(&mut ifap) } != 0 || ifap.is_null() {
        notes.push("POSIX getifaddrs failed on this host.".to_string());
        return build_host_network_snapshot(Vec::new(), "POSIX getifaddrs", notes);
    }

    let mut by_name: BTreeMap<String, HostNetworkInterface> = BTreeMap::new();
    let mut cursor = ifap;
    while !cursor.is_null() {
        let ifa = unsafe { &*cursor };
        cursor = ifa.ifa_next;
        if ifa.ifa_addr.is_null() || ifa.ifa_name.is_null() {
            continue;
        }
        let flags = ifa.ifa_flags as i32;
        if (flags & libc::IFF_LOOPBACK) != 0 {
            continue;
        }
        let name = unsafe { CStr::from_ptr(ifa.ifa_name) }
            .to_string_lossy()
            .into_owned();
        let is_up = (flags & libc::IFF_UP) != 0 && (flags & libc::IFF_RUNNING) != 0;
        let is_p2p = (flags & libc::IFF_POINTOPOINT) != 0;
        let is_virtual = is_virtual_or_vpn_label(&name) || is_p2p;
        let kind = classify_kind(&name, "", if is_p2p { "tunnel" } else { "" });
        let if_index = unsafe { libc::if_nametoindex(ifa.ifa_name) };
        let is_def = default_iface.as_deref() == Some(name.as_str());

        let entry = by_name
            .entry(name.clone())
            .or_insert_with(|| HostNetworkInterface {
                name: name.clone(),
                description: String::new(),
                kind,
                operational_state: if is_up { "Up" } else { "Down" }.to_string(),
                is_up,
                is_virtual,
                is_default_route: is_def,
                interface_index: if_index,
                ipv4_addresses: Vec::new(),
                ipv6_addresses: Vec::new(),
                subnet_prefixes: Vec::new(),
                gateways: if is_def {
                    default_gw.clone().into_iter().collect()
                } else {
                    Vec::new()
                },
                dns_servers: if is_def {
                    dns_servers.clone()
                } else {
                    Vec::new()
                },
                ssid: None,
                signal_percent: None,
                connection_name: None,
            });

        let family = unsafe { (*ifa.ifa_addr).sa_family as i32 };
        if family == libc::AF_INET {
            let sin = unsafe { &*(ifa.ifa_addr as *const libc::sockaddr_in) };
            let ip = Ipv4Addr::from(u32::from_be(sin.sin_addr.s_addr));
            if !ip.is_loopback() && !ip.is_unspecified() {
                let s = ip.to_string();
                if !entry.ipv4_addresses.contains(&s) {
                    entry.ipv4_addresses.push(s);
                }
            }
        } else if family == libc::AF_INET6 {
            let sin6 = unsafe { &*(ifa.ifa_addr as *const libc::sockaddr_in6) };
            let ip6 = Ipv6Addr::from(sin6.sin6_addr.s6_addr);
            if !ip6.is_loopback() && !ip6.is_unspecified() {
                let s = ip6.to_string();
                if !entry.ipv6_addresses.contains(&s) {
                    entry.ipv6_addresses.push(s);
                }
            }
        }
    }
    unsafe { libc::freeifaddrs(ifap) };

    #[cfg(target_os = "macos")]
    notes.push(
        "macOS Wi-Fi SSID/signal may be unavailable without Location Services authorization."
            .to_string(),
    );

    let interfaces: Vec<HostNetworkInterface> = by_name.into_values().collect();
    let backend = if cfg!(target_os = "linux") {
        "Linux getifaddrs + /proc/net/route + /etc/resolv.conf"
    } else {
        "macOS getifaddrs + route + /etc/resolv.conf"
    };
    build_host_network_snapshot(interfaces, backend, notes)
}

#[cfg(not(any(target_os = "windows", unix)))]
fn collect_platform_host_network() -> HostNetworkSnapshot {
    build_host_network_snapshot(
        Vec::new(),
        "Unsupported platform",
        vec!["Detailed network diagnostics are not implemented for this OS.".to_string()],
    )
}
