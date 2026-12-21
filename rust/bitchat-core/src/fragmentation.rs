//! Packet fragmentation and stateful LRU fragment reassembly engine.

use std::collections::{HashMap, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

#[cfg(feature = "python")]
use pyo3::prelude::*;
#[cfg(feature = "python")]
use pyo3::types::PyBytes;
use rand::RngCore;

use crate::errors::CoreError;
use crate::protocol::{
    decode_packet_slice, encode_packet_bytes, is_valid_message_type, FIXED_HEADER_SIZE,
    FLAG_HAS_RECIPIENT, FLAG_HAS_SIGNATURE, MIN_PACKET_SIZE, PROTOCOL_VERSION, RECIPIENT_ID_SIZE,
    SENDER_ID_SIZE, SIGNATURE_SIZE,
};

pub const FRAGMENTATION_THRESHOLD: usize = 500;
pub const FRAGMENT_CHUNK_SIZE: usize = 150;
pub const FRAGMENT_ID_SIZE: usize = 8;
pub const FRAGMENT_HEADER_SIZE: usize = 13; // >8sHHB
pub const MAX_FRAGMENTS_PER_ASSEMBLY: usize = 1000;
pub const MAX_ACTIVE_ASSEMBLIES: usize = 100;
pub const MAX_REASSEMBLED_BYTES: usize = 150_000;

pub const MSG_FRAGMENT_START: u8 = 0x05;
pub const MSG_FRAGMENT_CONTINUE: u8 = 0x06;
pub const MSG_FRAGMENT_END: u8 = 0x07;

#[inline]
fn now_secs_f64() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

#[inline]
fn now_millis_u64() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

/// Pure-Rust outbound BLE packet fragmentation helper.
///
/// Splits an encoded BitChat wire packet into `MSG_FRAGMENT_START` /
/// `MSG_FRAGMENT_CONTINUE` / `MSG_FRAGMENT_END` encoded wire packets whenever
/// `encoded_packet.len()` exceeds the negotiated BLE write limit. Returns the
/// original packet untouched if it already fits within `max_write_bytes`.
pub fn fragment_wire_packet_for_ble(
    encoded_packet: &[u8],
    max_write_bytes: usize,
) -> Result<Vec<Vec<u8>>, CoreError> {
    if encoded_packet.is_empty() {
        return Err(CoreError::invalid_fragment(
            "encoded_packet must be non-empty bytes",
        ));
    }
    let effective_limit = max_write_bytes.max(20);
    if encoded_packet.len() <= effective_limit {
        return Ok(vec![encoded_packet.to_vec()]);
    }

    let decoded = decode_packet_slice(encoded_packet)?;
    let orig_msg_type = decoded.1;
    let ttl = decoded.2;
    let timestamp = decoded.3;
    let sender_id = decoded.5;

    // Exact unpadded outer packet header (14B fixed + 8B sender_id = 22B) +
    // fragment header (13B) = 35B overhead.
    // Whenever `effective_limit > overhead` (ATT MTU >= 39), pick the exact chunk
    // size so every emitted fragment wire packet fits inside ONE GATT write/notify
    // without ATT-level splitting. For minimal ATT MTUs (23..38, write limit 20..35)
    // where even the 35B BitChat fragment header exceeds one ATT PDU, emit compact
    // 16B-payload unpadded fragments (51B total) that are reassembled across ATT
    // writes/notifications by `BlePduStreamReassembler`.
    let overhead = MIN_PACKET_SIZE + FRAGMENT_HEADER_SIZE;
    let chunk_size = if effective_limit > overhead {
        (effective_limit - overhead).min(FRAGMENT_CHUNK_SIZE)
    } else {
        16
    };
    let total = encoded_packet.len().div_ceil(chunk_size);
    if total > MAX_FRAGMENTS_PER_ASSEMBLY {
        return Err(CoreError::fragment_limit(format!(
            "Packet requires {total} fragments, exceeding limit of {MAX_FRAGMENTS_PER_ASSEMBLY}"
        )));
    }

    let mut fid = [0u8; FRAGMENT_ID_SIZE];
    rand::thread_rng().fill_bytes(&mut fid);

    let ts = if timestamp == 0 {
        now_millis_u64()
    } else {
        timestamp
    };

    let mut frames = Vec::with_capacity(total);
    for (idx, chunk) in encoded_packet.chunks(chunk_size).enumerate() {
        let frag_type = if idx == 0 {
            MSG_FRAGMENT_START
        } else if idx + 1 == total {
            MSG_FRAGMENT_END
        } else {
            MSG_FRAGMENT_CONTINUE
        };
        let frag_payload =
            build_fragment_payload(&fid, idx as i64, total as i64, orig_msg_type as i64, chunk)?;
        let encoded_frag = encode_packet_bytes(
            PROTOCOL_VERSION as i64,
            frag_type as i64,
            ttl as i64,
            ts as i128,
            0,
            &sender_id,
            None,
            &frag_payload,
            None,
            false,
        )?;
        frames.push(encoded_frag);
    }
    Ok(frames)
}

pub fn build_fragment_payload(
    fragment_id: &[u8],
    index: i64,
    total: i64,
    original_message_type: i64,
    chunk_data: &[u8],
) -> Result<Vec<u8>, CoreError> {
    if fragment_id.len() != FRAGMENT_ID_SIZE {
        return Err(CoreError::invalid_fragment(format!(
            "fragment_id must be {FRAGMENT_ID_SIZE} bytes, got {}",
            fragment_id.len()
        )));
    }
    if total <= 0 {
        return Err(CoreError::invalid_fragment(format!(
            "total fragments must be positive, got {total}"
        )));
    }
    if total as usize > MAX_FRAGMENTS_PER_ASSEMBLY {
        return Err(CoreError::fragment_limit(format!(
            "total fragments {total} exceeds limit of {MAX_FRAGMENTS_PER_ASSEMBLY}"
        )));
    }
    if index < 0 || index >= total {
        return Err(CoreError::invalid_fragment(format!(
            "fragment index {index} out of bounds for total {total}"
        )));
    }
    if !(0..=255).contains(&original_message_type) {
        return Err(CoreError::invalid_fragment(format!(
            "original_message_type must be a single byte (0..255), got {original_message_type}"
        )));
    }

    let mut out = Vec::with_capacity(FRAGMENT_HEADER_SIZE + chunk_data.len());
    out.extend_from_slice(fragment_id);
    out.extend_from_slice(&(index as u16).to_be_bytes());
    out.extend_from_slice(&(total as u16).to_be_bytes());
    out.push(original_message_type as u8);
    out.extend_from_slice(chunk_data);
    Ok(out)
}

#[allow(clippy::type_complexity)]
pub fn unpack_fragment_payload(
    payload: &[u8],
) -> Result<([u8; 8], u16, u16, u8, &[u8]), CoreError> {
    if payload.len() < FRAGMENT_HEADER_SIZE {
        return Err(CoreError::fragment_payload(format!(
            "Fragment payload too short: {} bytes (minimum {FRAGMENT_HEADER_SIZE})",
            payload.len()
        )));
    }
    let mut frag_id = [0u8; 8];
    frag_id.copy_from_slice(&payload[0..8]);
    let index = u16::from_be_bytes([payload[8], payload[9]]);
    let total = u16::from_be_bytes([payload[10], payload[11]]);
    let orig_type_raw = payload[12];

    if total == 0 {
        return Err(CoreError::invalid_fragment(format!(
            "Invalid fragment total count: {total}"
        )));
    }
    if (total as usize) > MAX_FRAGMENTS_PER_ASSEMBLY {
        return Err(CoreError::fragment_limit(format!(
            "Fragment total {total} exceeds maximum allowed ({MAX_FRAGMENTS_PER_ASSEMBLY})"
        )));
    }
    if index >= total {
        return Err(CoreError::invalid_fragment(format!(
            "Fragment index {index} >= total {total}"
        )));
    }
    Ok((
        frag_id,
        index,
        total,
        orig_type_raw,
        &payload[FRAGMENT_HEADER_SIZE..],
    ))
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (encoded_packet, threshold=FRAGMENTATION_THRESHOLD))]
pub fn should_fragment_bytes(encoded_packet: &[u8], threshold: usize) -> bool {
    encoded_packet.len() > threshold
}

#[cfg(feature = "python")]
#[pyfunction]
#[pyo3(signature = (data, chunk_size=FRAGMENT_CHUNK_SIZE as i64))]
pub fn split_chunks<'py>(
    py: Python<'py>,
    data: &[u8],
    chunk_size: i64,
) -> PyResult<Vec<Bound<'py, PyBytes>>> {
    if chunk_size <= 0 {
        return Err(CoreError::invalid_fragment("chunk_size must be positive").into());
    }
    if data.is_empty() {
        return Ok(vec![PyBytes::new(py, b"")]);
    }
    let cs = chunk_size as usize;
    let mut out = Vec::with_capacity(data.len().div_ceil(cs));
    for slice in data.chunks(cs) {
        out.push(PyBytes::new(py, slice));
    }
    Ok(out)
}

#[cfg(feature = "python")]
#[pyfunction]
pub fn create_fragment_payload<'py>(
    py: Python<'py>,
    fragment_id: &[u8],
    index: i64,
    total: i64,
    original_message_type: i64,
    chunk_data: &[u8],
) -> PyResult<Bound<'py, PyBytes>> {
    let raw = build_fragment_payload(fragment_id, index, total, original_message_type, chunk_data)?;
    Ok(PyBytes::new(py, &raw))
}

#[cfg(feature = "python")]
#[allow(clippy::type_complexity)]
#[pyfunction]
pub fn parse_fragment_payload<'py>(
    py: Python<'py>,
    payload: &[u8],
) -> PyResult<(Bound<'py, PyBytes>, u16, u16, u8, Bound<'py, PyBytes>)> {
    let (frag_id, index, total, orig_type, chunk) = unpack_fragment_payload(payload)?;
    Ok((
        PyBytes::new(py, &frag_id),
        index,
        total,
        orig_type,
        PyBytes::new(py, chunk),
    ))
}

#[cfg(feature = "python")]
#[allow(clippy::too_many_arguments, clippy::type_complexity)]
#[pyfunction]
#[pyo3(signature = (encoded_packet, sender_id, original_message_type, ttl=7, timestamp=None, chunk_size=FRAGMENT_CHUNK_SIZE as i64, fragment_id=None))]
pub fn fragment_encoded_packet_raw<'py>(
    py: Python<'py>,
    encoded_packet: &[u8],
    sender_id: &[u8],
    original_message_type: i64,
    ttl: i64,
    timestamp: Option<i128>,
    chunk_size: i64,
    fragment_id: Option<&[u8]>,
) -> PyResult<
    Vec<(
        u8,
        u8,
        u8,
        u64,
        u8,
        Bound<'py, PyBytes>,
        Bound<'py, PyBytes>,
    )>,
> {
    if encoded_packet.is_empty() {
        return Err(CoreError::invalid_fragment("encoded_packet must be non-empty bytes").into());
    }
    if sender_id.len() != SENDER_ID_SIZE {
        return Err(CoreError::invalid_fragment(format!(
            "sender_id must be {SENDER_ID_SIZE} bytes"
        ))
        .into());
    }
    if chunk_size <= 0 {
        return Err(CoreError::invalid_fragment("chunk_size must be positive").into());
    }
    if !(0..=255).contains(&ttl) {
        return Err(CoreError::invalid_fragment(format!("Invalid ttl: {ttl}")).into());
    }
    if !(0..=255).contains(&original_message_type) {
        return Err(CoreError::invalid_fragment(format!(
            "Invalid original_message_type: {original_message_type}"
        ))
        .into());
    }

    let mut fid = [0u8; FRAGMENT_ID_SIZE];
    if let Some(given_fid) = fragment_id {
        if given_fid.len() != FRAGMENT_ID_SIZE {
            return Err(CoreError::invalid_fragment(format!(
                "fragment_id must be {FRAGMENT_ID_SIZE} bytes"
            ))
            .into());
        }
        fid.copy_from_slice(given_fid);
    } else {
        rand::thread_rng().fill_bytes(&mut fid);
    }

    let cs = chunk_size as usize;
    let total = encoded_packet.len().div_ceil(cs);
    if total > MAX_FRAGMENTS_PER_ASSEMBLY {
        return Err(CoreError::fragment_limit(format!(
            "Packet requires {total} fragments, exceeding limit of {MAX_FRAGMENTS_PER_ASSEMBLY}"
        ))
        .into());
    }

    let ts: u64 = match timestamp {
        Some(v) if (0..=(u64::MAX as i128)).contains(&v) => v as u64,
        Some(v) => {
            return Err(CoreError::invalid_fragment(format!("Invalid timestamp: {v}")).into())
        }
        None => now_millis_u64(),
    };

    let sender_py = PyBytes::new(py, sender_id);
    let mut results = Vec::with_capacity(total);
    for (idx, chunk) in encoded_packet.chunks(cs).enumerate() {
        let frag_msg_type = if idx == 0 {
            MSG_FRAGMENT_START
        } else if idx == total - 1 {
            MSG_FRAGMENT_END
        } else {
            MSG_FRAGMENT_CONTINUE
        };
        let frag_payload =
            build_fragment_payload(&fid, idx as i64, total as i64, original_message_type, chunk)?;
        results.push((
            PROTOCOL_VERSION,
            frag_msg_type,
            ttl as u8,
            ts,
            0u8,
            sender_py.clone(),
            PyBytes::new(py, &frag_payload),
        ));
    }

    Ok(results)
}

#[derive(Debug, Clone)]
struct AssemblyBuffer {
    total: u16,
    original_message_type: u8,
    chunks: HashMap<u16, Vec<u8>>,
    total_bytes: usize,
    created_at: f64,
}

type AssemblyKey = ([u8; 8], [u8; 8]);

#[cfg_attr(feature = "python", pyclass)]
pub struct NativeFragmentReassembler {
    max_active_assemblies: usize,
    max_fragments_per_assembly: usize,
    max_reassembled_bytes: usize,
    assemblies: HashMap<AssemblyKey, AssemblyBuffer>,
    lru_order: VecDeque<AssemblyKey>,
}

impl NativeFragmentReassembler {
    fn touch_lru(&mut self, key: &AssemblyKey) {
        if let Some(pos) = self.lru_order.iter().position(|k| k == key) {
            self.lru_order.remove(pos);
        }
        self.lru_order.push_back(*key);
    }

    fn remove_assembly(&mut self, key: &AssemblyKey) {
        self.assemblies.remove(key);
        if let Some(pos) = self.lru_order.iter().position(|k| k == key) {
            self.lru_order.remove(pos);
        }
    }

    pub fn add_fragment_internal(
        &mut self,
        message_type: u8,
        sender_id: &[u8],
        payload: &[u8],
    ) -> Result<Option<Vec<u8>>, CoreError> {
        if !matches!(
            message_type,
            MSG_FRAGMENT_START | MSG_FRAGMENT_CONTINUE | MSG_FRAGMENT_END
        ) {
            return Err(CoreError::invalid_fragment(format!(
                "Packet message type {message_type:#04x} is not a fragment type"
            )));
        }
        let (frag_id, index, total, orig_type, chunk_data) = unpack_fragment_payload(payload)?;
        if (total as usize) > self.max_fragments_per_assembly {
            return Err(CoreError::fragment_limit(format!(
                "Fragment total {total} exceeds limit of {}",
                self.max_fragments_per_assembly
            )));
        }
        if index == 0 && message_type != MSG_FRAGMENT_START {
            return Err(CoreError::invalid_fragment(format!(
                "Fragment index 0 must use FragmentStart, got {message_type:#04x}"
            )));
        }
        if index > 0 && index == total - 1 && message_type != MSG_FRAGMENT_END {
            return Err(CoreError::invalid_fragment(format!(
                "Final fragment index {index} must use FragmentEnd, got {message_type:#04x}"
            )));
        }
        if index > 0 && index < total - 1 && message_type != MSG_FRAGMENT_CONTINUE {
            return Err(CoreError::invalid_fragment(format!(
                "Middle fragment index {index} must use FragmentContinue, got {message_type:#04x}"
            )));
        }

        self.insert_chunk_internal(
            sender_id,
            frag_id,
            index as i64,
            total as i64,
            orig_type,
            chunk_data,
        )
    }

    fn insert_chunk_internal(
        &mut self,
        sender_id: &[u8],
        fragment_id: [u8; 8],
        index: i64,
        total: i64,
        original_message_type: u8,
        chunk_data: &[u8],
    ) -> Result<Option<Vec<u8>>, CoreError> {
        if sender_id.len() != SENDER_ID_SIZE {
            return Err(CoreError::invalid_fragment(format!(
                "sender_id must be {SENDER_ID_SIZE} bytes"
            )));
        }
        if total <= 0 {
            return Err(CoreError::invalid_fragment(format!(
                "total must be > 0, got {total}"
            )));
        }
        if (total as usize) > self.max_fragments_per_assembly {
            return Err(CoreError::fragment_limit(format!(
                "Total {total} exceeds maximum {}",
                self.max_fragments_per_assembly
            )));
        }
        if index < 0 || index >= total {
            return Err(CoreError::invalid_fragment(format!(
                "index out of bounds: index={index}, total={total}"
            )));
        }

        let mut sender_arr = [0u8; 8];
        sender_arr.copy_from_slice(sender_id);
        let key: AssemblyKey = (sender_arr, fragment_id);

        let total_u16 = total as u16;
        let index_u16 = index as u16;

        if self.assemblies.contains_key(&key) {
            self.touch_lru(&key);
            let state = self.assemblies.get_mut(&key).unwrap();
            if state.total != total_u16 {
                self.remove_assembly(&key);
                return Err(CoreError::invalid_fragment(
                    "Inconsistent total fragment count in assembly",
                ));
            }
            if state.original_message_type != original_message_type {
                self.remove_assembly(&key);
                return Err(CoreError::invalid_fragment(
                    "Inconsistent original_message_type in assembly",
                ));
            }
            if let Some(existing) = state.chunks.get(&index_u16) {
                if existing.as_slice() != chunk_data {
                    self.remove_assembly(&key);
                    return Err(CoreError::invalid_fragment(format!(
                        "Conflicting data for duplicate fragment index {index}"
                    )));
                }
                return Ok(None);
            }
            if state.total_bytes + chunk_data.len() > self.max_reassembled_bytes {
                let new_total = state.total_bytes + chunk_data.len();
                let max_bytes = self.max_reassembled_bytes;
                self.remove_assembly(&key);
                return Err(CoreError::fragment_limit(format!(
                    "Reassembled size ({new_total} bytes) exceeds limit of {max_bytes} bytes"
                )));
            }
            state.chunks.insert(index_u16, chunk_data.to_vec());
            state.total_bytes += chunk_data.len();
        } else {
            if chunk_data.len() > self.max_reassembled_bytes {
                return Err(CoreError::fragment_limit(format!(
                    "Initial fragment size ({} bytes) exceeds limit of {} bytes",
                    chunk_data.len(),
                    self.max_reassembled_bytes
                )));
            }
            while self.assemblies.len() >= self.max_active_assemblies {
                if let Some(oldest) = self.lru_order.pop_front() {
                    self.assemblies.remove(&oldest);
                } else {
                    break;
                }
            }
            let mut chunks = HashMap::with_capacity(total_u16 as usize);
            chunks.insert(index_u16, chunk_data.to_vec());
            let state = AssemblyBuffer {
                total: total_u16,
                original_message_type,
                chunks,
                total_bytes: chunk_data.len(),
                created_at: now_secs_f64(),
            };
            self.assemblies.insert(key, state);
            self.lru_order.push_back(key);
        }

        let is_complete = {
            let state = self.assemblies.get(&key).unwrap();
            state.chunks.len() == state.total as usize
        };

        if is_complete {
            let state = self.assemblies.remove(&key).unwrap();
            if let Some(pos) = self.lru_order.iter().position(|k| *k == key) {
                self.lru_order.remove(pos);
            }
            let mut full = Vec::with_capacity(state.total_bytes);
            for i in 0..state.total {
                if let Some(part) = state.chunks.get(&i) {
                    full.extend_from_slice(part);
                }
            }
            return Ok(Some(full));
        }

        Ok(None)
    }

    pub fn new(
        max_active_assemblies: usize,
        max_fragments_per_assembly: usize,
        max_reassembled_bytes: usize,
    ) -> Self {
        Self {
            max_active_assemblies,
            max_fragments_per_assembly,
            max_reassembled_bytes,
            assemblies: HashMap::new(),
            lru_order: VecDeque::new(),
        }
    }

    pub fn active_assembly_count(&self) -> usize {
        self.assemblies.len()
    }

    pub fn get_assembly_stats(
        &self,
        sender_id: &[u8],
        fragment_id: &[u8],
    ) -> Option<(usize, usize, f64, u16, u8)> {
        if sender_id.len() != 8 || fragment_id.len() != 8 {
            return None;
        }
        let mut s = [0u8; 8];
        let mut f = [0u8; 8];
        s.copy_from_slice(sender_id);
        f.copy_from_slice(fragment_id);
        self.assemblies.get(&(s, f)).map(|st| {
            (
                st.chunks.len(),
                st.total_bytes,
                st.created_at,
                st.total,
                st.original_message_type,
            )
        })
    }

    pub fn set_created_at(
        &mut self,
        sender_id: &[u8],
        fragment_id: &[u8],
        created_at: f64,
    ) -> bool {
        if sender_id.len() != 8 || fragment_id.len() != 8 {
            return false;
        }
        let mut s = [0u8; 8];
        let mut f = [0u8; 8];
        s.copy_from_slice(sender_id);
        f.copy_from_slice(fragment_id);
        if let Some(st) = self.assemblies.get_mut(&(s, f)) {
            st.created_at = created_at;
            true
        } else {
            false
        }
    }

    pub fn prune_stale(&mut self, max_age_seconds: f64, now: Option<f64>) -> usize {
        let current = now.unwrap_or_else(now_secs_f64);
        let stale: Vec<AssemblyKey> = self
            .assemblies
            .iter()
            .filter_map(|(k, v)| {
                if (current - v.created_at) > max_age_seconds {
                    Some(*k)
                } else {
                    None
                }
            })
            .collect();
        let count = stale.len();
        for k in stale {
            self.remove_assembly(&k);
        }
        count
    }

    pub fn remove_peer_assemblies(&mut self, sender_id: &[u8]) -> usize {
        if sender_id.len() != SENDER_ID_SIZE {
            return 0;
        }
        let mut s = [0u8; SENDER_ID_SIZE];
        s.copy_from_slice(sender_id);
        let keys: Vec<AssemblyKey> = self
            .assemblies
            .keys()
            .filter(|(sid, _)| *sid == s)
            .copied()
            .collect();
        let count = keys.len();
        for k in keys {
            self.remove_assembly(&k);
        }
        count
    }

    pub fn clear(&mut self) {
        self.assemblies.clear();
        self.lru_order.clear();
    }
}

/// Maximum bytes buffered per BLE link for multi-ATT-PDU packet reassembly.
pub const MAX_BLE_PDU_BUFFER_BYTES: usize = 4096;
/// Maximum tracked concurrent BLE links in `BlePduStreamReassembler`.
pub const MAX_BLE_PDU_LINKS: usize = 128;
/// Maximum idle time (seconds) for an incomplete ATT PDU sequence before discarding.
pub const MAX_BLE_PDU_IDLE_SECS: f64 = 10.0;

#[derive(Debug, Clone)]
struct LinkPduBuffer {
    bytes: Vec<u8>,
    updated_at: f64,
}

/// Bounded per-BLE-link ATT PDU reassembler for BitChat wire packets.
///
/// - Fast path: if a link buffer is empty and an incoming GATT write or
///   notification already decodes cleanly as a complete BitChat wire packet
///   (normal case for negotiated ATT MTU >= 39), it is returned immediately
///   with zero buffering.
/// - Minimal-MTU path (ATT MTU 23..38, write limit 20..35 bytes): BitChat's
///   35-byte unpadded fragment header cannot fit inside one 20-byte ATT write,
///   so the sender chunks each unpadded wire packet across consecutive ATT PDUs.
///   This reassembler inspects the self-delimiting 14-byte BitChat wire header
///   to accumulate chunks until the exact `expected_unpadded_size` arrives,
///   enforcing strict bounds and resetting cleanly on malformed headers,
///   overflow, timeout, or link disconnect.
#[derive(Debug, Default)]
pub struct BlePduStreamReassembler {
    links: HashMap<String, LinkPduBuffer>,
}

impl BlePduStreamReassembler {
    pub fn new() -> Self {
        Self {
            links: HashMap::new(),
        }
    }

    fn expected_unpadded_len(hdr: &[u8]) -> Option<usize> {
        if hdr.len() < FIXED_HEADER_SIZE {
            return None;
        }
        if hdr[0] != PROTOCOL_VERSION || !is_valid_message_type(hdr[1]) {
            return None;
        }
        let flags = hdr[11];
        let payload_len = u16::from_be_bytes([hdr[12], hdr[13]]) as usize;
        let has_recipient = (flags & FLAG_HAS_RECIPIENT) != 0;
        let has_signature = (flags & FLAG_HAS_SIGNATURE) != 0;
        let total = FIXED_HEADER_SIZE
            + SENDER_ID_SIZE
            + if has_recipient { RECIPIENT_ID_SIZE } else { 0 }
            + payload_len
            + if has_signature { SIGNATURE_SIZE } else { 0 };
        if total > MAX_BLE_PDU_BUFFER_BYTES {
            return None;
        }
        Some(total)
    }

    /// Feed one raw GATT write or notification payload from `link_id`.
    /// Returns zero or more complete BitChat wire packets ready for protocol decoding.
    pub fn push_pdu(&mut self, link_id: &str, pdu: &[u8], now: f64) -> Vec<Vec<u8>> {
        if pdu.is_empty() {
            return Vec::new();
        }
        let key = link_id.trim().to_ascii_uppercase();

        // Expire stale incomplete buffer on this link before processing new bytes.
        if let Some(existing) = self.links.get(&key) {
            if now > 0.0
                && existing.updated_at > 0.0
                && (now - existing.updated_at) > MAX_BLE_PDU_IDLE_SECS
            {
                self.links.remove(&key);
            }
        }

        // Fast path: no pending partial PDU and this single ATT PDU is already a complete packet.
        if !self.links.contains_key(&key) && decode_packet_slice(pdu).is_ok() {
            return vec![pdu.to_vec()];
        }

        // Evict oldest link if cap reached.
        if !self.links.contains_key(&key) && self.links.len() >= MAX_BLE_PDU_LINKS {
            if let Some(oldest) = self
                .links
                .iter()
                .min_by(|a, b| a.1.updated_at.total_cmp(&b.1.updated_at))
                .map(|(k, _)| k.clone())
            {
                self.links.remove(&oldest);
            }
        }

        // If an already-buffered prefix fails header validation when a brand-new
        // valid packet arrives, discard the corrupted prefix instead of poisoning the link.
        if let Some(existing) = self.links.get(&key) {
            if existing.bytes.len() + pdu.len() > MAX_BLE_PDU_BUFFER_BYTES {
                self.links.remove(&key);
                if decode_packet_slice(pdu).is_ok() {
                    return vec![pdu.to_vec()];
                }
            }
        }

        let entry = self
            .links
            .entry(key.clone())
            .or_insert_with(|| LinkPduBuffer {
                bytes: Vec::with_capacity(pdu.len().max(64)),
                updated_at: now,
            });
        entry.bytes.extend_from_slice(pdu);
        entry.updated_at = now;

        let mut completed = Vec::new();
        let mut should_remove = false;

        loop {
            if entry.bytes.is_empty() {
                should_remove = true;
                break;
            }
            if decode_packet_slice(&entry.bytes).is_ok() {
                completed.push(std::mem::take(&mut entry.bytes));
                should_remove = true;
                break;
            }
            if entry.bytes.len() < FIXED_HEADER_SIZE {
                // Validate first two bytes early if available so garbage never lingers.
                if entry.bytes[0] != PROTOCOL_VERSION
                    || (entry.bytes.len() >= 2 && !is_valid_message_type(entry.bytes[1]))
                {
                    should_remove = true;
                }
                break;
            }
            let Some(expected) = Self::expected_unpadded_len(&entry.bytes) else {
                // Malformed header: clear corrupt prefix, and if the current PDU alone
                // is a valid packet, deliver it rather than losing it.
                should_remove = true;
                if decode_packet_slice(pdu).is_ok() {
                    completed.push(pdu.to_vec());
                }
                break;
            };
            if entry.bytes.len() < expected {
                break;
            }
            if entry.bytes.len() == expected {
                if decode_packet_slice(&entry.bytes).is_ok() {
                    completed.push(std::mem::take(&mut entry.bytes));
                }
                should_remove = true;
                break;
            }
            // Buffer has more bytes than `expected`: check whether bytes[..expected] is
            // a complete unpadded packet followed by the next packet, or invalid padding.
            if decode_packet_slice(&entry.bytes[..expected]).is_ok() {
                let pkt = entry.bytes.drain(..expected).collect::<Vec<u8>>();
                completed.push(pkt);
                continue;
            }
            // Otherwise buffer exceeded expected unpadded length and did not decode cleanly
            // (invalid padding or oversized corruption): reset cleanly.
            should_remove = true;
            break;
        }

        if should_remove {
            self.links.remove(&key);
        }
        completed
    }

    pub fn clear_link(&mut self, link_id: &str) {
        let key = link_id.trim().to_ascii_uppercase();
        self.links.remove(&key);
    }

    pub fn clear_all(&mut self) {
        self.links.clear();
    }

    pub fn active_links(&self) -> usize {
        self.links.len()
    }
}

#[cfg(feature = "python")]
#[pymethods]
impl NativeFragmentReassembler {
    #[new]
    #[pyo3(signature = (max_active_assemblies=MAX_ACTIVE_ASSEMBLIES, max_fragments_per_assembly=MAX_FRAGMENTS_PER_ASSEMBLY, max_reassembled_bytes=MAX_REASSEMBLED_BYTES))]
    pub fn py_new(
        max_active_assemblies: usize,
        max_fragments_per_assembly: usize,
        max_reassembled_bytes: usize,
    ) -> Self {
        Self::new(
            max_active_assemblies,
            max_fragments_per_assembly,
            max_reassembled_bytes,
        )
    }

    #[getter]
    #[pyo3(name = "active_assembly_count")]
    pub fn py_active_assembly_count(&self) -> usize {
        self.active_assembly_count()
    }

    pub fn add_fragment_raw<'py>(
        &mut self,
        py: Python<'py>,
        message_type: u8,
        sender_id: &[u8],
        payload: &[u8],
    ) -> PyResult<Option<Bound<'py, PyBytes>>> {
        let res = self.add_fragment_internal(message_type, sender_id, payload)?;
        Ok(res.map(|b| PyBytes::new(py, &b)))
    }

    pub fn add_fragment<'py>(
        &mut self,
        py: Python<'py>,
        sender_id: &[u8],
        fragment_payload: &[u8],
    ) -> PyResult<Option<Bound<'py, PyBytes>>> {
        let (frag_id, index, total, orig_type, chunk_data) =
            unpack_fragment_payload(fragment_payload)?;
        let res = self.insert_chunk_internal(
            sender_id,
            frag_id,
            index as i64,
            total as i64,
            orig_type,
            chunk_data,
        )?;
        Ok(res.map(|b| PyBytes::new(py, &b)))
    }

    #[allow(clippy::too_many_arguments)]
    pub fn insert_chunk_raw<'py>(
        &mut self,
        py: Python<'py>,
        sender_id: &[u8],
        fragment_id: &[u8],
        index: i64,
        total: i64,
        original_message_type: u8,
        chunk_data: &[u8],
    ) -> PyResult<Option<Bound<'py, PyBytes>>> {
        if fragment_id.len() != FRAGMENT_ID_SIZE {
            return Err(CoreError::invalid_fragment(format!(
                "fragment_id must be {FRAGMENT_ID_SIZE} bytes"
            ))
            .into());
        }
        let mut fid = [0u8; 8];
        fid.copy_from_slice(fragment_id);
        let res = self.insert_chunk_internal(
            sender_id,
            fid,
            index,
            total,
            original_message_type,
            chunk_data,
        )?;
        Ok(res.map(|b| PyBytes::new(py, &b)))
    }

    #[pyo3(name = "get_assembly_stats")]
    pub fn py_get_assembly_stats(
        &self,
        sender_id: &[u8],
        fragment_id: &[u8],
    ) -> Option<(usize, usize, f64, u16, u8)> {
        self.get_assembly_stats(sender_id, fragment_id)
    }

    #[pyo3(name = "set_created_at")]
    pub fn py_set_created_at(
        &mut self,
        sender_id: &[u8],
        fragment_id: &[u8],
        created_at: f64,
    ) -> bool {
        self.set_created_at(sender_id, fragment_id, created_at)
    }

    #[pyo3(name = "prune_stale", signature = (max_age_seconds=60.0, now=None))]
    pub fn py_prune_stale(&mut self, max_age_seconds: f64, now: Option<f64>) -> usize {
        self.prune_stale(max_age_seconds, now)
    }

    #[pyo3(name = "clear")]
    pub fn py_clear(&mut self) {
        self.clear();
    }
}
