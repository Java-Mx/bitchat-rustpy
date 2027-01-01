# BitChat Documentation Index

Welcome to the central documentation index for **BitChat** (`v0.7.2`), a 100% native Rust peer-to-peer encrypted terminal messenger (`rust/bitchat-cli` + `rust/bitchat-tui` + `rust/bitchat-core`, zero Python runtime) over Bluetooth Low Energy (BLE) and Local Area Network (LAN) transports.

---

## 1. Getting Started & User Guides

| Document | Description |
| :--- | :--- |
| [`README.md`](../README.md) | Project overview, feature highlights, quick-start installation, TUI/CLI usage, and architecture summary. |
| [`docs/DOWNLOAD.md`](DOWNLOAD.md) | Official download links, SHA-256 verification instructions, and package formats for `v0.7.2`. |
| [`docs/UNINSTALLATION.md`](UNINSTALLATION.md) | Complete guide to uninstalling BitChat across Windows, Linux, and Python environments (`pip`, `uv`, `pipx`), including `PATH` cleanup and optional user-data removal. |
| [`SUPPORT.md`](../SUPPORT.md) | Diagnostic commands (`bitchat --configure`), log file locations, troubleshooting steps, and how to get help. |
| [`Screenshot.md`](../Screenshot.md) | Visual gallery of the BitChat Terminal UI (Home Screen, Chat Screen, Settings, Connection Modal, Help). |
| [`CHANGELOG.md`](../CHANGELOG.md) | Chronological release history and detailed changelog through `v0.7.2`. |

---

## 2. Platform-Specific Guides

| Document | Platform Status & Scope |
| :--- | :--- |
| [`docs/platform/WINDOWS.md`](platform/WINDOWS.md) | **First-Class Support (Windows 10/11 x64):** Standalone Inno Setup installer, WinGet, WinRT BLE Central/Peripheral requirements, Windows Firewall ports, startup management (`--startup`), and uninstallation. |
| [`docs/platform/LINUX.md`](platform/LINUX.md) | **First-Class Support (Linux x86_64):** `.deb`, `AppImage`, `Flatpak`, Arch Linux `PKGBUILD`, BlueZ / D-Bus configuration, permissions (`bluetooth` group / capabilities), and firewall configuration. |
| [`docs/platform/MACOS.md`](platform/MACOS.md) | **Experimental / Partial Support (macOS):** Source installation, LAN transport support, and current `CoreBluetooth` BLE Peripheral limitations. |

---

## 3. Architecture, Engineering & Roadmap

| Document | Description |
| :--- | :--- |
| [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) | 100% native Rust (`bitchat-cli`, `bitchat-tui`, `bitchat-core`, `bitchat-fw-helper`) system architecture, layer boundaries, Tokio runtime model, and component design. |
| [`docs/ROADMAP.md`](ROADMAP.md) | Reconciled roadmap through `v0.7.1` (Rust-only Stable Release with native Ratatui + Crossterm TUI and complete Python production retirement). |
| [`docs/release/V0.7.2-RELEASE-NOTES.md`](release/V0.7.2-RELEASE-NOTES.md) | Release notes for `v0.7.2` (zero-warning `cargo audit`, `zbus 6.12`, `ratatui 0.30`, ELF Type 2 AppImage, portable Windows ZIP, SLSA provenance). |
| [`docs/release/V0.7.1-RELEASE-NOTES.md`](release/V0.7.1-RELEASE-NOTES.md) | Release notes for `v0.7.1` — Rust-Only Stable Release. |
| [`docs/release/V0.7.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.7.1-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) | Complete `v0.7.1` implementation, BLE/LAN/PATH fixes, and verification report. |
| [`docs/release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md`](release/V0.7.1-RELEASE-ACCEPTANCE-REPORT.md) | Gate-by-gate release acceptance report for `v0.7.1` distinguishing automated tests, single-host probes, unverified two-device RF tests, CI builds, and publication status. |
| [`docs/release/V0.7.1-PYTHON-RETIREMENT-REPORT.md`](release/V0.7.1-PYTHON-RETIREMENT-REPORT.md) | Complete inventory of retired Python production components and retained build/validation scripts. |
| [`docs/release/V0.7.1-PERFORMANCE-METHODOLOGY.md`](release/V0.7.1-PERFORMANCE-METHODOLOGY.md) | Reproducible release-mode Rust benchmark methodology, hardware environment, and cited historical baselines. |
| [`docs/audits/WINDOWS-BLE-NOISE-RELIABILITY-AUDIT.md`](audits/WINDOWS-BLE-NOISE-RELIABILITY-AUDIT.md) | Windows WinRT GATT Peripheral & Noise XX reliability investigation and remediation evidence. |
| [`docs/release/PRE-0.7.1-COMPREHENSIVE-ARCHITECTURE-AND-RELIABILITY-AUDIT.md`](release/PRE-0.7.1-COMPREHENSIVE-ARCHITECTURE-AND-RELIABILITY-AUDIT.md) | Pre-0.7.1 comprehensive architecture, Python-dependency elimination, reliability, and distribution audit. |
| [`docs/release/V0.6.0-RELEASE-NOTES.md`](release/V0.6.0-RELEASE-NOTES.md) | Release notes for `v0.6.0` covering the standalone Rust `bitchat-cli` binary, shared Tokio runtime, OS advisory locking, BLE MTU fragmentation, host services, and Python-free installers. |
| [`docs/release/V0.6.0-IMPLEMENTATION-REPORT.md`](release/V0.6.0-IMPLEMENTATION-REPORT.md) | Complete `v0.6.0` audit-to-implementation traceability report and regression test matrix. |
| [`docs/release/V0.6.0-RELEASE-ACCEPTANCE-REPORT.md`](release/V0.6.0-RELEASE-ACCEPTANCE-REPORT.md) | Gate-by-gate release acceptance report for `v0.6.0` distinguishing verified CI/local evidence from unverified physical hardware and Store certification gates. |
| [`docs/release/V0.5.1-RELEASE-NOTES.md`](release/V0.5.1-RELEASE-NOTES.md) | Historical release notes for `v0.5.1` covering critical stabilization fixes, Rust LAN fast-path optimizations, Windows MSIX Store pipeline, and CI hardening. |
| [`docs/release/V0.5.1-BASELINE-AUDIT.md`](release/V0.5.1-BASELINE-AUDIT.md) | Phase 0 `v0.5.0` baseline audit and severity-classified defect inventory (`DEF-051-01`..`DEF-051-08`). |
| [`docs/release/V0.5.1-IMPLEMENTATION-REPORT.md`](release/V0.5.1-IMPLEMENTATION-REPORT.md) | Complete `v0.5.1` implementation report, root-cause fixes, MSIX pipeline summary, and regression tests. |
| [`docs/release/V0.5.1-PERFORMANCE-REPORT.md`](release/V0.5.1-PERFORMANCE-REPORT.md) | Measured BEFORE/AFTER `v0.5.1` performance benchmarks (7.33× async LAN unicast, 48.96× async LAN broadcast). |
| [`docs/release/V0.5.1-CROSS-PLATFORM-VERIFICATION.md`](release/V0.5.1-CROSS-PLATFORM-VERIFICATION.md) | Cross-platform automated vs. local hardware vs. unverified/unimplemented verification matrix for `v0.5.1`. |
| [`docs/release/V0.5.1-VERSION-CONSISTENCY-AUDIT.md`](release/V0.5.1-VERSION-CONSISTENCY-AUDIT.md) | Deep repository-wide version consistency audit, classification ledger, and drift-prevention verification report. |
| [`docs/release/V0.5.0-RELEASE-NOTES.md`](release/V0.5.0-RELEASE-NOTES.md) | Historical release notes for `v0.5.0` covering security/storage hardening, cross-platform fixes, prototype isolation, and unified `SHA256SUMS.txt` releases. |
| [`docs/release/V0.5.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.5.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) | Complete `v0.5.0` implementation, benchmark, version sync, and automated verification report. |
| [`docs/release/V0.5.0-SECURITY-AND-SEVERITY-AUDIT.md`](release/V0.5.0-SECURITY-AND-SEVERITY-AUDIT.md) | Severity-classified defect remediation (`DEF-050-01`..`DEF-050-07`) and cryptographic/privacy invariants audit. |
| [`docs/release/V0.5.0-ENGINEERING-CLEANUP-REPORT.md`](release/V0.5.0-ENGINEERING-CLEANUP-REPORT.md) | Prototype isolation (`prototypes/rust-frontend/`), dependency hygiene, and static analysis report. |
| [`docs/release/V0.5.0-CROSS-PLATFORM-VERIFICATION.md`](release/V0.5.0-CROSS-PLATFORM-VERIFICATION.md) | Cross-platform automated vs. physical hardware verification matrix (Windows, Linux, macOS). |
| [`docs/release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) | Historical Phase 4.2 native Rust application logic migration and Settings/Platinum Black redesign report. |
| [`docs/release/V0.4.0-RELEASE-NOTES.md`](release/V0.4.0-RELEASE-NOTES.md) | Historical release notes for `v0.4.0` (Phase 3.1). |
| [`docs/release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/V0.4.0-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) | Complete Phase 3.1 verification report, test matrix, dependency audit, packaging evidence, and honest blocked/untested disclosure. |
| [`docs/release/V0.4.0-PRE-CLEANUP-MIGRATION-AUDIT.md`](release/V0.4.0-PRE-CLEANUP-MIGRATION-AUDIT.md) | Pre-cleanup Python vs. Rust migration parity audit inventorying all 40 relocated pure-Python engines. |
| [`docs/release/V0.4.0-TEST-OWNERSHIP-AND-COVERAGE-MATRIX.md`](release/V0.4.0-TEST-OWNERSHIP-AND-COVERAGE-MATRIX.md) | Authoritative Rust vs. Python test ownership and security/protocol coverage matrix. |
| [`docs/release/V0.4.0-SECURITY-AND-DEPENDENCY-AUDIT.md`](release/V0.4.0-SECURITY-AND-DEPENDENCY-AUDIT.md) | Security and dependency audit documenting runtime `cryptography` removal and dev-only Rust/Python test tooling. |
| [`docs/release/V0.3.5-RELEASE-NOTES.md`](release/V0.3.5-RELEASE-NOTES.md) | Historical release notes for `v0.3.5` (Phase 3 native BLE runtime). |
| [`docs/release/V0.3.4-RELEASE-NOTES.md`](release/V0.3.4-RELEASE-NOTES.md) | Historical release notes for `v0.3.4` (Phase 2.2) with verified cross-platform SHA-256 checksums. |
| [`docs/release/V0.3.4-RUST-MIGRATION-PERFORMANCE-AND-SECURITY-IMPACT.md`](release/V0.3.4-RUST-MIGRATION-PERFORMANCE-AND-SECURITY-IMPACT.md) | Detailed `v0.3.2 → v0.3.4` Rust migration impact report with measured benchmarks, FFI/memory analysis, and security evidence. |
| [`docs/release/PHASE-2.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md`](release/PHASE-2.2-IMPLEMENTATION-AND-VERIFICATION-REPORT.md) | Historical Phase 2.2 audit, implementation record, anti-pattern audit, and release verification evidence. |
| [`docs/REQUIREMENTS.md`](REQUIREMENTS.md) | Functional (`FR-*`) and Non-Functional (`NFR-*`) requirements matrix with current `v0.7.2` implementation status. |
| [`docs/DEVELOPMENT.md`](DEVELOPMENT.md) | Developer environment setup (`uv`, Rust `cargo`, `maturin`), testing, linting, benchmarking, and debugging guide. |
| [`docs/RELEASE_PROCESS.md`](RELEASE_PROCESS.md) | Release engineering workflow, version synchronization checklist, CI/CD pipelines, packaging scripts, and artifact verification. |

---

## 4. Binary Protocol & Mesh Specifications

| Document | Description |
| :--- | :--- |
| [`docs/protocol/OVERVIEW.md`](protocol/OVERVIEW.md) | High-level overview of the BitChat v1 binary wire protocol, BLE GATT UUIDs, LAN framing, and Rust/Python module mapping. |
| [`docs/protocol/PACKET_FORMAT.md`](protocol/PACKET_FORMAT.md) | Byte-level specification of the big-endian `BitchatPacket` header (`FIXED_HEADER_SIZE = 14`, `MINIMUM_PACKET_SIZE = 22`), flags, and PKCS#7-style block padding. |
| [`docs/protocol/MESSAGE_TYPES.md`](protocol/MESSAGE_TYPES.md) | Complete specification of the protocol `MessageType` codes (`0x01`–`0x25`) and their inner payload formats. |
| [`docs/protocol/FRAGMENTATION.md`](protocol/FRAGMENTATION.md) | MTU-aware packet fragmentation (`> 500` bytes), 13-byte fragment headers, inter-fragment pacing, and bounded reassembly (`NativeFragmentReassembler`). |
| [`docs/protocol/ROUTING.md`](protocol/ROUTING.md) | Multi-hop flood routing, TTL bounds, SHA-256 deduplication cache (`NativePacketDeduplicator`), peer rate limiting (`NativePeerRateLimiter`), and Store-and-Forward buffering (`StoreAndForwardQueue`). |
| [`docs/protocol/COMPATIBILITY.md`](protocol/COMPATIBILITY.md) | Interoperability status between BitChat RustPy (`v0.7.2`) and external BitChat reference implementations (`bitchat-tui`), including controlled legacy peer-ID compatibility. |

---

## 5. Security, Privacy & Legal Documentation

| Document | Description |
| :--- | :--- |
| [`SECURITY.md`](../SECURITY.md) | Private vulnerability reporting policy, supported versions, audit status, and matrix of implemented protections vs. known limitations. |
| [`docs/security/CRYPTOGRAPHY.md`](security/CRYPTOGRAPHY.md) | Cryptographic primitives (`X25519`, `Ed25519`, `AES-256-GCM`, `HKDF-SHA256`, `PBKDF2-HMAC-SHA256`) and identity key derivation. |
| [`docs/security/NOISE.md`](security/NOISE.md) | `Noise_XX_25519_ChaChaPoly_SHA256` 3-message mutual authentication handshake and authoritative Rust transport encryption state machine. |
| [`docs/security/THREAT_MODEL.md`](security/THREAT_MODEL.md) | Adversary threat model, trust boundaries, TOFU vs. `maximum` security mode, and residual risks. |
| [`docs/security/DATA_HANDLING.md`](security/DATA_HANDLING.md) | Technical inventory of local files (`~/.bitchat/`), network broadcasts, in-memory retention, and deletion semantics. |
| [`PRIVACY_POLICY.md`](../PRIVACY_POLICY.md) | Official project Privacy Policy (Draft for publisher/legal review; plain-text installer copy at [`packaging/windows/legal/PRIVACY_POLICY.txt`](../packaging/windows/legal/PRIVACY_POLICY.txt)). |
| [`TERMS_OF_USE.md`](../TERMS_OF_USE.md) | Terms of Use & Operational Notice supplementing the MIT License (Draft for publisher/legal review; plain-text installer copy at [`packaging/windows/legal/TERMS_OF_USE.txt`](../packaging/windows/legal/TERMS_OF_USE.txt)). |
| [`LICENSE`](../LICENSE) | Full text of the MIT License governing the repository. |

---

## 6. Community & Packaging Reference

| Document | Description |
| :--- | :--- |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md) | Contribution workflow, code style, Rust/Python test requirements, and pull request guidelines. |
| [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) | Contributor Covenant Code of Conduct and enforcement reporting procedures. |
| [`packaging/linux/flatpak/README.md`](../packaging/linux/flatpak/README.md) | Building and running the Linux Flatpak bundle (`io.github.java_mx.bitchat`). |
| [`packaging/linux/snap/README.md`](../packaging/linux/snap/README.md) | Building and running the Linux Snap package (`snapcraft.yaml`). |
| [`nim/README.md`](../nim/README.md) | Historical note on the archived pre-Rust Nim FFI prototype (superseded by `rust/bitchat-core`). |
