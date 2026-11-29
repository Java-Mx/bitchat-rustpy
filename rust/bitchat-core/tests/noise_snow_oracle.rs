//! Independent Noise_XX_25519_ChaChaPoly_SHA256 interoperability oracle using `snow`.
//!
//! `snow` is a strictly test-only dev-dependency (`[dev-dependencies]`) and is NEVER
//! compiled into BitChat production binaries or wheels. This suite verifies BitChat's
//! authoritative Rust Noise engine against an independent open-source Noise Protocol
//! Framework implementation across both initiator and responder roles, deterministic
//! byte-for-byte M1/M2/M3 progression, handshake hash, split cipher directions,
//! BitChat's 4-byte LE nonce-prefix transport envelope, and adversarial tamper/replay cases.

use std::sync::{Arc, Mutex};

use _bitchat_core::crypto::x25519_public_from_private_slice;
use _bitchat_core::noise::{
    HandshakeRole, NativeNoiseCipherState, NativeNoiseHandshakeState, NOISE_MAX_TRANSPORT_NONCE,
    NOISE_PROTOCOL_NAME,
};
use snow::params::{DHChoice, NoiseParams};
use snow::resolvers::{CryptoResolver, RingResolver};
use snow::types::{Cipher, Dh, Hash, Random};
use snow::Builder;
use x25519_dalek::{PublicKey as X25519PublicKey, StaticSecret as X25519StaticSecret};

/// Patched X25519 DH provider for `snow` backed by `x25519-dalek 3.0` (`curve25519-dalek 5.1.0`),
/// avoiding `snow`'s legacy `curve25519-dalek 4.1.3` default feature (RUSTSEC-2026-0620).
#[derive(Default)]
struct Dalek5Dh25519 {
    privkey: [u8; 32],
    pubkey: [u8; 32],
}

impl Dh for Dalek5Dh25519 {
    fn name(&self) -> &'static str {
        "25519"
    }

    fn pub_len(&self) -> usize {
        32
    }

    fn priv_len(&self) -> usize {
        32
    }

    fn set(&mut self, privkey: &[u8]) {
        self.privkey.copy_from_slice(&privkey[..32]);
        let secret = X25519StaticSecret::from(self.privkey);
        self.pubkey = X25519PublicKey::from(&secret).to_bytes();
    }

    fn generate(&mut self, rng: &mut dyn Random) -> Result<(), snow::Error> {
        let mut bytes = [0u8; 32];
        rng.try_fill_bytes(&mut bytes)?;
        self.set(&bytes);
        Ok(())
    }

    fn pubkey(&self) -> &[u8] {
        &self.pubkey
    }

    fn privkey(&self) -> &[u8] {
        &self.privkey
    }

    fn dh(&self, pubkey: &[u8], out: &mut [u8]) -> Result<(), snow::Error> {
        if pubkey.len() < 32 || out.len() < 32 {
            return Err(snow::Error::Dh);
        }
        let mut peer_arr = [0u8; 32];
        peer_arr.copy_from_slice(&pubkey[..32]);
        let secret = X25519StaticSecret::from(self.privkey);
        let shared = secret.diffie_hellman(&X25519PublicKey::from(peer_arr));
        out[..32].copy_from_slice(shared.as_bytes());
        Ok(())
    }
}

/// Deterministic RNG for `snow` so we can verify exact byte-for-byte M1/M2/M3
/// handshake equivalence using fixed test-only ephemeral keys.
struct FixedRandom {
    bytes: Arc<Mutex<Vec<u8>>>,
}

impl Random for FixedRandom {
    fn try_fill_bytes(&mut self, out: &mut [u8]) -> Result<(), snow::Error> {
        let mut guard = self.bytes.lock().expect("fixed random lock");
        assert!(
            guard.len() >= out.len(),
            "FixedRandom exhausted: requested {} bytes, remaining {}",
            out.len(),
            guard.len()
        );
        let rest = guard.split_off(out.len());
        out.copy_from_slice(&guard);
        *guard = rest;
        Ok(())
    }
}

struct FixedRandomResolver {
    inner: RingResolver,
    bytes: Arc<Mutex<Vec<u8>>>,
}

impl FixedRandomResolver {
    fn new(seed_bytes: Vec<u8>) -> Self {
        Self {
            inner: RingResolver,
            bytes: Arc::new(Mutex::new(seed_bytes)),
        }
    }
}

impl CryptoResolver for FixedRandomResolver {
    fn resolve_rng(&self) -> Option<Box<dyn Random>> {
        Some(Box::new(FixedRandom {
            bytes: Arc::clone(&self.bytes),
        }))
    }

    fn resolve_dh(&self, choice: &DHChoice) -> Option<Box<dyn Dh>> {
        match choice {
            DHChoice::Curve25519 => Some(Box::new(Dalek5Dh25519::default())),
            _ => self.inner.resolve_dh(choice),
        }
    }

    fn resolve_hash(&self, choice: &snow::params::HashChoice) -> Option<Box<dyn Hash>> {
        self.inner.resolve_hash(choice)
    }

    fn resolve_cipher(&self, choice: &snow::params::CipherChoice) -> Option<Box<dyn Cipher>> {
        self.inner.resolve_cipher(choice)
    }
}

fn snow_params() -> NoiseParams {
    NOISE_PROTOCOL_NAME
        .parse()
        .expect("valid Noise_XX_25519_ChaChaPoly_SHA256 params")
}

/// Deterministic test-only keys (NEVER production keys).
const ALICE_STATIC_PRIV: [u8; 32] = [
    0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff, 0x01,
    0x12, 0x23, 0x34, 0x45, 0x56, 0x67, 0x78, 0x89, 0x9a, 0xab, 0xbc, 0xcd, 0xde, 0xef, 0xf0, 0x02,
];
const BOB_STATIC_PRIV: [u8; 32] = [
    0xa1, 0xb2, 0xc3, 0xd4, 0xe5, 0xf6, 0x07, 0x18, 0x29, 0x3a, 0x4b, 0x5c, 0x6d, 0x7e, 0x8f, 0x90,
    0x0a, 0x1b, 0x2c, 0x3d, 0x4e, 0x5f, 0x60, 0x71, 0x82, 0x93, 0xa4, 0xb5, 0xc6, 0xd7, 0xe8, 0xf9,
];
const ALICE_EPH_PRIV: [u8; 32] = [
    0x31, 0x41, 0x59, 0x26, 0x53, 0x58, 0x97, 0x93, 0x23, 0x84, 0x62, 0x64, 0x33, 0x83, 0x27, 0x95,
    0x02, 0x88, 0x41, 0x97, 0x16, 0x93, 0x99, 0x37, 0x51, 0x05, 0x82, 0x09, 0x74, 0x94, 0x45, 0x92,
];
const BOB_EPH_PRIV: [u8; 32] = [
    0x27, 0x18, 0x28, 0x18, 0x28, 0x45, 0x90, 0x45, 0x23, 0x53, 0x60, 0x28, 0x74, 0x71, 0x35, 0x26,
    0x62, 0x49, 0x77, 0x57, 0x24, 0x70, 0x93, 0x69, 0x99, 0x59, 0x57, 0x49, 0x66, 0x96, 0x76, 0x27,
];

/// Wrap a raw `snow` transport ciphertext with BitChat's 4-byte little-endian nonce prefix.
fn snow_ct_to_bitchat_wire(nonce: u64, snow_ct: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(4 + snow_ct.len());
    out.extend_from_slice(&(nonce as u32).to_le_bytes());
    out.extend_from_slice(snow_ct);
    out
}

/// Unwrap BitChat's 4-byte LE nonce prefix into `(nonce_u64, raw_aead_ciphertext)`.
fn bitchat_wire_to_snow_ct(wire: &[u8]) -> (u64, &[u8]) {
    assert!(wire.len() >= 4 + 16, "BitChat wire ciphertext too short");
    let nonce = u32::from_le_bytes([wire[0], wire[1], wire[2], wire[3]]) as u64;
    (nonce, &wire[4..])
}

#[test]
fn test_bitchat_initiator_vs_snow_responder_full_handshake_and_transport() {
    let alice_static_pub = x25519_public_from_private_slice(&ALICE_STATIC_PRIV).unwrap();
    let bob_static_pub = x25519_public_from_private_slice(&BOB_STATIC_PRIV).unwrap();

    let mut bc_init = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Initiator,
        &ALICE_STATIC_PRIV,
        None,
        Some(&ALICE_EPH_PRIV),
    )
    .unwrap();

    let mut snow_resp = Builder::with_resolver(
        snow_params(),
        Box::new(FixedRandomResolver::new(BOB_EPH_PRIV.to_vec())),
    )
    .local_private_key(&BOB_STATIC_PRIV)
    .unwrap()
    .prologue(b"")
    .unwrap()
    .build_responder()
    .unwrap();

    // M1: BitChat Initiator -> snow Responder (e)
    let m1 = bc_init.write_message_internal(b"").unwrap();
    assert_eq!(m1.len(), 32);
    let mut buf = vec![0u8; 1024];
    let n1 = snow_resp.read_message(&m1, &mut buf).unwrap();
    assert_eq!(n1, 0);

    // M2: snow Responder -> BitChat Initiator (e, ee, s, es)
    let n2 = snow_resp.write_message(b"", &mut buf).unwrap();
    let m2 = buf[..n2].to_vec();
    assert_eq!(m2.len(), 96);
    let p2 = bc_init.read_message_internal(&m2).unwrap();
    assert!(p2.is_empty());

    // M3: BitChat Initiator -> snow Responder (s, se + empty payload = 48 + 16 = 64 bytes)
    let m3 = bc_init.write_message_internal(b"").unwrap();
    assert_eq!(m3.len(), 64);
    let n3 = snow_resp.read_message(&m3, &mut buf).unwrap();
    assert_eq!(n3, 0);

    // Verify handshake completion, static keys, and exact 32-byte handshake hash
    assert!(bc_init.is_complete_internal());
    assert!(snow_resp.is_handshake_finished());
    assert_eq!(
        bc_init.get_remote_static_public_key().as_deref(),
        Some(bob_static_pub.as_slice())
    );
    assert_eq!(
        snow_resp.get_remote_static(),
        Some(alice_static_pub.as_slice())
    );
    assert_eq!(
        bc_init.get_handshake_hash().as_slice(),
        snow_resp.get_handshake_hash()
    );

    // Split into transport ciphers
    let (mut bc_send, mut bc_recv) = bc_init.get_transport_ciphers_internal().unwrap();
    let snow_transport = snow_resp.into_stateless_transport_mode().unwrap();

    // BitChat Initiator -> snow Responder (multiple BitChat DM payloads including [0x04] prefix)
    let messages: &[&[u8]] = &[
        b"\x04Hello snow responder from BitChat Rust core!",
        b"\x04Second encrypted DM verifying nonce counter = 1",
        b"\x04Third encrypted DM with UTF-8: \xf0\x9f\x94\x92",
    ];
    for (expected_nonce, plaintext) in messages.iter().enumerate() {
        let bc_wire = bc_send.encrypt_internal(plaintext, b"").unwrap();
        let (wire_nonce, raw_ct) = bitchat_wire_to_snow_ct(&bc_wire);
        assert_eq!(wire_nonce, expected_nonce as u64);

        let pt_len = snow_transport
            .read_message(wire_nonce, raw_ct, &mut buf)
            .unwrap();
        assert_eq!(&buf[..pt_len], *plaintext);
    }

    // snow Responder -> BitChat Initiator (explicit nonce mapping, including nonce 0 and out-of-order)
    for (nonce, reply) in [
        (0u64, &b"\x04Reply at nonce 0 from snow!"[..]),
        (2u64, &b"\x04Out-of-order reply at nonce 2!"[..]),
        (1u64, &b"\x04Delayed reply at nonce 1!"[..]),
    ] {
        let ct_len = snow_transport
            .write_message(nonce, reply, &mut buf)
            .unwrap();
        let wire = snow_ct_to_bitchat_wire(nonce, &buf[..ct_len]);
        let decrypted = bc_recv.decrypt_internal(&wire, b"").unwrap();
        assert_eq!(decrypted.as_slice(), reply);
    }
}

#[test]
fn test_snow_initiator_vs_bitchat_responder_full_handshake_and_transport() {
    let alice_static_pub = x25519_public_from_private_slice(&ALICE_STATIC_PRIV).unwrap();
    let bob_static_pub = x25519_public_from_private_slice(&BOB_STATIC_PRIV).unwrap();

    let mut snow_init = Builder::with_resolver(
        snow_params(),
        Box::new(FixedRandomResolver::new(ALICE_EPH_PRIV.to_vec())),
    )
    .local_private_key(&ALICE_STATIC_PRIV)
    .unwrap()
    .prologue(b"")
    .unwrap()
    .build_initiator()
    .unwrap();

    let mut bc_resp = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Responder,
        &BOB_STATIC_PRIV,
        None,
        Some(&BOB_EPH_PRIV),
    )
    .unwrap();

    let mut buf = vec![0u8; 1024];

    // M1: snow Initiator -> BitChat Responder
    let n1 = snow_init.write_message(b"", &mut buf).unwrap();
    let m1 = buf[..n1].to_vec();
    let p1 = bc_resp.read_message_internal(&m1).unwrap();
    assert!(p1.is_empty());

    // M2: BitChat Responder -> snow Initiator
    let m2 = bc_resp.write_message_internal(b"").unwrap();
    let n2 = snow_init.read_message(&m2, &mut buf).unwrap();
    assert_eq!(n2, 0);

    // M3: snow Initiator -> BitChat Responder
    let n3 = snow_init.write_message(b"", &mut buf).unwrap();
    let m3 = buf[..n3].to_vec();
    let p3 = bc_resp.read_message_internal(&m3).unwrap();
    assert!(p3.is_empty());

    assert!(bc_resp.is_complete_internal());
    assert!(snow_init.is_handshake_finished());
    assert_eq!(
        bc_resp.get_remote_static_public_key().as_deref(),
        Some(alice_static_pub.as_slice())
    );
    assert_eq!(
        snow_init.get_remote_static(),
        Some(bob_static_pub.as_slice())
    );
    assert_eq!(
        bc_resp.get_handshake_hash().as_slice(),
        snow_init.get_handshake_hash()
    );

    let (mut bc_send, mut bc_recv) = bc_resp.get_transport_ciphers_internal().unwrap();
    let snow_transport = snow_init.into_stateless_transport_mode().unwrap();

    // snow Initiator -> BitChat Responder
    let pt_init = b"\x04snow initiator DM to BitChat responder";
    let ct_len = snow_transport.write_message(0, pt_init, &mut buf).unwrap();
    let wire_init = snow_ct_to_bitchat_wire(0, &buf[..ct_len]);
    assert_eq!(
        bc_recv
            .decrypt_internal(&wire_init, b"")
            .unwrap()
            .as_slice(),
        pt_init
    );

    // BitChat Responder -> snow Initiator
    let pt_resp = b"\x04BitChat responder DM to snow initiator";
    let wire_resp = bc_send.encrypt_internal(pt_resp, b"").unwrap();
    let (nonce, raw_ct) = bitchat_wire_to_snow_ct(&wire_resp);
    assert_eq!(nonce, 0);
    let dec_len = snow_transport
        .read_message(nonce, raw_ct, &mut buf)
        .unwrap();
    assert_eq!(&buf[..dec_len], pt_resp);
}

#[test]
fn test_byte_for_byte_m1_m2_m3_equivalence_between_bitchat_and_snow() {
    // Run BitChat <-> BitChat and snow <-> snow with identical deterministic keys,
    // and assert every single handshake message byte and handshake hash are 100% identical.
    let mut bc_i = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Initiator,
        &ALICE_STATIC_PRIV,
        None,
        Some(&ALICE_EPH_PRIV),
    )
    .unwrap();
    let mut bc_r = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Responder,
        &BOB_STATIC_PRIV,
        None,
        Some(&BOB_EPH_PRIV),
    )
    .unwrap();

    let mut sn_i = Builder::with_resolver(
        snow_params(),
        Box::new(FixedRandomResolver::new(ALICE_EPH_PRIV.to_vec())),
    )
    .local_private_key(&ALICE_STATIC_PRIV)
    .unwrap()
    .prologue(b"")
    .unwrap()
    .build_initiator()
    .unwrap();
    let mut sn_r = Builder::with_resolver(
        snow_params(),
        Box::new(FixedRandomResolver::new(BOB_EPH_PRIV.to_vec())),
    )
    .local_private_key(&BOB_STATIC_PRIV)
    .unwrap()
    .prologue(b"")
    .unwrap()
    .build_responder()
    .unwrap();

    let mut buf = vec![0u8; 1024];

    let bc_m1 = bc_i.write_message_internal(b"").unwrap();
    let sn_m1_len = sn_i.write_message(b"", &mut buf).unwrap();
    let sn_m1 = buf[..sn_m1_len].to_vec();
    assert_eq!(bc_m1, sn_m1, "M1 must be byte-for-byte identical to snow");

    bc_r.read_message_internal(&bc_m1).unwrap();
    sn_r.read_message(&sn_m1, &mut buf).unwrap();

    let bc_m2 = bc_r.write_message_internal(b"").unwrap();
    let sn_m2_len = sn_r.write_message(b"", &mut buf).unwrap();
    let sn_m2 = buf[..sn_m2_len].to_vec();
    assert_eq!(bc_m2, sn_m2, "M2 must be byte-for-byte identical to snow");

    bc_i.read_message_internal(&bc_m2).unwrap();
    sn_i.read_message(&sn_m2, &mut buf).unwrap();

    let bc_m3 = bc_i.write_message_internal(b"").unwrap();
    let sn_m3_len = sn_i.write_message(b"", &mut buf).unwrap();
    let sn_m3 = buf[..sn_m3_len].to_vec();
    assert_eq!(bc_m3, sn_m3, "M3 must be byte-for-byte identical to snow");

    bc_r.read_message_internal(&bc_m3).unwrap();
    sn_r.read_message(&sn_m3, &mut buf).unwrap();

    assert_eq!(
        bc_i.get_handshake_hash().as_slice(),
        sn_i.get_handshake_hash()
    );
    assert_eq!(
        bc_r.get_handshake_hash().as_slice(),
        sn_r.get_handshake_hash()
    );
    assert_eq!(bc_i.get_handshake_hash(), bc_r.get_handshake_hash());
}

#[test]
fn test_snow_oracle_rejects_tamper_reorder_invalid_and_replay() {
    let mut bc_init = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Initiator,
        &ALICE_STATIC_PRIV,
        None,
        Some(&ALICE_EPH_PRIV),
    )
    .unwrap();
    let mut snow_resp = Builder::with_resolver(
        snow_params(),
        Box::new(FixedRandomResolver::new(BOB_EPH_PRIV.to_vec())),
    )
    .local_private_key(&BOB_STATIC_PRIV)
    .unwrap()
    .prologue(b"")
    .unwrap()
    .build_responder()
    .unwrap();

    let mut buf = vec![0u8; 1024];
    let m1 = bc_init.write_message_internal(b"").unwrap();

    // 1. Reordered handshake: sending M1 when initiator expects M2 fails closed
    assert!(bc_init.read_message_internal(&m1).is_err());

    // 2. Invalid/truncated M2 rejected
    assert!(bc_init.read_message_internal(&[0x42u8; 10]).is_err());

    // Valid M1 -> M2 -> tampered M2 rejected on fresh initiator
    snow_resp.read_message(&m1, &mut buf).unwrap();
    let n2 = snow_resp.write_message(b"", &mut buf).unwrap();
    let m2 = buf[..n2].to_vec();
    let mut tampered_m2 = m2.clone();
    tampered_m2[n2 - 1] ^= 0x01;
    {
        let mut bc_init_tamper = NativeNoiseHandshakeState::new_internal(
            HandshakeRole::Initiator,
            &ALICE_STATIC_PRIV,
            None,
            Some(&ALICE_EPH_PRIV),
        )
        .unwrap();
        let _ = bc_init_tamper.write_message_internal(b"").unwrap();
        assert!(
            bc_init_tamper.read_message_internal(&tampered_m2).is_err(),
            "BitChat must reject tampered M2 from snow"
        );
    }

    // Complete clean handshake
    let mut bc_init_ok = NativeNoiseHandshakeState::new_internal(
        HandshakeRole::Initiator,
        &ALICE_STATIC_PRIV,
        None,
        Some(&ALICE_EPH_PRIV),
    )
    .unwrap();
    let _ = bc_init_ok.write_message_internal(b"").unwrap();
    bc_init_ok.read_message_internal(&m2).unwrap();
    let m3 = bc_init_ok.write_message_internal(b"").unwrap();

    // 3. Tampered M3 rejected by snow
    let mut tampered_m3 = m3.clone();
    tampered_m3[0] ^= 0x80;
    {
        let mut snow_resp_check = Builder::with_resolver(
            snow_params(),
            Box::new(FixedRandomResolver::new(BOB_EPH_PRIV.to_vec())),
        )
        .local_private_key(&BOB_STATIC_PRIV)
        .unwrap()
        .prologue(b"")
        .unwrap()
        .build_responder()
        .unwrap();
        snow_resp_check.read_message(&m1, &mut buf).unwrap();
        let _ = snow_resp_check.write_message(b"", &mut buf).unwrap();
        assert!(
            snow_resp_check
                .read_message(&tampered_m3, &mut buf)
                .is_err(),
            "snow must reject tampered M3"
        );
    }

    snow_resp.read_message(&m3, &mut buf).unwrap();
    let (mut bc_send, mut bc_recv) = bc_init_ok.get_transport_ciphers_internal().unwrap();
    let snow_transport = snow_resp.into_stateless_transport_mode().unwrap();

    // 4. Transport replay rejection (including nonce 0)
    let ct_len = snow_transport
        .write_message(0, b"nonce-zero-payload", &mut buf)
        .unwrap();
    let wire_nonce0 = snow_ct_to_bitchat_wire(0, &buf[..ct_len]);
    assert_eq!(
        bc_recv.decrypt_internal(&wire_nonce0, b"").unwrap(),
        b"nonce-zero-payload"
    );
    assert!(
        bc_recv.decrypt_internal(&wire_nonce0, b"").is_err(),
        "BitChat MUST reject replayed nonce-0 ciphertext"
    );

    // 5. Tampered transport ciphertext tag rejected by BitChat and snow
    let mut tampered_wire = wire_nonce0.clone();
    tampered_wire[0] = 1; // nonce 1 with nonce 0 ciphertext
    assert!(bc_recv.decrypt_internal(&tampered_wire, b"").is_err());

    let bc_wire = bc_send.encrypt_internal(b"secret dm", b"").unwrap();
    let (nonce, raw_ct) = bitchat_wire_to_snow_ct(&bc_wire);
    let mut bad_ct = raw_ct.to_vec();
    let last = bad_ct.len() - 1;
    bad_ct[last] ^= 0xff;
    assert!(snow_transport
        .read_message(nonce, &bad_ct, &mut buf)
        .is_err());

    // 6. Nonce exhaustion guard at u32::MAX
    let mut exhausted = NativeNoiseCipherState::new_internal(Some([0x55u8; 32]), true);
    exhausted.set_nonce(NOISE_MAX_TRANSPORT_NONCE);
    assert!(exhausted.is_nonce_exhausted_internal());
    assert!(exhausted.encrypt_internal(b"too late", b"").is_err());
}
