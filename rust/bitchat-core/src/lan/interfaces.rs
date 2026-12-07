//! Cross-platform native OS network interface enumeration, physical vs.
//! virtual/VPN scoring, and exact directed subnet broadcast calculation.
//!
//! - Windows: Win32 `GetAdaptersAddresses` (`AF_INET`, prefixes + gateways)
//! - Linux & macOS: POSIX `libc::getifaddrs` (exact netmask -> prefix length)
//! - Never silently fabricates a `/24` broadcast when the real interface prefix
//!   is different or unavailable.

use std::collections::HashSet;
use std::net::Ipv4Addr;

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
