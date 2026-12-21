//! Deterministic two-endpoint & multi-peer BLE GATT + Production Noise XX
//! reliability and security integration harness.
//!
//! Exercises the real production Rust components end-to-end with zero mocks
//! of cryptographic or protocol layers:
//! - `NativeProtocolEngine` (`engine.rs`)
//! - `NativeNoiseSession` & `NativeNoiseHandshakeState` (`noise.rs`)
//! - `fragment_wire_packet_for_ble`, `NativeFragmentReassembler`, `BlePduStreamReassembler` (`fragmentation.rs`)
//! - `compute_ble_write_chunk_size` & `NativeBleConnectionEngine` (`ble/advertisement.rs`, `ble/connection.rs`)
//! - `NativeSessionRuntime` TOFU fail-closed verification (`application/session.rs`)

use std::collections::{HashMap, VecDeque};

use _bitchat_core::ble::advertisement::compute_ble_write_chunk_size;
use _bitchat_core::ble::connection::NativeBleConnectionEngine;
use _bitchat_core::crypto::{sha256_hex, x25519_public_from_private_slice, LOW_ORDER_POINTS};
use _bitchat_core::engine::NativeProtocolEngine;
use _bitchat_core::fragmentation::{
    fragment_wire_packet_for_ble, BlePduStreamReassembler, MAX_BLE_PDU_BUFFER_BYTES,
};
use _bitchat_core::noise::{HandshakeRole, NativeNoiseHandshakeState};
use _bitchat_core::protocol::{decode_packet_slice, encode_packet_bytes, PROTOCOL_VERSION};
use sha2::{Digest, Sha256};

const MSG_NOISE_HANDSHAKE_INIT: u8 = 0x10;
const MSG_NOISE_HANDSHAKE_RESP: u8 = 0x11;

fn make_peer_identity(seed: u8) -> ([u8; 32], [u8; 32], String, String) {
    let mut priv_key = [0u8; 32];
    for (idx, b) in priv_key.iter_mut().enumerate() {
        *b = seed
            .wrapping_mul(31)
            .wrapping_add(idx as u8)
            .wrapping_add(7);
    }
    let pub_key = x25519_public_from_private_slice(&priv_key).expect("derive x25519 pub");
    let fp = sha256_hex(&pub_key);
    let digest = Sha256::digest(pub_key);
    let peer_id = _bitchat_core::protocol::hex_encode_lower(&digest[..8]);
    (priv_key, pub_key, peer_id, fp)
}

/// Simulated BLE GATT endpoint wrapping a real production `NativeProtocolEngine`
/// plus the real production `BlePduStreamReassembler`.
struct BleNode {
    name: String,
    peer_id: String,
    fingerprint: String,
    engine: NativeProtocolEngine,
    pdu_reassembler: BlePduStreamReassembler,
    /// Link ID -> negotiated ATT MTU
    link_mtus: HashMap<String, usize>,
    /// Remote peer_id -> link ID
    peer_to_link: HashMap<String, String>,
    /// Link ID -> remote peer_id
    link_to_peer: HashMap<String, String>,
    /// Delivered encrypted DMs: `(sender_peer_id, text)`
    delivered_dms: Vec<(String, String)>,
    /// Completed handshakes: `(remote_peer_id, fingerprint)`
    handshakes: Vec<(String, String)>,
    /// Drop reasons recorded
    drop_reasons: Vec<String>,
}

impl BleNode {
    fn new(name: &str, seed: u8) -> Self {
        let (priv_key, _pub_key, peer_id, fingerprint) = make_peer_identity(seed);
        let engine =
            NativeProtocolEngine::new(&priv_key, &peer_id, name, "bluetooth", 7, 200, true)
                .expect("create NativeProtocolEngine");
        Self {
            name: name.to_string(),
            peer_id,
            fingerprint,
            engine,
            pdu_reassembler: BlePduStreamReassembler::new(),
            link_mtus: HashMap::new(),
            peer_to_link: HashMap::new(),
            link_to_peer: HashMap::new(),
            delivered_dms: Vec::new(),
            handshakes: Vec::new(),
            drop_reasons: Vec::new(),
        }
    }

    fn attach_link(&mut self, link_id: &str, remote_peer_id: &str, mtu: usize) {
        self.link_mtus.insert(link_id.to_string(), mtu);
        self.peer_to_link
            .insert(remote_peer_id.to_string(), link_id.to_string());
        self.link_to_peer
            .insert(link_id.to_string(), remote_peer_id.to_string());
    }

    fn disconnect_link(&mut self, link_id: &str, now: f64) {
        self.link_mtus.remove(link_id);
        self.pdu_reassembler.clear_link(link_id);
        if let Some(pid) = self.link_to_peer.remove(link_id) {
            self.peer_to_link.remove(&pid);
            self.engine.on_peer_disconnected(&pid, now);
        }
    }

    /// Segment a wire packet through the exact production BLE pipeline:
    /// `fragment_wire_packet_for_ble` -> ATT MTU chunking (`compute_ble_write_chunk_size`).
    fn encode_for_ble_link(&self, link_id: &str, wire: &[u8]) -> Vec<Vec<u8>> {
        let mtu = self.link_mtus.get(link_id).copied().unwrap_or(23);
        let max_write = compute_ble_write_chunk_size(mtu).max(20);
        let fragments =
            fragment_wire_packet_for_ble(wire, max_write).expect("fragment_wire_packet_for_ble");
        let mut att_pdus = Vec::new();
        for frag in fragments {
            if mtu >= 39 {
                // Critical invariant: for negotiated ATT MTU >= 39, every BitChat
                // fragment MUST fit in ONE GATT write/notification (no ATT slicing).
                assert!(
                    frag.len() <= max_write,
                    "MTU={mtu} max_write={max_write} produced oversized fragment len={}",
                    frag.len()
                );
            }
            for chunk in frag.chunks(max_write) {
                att_pdus.push(chunk.to_vec());
            }
        }
        att_pdus
    }

    /// Receive a single raw ATT GATT write/notification PDU from `link_id`.
    /// Returns outbound `(target_peer_id, wire_packet)` pairs emitted by `NativeProtocolEngine`.
    fn receive_att_pdu(&mut self, link_id: &str, pdu: &[u8], now: f64) -> Vec<(String, Vec<u8>)> {
        let frames = self.pdu_reassembler.push_pdu(link_id, pdu, now);
        let mut outbound = Vec::new();
        for frame in frames {
            match self
                .engine
                .process_inbound_frame_internal(&frame, Some(link_id), now)
            {
                Ok(res) => {
                    if let Some((pid, fp, _mode)) = res.handshake_completed {
                        self.handshakes.push((pid, fp));
                    }
                    if let Some((sender, text, is_enc)) = res.delivered_message {
                        if is_enc {
                            self.delivered_dms.push((sender, text));
                        }
                    }
                    if let Some(reason) = res.drop_reason {
                        self.drop_reasons.push(reason);
                    }
                    outbound.extend(res.outbound_packets);
                }
                Err(e) => {
                    self.drop_reasons.push(e.message);
                }
            }
        }
        outbound
    }
}

/// Pump all pending wire packets between two connected `BleNode`s across their
/// simulated BLE GATT link (applying exact BLE fragmentation + ATT MTU chunking).
fn pump_two_nodes(
    a: &mut BleNode,
    b: &mut BleNode,
    link_ab: &str,
    link_ba: &str,
    initial_from_a: Vec<Vec<u8>>,
    initial_from_b: Vec<Vec<u8>>,
    now: &mut f64,
) {
    // Queue entries: (dest_is_b, wire_packet)
    let mut queue: VecDeque<(bool, Vec<u8>)> = VecDeque::new();
    for w in initial_from_a {
        queue.push_back((true, w));
    }
    for w in initial_from_b {
        queue.push_back((false, w));
    }

    let mut steps = 0usize;
    while let Some((dest_is_b, wire)) = queue.pop_front() {
        steps += 1;
        assert!(steps < 500, "Protocol pump exceeded 500 steps (loop guard)");
        *now += 0.01;
        if dest_is_b {
            let pdus = a.encode_for_ble_link(link_ab, &wire);
            for pdu in pdus {
                let replies = b.receive_att_pdu(link_ba, &pdu, *now);
                for (target, rw) in replies {
                    assert_eq!(target, a.peer_id);
                    queue.push_back((false, rw));
                }
            }
        } else {
            let pdus = b.encode_for_ble_link(link_ba, &wire);
            for pdu in pdus {
                let replies = a.receive_att_pdu(link_ab, &pdu, *now);
                for (target, rw) in replies {
                    assert_eq!(target, b.peer_id);
                    queue.push_back((true, rw));
                }
            }
        }
    }
}

fn connect_pair(a: &mut BleNode, b: &mut BleNode, mtu: usize) -> (String, String) {
    let link_ab = format!("BLE_CENTRAL_{}", b.name);
    let link_ba = format!("BLE_PERIPH_CLIENT_{}", a.name);
    a.attach_link(&link_ab, &b.peer_id, mtu);
    b.attach_link(&link_ba, &a.peer_id, mtu);
    (link_ab, link_ba)
}

#[test]
fn scenario_01_and_02_full_handshake_and_bidirectional_dm_across_all_mtus() {
    // Covers default ATT MTU 23 (multi-ATT-PDU), boundary MTU 39/51/64,
    // standard Windows/iOS/Android MTU 185 (where the off-by-one 183>182 bug lived!),
    // and large BLE 5.x MTUs 247 and 512.
    for mtu in [23usize, 39, 51, 64, 185, 247, 512] {
        let mut alice = BleNode::new("Alice", 1);
        let mut bob = BleNode::new("Bob", 2);
        let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, mtu);
        let mut now = 1000.0;

        let init_pkts: Vec<Vec<u8>> = alice
            .engine
            .prepare_direct_message_internal(&bob.peer_id, &format!("hello over MTU {mtu}"), now)
            .expect("prepare dm")
            .into_iter()
            .map(|(_, w)| w)
            .collect();

        pump_two_nodes(
            &mut alice,
            &mut bob,
            &link_ab,
            &link_ba,
            init_pkts,
            vec![],
            &mut now,
        );

        assert!(
            alice.engine.is_session_established(&bob.peer_id),
            "Alice must reach established at MTU={mtu}"
        );
        assert!(
            bob.engine.is_session_established(&alice.peer_id),
            "Bob must reach established at MTU={mtu}"
        );
        assert_eq!(
            alice
                .engine
                .get_session_fingerprint(&bob.peer_id)
                .as_deref(),
            Some(bob.fingerprint.as_str())
        );
        assert_eq!(
            bob.engine
                .get_session_fingerprint(&alice.peer_id)
                .as_deref(),
            Some(alice.fingerprint.as_str())
        );
        assert_eq!(
            bob.delivered_dms,
            vec![(alice.peer_id.clone(), format!("hello over MTU {mtu}"))]
        );

        // Reverse direction: Bob -> Alice
        let reply_pkts: Vec<Vec<u8>> = bob
            .engine
            .prepare_direct_message_internal(&alice.peer_id, &format!("reply over MTU {mtu}"), now)
            .expect("prepare reply")
            .into_iter()
            .map(|(_, w)| w)
            .collect();
        pump_two_nodes(
            &mut alice,
            &mut bob,
            &link_ab,
            &link_ba,
            vec![],
            reply_pkts,
            &mut now,
        );
        assert_eq!(
            alice.delivered_dms,
            vec![(bob.peer_id.clone(), format!("reply over MTU {mtu}"))]
        );
        assert_eq!(alice.pdu_reassembler.active_links(), 0);
        assert_eq!(bob.pdu_reassembler.active_links(), 0);
    }
}

#[test]
fn scenario_03_reversed_roles_higher_peer_id_initiates_via_handshake_request() {
    let mut node1 = BleNode::new("Node1", 10);
    let mut node2 = BleNode::new("Node2", 20);
    // Pick the lexicographically HIGHER peer_id to initiate DM first (triggers MSG_HANDSHAKE_REQUEST).
    if node1.peer_id < node2.peer_id {
        std::mem::swap(&mut node1, &mut node2);
    }
    assert!(node1.peer_id > node2.peer_id);

    let (link_12, link_21) = connect_pair(&mut node1, &mut node2, 185);
    let mut now = 2000.0;

    let req_pkts: Vec<Vec<u8>> = node1
        .engine
        .prepare_direct_message_internal(&node2.peer_id, "initiated by responder role", now)
        .expect("prepare dm")
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut node1,
        &mut node2,
        &link_12,
        &link_21,
        req_pkts,
        vec![],
        &mut now,
    );

    assert!(node1.engine.is_session_established(&node2.peer_id));
    assert!(node2.engine.is_session_established(&node1.peer_id));
    assert_eq!(
        node2.delivered_dms,
        vec![(
            node1.peer_id.clone(),
            "initiated by responder role".to_string()
        )]
    );
}

#[test]
fn scenario_04_and_05_sequential_and_concurrent_bidirectional_messages() {
    let mut alice = BleNode::new("Alice", 3);
    let mut bob = BleNode::new("Bob", 4);
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 185);
    let mut now = 3000.0;

    // Establish session
    let init: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "bootstrap", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        init,
        vec![],
        &mut now,
    );
    bob.delivered_dms.clear();

    // 15 sequential + concurrent interleaved messages in both directions
    let mut a_batch = Vec::new();
    let mut b_batch = Vec::new();
    for i in 0..15 {
        now += 0.05;
        let msg_a = format!("alice-msg-{i}-🔒");
        let msg_b = format!("bob-msg-{i}-🚀");
        for (_, w) in alice
            .engine
            .prepare_direct_message_internal(&bob.peer_id, &msg_a, now)
            .unwrap()
        {
            a_batch.push(w);
        }
        for (_, w) in bob
            .engine
            .prepare_direct_message_internal(&alice.peer_id, &msg_b, now)
            .unwrap()
        {
            b_batch.push(w);
        }
    }

    pump_two_nodes(
        &mut alice, &mut bob, &link_ab, &link_ba, a_batch, b_batch, &mut now,
    );

    assert_eq!(bob.delivered_dms.len(), 15);
    assert_eq!(alice.delivered_dms.len(), 15);
    for i in 0..15 {
        assert_eq!(bob.delivered_dms[i].1, format!("alice-msg-{i}-🔒"));
        assert_eq!(alice.delivered_dms[i].1, format!("bob-msg-{i}-🚀"));
    }
}

#[test]
fn scenario_06_large_fragmented_encrypted_messages_over_small_mtus() {
    for mtu in [23usize, 64, 185] {
        let mut alice = BleNode::new("Alice", 5);
        let mut bob = BleNode::new("Bob", 6);
        let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, mtu);
        let mut now = 4000.0;

        let large_text: String = (0..3200).map(|i| (b'a' + (i % 26) as u8) as char).collect();
        let pkts: Vec<Vec<u8>> = alice
            .engine
            .prepare_direct_message_internal(&bob.peer_id, &large_text, now)
            .unwrap()
            .into_iter()
            .map(|(_, w)| w)
            .collect();
        pump_two_nodes(
            &mut alice,
            &mut bob,
            &link_ab,
            &link_ba,
            pkts,
            vec![],
            &mut now,
        );

        assert_eq!(bob.delivered_dms.len(), 1);
        assert_eq!(bob.delivered_dms[0].1, large_text);
    }
}

#[test]
fn scenario_07_and_08_malformed_spoofed_and_noise_crypto_negative_cases() {
    // Part A: Direct Noise XX cryptographic checks (DEFECT-04 regression tests)
    let (a_priv, _, _, _) = make_peer_identity(31);
    let (b_priv, _, _, _) = make_peer_identity(32);

    // 1. Out-of-turn role parity violation MUST fail closed
    let mut init_only =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Initiator, &a_priv, None, None)
            .unwrap();
    assert!(
        init_only.read_message_internal(&[0x42u8; 32]).is_err(),
        "Initiator must reject read_message at pattern 0 (M1)"
    );
    let mut resp_only =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Responder, &b_priv, None, None)
            .unwrap();
    assert!(
        resp_only.write_message_internal(b"").is_err(),
        "Responder must reject write_message at pattern 0 (M1)"
    );

    // 2. Low-order Curve25519 ephemeral key in M1 MUST be rejected immediately
    for bad_eph in &LOW_ORDER_POINTS {
        let mut r =
            NativeNoiseHandshakeState::new_internal(HandshakeRole::Responder, &b_priv, None, None)
                .unwrap();
        assert!(
            r.read_message_internal(bad_eph).is_err(),
            "Responder must reject low-order Curve25519 ephemeral key in M1"
        );
    }

    // 3. Stripped 16-byte AEAD authentication tag on M2 and M3 empty payload MUST fail closed
    let mut hs_i =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Initiator, &a_priv, None, None)
            .unwrap();
    let mut hs_r =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Responder, &b_priv, None, None)
            .unwrap();
    let m1 = hs_i.write_message_internal(b"").unwrap();
    hs_r.read_message_internal(&m1).unwrap();
    let m2 = hs_r.write_message_internal(b"").unwrap();
    assert_eq!(m2.len(), 32 + 48 + 16);

    // Strip the trailing 16-byte Poly1305 tag from M2!
    let stripped_m2 = &m2[..m2.len() - 16];
    let mut hs_i_check =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Initiator, &a_priv, None, None)
            .unwrap();
    let _ = hs_i_check.write_message_internal(b"").unwrap();
    assert!(
        hs_i_check.read_message_internal(stripped_m2).is_err(),
        "Initiator MUST reject M2 with stripped 16-byte empty-payload AEAD tag"
    );

    // Complete M2 cleanly, then strip the trailing 16-byte tag from M3!
    hs_i.read_message_internal(&m2).unwrap();
    let m3 = hs_i.write_message_internal(b"").unwrap();
    assert_eq!(m3.len(), 48 + 16);
    let stripped_m3 = &m3[..m3.len() - 16];
    assert!(
        hs_r.read_message_internal(stripped_m3).is_err(),
        "Responder MUST reject M3 with stripped 16-byte empty-payload AEAD tag"
    );

    // Part B: Malformed & spoofed handshake frames MUST NOT destroy an established session
    let mut alice = BleNode::new("Alice", 7);
    let mut bob = BleNode::new("Bob", 8);
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 185);
    let mut now = 5000.0;

    let init: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "before-attack", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        init,
        vec![],
        &mut now,
    );
    assert!(alice.engine.is_session_established(&bob.peer_id));
    assert!(bob.engine.is_session_established(&alice.peer_id));

    // Feed garbage, oversized, truncated, and bad-version PDUs to Bob
    for garbage in [
        vec![0xFFu8; 5],
        vec![0x02u8; 40],
        vec![0x01, 0xFE, 7, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 4, 1, 2, 3, 4],
        vec![0xAAu8; MAX_BLE_PDU_BUFFER_BYTES + 128],
    ] {
        let _ = bob.receive_att_pdu(&link_ba, &garbage, now);
    }

    // Spoofed 1-byte MSG_NOISE_HANDSHAKE_INIT and stray MSG_NOISE_HANDSHAKE_RESP claiming Alice
    let alice_pid_bytes = _bitchat_core::protocol::parse_peer_id_hex_bytes(&alice.peer_id).unwrap();
    let bob_pid_bytes = _bitchat_core::protocol::parse_peer_id_hex_bytes(&bob.peer_id).unwrap();
    let bogus_init = encode_packet_bytes(
        PROTOCOL_VERSION as i64,
        MSG_NOISE_HANDSHAKE_INIT as i64,
        7,
        9_999_001,
        0x01,
        &alice_pid_bytes,
        Some(&bob_pid_bytes),
        &[0x00u8; 32], // low-order point!
        None,
        false,
    )
    .unwrap();
    let bogus_resp = encode_packet_bytes(
        PROTOCOL_VERSION as i64,
        MSG_NOISE_HANDSHAKE_RESP as i64,
        7,
        9_999_002,
        0x01,
        &alice_pid_bytes,
        Some(&bob_pid_bytes),
        &[0x55u8; 64],
        None,
        false,
    )
    .unwrap();
    let _ = bob.receive_att_pdu(&link_ba, &bogus_init, now);
    let _ = bob.receive_att_pdu(&link_ba, &bogus_resp, now);

    // Live established session MUST STILL BE ALIVE and decrypt new messages!
    assert!(
        bob.engine.is_session_established(&alice.peer_id),
        "Spoofed/malformed handshake frames must NOT destroy established Noise session"
    );
    let after: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "still-encrypted-after-attack", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        after,
        vec![],
        &mut now,
    );
    assert_eq!(
        bob.delivered_dms.last().map(|(_, s)| s.as_str()),
        Some("still-encrypted-after-attack")
    );
}

#[test]
fn scenario_09_10_11_12_loss_duplicates_out_of_order_and_tamper() {
    let mut alice = BleNode::new("Alice", 11);
    let mut bob = BleNode::new("Bob", 12);
    // Ensure Alice is canonical initiator (lower peer_id) so prepare_dm emits M1 directly.
    if alice.peer_id > bob.peer_id {
        std::mem::swap(&mut alice, &mut bob);
    }
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 64);
    let mut now = 6000.0;

    // Scenario 9: Drop M2 once, then recover via stale handshake retry (> 8s)
    let m1_wires: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "recover-after-loss", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    // Deliver M1 to Bob, receive M2, then DROP M2 on the floor!
    let mut m2_dropped = false;
    for w in &m1_wires {
        for pdu in alice.encode_for_ble_link(&link_ab, w) {
            let replies = bob.receive_att_pdu(&link_ba, &pdu, now);
            if !replies.is_empty() {
                m2_dropped = true; // intentionally drop M2
            }
        }
    }
    assert!(m2_dropped, "Bob must have produced M2 which we dropped");
    assert!(!alice.engine.is_session_established(&bob.peer_id));

    // Advance time past STALE_HANDSHAKE_RETRY_SECONDS (8s) and retry
    now += 10.0;
    let retry_m1: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "second-queued-msg", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        retry_m1,
        vec![],
        &mut now,
    );
    assert!(alice.engine.is_session_established(&bob.peer_id));
    assert!(bob.engine.is_session_established(&alice.peer_id));
    assert!(bob
        .delivered_dms
        .iter()
        .any(|(_, m)| m == "recover-after-loss"));
    assert!(bob
        .delivered_dms
        .iter()
        .any(|(_, m)| m == "second-queued-msg"));
    bob.delivered_dms.clear();

    // Scenario 10 & 11: Out-of-order fragments + duplicate delivery + out-of-order transport nonces
    now += 0.1;
    let msg1_wire = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, &"X".repeat(260), now)
        .unwrap()
        .pop()
        .unwrap()
        .1;
    now += 0.1;
    let msg2_wire = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, &"Y".repeat(260), now)
        .unwrap()
        .pop()
        .unwrap()
        .1;

    // Deliver msg2 BEFORE msg1, AND reverse msg2's BLE fragments (MTU 64 => single-PDU fragments),
    // AND tamper a copy of msg1 BEFORE delivering legitimate msg1!
    let mut tampered_msg1 = msg1_wire.clone();
    let dec = decode_packet_slice(&tampered_msg1).unwrap();
    // Flip a byte inside the encrypted payload region (header 14 + sender 8 + recipient 8 = offset 30)
    let flip_idx = 30 + dec.7.len().saturating_sub(1);
    tampered_msg1[flip_idx] ^= 0xFF;

    // 1. Feed tampered msg1 -> MUST be rejected and NOT consume nonce in replay window
    for pdu in alice.encode_for_ble_link(&link_ab, &tampered_msg1) {
        let _ = bob.receive_att_pdu(&link_ba, &pdu, now);
    }
    assert!(bob.delivered_dms.is_empty(), "Tampered DM must be rejected");

    // 2. Feed msg2 fragments in REVERSE order (out-of-order fragments AND out-of-order nonce!)
    let mut msg2_frags = alice.encode_for_ble_link(&link_ab, &msg2_wire);
    assert!(msg2_frags.len() >= 3);
    msg2_frags.reverse();
    for pdu in &msg2_frags {
        let _ = bob.receive_att_pdu(&link_ba, pdu, now);
    }
    // Duplicate replay of msg2 -> MUST be suppressed
    for pdu in &msg2_frags {
        let _ = bob.receive_att_pdu(&link_ba, pdu, now);
    }

    // 3. Now deliver legitimate msg1 -> MUST succeed (replay window not poisoned by tampered copy)
    for pdu in alice.encode_for_ble_link(&link_ab, &msg1_wire) {
        let _ = bob.receive_att_pdu(&link_ba, &pdu, now);
    }

    assert_eq!(bob.delivered_dms.len(), 2);
    assert_eq!(bob.delivered_dms[0].1, "Y".repeat(260));
    assert_eq!(bob.delivered_dms[1].1, "X".repeat(260));
}

#[test]
fn scenario_13_disconnect_mid_and_post_handshake_then_clean_reconnect() {
    let mut alice = BleNode::new("Alice", 15);
    let mut bob = BleNode::new("Bob", 16);
    if alice.peer_id > bob.peer_id {
        std::mem::swap(&mut alice, &mut bob);
    }
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 64);
    let mut now = 7000.0;

    // 1. Disconnect mid-handshake (after partial fragments / M1)
    let m1_wire = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "mid-hs-drop", now)
        .unwrap()
        .pop()
        .unwrap()
        .1;
    let m1_frags = alice.encode_for_ble_link(&link_ab, &m1_wire);
    // Deliver ONLY the first fragment so Bob has a half-open partial assembly!
    let _ = bob.receive_att_pdu(&link_ba, &m1_frags[0], now);

    // Disconnect both sides -> must purge partial assemblies and half-open handshake
    alice.disconnect_link(&link_ab, now);
    bob.disconnect_link(&link_ba, now);
    assert!(!alice.engine.is_session_established(&bob.peer_id));
    assert!(!bob.engine.is_session_established(&alice.peer_id));

    // 2. Reconnect and complete Session 1 cleanly
    now += 1.0;
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 185);
    let s1_init: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "session-1-msg", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        s1_init,
        vec![],
        &mut now,
    );
    assert!(alice.engine.is_session_established(&bob.peer_id));
    assert_eq!(bob.delivered_dms.len(), 1);

    // Capture a Session-1 encrypted DM wire packet before disconnecting
    let stale_s1_ct = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "stale-session-1-secret", now)
        .unwrap()
        .pop()
        .unwrap()
        .1;

    // 3. Disconnect established Session 1 and establish Session 2
    now += 1.0;
    alice.disconnect_link(&link_ab, now);
    bob.disconnect_link(&link_ba, now);
    bob.delivered_dms.clear();

    now += 1.0;
    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 185);
    let s2_init: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "session-2-fresh", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        s2_init,
        vec![],
        &mut now,
    );
    assert!(alice.engine.is_session_established(&bob.peer_id));
    assert!(bob.engine.is_session_established(&alice.peer_id));
    assert_eq!(bob.delivered_dms.len(), 1);
    assert_eq!(bob.delivered_dms[0].1, "session-2-fresh");

    // 4. Replaying Session-1 ciphertext into Session-2 MUST FAIL CLOSED (fresh ephemeral keys!)
    for pdu in alice.encode_for_ble_link(&link_ab, &stale_s1_ct) {
        let _ = bob.receive_att_pdu(&link_ba, &pdu, now);
    }
    assert_eq!(
        bob.delivered_dms.len(),
        1,
        "Old Session-1 ciphertext MUST NOT decrypt in reconnected Session-2"
    );
}

#[test]
fn scenario_14_and_15_multi_peer_isolation_and_backpressure_bounds() {
    // Backpressure: NativeBleConnectionEngine enforces bounded queues cleanly
    let mut conn = NativeBleConnectionEngine::new("AA:BB:CC:DD:EE:FF", 185, 4);
    for i in 0..200u16 {
        let _ = conn.enqueue_write(&i.to_be_bytes());
    }
    assert!(conn.pending_write_count() <= 128);

    // Multi-peer isolation: Hub Alice <-> Bob (MTU 64) and Hub Alice <-> Carol (MTU 185)
    let mut alice = BleNode::new("Alice", 21);
    let mut bob = BleNode::new("Bob", 22);
    let mut carol = BleNode::new("Carol", 23);

    let (link_ab, link_ba) = connect_pair(&mut alice, &mut bob, 64);
    let (link_ac, link_ca) = connect_pair(&mut alice, &mut carol, 185);
    let mut now = 8000.0;

    // Establish Alice <-> Bob and Alice <-> Carol concurrently
    let init_b: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&bob.peer_id, "secret-for-bob-only", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    let init_c: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&carol.peer_id, "secret-for-carol-only", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();

    pump_two_nodes(
        &mut alice,
        &mut bob,
        &link_ab,
        &link_ba,
        init_b,
        vec![],
        &mut now,
    );
    pump_two_nodes(
        &mut alice,
        &mut carol,
        &link_ac,
        &link_ca,
        init_c,
        vec![],
        &mut now,
    );

    assert!(alice.engine.is_session_established(&bob.peer_id));
    assert!(alice.engine.is_session_established(&carol.peer_id));
    assert_eq!(
        bob.delivered_dms,
        vec![(alice.peer_id.clone(), "secret-for-bob-only".to_string())]
    );
    assert_eq!(
        carol.delivered_dms,
        vec![(alice.peer_id.clone(), "secret-for-carol-only".to_string())]
    );

    // Disconnect Bob ONLY -> Carol's established session MUST remain completely unaffected
    now += 1.0;
    alice.disconnect_link(&link_ab, now);
    bob.disconnect_link(&link_ba, now);
    assert!(!alice.engine.is_session_established(&bob.peer_id));
    assert!(alice.engine.is_session_established(&carol.peer_id));

    let carol_followup: Vec<Vec<u8>> = carol
        .engine
        .prepare_direct_message_internal(&alice.peer_id, "carol-still-alive", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();
    pump_two_nodes(
        &mut alice,
        &mut carol,
        &link_ac,
        &link_ca,
        vec![],
        carol_followup,
        &mut now,
    );
    assert_eq!(
        alice.delivered_dms,
        vec![(carol.peer_id.clone(), "carol-still-alive".to_string())]
    );
}

#[test]
fn scenario_16_tofu_pin_mismatch_blocks_mitm_before_emitting_m3_or_dms() {
    let mut alice = BleNode::new("Alice", 41);
    let mut mallory = BleNode::new("Mallory", 42);
    if alice.peer_id > mallory.peer_id {
        std::mem::swap(&mut alice, &mut mallory);
    }
    let (link_am, link_ma) = connect_pair(&mut alice, &mut mallory, 185);
    let now = 9000.0;

    // Alice has a DIFFERENT pinned TOFU fingerprint for mallory's peer_id (simulating MITM key substitution)
    let pinned_legit_fp = "a".repeat(64);
    alice
        .engine
        .seed_trusted_contact_internal(&mallory.peer_id, &pinned_legit_fp, true);

    let init_pkts: Vec<Vec<u8>> = alice
        .engine
        .prepare_direct_message_internal(&mallory.peer_id, "TOP_SECRET_MUST_NOT_LEAK", now)
        .unwrap()
        .into_iter()
        .map(|(_, w)| w)
        .collect();

    // Deliver M1 to Mallory -> Mallory returns M2 with Mallory's wrong static key
    let mut m2_wires = Vec::new();
    for w in &init_pkts {
        for pdu in alice.encode_for_ble_link(&link_am, w) {
            for (_, rw) in mallory.receive_att_pdu(&link_ma, &pdu, now) {
                m2_wires.push(rw);
            }
        }
    }
    assert!(!m2_wires.is_empty(), "Mallory must return M2");

    // Feed Mallory's M2 to Alice -> Alice MUST reject MITM and emit ZERO outbound packets (no M3, no DM!)
    let mut leaked_outbound = Vec::new();
    for w in &m2_wires {
        for pdu in mallory.encode_for_ble_link(&link_ma, w) {
            leaked_outbound.extend(alice.receive_att_pdu(&link_am, &pdu, now));
        }
    }
    assert!(
        leaked_outbound.is_empty(),
        "Initiator MUST NOT emit M3 or queued DMs when remote static key fails pinned TOFU verification"
    );
    assert!(!alice.engine.is_session_established(&mallory.peer_id));
    assert!(mallory.delivered_dms.is_empty());
}
