//! Reproducible release-mode benchmark harness for BitChat v0.7.0 (Rust-only).
//!
//! Run with:
//!   cargo run --release -p bitchat-core --example bench_v070
//!
//! Outputs structured JSON to stdout containing real single-machine measurements
//! across protocol encoding/decoding, Noise XX handshake, ChaCha20-Poly1305 AEAD,
//! BLE fragmentation/reassembly, SHA-256 LRU deduplication, single-pass mesh
//! routing, TCP stream framing, full inbound encrypted DM pipeline, and real
//! loopback LAN unicast & broadcast throughput.

use std::hint::black_box;
use std::time::{Duration, Instant};

use _bitchat_core::crypto::{sha256_hex, x25519_public_from_private_slice};
use _bitchat_core::engine::NativeProtocolEngine;
use _bitchat_core::fragmentation::{fragment_wire_packet_for_ble, NativeFragmentReassembler};
use _bitchat_core::framing::{encode_frame_vec, NativeStreamFramer, MAX_FRAME_SIZE};
use _bitchat_core::lan::{NativeLanTransportManager, DEFAULT_MAX_CONNECTIONS};
use _bitchat_core::mesh::{compute_packet_id_bytes, NativeMeshRouter, NativePacketDeduplicator};
use _bitchat_core::noise::{HandshakeRole, NativeNoiseHandshakeState};
use _bitchat_core::protocol::{decode_packet_slice, encode_packet_bytes, PROTOCOL_VERSION};
use serde_json::json;

fn bench_micros<F: FnMut()>(warmup: usize, iters: usize, mut f: F) -> (f64, f64) {
    for _ in 0..warmup {
        f();
    }
    let start = Instant::now();
    for _ in 0..iters {
        f();
    }
    let elapsed = start.elapsed().as_secs_f64();
    let us_per_op = (elapsed * 1_000_000.0) / (iters as f64);
    let ops_per_sec = (iters as f64) / elapsed;
    (us_per_op, ops_per_sec)
}

fn main() {
    let sender_id = [0x11u8, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];
    let recipient_id = [0xAAu8, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF, 0x00, 0x11];
    let payload_256 = vec![0x42u8; 256];
    let payload_220 = vec![0x5Au8; 220];

    // 1. Protocol Packet Encode (256 B)
    let (encode_us, encode_ops) = bench_micros(500, 20_000, || {
        let pkt = encode_packet_bytes(
            PROTOCOL_VERSION as i64,
            0x04,
            7,
            1_735_000_000_000,
            0,
            &sender_id,
            None,
            &payload_256,
            None,
            true,
        )
        .unwrap();
        black_box(pkt);
    });

    // 2. Protocol Packet Decode (256 B)
    let sample_pkt = encode_packet_bytes(
        PROTOCOL_VERSION as i64,
        0x04,
        7,
        1_735_000_000_000,
        0,
        &sender_id,
        None,
        &payload_256,
        None,
        true,
    )
    .unwrap();
    let (decode_us, decode_ops) = bench_micros(500, 20_000, || {
        let dec = decode_packet_slice(black_box(&sample_pkt)).unwrap();
        black_box(dec);
    });

    // 3. Noise XX Full 3-Message Handshake
    let alice_priv = [0x11u8; 32];
    let bob_priv = [0x22u8; 32];
    let (handshake_us, handshake_ops) = bench_micros(50, 1_000, || {
        let mut init = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Initiator,
            &alice_priv,
            None,
            None,
        )
        .unwrap();
        let mut resp = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Responder,
            &bob_priv,
            None,
            None,
        )
        .unwrap();
        let m1 = init.write_message_internal(b"").unwrap();
        resp.read_message_internal(&m1).unwrap();
        let m2 = resp.write_message_internal(b"").unwrap();
        init.read_message_internal(&m2).unwrap();
        let m3 = init.write_message_internal(b"").unwrap();
        resp.read_message_internal(&m3).unwrap();
        black_box(init.is_complete_internal() && resp.is_complete_internal());
    });

    // 4. Noise AEAD Transport Encrypt + Decrypt (220 B)
    let mut init =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Initiator, &alice_priv, None, None)
            .unwrap();
    let mut resp =
        NativeNoiseHandshakeState::new_internal(HandshakeRole::Responder, &bob_priv, None, None)
            .unwrap();
    let m1 = init.write_message_internal(b"").unwrap();
    resp.read_message_internal(&m1).unwrap();
    let m2 = resp.write_message_internal(b"").unwrap();
    init.read_message_internal(&m2).unwrap();
    let m3 = init.write_message_internal(b"").unwrap();
    resp.read_message_internal(&m3).unwrap();
    let (mut i_send, _i_recv) = init.get_transport_ciphers_internal().unwrap();
    let (_r_send, mut r_recv) = resp.get_transport_ciphers_internal().unwrap();
    let (aead_us, aead_ops) = bench_micros(500, 20_000, || {
        let ct = i_send
            .encrypt_internal(black_box(&payload_220), b"")
            .unwrap();
        let pt = r_recv.decrypt_internal(black_box(&ct), b"").unwrap();
        black_box(pt);
    });
    let aead_mb_s = (aead_ops * 220.0) / (1024.0 * 1024.0);

    // 5. BLE Fragmentation + Reassembly (2 KB payload, ATT MTU 247 -> 244 B write)
    let large_payload = vec![0x77u8; 2048];
    let large_wire = encode_packet_bytes(
        PROTOCOL_VERSION as i64,
        0x04,
        7,
        1_735_000_000_000,
        0,
        &sender_id,
        None,
        &large_payload,
        None,
        false,
    )
    .unwrap();
    let mut reassembler = NativeFragmentReassembler::new(100, 1000, 150_000);
    let (frag_us, frag_ops) = bench_micros(200, 5_000, || {
        let frags = fragment_wire_packet_for_ble(black_box(&large_wire), 244).unwrap();
        let mut done = None;
        for f in &frags {
            let dec = decode_packet_slice(f).unwrap();
            done = reassembler
                .add_fragment_internal(dec.1, &dec.5, &dec.7)
                .unwrap();
        }
        black_box(done);
    });

    // 6. Deduplication (SHA-256 LRU)
    let mut dedup = NativePacketDeduplicator::new(10_000, 300.0).unwrap();
    let mut seq = 0u64;
    let (dedup_us, dedup_ops) = bench_micros(500, 20_000, || {
        seq += 1;
        let id = compute_packet_id_bytes(&sender_id, seq, 0x04, None, &payload_256);
        let dup = dedup.check_and_record_id(id, 1000.0 + (seq as f64) * 0.001);
        black_box(dup);
    });

    // 7. Mesh Routing Evaluation (single-pass NativeMeshRouter)
    let mut router =
        NativeMeshRouter::new(&recipient_id, 7, 10_000, 1000, 300.0, 20_000, 300.0).unwrap();
    let mut rseq = 0u64;
    let (route_us, route_ops) = bench_micros(500, 20_000, || {
        rseq += 1;
        let res = router.evaluate_incoming_raw(
            &sender_id,
            None,
            0x04,
            5,
            rseq,
            &payload_256,
            Some("10.0.0.2:41235"),
            1000.0 + (rseq as f64) * 0.0001,
            None,
            None,
        );
        black_box(res);
    });

    // 8. LAN TCP StreamFramer (20 × 256 B frames per batch)
    let mut batch_bytes = Vec::new();
    for _ in 0..20 {
        batch_bytes.extend_from_slice(&encode_frame_vec(&payload_256, MAX_FRAME_SIZE).unwrap());
    }
    let mut framer = NativeStreamFramer::new(MAX_FRAME_SIZE);
    let (framer_batch_us, framer_batches_sec) = bench_micros(500, 20_000, || {
        let frames = framer.feed_vec(black_box(&batch_bytes)).unwrap();
        black_box(frames);
    });
    let framer_frames_sec = framer_batches_sec * 20.0;

    // 9. Full Inbound Encrypted DM Pipeline (`NativeProtocolEngine::process_inbound_frame_internal`)
    let alice_pub = x25519_public_from_private_slice(&alice_priv).unwrap();
    let bob_pub = x25519_public_from_private_slice(&bob_priv).unwrap();
    let alice_pid = sha256_hex(&alice_pub)[..16].to_string();
    let bob_pid = sha256_hex(&bob_pub)[..16].to_string();
    let mut alice_eng =
        NativeProtocolEngine::new(&alice_priv, &alice_pid, "Alice", "lan", 7, 100_000, true)
            .unwrap();
    let mut bob_eng =
        NativeProtocolEngine::new(&bob_priv, &bob_pid, "Bob", "lan", 7, 100_000, true).unwrap();

    // Complete Noise XX handshake between alice_eng and bob_eng
    let mut q_ab = alice_eng
        .prepare_direct_message_internal(&bob_pid, "init", 1.0)
        .unwrap();
    let mut q_ba = Vec::new();
    for step in 0..8 {
        let t = 1.0 + (step as f64) * 0.05;
        for (_, pkt) in std::mem::take(&mut q_ab) {
            let res = bob_eng
                .process_inbound_frame_internal(&pkt, Some("127.0.0.1:1"), t)
                .unwrap();
            q_ba.extend(res.outbound_packets);
        }
        for (_, pkt) in std::mem::take(&mut q_ba) {
            let res = alice_eng
                .process_inbound_frame_internal(&pkt, Some("127.0.0.1:2"), t)
                .unwrap();
            q_ab.extend(res.outbound_packets);
        }
    }
    assert_eq!(
        alice_eng.get_session_state(&bob_pid).as_deref(),
        Some("established")
    );
    assert_eq!(
        bob_eng.get_session_state(&alice_pid).as_deref(),
        Some("established")
    );

    // Pre-generate 2,000 encrypted DM wire frames so we measure pure inbound processing
    let dm_text = "x".repeat(220);
    let dm_iters = 2_000usize;
    let mut dm_frames = Vec::with_capacity(dm_iters);
    for i in 0..dm_iters {
        let pkts = alice_eng
            .prepare_direct_message_internal(&bob_pid, &dm_text, 10.0 + (i as f64) * 0.001)
            .unwrap();
        dm_frames.push(pkts.into_iter().next().unwrap().1);
    }
    let dm_start = Instant::now();
    let mut dm_delivered = 0usize;
    for (i, frame) in dm_frames.iter().enumerate() {
        let res = bob_eng
            .process_inbound_frame_internal(frame, Some("127.0.0.1:1"), 20.0 + (i as f64) * 0.001)
            .unwrap();
        if res.delivered_message.is_some() {
            dm_delivered += 1;
        }
    }
    let dm_elapsed = dm_start.elapsed().as_secs_f64();
    assert_eq!(dm_delivered, dm_iters);
    let dm_pipeline_us = (dm_elapsed * 1_000_000.0) / (dm_iters as f64);
    let dm_pipeline_ops = (dm_iters as f64) / dm_elapsed;

    // 10. Real Loopback LAN Unicast Throughput (2 NativeLanTransportManager instances over TCP)
    let lan_a = NativeLanTransportManager::new(
        "1111111111111111",
        "BenchA",
        0,
        0,
        "127.0.0.1",
        DEFAULT_MAX_CONNECTIONS,
        60.0,
        true,
        true,
        "bencha",
    );
    let lan_b = NativeLanTransportManager::new(
        "2222222222222222",
        "BenchB",
        0,
        0,
        "127.0.0.1",
        DEFAULT_MAX_CONNECTIONS,
        60.0,
        true,
        true,
        "benchb",
    );
    let (_a_tcp, _) = lan_a.start_sync().unwrap();
    let (b_tcp, _) = lan_b.start_sync().unwrap();
    let b_addr = format!("127.0.0.1:{b_tcp}");
    let conn_addr = lan_a.connect_peer_sync(&b_addr, 3000).unwrap();

    // Wait for accept
    let deadline = Instant::now() + Duration::from_secs(2);
    while Instant::now() < deadline && lan_b.connected_peers().is_empty() {
        std::thread::sleep(Duration::from_millis(5));
    }
    let _ = lan_a.drain_events_rust(128);
    let _ = lan_b.drain_events_rust(128);

    let unicast_count = 1_000usize;
    let uni_start = Instant::now();
    for _ in 0..unicast_count {
        lan_a.send_payload_sync(&conn_addr, &payload_256).unwrap();
    }
    let mut uni_received = 0usize;
    let deadline = Instant::now() + Duration::from_secs(10);
    while uni_received < unicast_count && Instant::now() < deadline {
        let evs = lan_b.drain_events_rust(256);
        let mut got = 0usize;
        for ev in evs {
            if ev.event_type == "message_received" {
                uni_received += 1;
                got += 1;
            }
        }
        if got == 0 {
            std::thread::sleep(Duration::from_micros(200));
        }
    }
    let uni_elapsed = uni_start.elapsed().as_secs_f64();
    let uni_frames_sec = (uni_received as f64) / uni_elapsed;
    let uni_mb_s = ((uni_received * 256) as f64 / (1024.0 * 1024.0)) / uni_elapsed;

    // 11. Real Loopback LAN Broadcast Throughput (1 sender -> 2 connected peers)
    let lan_c = NativeLanTransportManager::new(
        "3333333333333333",
        "BenchC",
        0,
        0,
        "127.0.0.1",
        DEFAULT_MAX_CONNECTIONS,
        60.0,
        true,
        true,
        "benchc",
    );
    let (c_tcp, _) = lan_c.start_sync().unwrap();
    let c_addr = format!("127.0.0.1:{c_tcp}");
    let _ = lan_a.connect_peer_sync(&c_addr, 3000).unwrap();
    let deadline = Instant::now() + Duration::from_secs(2);
    while Instant::now() < deadline && lan_c.connected_peers().is_empty() {
        std::thread::sleep(Duration::from_millis(5));
    }
    let _ = lan_b.drain_events_rust(128);
    let _ = lan_c.drain_events_rust(128);

    let bcast_count = 500usize;
    let bcast_start = Instant::now();
    let mut bcast_sent_total = 0usize;
    let mut rx_b = 0usize;
    let mut rx_c = 0usize;
    for _ in 0..bcast_count {
        let sent = lan_a.broadcast_payload_sync(&payload_256, None).unwrap();
        bcast_sent_total += sent;
        // Drain receivers continuously so bounded per-connection queues (cap 64) never overflow
        for ev in lan_b.drain_events_rust(256) {
            if ev.event_type == "message_received" {
                rx_b += 1;
            }
        }
        for ev in lan_c.drain_events_rust(256) {
            if ev.event_type == "message_received" {
                rx_c += 1;
            }
        }
        if sent < 2 {
            std::thread::sleep(Duration::from_micros(250));
        }
    }
    let deadline = Instant::now() + Duration::from_secs(10);
    while (rx_b + rx_c) < bcast_sent_total && Instant::now() < deadline {
        let mut got = 0usize;
        for ev in lan_b.drain_events_rust(256) {
            if ev.event_type == "message_received" {
                rx_b += 1;
                got += 1;
            }
        }
        for ev in lan_c.drain_events_rust(256) {
            if ev.event_type == "message_received" {
                rx_c += 1;
                got += 1;
            }
        }
        if got == 0 {
            std::thread::sleep(Duration::from_micros(200));
        }
    }
    let bcast_elapsed = bcast_start.elapsed().as_secs_f64();
    let total_bcast_rx = rx_b + rx_c;
    let bcast_deliveries_sec = (total_bcast_rx as f64) / bcast_elapsed;
    let bcast_mb_s = ((total_bcast_rx * 256) as f64 / (1024.0 * 1024.0)) / bcast_elapsed;

    lan_a.stop_sync();
    lan_b.stop_sync();
    lan_c.stop_sync();

    let output = json!({
        "crate_version": _bitchat_core::core_version(),
        "os": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "build_profile": if cfg!(debug_assertions) { "debug" } else { "release" },
        "benchmarks": {
            "packet_encode_256b": {
                "us_per_op": encode_us,
                "ops_per_sec": encode_ops,
                "iterations": 20000
            },
            "packet_decode_256b": {
                "us_per_op": decode_us,
                "ops_per_sec": decode_ops,
                "iterations": 20000
            },
            "noise_xx_handshake": {
                "us_per_op": handshake_us,
                "ops_per_sec": handshake_ops,
                "iterations": 1000
            },
            "noise_aead_roundtrip_220b": {
                "us_per_op": aead_us,
                "ops_per_sec": aead_ops,
                "mb_per_sec": aead_mb_s,
                "iterations": 20000
            },
            "ble_fragment_reassemble_2kb": {
                "us_per_op": frag_us,
                "ops_per_sec": frag_ops,
                "iterations": 5000
            },
            "dedup_sha256_lru": {
                "us_per_op": dedup_us,
                "ops_per_sec": dedup_ops,
                "iterations": 20000
            },
            "mesh_route_eval": {
                "us_per_op": route_us,
                "ops_per_sec": route_ops,
                "iterations": 20000
            },
            "lan_tcp_framer_20x256b": {
                "us_per_batch": framer_batch_us,
                "batches_per_sec": framer_batches_sec,
                "frames_per_sec": framer_frames_sec,
                "iterations": 20000
            },
            "inbound_dm_pipeline_220b": {
                "us_per_msg": dm_pipeline_us,
                "msgs_per_sec": dm_pipeline_ops,
                "iterations": dm_iters
            },
            "lan_loopback_unicast_256b": {
                "frames_received": uni_received,
                "frames_sent": unicast_count,
                "elapsed_secs": uni_elapsed,
                "frames_per_sec": uni_frames_sec,
                "mb_per_sec": uni_mb_s
            },
            "lan_loopback_broadcast_2peers_256b": {
                "deliveries_received": total_bcast_rx,
                "deliveries_expected": bcast_sent_total,
                "elapsed_secs": bcast_elapsed,
                "deliveries_per_sec": bcast_deliveries_sec,
                "mb_per_sec": bcast_mb_s
            }
        }
    });
    println!("{}", serde_json::to_string_pretty(&output).unwrap());
}
