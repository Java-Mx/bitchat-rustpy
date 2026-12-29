# BitChat RustPy — Threat Model (`v0.7.1` Native Rust Application)

**Scope:** Native Rust workspace (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`)  
**Release:** `v0.7.1`  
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
| Configuration & keybinding preferences (`config.json`) | **Medium** | Atomic temp-file write + rename inside `~/.bitchat/`. |
| Update cache & downloaded installers (`updates/`) | **High** | HTTPS-only GitHub Releases metadata cache (`cache.json`); streamed `.part` downloads verified against `SHA256SUMS.txt` (+ optional Ed25519 `.sig`) before atomic move. |
| Diagnostic logs & exported support bundles | **Medium** | Redacted rotating log file (`RedactedFileLogger`) & sanitized telemetry JSON export. |
| User terminal emulator state & OS startup entry | **High** | Terminal output rendered by `bitchat-tui`/`bitchat-cli`; optional OS startup entry (`.lnk`/`.desktop`/`.plist`). |

---

## 2. Trust Boundaries

1. **Untrusted Network / Radio Boundary (LAN UDP/TCP & BLE GATT/Advertisements):**
   - Any nearby host on the LAN or radio range can transmit arbitrary UDP beacons, TCP frames, BLE manufacturer payloads, GATT writes, or malformed Noise handshake frames.
2. **Untrusted Remote Peer Content Boundary:**
   - Even after a Noise XX handshake succeeds, a remote peer's `nickname`, `ssid`, and chat message text remain untrusted display input for the local terminal emulator and log files.
3. **Update Delivery Boundary (GitHub Releases HTTPS API & Release Assets):**
   - Release metadata, release notes Markdown, and binary installer downloads cross the public internet when the user runs an update check or enables `update_auto_check`.
4. **Local Filesystem & Multi-Process Boundary:**
   - Multiple BitChat instances may access `identity.json` concurrently; untrusted local files or symlinks inside `~/.bitchat/` must not cause unbounded allocation or arbitrary file overwrite.
5. **OS Integration Boundary (Firewall Helper & Startup Registration):**
   - `bitchat-fw-helper` interacts with Windows Defender Firewall using an opt-in elevated helper boundary.
   - Startup registration writes OS-consumed entries (`.lnk`, `.desktop`, `.plist`) containing the executable path.

---

## 3. Adversary Profiles

- **A1 — Passive Local Eavesdropper:** Captures LAN packets or BLE radio traffic on the local segment.
- **A2 — Active LAN/BLE MitM & Packet Injector:** Injects spoofed UDP discovery beacons, replays captured packets, tampers with TCP/BLE frames, floods connections or packet queues, or attempts peer-ID impersonation.
- **A3 — Malicious Connected Peer:** Completes a legitimate Noise XX handshake and sends crafted nicknames, SSIDs, or chat payloads containing ANSI/VT100/OSC 52 terminal escape sequences or Unicode BiDi spoofing overrides.
- **A4 — Local Non-Privileged Co-Tenant / Malicious Config:** Attempts to read another user's `identity.json`, substitute a symlink in `~/.bitchat/`, or supply oversized/corrupted config, identity, or piped stdin data.
- **A5 — Network MitM / Compromised Mirror on Update Channel:** Attempts HTTP downgrade, redirect to an untrusted host, tampered installer binary, zip-slip archive, or script/escape injection in release notes.

---

## 4. Threat Enumeration & Mitigations

### 4.1 Cryptography, Handshake & Replay Protection
- `Noise_XX_25519_ChaChaPoly_SHA256` handshake with ephemeral ECDH forward secrecy (`rust/bitchat-core/src/noise.rs`), cross-verified byte-for-byte against the independent `snow` reference implementation (`tests/noise_snow_oracle.rs`).
- Peer ID derivation bound to authenticated Noise XX static public key (`SHA-256` fingerprint); unauthenticated discovery never marks a peer connected or trusted.
- TOFU fingerprint pinning with fail-closed `FingerprintMismatch` rejection.
- Low-order X25519 public key rejection (`crypto.rs`).
- 1,024-packet sliding replay window + `u32::MAX` nonce cap failing closed; failed AEAD decryptions do not advance or mark replay slots.
- Private keys and intermediate hex strings zeroized via `zeroize` (`identity.rs`, `noise.rs`, `lifecycle.rs`).

### 4.2 Terminal Escape & Unicode BiDi Injection (`CWE-150`)
- Centralized `sanitize_terminal_text(input, allow_newlines)` strips CSI, OSC (`BEL`/`ST`), DCS/APC/PM/SOS, 8-bit CSI (`\u{009B}`), C0/C1 controls, and BiDi override/isolate code points.
- Enforced at protocol ingress, redacted file logging, every TUI render boundary, Release Notes sanitization, AND every CLI/REPL output (`CliStyle::safe()` in `rust/bitchat-cli/src/style.rs`).

### 4.3 Network Flooding, DoS & Memory Exhaustion (`CWE-400`)
- Bounded TCP stream framing (`MAX_FRAME_SIZE = 65,536`, strict `2 × (MAX_FRAME_SIZE + HEADER_SIZE)` buffer ceiling with clear-on-error reset in `framing.rs`).
- Bounded UDP discovery packet size (`1,024` B) and bounded per-IP sliding-window rate limiter.
- Bounded fragment reassembler, bounded mesh deduplication LRU & route tables, bounded BLE connection queues.
- `SO_EXCLUSIVEADDRUSE` on Windows sockets to prevent port-hijack socket stealing.
- Fail-closed file size caps on `identity.json` (64 KiB), `config.json` (1 MiB), update API JSON (2 MiB), update downloads (100 MiB), and CLI stdin lines (16 KiB).

### 4.4 Application Update Center Hardening (`v0.7.1`)
- HTTPS-only official GitHub hosts (`api.github.com`, `github.com`, `objects.githubusercontent.com`, `release-assets.githubusercontent.com`, `github-releases.githubusercontent.com`); rejects HTTP, userinfo (`@`), non-443 ports, and `..` paths.
- Streaming SHA-256 verification against `SHA256SUMS.txt` into temporary `.part` files deleted immediately on interruption, overflow, or digest mismatch; atomic move only after verification.
- Detached Ed25519 signature verification (`verify_ed25519_detached_signature`) with honest `TrustVerificationLevel` reporting (`Sha256VerifiedOnly` vs `SignatureAndSha256Verified`).
- Symlink refusal (`reject_update_symlink`), strict filename validation, and zip-slip / tar-slip path checks (`validate_archive_entries_safe`).
- Never executes arbitrary scripts, never silently replaces the running binary, and never bypasses OS package managers (WinGet, MSIX, Flatpak, apt).

### 4.5 Local Storage, Identity Permissions & Symlink Refusal
- Windows native protected DACL (`owner-only`, inheritance disabled) applied before writing private key material; Unix `0o600` mode on identity files, lockfiles, and atomic config temp files.
- Inter-process OS advisory locking (`LockFileEx` / `flock`) on `identity.json.lock`.
- Non-destructive error handling: transient OS `PermissionDenied` does not overwrite or rotate existing keys; explicit symlink refusal before reading/writing `identity.json`, `config.json`, `bitchat.log`, and `updates/`.

### 4.6 OS Integration: Startup Entries & Firewall Helper
- `escape_xml_text` (macOS `.plist`), `escape_desktop_exec_path` (Linux `.desktop`), and environment-variable-bound PowerShell COM shortcut generation (Windows `.lnk`) prevent XML/command/newline injection.
- `bitchat-fw-helper` strictly scopes rules to Private/Domain `LocalSubnet` UDP/TCP BitChat ports and validates executable paths.

### 4.7 Diagnostics & Log Leakage
- `RedactedFileLogger` and `NativeTelemetryEngine::export_sanitized_report_json` redact >=64-char hex secret runs, `private_key` / `token` / `auth_token` fields, and strip terminal escapes.

---

## 5. Out-of-Scope & Residual Limitations

- **Compromised Host OS / Kernel / Root Adversary:** Userspace protections cannot isolate RAM or files from local Administrator/root compromise.
- **Traffic Analysis & Metadata Anonymity:** BLE advertisements and LAN UDP beacons intentionally announce local presence; BitChat does not claim Tor-like network anonymity.
- **At-Rest Identity Encryption:** `identity.json` relies on OS user permissions / Win32 DACL (or ephemeral `maximum` mode) rather than a passphrase-encrypted vault in `v0.7.1`.
- **Independent External Audit:** Security verification is based on internal audits (`docs/audits/V0.7.1-SECURITY-AND-RELIABILITY-AUDIT.md`) and automated testing; no external third-party penetration test has been performed.
