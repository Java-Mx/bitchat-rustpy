# BitChat LAN Packet-Level Diagnosis Guide

This guide provides a repeatable packet-level procedure to isolate LAN peer discovery and messaging failures between two computers on the same local network (Windows, Linux, or macOS).

> **Important Distinctions**
> - **Local socket probes (`bitchat --configure`)** only confirm that this host can bind UDP `41234` and TCP `41235` locally. They do **not** prove that UDP broadcast beacons leave the intended physical interface, cross the router/access point, or reach a peer.
> - **TCP reachability (`Test-NetConnection` / `windows-lan.ps1 -PeerIPv4`)** only checks direct unicast TCP connectivity to port `41235`. A passing TCP test does **not** prove UDP broadcast discovery on port `41234` works.

---

## 1. Required Capture Filter

Start a capture on the **active physical LAN interface** (for example `Wi-Fi` or `Ethernet` — **not** a VirtualBox, WSL, Hyper-V, Docker, or VPN adapter) on **both Computer A and Computer B** using Wireshark or `tshark`.

Display filter for runtime LAN discovery:

```text
udp.port == 41234
```

Display filter for runtime LAN discovery + TCP peer messaging:

```text
udp.port == 41234 || tcp.port == 41235
```

Command-line `tshark` example (replace `"Wi-Fi"` with your actual interface name):

```bash
tshark -i "Wi-Fi" -f "udp port 41234 or tcp port 41235" -Y "udp.port == 41234"
```

---

## 2. Six-Question Evidence Checklist

While BitChat is running with LAN transport active on both Computer A (`IP_A`) and Computer B (`IP_B`), record concrete answers to all six questions:

1. **Does Computer A transmit UDP 41234 beacons on the physical LAN interface?**
   - Look for outbound UDP packets with source `IP_A`, destination `<subnet-broadcast>:41234` and `255.255.255.255:41234`.
   - Confirm in BitChat Settings -> Network & Connectivity (`outbound_beacons_sent > 0`, `outbound_sends_succeeded > 0`).
2. **Does Computer B capture Computer A's UDP 41234 beacons on the wire?**
   - Check Wireshark on Computer B for packets with source `IP_A` and destination port `41234`.
3. **Does Computer B transmit its own UDP 41234 beacons on the physical LAN interface?**
   - Look for outbound UDP packets with source `IP_B`, destination `<subnet-broadcast>:41234` and `255.255.255.255:41234`.
4. **Does Computer A capture Computer B's UDP 41234 beacons on the wire?**
   - Check Wireshark on Computer A for packets with source `IP_B` and destination port `41234`.
5. **Do received UDP payloads contain valid BitChat discovery JSON?**
   - Inspect the UDP payload bytes. Expected v0.4.0/v0.4.1 schema:
     ```json
     {"protocol":"bitchat","version":1,"transport":"lan","peer_id":"<hex>","nickname":"<name>","port":41235,"ssid":"<ssid>","instance_id":"<hex>"}
     ```
6. **If valid beacons arrive on the wire, does BitChat increment `inbound_datagrams` and `valid_discovery_packets`?**
   - Compare Wireshark arrivals against BitChat's runtime telemetry (`inbound_datagrams`, `valid_discovery_packets`, `invalid_or_rejected_packets`, `rejection_reasons`, `rate_limit_events`).
   - If Wireshark sees packets on the NIC (capture happens *before* Windows Defender Firewall inbound filtering) but BitChat reports `inbound_datagrams: 0`, the host firewall is dropping inbound UDP `41234`.

---

## 3. Failure Classification Matrix

Do not conflate failure stages. Match your packet-capture observation directly to the corresponding investigation path:

| Observation | Investigation Direction |
|---|---|
| **No outgoing packets** on the physical NIC | Runtime startup, UDP broadcast loop, interface scoring/selection, or per-interface socket binding |
| **Outgoing packets on sender, no incoming packets on receiver's NIC** | Router/AP client isolation (wireless AP isolation / guest Wi-Fi), VLAN segmentation, subnet mismatch, or wrong directed broadcast address |
| **Incoming packets visible in Wireshark on receiver's NIC, but BitChat `inbound_datagrams == 0`** | Host firewall (Windows Defender Firewall explicit Block rule / Public profile mismatch, Linux `ufw`/`firewalld`, macOS Local Network privacy permission, or third-party security suite) |
| **Incoming packets reach BitChat, invalid payload (`invalid_or_rejected_packets > 0`)** | Inspect `rejection_reasons`: encoding, protocol version mismatch, port range (`1024-65535`), or packet truncation |
| **Valid payloads arrive (`valid_discovery_packets > 0`), but peers remain invisible** | Identity filtering (duplicate `peer_id` / `instance_id`), rate limiter (`rate_limit_events > 0`), peer registry, or UI event consumption |
| **Peers appear in peer list, but messaging fails** | Move to TCP (`tcp.port == 41235`), connection arbitration, framing (`BC\x01\x00`), and Noise XX handshake diagnostics |

---

## 4. Collecting Windows Host Evidence First

Before or alongside packet capture on Windows, run the read-only, unelevated diagnostic script on **both** Windows machines:

```powershell
.\scripts\diagnostics\windows-lan.ps1 -PeerIPv4 <OTHER_MACHINE_IP> -JsonOut .\windows-lan-report.json
```

Attach both JSON reports and the filtered `udp.port == 41234` findings when reporting connectivity issues.
