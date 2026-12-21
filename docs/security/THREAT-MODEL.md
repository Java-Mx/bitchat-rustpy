# BitChat RustPy — Threat Model (`v0.7.0` Native Rust Application)

**Scope:** Native Rust workspace (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`)  
**Baseline:** `main` working tree (pre-release `v0.7.0` Phase 2 hardening)  
**Platforms:** Windows (primary verified host), Linux, macOS

---

## 1. Security Objectives & Assets

BitChat is a local, decentralized peer-to-peer messaging application operating over Bluetooth Low Energy (BLE) and LAN (UDP discovery + TCP framed transport) without any central messaging server.

| Asset | Sensitivity | Storage / Lifecycle |
|---|---|---|
| Static X25519 private key | **Critical** | Persisted in `identity.json` (`normal` mode) or RAM-only (`maximum` privacy mode); zeroized on drop (`zeroize`). |
| Static Ed25519 signing private key | **Critical** | Persisted in `identity.json` (`normal` mode) or RAM-only (`maximum` privacy mode); zeroized on drop. |
| Noise XX ephemeral DH & transport cipher keys | **Critical** | RAM-only inside `NativeNoiseSession`; wiped on handshake reset, session close, or drop. |
| Peer trust pins (`contacts` / TOFU fingerprints) | **High** | Stored in `config.json` / peer state engine; verified fail-closed on handshake completion. |
| Message plaintexts (public `#public` & encrypted DMs) | **High** | In-memory session buffers (`#public` is broadcast/unencrypted; DMs are AEAD-encrypted over Noise XX). |
| Configuration & keybinding preferences (`config.json`) | **Medium** | Atomic temp-file write + rename inside user data directory. |
| Diagnostic logs & exported support bundles | **Medium** | Redacted rotating log file (`RedactedFileLogger`) & sanitized telemetry JSON export. |
| User terminal emulator state & OS startup entry | **High** | Terminal output rendered by `ratatui`/`crossterm`; optional OS startup entry (`.cmd`/`.desktop`/`.plist`). |

---

## 2. Trust Boundaries

1. **Untrusted Network / Radio Boundary (LAN UDP/TCP & BLE GATT/Advertisements):**
   - Any nearby host on the LAN or radio range can transmit arbitrary UDP beacons, TCP frames, BLE manufacturer payloads, GATT writes, or malformed Noise handshake frames.
2. **Untrusted Remote Peer Content Boundary:**
   - Even after a Noise XX handshake succeeds, a remote peer's `nickname`, `ssid`, and chat message text remain untrusted display input for the local terminal emulator and log files.
3. **Local Filesystem & Multi-Process Boundary:**
   - Multiple BitChat instances may access `identity.json` concurrently.
   - Untrusted local files or symlinks inside the data directory (e.g., crafted oversized `config.json`/`identity.json`, or symlink substitution) must not cause unbounded memory allocation or arbitrary file overwrite.
4. **OS Integration Boundary (Firewall Helper & Startup Registration):**
   - `bitchat-fw-helper` interacts with Windows Defender Firewall using an elevated helper boundary.
   - Startup registration writes OS-executed scripts (`.cmd`, `.desktop`, `.plist`) containing the executable path.

---

## 3. Adversary Profiles

- **A1 — Passive Local Eavesdropper:** Captures LAN packets or BLE radio traffic on the local segment.
- **A2 — Active LAN/BLE MitM & Packet Injector:** Injects spoofed UDP discovery beacons, replays captured packets, tampers with TCP/BLE frames, floods connections or packet queues, or attempts peer-ID impersonation.
- **A3 — Malicious Connected Peer:** Completes a legitimate Noise XX handshake and sends crafted nicknames, SSIDs, or chat payloads containing ANSI/VT100/OSC 52 terminal escape sequences or Unicode BiDi spoofing overrides.
- **A4 — Local Non-Privileged Co-Tenant / Malicious Config:** Attempts to read another user's `identity.json`, substitute a symlink in the data directory, or supply oversized/corrupted config or identity files.

---

## 4. Threat Enumeration & Mitigations (Implemented vs. Planned)

### 4.1 Cryptography, Handshake & Replay Protection
- **Threats:** Passive decryption (A1), active MitM key substitution (A2), ciphertext tampering (A2), packet replay (A2), nonce reuse/overflow (A2), weak/low-order X25519 keys (A2).
- **Implemented Protections:**
  - `Noise_XX_25519_ChaChaPoly_SHA256` handshake with ephemeral ECDH forward secrecy (`rust/bitchat-core/src/noise.rs`), cross-verified byte-for-byte against the independent `snow` reference implementation (`tests/noise_snow_oracle.rs`).
  - Peer ID derivation bound to authenticated Noise XX static public key (`SHA-256` fingerprint); unauthenticated discovery never marks a peer connected or trusted.
  - TOFU fingerprint pinning with fail-closed `FingerprintMismatch` rejection (`tests/v0_6_0_native_transition.rs`).
  - Low-order X25519 public key rejection (`crypto.rs`).
  - 1024-packet sliding replay window + `u32::MAX` nonce cap failing closed; failed AEAD decryptions do not advance or mark replay slots (`noise::tests::test_nonce_exhaustion_fails_closed_and_failed_aead_does_not_mark_replay`).
  - Private keys and intermediate hex strings zeroized via `zeroize` (`identity.rs`, `noise.rs`, `lifecycle.rs`).
- **Limitations / Planned:**
  - `#public` channel broadcasts are intentionally unencrypted (displayed as `Public` / `#public` in UI).
  - Out-of-band fingerprint verification relies on users comparing fingerprints in `PeerInfoModal` and pressing `Verify / Pin`; QR-code verification is not implemented.
  - No post-quantum hybrid key exchange (planned only for future protocol revisions).

### 4.2 Terminal Escape & Unicode BiDi Injection (SEC-01)
- **Threats:** A malicious peer injects OSC 52 clipboard/title sequences, CSI cursor/screen clears, `\r` overwrites, or Unicode RLO (`\u{202E}`) spoofing via chat messages, nicknames, or LAN SSIDs (A3).
- **Implemented Protections (Hardened in Phase 2):**
  - Centralized `sanitize_terminal_text(input, allow_newlines)` in `rust/bitchat-core/src/telemetry/mod.rs` strips CSI, OSC (`BEL`/`ST`), DCS/APC/PM/SOS, 8-bit CSI (`\u{009B}`), C0/C1 controls, and BiDi override/isolate code points (`\u{061C}`, `\u{200E}`, `\u{200F}`, `\u{202A}..=\u{202E}`, `\u{2066}..=\u{2069}`).
  - Enforced at protocol ingress (`engine.rs::decode_chat_payload_lossy`, `lan/protocol.rs::decode_discovery_beacon_checked`), file logging (`storage/logging.rs::RedactedFileLogger`), AND defense-in-depth at every TUI render boundary (`header.rs`, `chat_view.rs`, `peer_sidebar.rs`, `toast.rs`, `peers.rs`, `peer_info.rs`).

### 4.3 Network Flooding, DoS & Memory Exhaustion
- **Threats:** Oversized TCP frames, fragmented payload bombs, UDP discovery flood from spoofed IPs, mesh routing/dedup table exhaustion (A2).
- **Implemented Protections:**
  - Bounded TCP stream framing (`MAX_FRAME_SIZE` enforced and property-tested in `prop_stream_frame_enforces_max_size`).
  - Bounded UDP discovery packet size (`MAX_DISCOVERY_PACKET_SIZE = 1024`) and bounded per-IP sliding-window rate limiter with max-tracked-IP cap (`test_rate_limiter_allow_enforces_max_tracked_ips_under_spoofed_flood`).
  - Bounded fragment reassembler (`prop_reassembler_rejects_oversized_payload`), bounded mesh deduplication LRU & route tables (`prop_mesh_dedup_and_routes_bounded`), bounded BLE connection queues (`prop_ble_connection_engine_bounds`).
  - `SO_EXCLUSIVEADDRUSE` on Windows sockets to prevent port-hijack socket stealing.
  - Fail-closed file size caps on local `identity.json` (64 KiB) and `config.json` (1 MiB) (hardened in Phase 2, `SEC-04`).
- **Residual Risk:** Local LAN peers can still saturate local NIC bandwidth; BitChat relies on OS network isolation and local firewall scoping.

### 4.4 Local Storage, Identity Permissions & Symlink Attacks (SEC-02)
- **Threats:** Unauthorized local user reading `identity.json`; symlink substitution redirecting writes to arbitrary files; concurrent multi-process corruption (A4).
- **Implemented Protections:**
  - Windows native protected DACL (`owner-only`, inheritance disabled) applied before writing private key material; Unix `0o600` mode on identity files, lockfiles, and atomic config temp files.
  - Inter-process OS advisory locking (`identity.json.lock`).
  - Non-destructive error handling: transient OS `PermissionDenied` does **not** overwrite or rotate existing keys; only verified content corruption triggers backup + recovery.
  - Explicit symlink refusal (`symlink_metadata` check) before reading or writing `identity.json`, `config.json`, and log files (hardened in Phase 2, `SEC-02`).

### 4.5 OS Integration: Startup Scripts & Firewall Helper (SEC-03)
- **Threats:** Command/batch/XML injection via crafted executable path embedded in Windows `.cmd`, macOS `.plist`, or Linux `.desktop` startup entries; overly broad firewall rules.
- **Implemented Protections:**
  - `validate_startup_executable_path` (hardened in Phase 2, `SEC-03`) rejects control characters and shell/batch/XML metacharacters (`"`, `'`, `&`, `|`, `<`, `>`, `%`, `;`, `` ` ``, `$`, `^`).
  - `bitchat-fw-helper` strictly scopes rules to Private/Domain local-subnet UDP/TCP BitChat ports and validates executable paths (`test_validate_app_path_accepts_spaces_and_unicode_and_rejects_unsafe`, `test_desired_rules_strictly_scoped_local_subnet_and_profiles`).

### 4.6 Diagnostics & Log Leakage
- **Threats:** Private keys, hex secrets, or auth tokens leaking into `bitchat.log` or exported diagnostics JSON.
- **Implemented Protections:**
  - `RedactedFileLogger` and `NativeTelemetryEngine::export_sanitized_report_json` redact >=64-char hex secret runs, `private_key` / `token` / `auth_token` fields, and strip terminal escapes (`test_sanitized_export_redacts_secrets_and_private_keys`, `sec01_redacted_file_logger_strips_escapes_and_redacts_secrets`).

---

## 5. Out-of-Scope & Unverified Assumptions

- **Compromised Host OS / Kernel / Root Adversary:** If an attacker already has local administrator/root privileges or code execution as the same OS user, RAM and user files cannot be isolated by a userspace application.
- **Traffic Analysis & Metadata Anonymity:** BLE advertisements and LAN UDP beacons intentionally broadcast peer presence on the local network/radio segment; BitChat does not claim network-layer anonymity or Tor-like metadata resistance.
- **Independent External Review:** This threat model was produced via internal code audit and automated testing; no independent third-party penetration test or formal cryptographic audit has been performed.
