#!/usr/bin/env python3
"""Unit tests for scripts/issue_triage.py."""

from __future__ import annotations

import unittest

import issue_triage


class IssueTriageTests(unittest.TestCase):
    def test_bug_report_crash_windows_ble_critical(self) -> None:
        body = """
### BitChat Version

0.7.2

### Operating System

Windows 11

### CPU Architecture

x86_64 (64-bit Intel / AMD)

### Installation Method

Windows Installer (.exe)

### Affected BitChat Component

Bluetooth LE (BLE) Transport

### Active Transport (if applicable)

Bluetooth LE (BLE)

### Bug Description

BitChat crashes with a Rust panic immediately when starting BLE Peripheral advertising on Windows 11.

### Steps to Reproduce

1. Run `bitchat --transport bluetooth`
2. Observe panic in WinRT GATT service registration.

### Expected Behavior

BLE advertising starts cleanly.

### Actual Behavior

Application panics and exits immediately.

### Reproducibility

Always (100% reproducible)

### Error Logs or Terminal Output

```text
thread 'main' panicked at windows_winrt.rs:212
```
"""
        res = issue_triage.classify_issue(
            title="[Bug]: Panic on BLE startup on Windows 11",
            body=body,
            existing_labels=["bug", "needs-triage"],
            event_action="opened",
        )
        self.assertIn("bug", res.categories)
        self.assertIn("windows", res.components)
        self.assertIn("ble", res.components)
        self.assertEqual(res.priority, "priority:critical")
        self.assertTrue(res.needs_triage)
        self.assertFalse(res.missing_diagnostics)

    def test_bug_report_minor_ui_low_priority(self) -> None:
        body = """
### BitChat Version

0.7.2

### Operating System

Linux (Debian / Ubuntu)

### Affected BitChat Component

Terminal UI (Ratatui TUI)

### Bug Description

Minor UI alignment clipping in the peer sidebar padding when resizing terminal to 80 columns.

### Steps to Reproduce

1. Launch `bitchat`
2. Resize window to 80x24.

### Reproducibility

Always (100% reproducible)

### Error Logs or Terminal Output

_No response_
"""
        res = issue_triage.classify_issue(
            title="[Bug]: Minor UI alignment in peer sidebar",
            body=body,
            existing_labels=["bug", "needs-triage"],
            event_action="opened",
        )
        self.assertEqual(res.categories, ["bug"])
        self.assertIn("linux", res.components)
        self.assertIn("tui", res.components)
        self.assertEqual(res.priority, "priority:low")
        self.assertFalse(res.needs_triage)
        self.assertTrue(res.missing_diagnostics)

    def test_bug_insufficient_info_falls_back_to_needs_triage(self) -> None:
        res = issue_triage.classify_issue(
            title="[Bug]: broken",
            body="### Bug Description\n\nDoesn't work.",
            existing_labels=["bug"],
            event_action="opened",
        )
        self.assertIn("bug", res.categories)
        self.assertIsNone(res.priority)
        self.assertTrue(res.needs_triage)
        self.assertEqual(res.components, [])

    def test_security_mention_escalates_and_adds_advisory_notice(self) -> None:
        res = issue_triage.classify_issue(
            title="Potential authentication bypass in Noise XX handshake",
            body="I think there may be a replay attack and authentication bypass in bitchat-core noise handshake.",
            existing_labels=[],
            event_action="opened",
        )
        self.assertIn("security", res.categories)
        self.assertIn("core", res.components)
        self.assertEqual(res.priority, "priority:critical")
        self.assertTrue(res.security_alert)
        self.assertTrue(res.needs_triage)

        comment = issue_triage.render_acknowledgement(res, "researcher")
        self.assertIn(issue_triage.COMMENT_MARKER, comment)
        self.assertIn("GitHub Security Advisories", comment)

    def test_feature_request_macos_ble_medium(self) -> None:
        body = """
### Area of BitChat

Bluetooth LE (BLE) Transport

### Problem or Limitation

macOS Apple Silicon currently lacks native CoreBluetooth BLE Central and Peripheral support.

### Proposed Solution

Implement native Rust CoreBluetooth bindings in bitchat-core for macOS.

### Detailed Use Case

Allow macOS laptops to communicate over BLE directly with Windows and Linux BitChat nodes without Wi-Fi.
"""
        res = issue_triage.classify_issue(
            title="[Feature]: Add native CoreBluetooth BLE support for macOS",
            body=body,
            existing_labels=["enhancement", "needs-triage"],
            event_action="opened",
        )
        self.assertEqual(res.categories, ["enhancement"])
        self.assertIn("ble", res.components)
        self.assertIn("macos", res.components)
        self.assertIn("core", res.components)
        self.assertEqual(res.priority, "priority:medium")
        self.assertFalse(res.needs_triage)

    def test_documentation_website_issue(self) -> None:
        body = """
### Documentation Page or Section

https://java-mx.github.io/bitchat-rustpy/downloads.html

### Issue Category

Broken link or missing asset

### What Is Incorrect, Missing, or Unclear?

The checksum verification link in downloads.html points to an outdated anchor.
"""
        res = issue_triage.classify_issue(
            title="[Docs]: Broken link on downloads.html",
            body=body,
            existing_labels=["documentation", "needs-triage"],
            event_action="opened",
        )
        self.assertEqual(res.categories, ["documentation"])
        self.assertIn("website", res.components)
        self.assertEqual(res.priority, "priority:medium")
        self.assertFalse(res.needs_triage)

    def test_technical_support_lan_firewall_windows(self) -> None:
        body = """
### BitChat Version

0.7.2

### Operating System

Windows 11

### CPU Architecture

x86_64 (64-bit Intel / AMD)

### Installation Method

WinGet (Java-Mx.BitChat)

### Relevant BitChat Component

Local Network (LAN / Wi-Fi) & Firewall

### Description of the Problem

LAN peers on my Wi-Fi subnet do not discover each other on UDP 41234 / TCP 41235.

### Troubleshooting Already Attempted

Ran `bitchat --configure` and confirmed both laptops are on the same private Wi-Fi network.
"""
        res = issue_triage.classify_issue(
            title="[Support]: LAN peers not discovered on Windows 11",
            body=body,
            existing_labels=["support", "needs-triage"],
            event_action="opened",
        )
        self.assertEqual(res.categories, ["support"])
        self.assertIn("windows", res.components)
        self.assertIn("lan", res.components)
        self.assertEqual(res.priority, "priority:medium")
        self.assertTrue(res.needs_triage)

    def test_dependency_issue_detection(self) -> None:
        res = issue_triage.classify_issue(
            title="Update Cargo.lock for new zbus crate version",
            body="Please check cargo audit and bump the dependency in Cargo.toml to the latest crates.io release.",
            existing_labels=[],
            event_action="opened",
        )
        self.assertIn("dependencies", res.categories)
        self.assertEqual(res.priority, "priority:medium")
        self.assertTrue(res.needs_triage)

    def test_edited_preserves_maintainer_priority(self) -> None:
        res = issue_triage.classify_issue(
            title="[Bug]: Minor UI alignment in peer sidebar",
            body="### Bug Description\n\nMinor UI alignment clipping in Ratatui TUI sidebar.\n\n### Reproducibility\n\nAlways (100% reproducible)",
            existing_labels=["bug", "priority:high"],
            event_action="edited",
        )
        self.assertEqual(res.priority, "priority:high")
        self.assertFalse(res.needs_triage)


if __name__ == "__main__":
    unittest.main()
