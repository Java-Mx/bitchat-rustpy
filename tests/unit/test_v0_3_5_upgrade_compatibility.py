"""Historical v0.3.5 -> v0.4.0 upgrade and backward-compatibility tests.

Verifies that user identity (`identity.json`), configuration and known contacts
(`config.json`), wire protocol packets, Inno Setup AppId, WinGet package identity,
and default uninstaller data preservation remain 100% compatible when upgrading
from the publicly released v0.3.5 format to v0.4.0.

Note: BitChat intentionally uses no SQLite database in any version nor future.
"""

from __future__ import annotations

import json
import os
import shutil
import stat
from pathlib import Path

from bitchat.platform.uninstaller import run_uninstaller
from bitchat.protocol.constants import MessageType
from bitchat.protocol.decoder import decode_packet
from bitchat.protocol.reassembly import FragmentReassembler
from bitchat.storage.config import FileConfigStorage

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
FIXTURES_DIR = Path(__file__).resolve().parent.parent / "fixtures" / "v0_3_5"


def test_v0_3_5_identity_and_config_load_intact_without_reset(tmp_path: Path) -> None:
    """Upgrading from v0.3.5 preserves identity keys, peer ID, config, and contacts."""
    user_dir = tmp_path / ".bitchat"
    user_dir.mkdir(parents=True)
    cfg_dst = user_dir / "config.json"
    id_dst = user_dir / "identity.json"
    shutil.copy2(FIXTURES_DIR / "config.json", cfg_dst)
    shutil.copy2(FIXTURES_DIR / "identity.json", id_dst)

    expected_id_json = json.loads((FIXTURES_DIR / "identity.json").read_text("utf-8"))
    expected_cfg_json = json.loads((FIXTURES_DIR / "config.json").read_text("utf-8"))

    storage = FileConfigStorage(config_path=cfg_dst, identity_path=id_dst)
    loaded_identity = storage.load_or_create_identity()
    loaded_config = storage.load_config()

    # Exact identity preservation — zero silent reset
    assert loaded_identity.peer_id_hex == expected_id_json["peer_id"]
    assert loaded_identity.fingerprint == expected_id_json["fingerprint"]
    assert loaded_identity.x25519_private.hex() == expected_id_json["x25519_private"]
    assert loaded_identity.ed25519_private.hex() == expected_id_json["ed25519_private"]

    # On POSIX, identity.json permissions are tightened to owner-only 0600
    if os.name == "posix":
        mode = stat.S_IMODE(id_dst.stat().st_mode)
        assert mode == 0o600

    # Exact configuration and known peers (contacts) preservation
    assert loaded_config.nickname == expected_cfg_json["nickname"]
    assert loaded_config.density == "compact"
    assert loaded_config.accent == "emerald"
    assert loaded_config.max_hops == 5
    assert loaded_config.inter_fragment_delay_ms == 25
    assert loaded_config.contacts == expected_cfg_json["contacts"]

    # Round-trip saving config does not disturb identity.json
    storage.save_config(loaded_config)
    reloaded_identity = storage.load_identity()
    assert reloaded_identity is not None
    assert reloaded_identity.fingerprint == expected_id_json["fingerprint"]


def test_v0_3_5_wire_packets_decode_and_reassemble_cleanly() -> None:
    """Wire packets captured from v0.3.5 decode and reassemble cleanly in v0.4.0."""
    wire = json.loads((FIXTURES_DIR / "wire_packets.json").read_text("utf-8"))
    expected_id = json.loads((FIXTURES_DIR / "identity.json").read_text("utf-8"))

    ann = decode_packet(bytes.fromhex(wire["announce_unpadded_hex"]))
    assert ann.message_type == MessageType.Announce
    assert ann.sender_id.hex() == expected_id["peer_id"]
    assert ann.payload == b"v0.3.5-UpgradeUser"

    dm = decode_packet(bytes.fromhex(wire["dm_unpadded_hex"]))
    assert dm.message_type == MessageType.Message
    assert dm.recipient_id is not None
    assert dm.recipient_id.hex() == "a1b2c3d4e5f60708"
    assert dm.payload == b"Hello from v0.3.5 wire format"

    ack = decode_packet(bytes.fromhex(wire["ack_unpadded_hex"]))
    assert ack.message_type == MessageType.DeliveryAck
    assert ack.payload == b"msg-v035-001"

    reasm = FragmentReassembler()
    assembled: bytes | None = None
    for frag_hex in wire["fragment_packets_hex"]:
        frag_pkt = decode_packet(bytes.fromhex(frag_hex))
        assembled = reasm.add_fragment_packet(frag_pkt)
    assert assembled is not None
    large_pkt = decode_packet(assembled)
    assert large_pkt.payload.decode("utf-8") == wire["large_payload_utf8"]


def test_v0_3_5_default_uninstall_preserves_user_data(tmp_path: Path) -> None:
    """Default uninstall dry-run/plan never marks ~/.bitchat identity/config for deletion."""
    user_dir = tmp_path / ".bitchat"
    user_dir.mkdir(parents=True)
    shutil.copy2(FIXTURES_DIR / "config.json", user_dir / "config.json")
    shutil.copy2(FIXTURES_DIR / "identity.json", user_dir / "identity.json")

    report = run_uninstaller(
        remove_user_data=False,
        dry_run=False,
        extra_user_data_dirs=[user_dir],
        include_system_paths=False,
    )
    assert report.remove_user_data is False
    assert (user_dir / "config.json").is_file()
    assert (user_dir / "identity.json").is_file()


def test_windows_installer_appid_and_winget_identity_preserved() -> None:
    """Upgrade identity invariants: Inno Setup AppId and WinGet ID/Moniker must not change."""
    iss_text = (REPO_ROOT / "packaging" / "windows" / "bitchat.iss").read_text("utf-8")
    assert "{{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}" in iss_text

    winget_singleton = (
        REPO_ROOT / "packaging" / "windows" / "winget" / "Java-Mx.BitChat.yaml"
    ).read_text("utf-8")
    assert "PackageIdentifier: Java-Mx.BitChat" in winget_singleton
    assert "Moniker: bitchat-rustpy" in winget_singleton
