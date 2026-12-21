/**
 * BitChat Official Website — Technical Documentation Interactions
 * Owns only the 5-stage BLE/LAN protocol documentation viewer and
 * 4-layer architecture inspector. Zero simulations, zero mock nodes.
 */
(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. How BitChat Works — 5-Stage Technical Reference (BLE / LAN)
     -------------------------------------------------------------------------- */
  const WORKFLOW_DATA = {
    ble: [
      {
        num: '01',
        title: 'Device Discovery',
        badge: 'BLE Advertising & Scanning',
        desc: 'Nearby devices broadcast connectable Bluetooth Low Energy advertisements carrying the canonical BitChat GATT Service UUID. Active Central scanners filter strictly on that service UUID so unrelated Bluetooth devices are ignored.',
        wire:
          'Service UUID : F47B5E2D-4A9E-4C5A-9B3F-8E1D2C3A4B5C\n' +
          'Role Engine  : Windows WinRT and Linux BlueZ D-Bus (Central + Peripheral)\n' +
          'macOS Status : CoreBluetooth capability probe + Bleak Central (Peripheral unimplemented)',
        specs: [
          ['Transport Driver', 'rust/bitchat-core/src/ble/'],
          ['Degraded Mode', 'Central scanning stays active if GATT hosting fails'],
        ],
      },
      {
        num: '02',
        title: 'Peer Identification',
        badge: 'Identity & NativePeerRegistry',
        desc: 'Each node derives a persistent 64-character SHA-256 fingerprint from its X25519 public key and uses the first 8 bytes (16 lowercase hex characters) as its peer_id. Self-peer advertisements are filtered out before entering the peer table.',
        wire:
          'peer_id     : SHA-256(x25519_public)[:8].hex()  (16 lowercase hex chars)\n' +
          'fingerprint : SHA-256(x25519_public).hex()      (64 lowercase hex chars)\n' +
          'Storage     : ~/.bitchat/identity.json (POSIX 0600 or Win32 protected DACL)',
        specs: [
          ['Peer State Engine', 'NativePeerRegistry (8 explicit lifecycle states)'],
          ['Discovery Invariant', 'Discovered never implies trusted'],
        ],
      },
      {
        num: '03',
        title: 'Connection Establishment',
        badge: 'GATT Characteristic & MTU Chunking',
        desc: 'Central connects to the peer peripheral, resolves the BitChat GATT characteristic, subscribes to notifications, and negotiates ATT MTU. Payloads exceeding 500 bytes are split into 150-byte maximum paced fragments with 13-byte headers.',
        wire:
          'GATT Char UUID : A1B2C3D4-E5F6-4A5B-8C9D-0E1F2A3B4C5D\n' +
          'Properties     : write-without-response + notify\n' +
          'Fragmentation  : Payloads over 500 B split into 13 B header + up to 150 B chunks (20 ms pacing)',
        specs: [
          ['Reassembly Cap', 'MAX_REASSEMBLED_BYTES = 150,000'],
          ['Pre-Ready Buffer', 'NativeBleConnectionEngine'],
        ],
      },
      {
        num: '04',
        title: 'Noise XX Handshake',
        badge: 'Noise_XX_25519_ChaChaPoly_SHA256',
        desc: 'Peers execute a 3-message mutually authenticated Noise XX handshake inside Rust (_bitchat_core). Role assignment is deterministic by peer_id comparison. Static public keys are verified against TOFU contacts or explicit /verify fingerprints.',
        wire:
          'Message 1 (Initiator to Responder) : e\n' +
          'Message 2 (Responder to Initiator) : e, ee, s, es\n' +
          'Message 3 (Initiator to Responder) : s, se\n' +
          'Result                             : Split send and receive ChaCha20-Poly1305 cipher states',
        specs: [
          ['Oracle Tested', 'Independent Rust snow oracle (4/4 vectors)'],
          ['Replay Protection', '1,024-entry sliding nonce window'],
        ],
      },
      {
        num: '05',
        title: 'Message Communication',
        badge: 'Direct Encrypted DM & Multi-Hop Mesh',
        desc: 'Direct messages travel encrypted end-to-end under the established Noise XX transport keys. Public broadcasts and relayed frames traverse multi-hop peers with bounded TTL (1 to 7), SHA-256 deduplication, per-peer rate limiting, and RAM-only Store-and-Forward.',
        wire:
          'Packet Header : 14-byte big-endian fixed header (22 B minimum padded)\n' +
          'Mesh Relay    : TTL 1 to 7, 10 to 50 ms collision jitter, SHA-256[:16] dedup\n' +
          'Store-Forward : Up to 100 packets / 256 KB RAM, 300 s TTL (zero disk chat history)',
        specs: [
          ['Wire Codec', 'rust/bitchat-core/src/protocol.rs'],
          ['Chat Persistence', 'Ephemeral RAM only (no SQLite)'],
        ],
      },
    ],
    lan: [
      {
        num: '01',
        title: 'Device Discovery',
        badge: 'LAN Rust/Tokio UDP 41234',
        desc: 'NativeLanTransportManager enumerates OS network interfaces via Win32 GetAdaptersAddresses and POSIX getifaddrs, computes exact CIDR subnet broadcast addresses, and broadcasts BC_DISCOVER_V1 UDP beacons on port 41234.',
        wire:
          'UDP Port    : 41234 (exact-CIDR per-interface broadcast)\n' +
          'Beacon Type : BC_DISCOVER_V1 (peer_id, nickname, tcp_port, Wi-Fi SSID)\n' +
          'Rate Guard  : NativeIpRateLimiter (10 packets/sec per source IP)',
        specs: [
          ['Transport Driver', 'rust/bitchat-core/src/lan/'],
          ['NIC Scoring', 'Prioritizes physical Wi-Fi and Ethernet interfaces'],
        ],
      },
      {
        num: '02',
        title: 'Peer Identification',
        badge: 'Loopback & Self-Peer Guards',
        desc: 'Incoming LAN beacons are validated in Rust against the local peer_id and local interface IPv4/IPv6 addresses so a node never connects to itself or loopback addresses. Distinct BLE and LAN records are tracked independently.',
        wire:
          'Validation   : Reject 127.0.0.0/8, ::1, and local interface IP addresses\n' +
          'Identity Key : X25519 + Ed25519 stored in ~/.bitchat/identity.json\n' +
          'Trust Model  : TOFU (Normal mode) or mandatory /verify (Maximum mode)',
        specs: [
          ['Port Guard', 'Distinct UDP discovery and TCP transport ports'],
          ['Identity ACL', 'Win32 protected DACL / POSIX 0600'],
        ],
      },
      {
        num: '03',
        title: 'Connection Establishment',
        badge: 'Framed Tokio TCP 41235',
        desc: 'BitChat opens direct framed TCP sessions on port 41235 (up to 32 concurrent links). Simultaneous connection attempts between two peers are deterministically arbitrated so only one canonical socket survives.',
        wire:
          'TCP Port     : 41235 (MAX_CONCURRENT_CONNECTIONS = 32)\n' +
          'Stream Frame : 4-byte magic BC\\x01\\x00 + 4-byte uint32 payload length\n' +
          'Frame Cap    : 65,536 bytes maximum per frame (fail-closed rejection)',
        specs: [
          ['Framing Engine', 'NativeStreamFramer (Rust)'],
          ['Firewall Helper', 'Opt-in Windows bitchat-fw-helper'],
        ],
      },
      {
        num: '04',
        title: 'Noise XX Handshake',
        badge: 'Noise_XX_25519_ChaChaPoly_SHA256',
        desc: 'Over the framed TCP stream, both peers run the exact same Rust Noise XX 3-message handshake used on BLE. Ephemeral Diffie-Hellman keys are zeroized on drop and session teardown.',
        wire:
          'Handshake      : M1 (e), M2 (e, ee, s, es), M3 (s, se)\n' +
          'Key Scrubbing  : zeroize::ZeroizeOnDrop on secrets and session state\n' +
          'Nonce Guard    : Fail-closed on u32::MAX exhaustion and nonce-0 replay',
        specs: [
          ['Protocol Parity', 'Identical cryptography over BLE and LAN'],
          ['Audit Status', 'No formal third-party audit yet'],
        ],
      },
      {
        num: '05',
        title: 'Message Communication',
        badge: 'Direct Encrypted DM & Local Broadcast',
        desc: 'Encrypted direct messages and #public channel messages flow directly between LAN peers through NativeProtocolEngine inside the standalone Rust process with zero Python or FFI overhead and zero central server involvement.',
        wire:
          'Pipeline : Tokio TCP frames decoded, routed, and decrypted in NativeProtocolEngine\n' +
          'UI Layer : Native Rust Ratatui/Crossterm TUI renders events directly from AsyncSessionRuntime\n' +
          'Shutdown : 7-phase coordinated teardown with key zeroization',
        specs: [
          ['Cross-OS LAN', 'Active on Windows, Linux, and macOS'],
          ['Server Required', 'None (100% local peer-to-peer)'],
        ],
      },
    ],
  };

  let currentTransport = 'ble';
  let currentStepIdx = 0;

  const stepBtns = document.querySelectorAll('.workflow-step-btn');

  function renderWorkflow() {
    const items = WORKFLOW_DATA[currentTransport];
    if (!items) return;
    const item = items[currentStepIdx] || items[0];

    stepBtns.forEach(function (btn, idx) {
      btn.classList.toggle('active', idx === currentStepIdx);
      btn.setAttribute('aria-selected', String(idx === currentStepIdx));
    });

    const badge = document.getElementById('wf-badge');
    const title = document.getElementById('wf-title');
    const desc = document.getElementById('wf-desc');
    const wire = document.getElementById('wf-wire');
    const spec1k = document.getElementById('wf-spec1-k');
    const spec1v = document.getElementById('wf-spec1-v');
    const spec2k = document.getElementById('wf-spec2-k');
    const spec2v = document.getElementById('wf-spec2-v');

    if (badge) badge.textContent = item.num + ' / ' + item.badge;
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = item.desc;
    if (wire) wire.textContent = item.wire;
    if (spec1k) spec1k.textContent = item.specs[0][0];
    if (spec1v) spec1v.textContent = item.specs[0][1];
    if (spec2k) spec2k.textContent = item.specs[1][0];
    if (spec2v) spec2v.textContent = item.specs[1][1];
  }

  window.addEventListener('bitchat:transport-change', function (event) {
    const next = event && event.detail && event.detail.transport;
    if (next === 'ble' || next === 'lan') {
      currentTransport = next;
      renderWorkflow();
    }
  });

  stepBtns.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      currentStepIdx = idx;
      renderWorkflow();
    });
  });

  if (stepBtns.length > 0) {
    renderWorkflow();
  }

  /* --------------------------------------------------------------------------
     2. Technical Architecture Layer Inspector
     -------------------------------------------------------------------------- */
  const ARCH_LAYERS = {
    presentation: {
      code: 'LAYER 01 / NATIVE RUST TUI FRONTEND',
      title: 'Rust Ratatui + Crossterm TUI',
      summary:
        'In v0.7.0, BitChat ships as a 100% Rust-only application with an embedded Ratatui + Crossterm terminal UI (rust/bitchat-tui), full mouse and keyboard parity, Midnight & Platinum Black themes, and zero Python runtime dependency.',
      modules: [
        [
          'rust/bitchat-tui/src/app/{state,actions}.rs',
          'Complete interactive TUI state machine, centralized keybinding registry, and non-blocking event handling',
        ],
        [
          'rust/bitchat-tui/src/ui/screens/{home,chat,peers,settings,commands,telemetry}.rs',
          'Theme-adaptable pixel Home screen, live Chat, Peers, modal 8-category Settings with PATH integration, Commands & Telemetry',
        ],
        [
          'rust/bitchat-cli/src/main.rs',
          'Single standalone binary entry point: TUI (default), --cli, --configure, --startup, --repair-firewall, --uninstall',
        ],
      ],
    },
    ffi: {
      code: 'LAYER 02 / ASYNC SESSION BOUNDARY',
      title: 'Zero-FFI AsyncSessionRuntime (Tokio)',
      summary:
        'Python and PyO3 are completely retired from production in v0.7.0. The native TUI and CLI communicate directly with rust/bitchat-core over bounded in-process Tokio channels with zero CPython or FFI overhead.',
      modules: [
        [
          'rust/bitchat-core/src/application/session.rs',
          'Unified NativeSessionRuntime + AsyncSessionRuntime (bitchat 0.7.0 linked directly to bitchat-core 0.7.0)',
        ],
        [
          'rust/bitchat-core/Cargo.toml',
          'Pure rlib crate with zero pyo3 or CPython dependencies in Cargo.lock and production binaries',
        ],
        [
          'Cargo.toml',
          '4-crate Cargo workspace (bitchat-core, bitchat-tui, bitchat-cli, bitchat-fw-helper) producing 3.25 MB standalone Windows EXE',
        ],
      ],
    },
    core: {
      code: 'LAYER 03 / AUTHORITATIVE RUST BACKEND',
      title: 'rust/bitchat-core (Protocol, Crypto & App Logic)',
      summary:
        'Rust is the sole production owner of binary wire codecs, cryptography, Noise XX sessions, mesh routing, application domains (Connect, Settings, Peers, Commands, System Telemetry, Shutdown), and hardened local JSON storage.',
      modules: [
        [
          'rust/bitchat-core/src/{connect,settings,peers,commands,telemetry,application}/',
          'NativeApplicationBackend: 11-state Connect FSM, schema v2 Settings, TOFU Peers, Telemetry redaction, 7-phase Shutdown',
        ],
        [
          'rust/bitchat-core/src/{protocol,fragmentation,framing,crypto,noise,mesh,engine}.rs',
          'Noise_XX_25519_ChaChaPoly_SHA256, X25519/Ed25519 with ZeroizeOnDrop, MTU reassembly, and multi-hop mesh router',
        ],
        [
          'rust/bitchat-core/src/storage/identity.rs',
          'JSON-only ~/.bitchat/identity.json secured pre-write with Win32 protected DACL (Windows) or 0600 (POSIX); zero SQLite',
        ],
      ],
    },
    transports: {
      code: 'LAYER 04 / PLATFORM TRANSPORTS & ISOLATION',
      title: 'Native BLE, Rust/Tokio LAN & Offline Mode',
      summary:
        'Transport implementations are isolated behind clear platform boundaries. BLE and LAN failures never disable each other, and Offline Mode runs with zero radio or socket activity.',
      modules: [
        [
          'rust/bitchat-core/src/ble/{windows_winrt,linux_bluez,macos_corebt}.rs',
          'Native WinRT (Windows) and BlueZ D-Bus (Linux) Central+Peripheral; truthful macOS CoreBluetooth probe (Peripheral unimplemented)',
        ],
        [
          'rust/bitchat-core/src/lan/',
          'Rust/Tokio UDP 41234 discovery + TCP 41235 framed sessions + native OS NIC enumeration (GetAdaptersAddresses / getifaddrs)',
        ],
        [
          'rust/bitchat-fw-helper/ & prototypes/rust-frontend/',
          'Opt-in elevated Windows firewall helper (main app stays unelevated); experimental Rust TUI isolated outside production builds',
        ],
      ],
    },
  };

  const archBtns = document.querySelectorAll('.arch-layer');

  function renderArchLayer(key) {
    const data = ARCH_LAYERS[key];
    if (!data) return;
    archBtns.forEach(function (btn) {
      const isSelected = btn.getAttribute('data-layer') === key;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
    const codeEl = document.getElementById('arch-detail-code');
    const titleEl = document.getElementById('arch-detail-title');
    const sumEl = document.getElementById('arch-detail-summary');
    const listEl = document.getElementById('arch-detail-modules');
    if (codeEl) codeEl.textContent = data.code;
    if (titleEl) titleEl.textContent = data.title;
    if (sumEl) sumEl.textContent = data.summary;
    if (listEl) {
      listEl.innerHTML = data.modules
        .map(function (m) {
          return (
            '<li><span class="arch-mod-path">' +
            escapeHtml(m[0]) +
            '</span><span class="arch-mod-desc">' +
            escapeHtml(m[1]) +
            '</span></li>'
          );
        })
        .join('');
    }
  }

  archBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      renderArchLayer(btn.getAttribute('data-layer'));
    });
  });

  if (archBtns.length > 0) {
    renderArchLayer('core');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
})();
