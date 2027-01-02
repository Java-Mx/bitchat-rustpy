#!/usr/bin/env python3
"""Automated GitHub Issue Triage engine for BitChat (Java-Mx/bitchat-rustpy).

Reads a GitHub Actions `issues` webhook event payload (`GITHUB_EVENT_PATH`),
classifies category, affected components/platforms, and conservative provisional
priority, applies labels via the GitHub REST API, and posts or updates a single
deduplicated acknowledgement comment (`<!-- bitchat-issue-triage -->`).

Security & safety design:
- Uses only Python standard library modules (`json`, `os`, `re`, `urllib`).
- Never executes shell commands or evaluates untrusted issue text.
- Preserves human maintainer priority decisions on `edited` / `reopened`.
- Never assigns a definitive priority when evidence is insufficient; applies
  `needs-triage` instead.
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

COMMENT_MARKER = "<!-- bitchat-issue-triage -->"
SECURITY_ADVISORY_URL = (
    "https://github.com/Java-Mx/bitchat-rustpy/security/advisories/new"
)
SUPPORT_GUIDE_URL = "https://github.com/Java-Mx/bitchat-rustpy/blob/main/SUPPORT.md"

PRIORITY_LABELS = (
    "priority:critical",
    "priority:high",
    "priority:medium",
    "priority:low",
)

CATEGORY_LABELS = (
    "bug",
    "enhancement",
    "support",
    "documentation",
    "security",
    "dependencies",
)

COMPONENT_LABELS = (
    "core",
    "cli",
    "tui",
    "ble",
    "lan",
    "windows",
    "linux",
    "macos",
    "website",
    "packaging",
    "release",
)


@dataclass(frozen=True)
class TriageResult:
    """Deterministic classification output for a single GitHub issue."""

    categories: list[str] = field(default_factory=list)
    components: list[str] = field(default_factory=list)
    priority: str | None = None
    needs_triage: bool = False
    security_alert: bool = False
    missing_diagnostics: bool = False
    reasons: list[str] = field(default_factory=list)

    def all_target_labels(self) -> list[str]:
        labels: list[str] = []
        for lbl in self.categories + self.components:
            if lbl not in labels:
                labels.append(lbl)
        if self.priority and self.priority not in labels:
            labels.append(self.priority)
        if self.needs_triage and "needs-triage" not in labels:
            labels.append("needs-triage")
        return labels


def parse_form_sections(body: str) -> dict[str, str]:
    """Parse GitHub Issue Form markdown (`### Heading\\n\\nValue`) into a dict."""
    sections: dict[str, str] = {}
    if not body:
        return sections

    heading_re = re.compile(r"^###\s+(.+?)\s*$", re.MULTILINE)
    matches = list(heading_re.finditer(body))
    for idx, m in enumerate(matches):
        key = m.group(1).strip().lower()
        start = m.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(body)
        val = body[start:end].strip()
        if val in ("_No response_", "No response", ""):
            val = ""
        sections[key] = val
    return sections


def _has_any(text: str, patterns: tuple[str, ...]) -> bool:
    return any(re.search(pat, text, re.IGNORECASE) for pat in patterns)


def _detect_categories(
    title: str,
    body: str,
    existing_labels: set[str],
    sections: dict[str, str],
) -> tuple[list[str], bool]:
    """Return `(categories, security_alert)`."""
    cats: list[str] = []
    title_l = title.lower().strip()
    combined = f"{title}\n{body}"

    # 1. Explicit form labels or title prefixes
    if "bug" in existing_labels or title_l.startswith("[bug]") or "steps to reproduce" in sections:
        cats.append("bug")
    if (
        "enhancement" in existing_labels
        or title_l.startswith("[feature]")
        or "proposed solution" in sections
    ):
        cats.append("enhancement")
    if (
        "support" in existing_labels
        or title_l.startswith("[support]")
        or "troubleshooting already attempted" in sections
    ):
        cats.append("support")
    if (
        "documentation" in existing_labels
        or title_l.startswith("[docs]")
        or "documentation page or section" in sections
    ):
        cats.append("documentation")

    # 2. Security vulnerability / cryptographic concern detection
    security_patterns = (
        r"\b(?:cve-\d{4}-\d+|rustsec-\d{4}-\d+)\b",
        r"\b(?:vulnerability|vulnerabilities|exploit|rce|remote code execution)\b",
        r"\b(?:authentication bypass|auth bypass|mitm|man-in-the-middle|replay attack)\b",
        r"\b(?:key leak|private key exposed|identity\.json leaked|memory corruption|buffer overflow)\b",
        r"\b(?:arbitrary code|privilege escalation|path traversal|zip[- ]slip)\b",
    )
    security_alert = _has_any(combined, security_patterns)
    if security_alert or "security" in existing_labels:
        if "security" not in cats:
            cats.append("security")

    # 3. Dependency-related detection
    dep_patterns = (
        r"\b(?:cargo\.lock|cargo\.toml|crates\.io|dependabot|cargo audit|cargo-deny)\b",
        r"\b(?:dependency|dependencies|crate version|upgrade crate|bump dependency|npm audit)\b",
    )
    if "dependencies" in existing_labels or _has_any(combined, dep_patterns):
        if "dependencies" not in cats:
            cats.append("dependencies")

    # 4. Content fallback if no primary form category detected
    if not any(c in cats for c in ("bug", "enhancement", "support", "documentation")):
        if _has_any(
            combined,
            (
                r"\b(?:crash|crashes|crashed|panic|panics|panicked|traceback|segfault|broken|fails to start|error:|exception)\b",
            ),
        ):
            cats.append("bug")
        elif _has_any(
            combined,
            (
                r"\b(?:feature request|would be great|please add|add support for|proposal|enhancement)\b",
            ),
        ):
            cats.append("enhancement")
        elif _has_any(
            combined,
            (
                r"\b(?:readme|docs/|documentation|typo|broken link|guide is outdated)\b",
            ),
        ):
            cats.append("documentation")
        elif _has_any(
            combined,
            (
                r"\b(?:how do i|how to|cannot install|help me|troubleshoot|question)\b",
            ),
        ):
            cats.append("support")

    return cats, security_alert


def _detect_components(
    title: str,
    body: str,
    sections: dict[str, str],
) -> list[str]:
    """Apply component and platform labels only when supported by concrete evidence."""
    comps: list[str] = []

    def add(label: str) -> None:
        if label not in comps:
            comps.append(label)

    # 1. Structured form dropdowns (highest confidence)
    os_val = sections.get("operating system", "").lower()
    if "windows" in os_val:
        add("windows")
    elif "linux" in os_val:
        add("linux")
    elif "macos" in os_val:
        add("macos")

    transport_val = sections.get("active transport (if applicable)", "").lower()
    if "bluetooth" in transport_val or "ble" in transport_val:
        add("ble")
    elif "lan" in transport_val or "wi-fi" in transport_val:
        add("lan")

    comp_val = (
        sections.get("affected bitchat component", "")
        + " "
        + sections.get("relevant bitchat component", "")
        + " "
        + sections.get("area of bitchat", "")
    ).lower()

    if any(k in comp_val for k in ("core engine", "protocol", "cryptography", "mesh routing", "peer trust")):
        add("core")
    if "terminal ui" in comp_val or "ratatui" in comp_val or "tui" in comp_val:
        add("tui")
    if "cli" in comp_val or "configuration" in comp_val or "settings" in comp_val:
        add("cli")
    if "bluetooth" in comp_val or "(ble)" in comp_val:
        add("ble")
    if "local network" in comp_val or "(lan" in comp_val or "firewall" in comp_val:
        add("lan")
    if "update center" in comp_val:
        add("release")
    if any(k in comp_val for k in ("installer", "packaging", "distribution", "installation / upgrade")):
        add("packaging")
    if "website" in comp_val:
        add("website")

    install_val = sections.get("installation method", "").lower()
    if any(
        k in install_val
        for k in ("winget", "rustyard", "msix", "appimage", "flatpak", ".deb", "installer (.exe)")
    ):
        # Only add packaging if issue text also talks about install/upgrade/package/path/checksum
        if _has_any(
            f"{title}\n{body}",
            (
                r"\b(?:install|installer|uninstall|upgrade|winget|rustyard|msix|appimage|flatpak|\.deb|checksum|sha256|path|smartscreen)\b",
            ),
        ):
            add("packaging")

    doc_loc = sections.get("documentation page or section", "").lower()
    if "github.io" in doc_loc or "website/" in doc_loc or ".html" in doc_loc:
        add("website")

    # 2. Unambiguous textual evidence across title + description/problem sections
    # Avoid matching generic dropdown labels or boilerplate; inspect title + narrative fields.
    narrative_parts = [title]
    for key in (
        "bug description",
        "steps to reproduce",
        "actual behavior",
        "problem or limitation",
        "proposed solution",
        "description of the problem",
        "what is incorrect, missing, or unclear?",
        "error logs or terminal output",
        "relevant logs and error messages",
    ):
        if sections.get(key):
            narrative_parts.append(sections[key])
    # Fallback to full body if issue was not created from a structured form
    if not sections and body:
        narrative_parts.append(body)
    narrative = "\n".join(narrative_parts)

    keyword_rules: list[tuple[str, tuple[str, ...]]] = [
        (
            "core",
            (
                r"\b(?:bitchat-core|noise[ _]xx|x25519|ed25519|chacha20|aes-gcm|wire protocol|mesh rout(?:er|ing)|fragmentation|streamframer|tofu)\b",
            ),
        ),
        (
            "tui",
            (
                r"\b(?:bitchat-tui|ratatui|crossterm|sidebar|modal|keybinding|theme editor|terminal ui|\btui\b)\b",
            ),
        ),
        (
            "cli",
            (
                r"\b(?:bitchat-cli|subcommand|--json|--configure|--cli|bitchat settings|bitchat status|bitchat peers)\b",
            ),
        ),
        (
            "ble",
            (
                r"\b(?:bluetooth|ble\b|gatt|winrt|bluez|corebluetooth|advertisement|rssi|mtu)\b",
            ),
        ),
        (
            "lan",
            (
                r"\b(?:lan\b|wi-fi|wifi|udp\s*41234|tcp\s*41235|bitchat-fw-helper|subnet|broadcast|firewall)\b",
            ),
        ),
        (
            "windows",
            (
                r"\b(?:windows\s*(?:10|11)|winrt|powershell|winget|msix|inno setup|windows defender|smartscreen|\.exe)\b",
            ),
        ),
        (
            "linux",
            (
                r"\b(?:ubuntu|debian|fedora|arch linux|bluez|appimage|flatpak|\.deb|systemd|dbus|glibc)\b",
            ),
        ),
        (
            "macos",
            (
                r"\b(?:macos|apple silicon|darwin|corebluetooth|homebrew|aarch64.*mac|arm64.*tar\.gz)\b",
            ),
        ),
        (
            "website",
            (
                r"\b(?:java-mx\.github\.io|website-src|github pages|liquid glass|downloads\.html|performance\.html)\b",
            ),
        ),
        (
            "packaging",
            (
                r"\b(?:winget|rustyard|inno setup|msix|appimage|flatpak|\.deb|rpm|pkgbuild|snapcraft|packaging/)\b",
            ),
        ),
        (
            "release",
            (
                r"\b(?:update center|bitchat update|sha256sums|attestation|slsa|provenance|github release|release workflow)\b",
            ),
        ),
    ]

    for label, patterns in keyword_rules:
        if _has_any(narrative, patterns):
            add(label)

    return comps


def _assess_priority(
    title: str,
    body: str,
    categories: list[str],
    components: list[str],
    sections: dict[str, str],
    security_alert: bool,
) -> tuple[str | None, bool, list[str]]:
    """Return `(provisional_priority, needs_triage, reasons)`.

    Conservative by design: returns `(None, True, ...)` whenever evidence is
    insufficient to make a reliable provisional call.
    """
    reasons: list[str] = []
    combined = f"{title}\n{body}"
    repro = sections.get("reproducibility", "").lower()

    # 1. Security concerns -> urgent human review
    if security_alert or "security" in categories:
        reasons.append("Security-related indicators detected; flagged for urgent maintainer review.")
        return "priority:critical", True, reasons

    # Compute substantive text length (excluding headings/boilerplate)
    narrative_text = " ".join(v for v in sections.values() if v) if sections else body.strip()
    if len(narrative_text) < 35:
        reasons.append("Insufficient detail provided for automatic priority assessment.")
        return None, True, reasons

    # 2. Bug reports
    if "bug" in categories:
        critical_patterns = (
            r"\b(?:crash|crashes|crashing|crashed|panic|panics|panicked|segfault|abort|sigsegv|sigabrt|stack overflow)\b",
            r"\b(?:data loss|corrupt(?:ed|ion)? identity|cannot start|fails to launch|won't start|unusable)\b",
            r"\b(?:all peers|every device|widespread|complete(?:ly)? broken|total connection failure)\b",
        )
        high_patterns = (
            r"\b(?:cannot connect|can't connect|connection fail(?:s|ed|ure)|handshake fail(?:s|ed|ure)|disconnect(?:s|ed) immediately)\b",
            r"\b(?:message(?:s)? (?:lost|dropped|not delivered|never arrive)|fails to send|decrypt(?:ion)? fail)\b",
            r"\b(?:install(?:er|ation)? fail(?:s|ed)|broken on (?:windows|linux|macos))\b",
        )
        low_patterns = (
            r"\b(?:typo|cosmetic|alignment|spacing|padding|color|colour|clipping|minor ui|visual glitch)\b",
        )

        is_reproducible_high = repro.startswith("always") or repro.startswith("often")
        is_reproducible_unclear = repro.startswith("once") or (not repro and not sections)

        if _has_any(combined, critical_patterns):
            if is_reproducible_unclear and not _has_any(combined, (r"\b(?:panic|segfault|corrupt|cannot start|fails to launch)\b",)):
                reasons.append("Severe symptom reported, but reproducibility is unclear; awaiting triage.")
                return None, True, reasons
            reasons.append("Crash, startup failure, corruption, or widespread connectivity failure reported.")
            return "priority:critical", True, reasons

        if _has_any(combined, high_patterns) and (is_reproducible_high or len(components) >= 1):
            if is_reproducible_unclear:
                reasons.append("Connectivity or functional failure reported, but reproducibility is unclear.")
                return None, True, reasons
            reasons.append("Reproducible core, transport, or platform functionality failure reported.")
            return "priority:high", False, reasons

        if _has_any(combined, low_patterns):
            reasons.append("Minor visual, alignment, or cosmetic issue indicated.")
            return "priority:low", False, reasons

        if is_reproducible_high and sections.get("steps to reproduce"):
            reasons.append("Reproducible defect with reproduction steps; provisionally medium priority.")
            return "priority:medium", False, reasons

        reasons.append("Bug severity and reproducibility need maintainer confirmation.")
        return None, True, reasons

    # 3. Documentation issues
    if "documentation" in categories and "enhancement" not in categories:
        doc_cat = sections.get("issue category", "").lower()
        if "broken link" in doc_cat or "inaccurate" in doc_cat:
            reasons.append("Inaccurate documentation or broken link reported.")
            return "priority:medium", False, reasons
        if "typo" in doc_cat or "unclear" in doc_cat or "missing" in doc_cat:
            reasons.append("Documentation polish or clarification request.")
            return "priority:low", False, reasons
        reasons.append("Documentation issue awaiting maintainer review.")
        return None, True, reasons

    # 4. Feature requests / Enhancements
    if "enhancement" in categories:
        if sections.get("problem or limitation") and sections.get("proposed solution") and sections.get("detailed use case"):
            if _has_any(combined, (r"\b(?:macos.*ble|corebluetooth|arm64|accessibility|encryption|audit|protocol)\b",)):
                reasons.append("Scoped enhancement affecting platform support, accessibility, or core security.")
                return "priority:medium", False, reasons
            reasons.append("General feature suggestion; provisionally low priority pending roadmap review.")
            return "priority:low", False, reasons
        reasons.append("Feature request needs maintainer scoping and triage.")
        return None, True, reasons

    # 5. Technical Support
    if "support" in categories:
        if sections.get("description of the problem") and sections.get("troubleshooting already attempted"):
            reasons.append("Structured support request ready for maintainer follow-up.")
            return "priority:medium", True, reasons
        reasons.append("Support request requires triage.")
        return None, True, reasons

    # 6. Dependency-only issues
    if "dependencies" in categories:
        reasons.append("Dependency update or audit issue awaiting maintainer review.")
        return "priority:medium", True, reasons

    reasons.append("Issue category could not be determined with high confidence.")
    return None, True, reasons


def classify_issue(
    title: str,
    body: str,
    existing_labels: list[str] | set[str],
    event_action: str = "opened",
) -> TriageResult:
    """Classify an issue deterministically without mutating maintainer priorities."""
    existing_set = {lbl.strip().lower() for lbl in existing_labels if lbl.strip()}
    sections = parse_form_sections(body or "")

    categories, security_alert = _detect_categories(title or "", body or "", existing_set, sections)
    components = _detect_components(title or "", body or "", sections)

    # Preserve maintainer-assigned priority on `edited` / `reopened`
    existing_priority = next((p for p in PRIORITY_LABELS if p in existing_set), None)
    if event_action != "opened" and existing_priority is not None and not security_alert:
        priority = existing_priority
        needs_triage = "needs-triage" in existing_set
        reasons = [f"Preserved existing priority label `{existing_priority}`."]
    else:
        priority, needs_triage, reasons = _assess_priority(
            title or "", body or "", categories, components, sections, security_alert
        )

    if not categories:
        needs_triage = True

    missing_diagnostics = (
        ("bug" in categories or "support" in categories)
        and bool(sections)
        and not sections.get("error logs or terminal output")
        and not sections.get("relevant logs and error messages")
    )

    return TriageResult(
        categories=categories,
        components=components,
        priority=priority,
        needs_triage=needs_triage,
        security_alert=security_alert,
        missing_diagnostics=missing_diagnostics,
        reasons=reasons,
    )


def render_acknowledgement(result: TriageResult, author: str) -> str:
    """Render a concise, idempotent acknowledgement comment."""
    cat_str = ", ".join(f"`{c}`" for c in result.categories) if result.categories else "_unclassified (`needs-triage`)_"
    comp_str = ", ".join(f"`{c}`" for c in result.components) if result.components else "_none detected yet_"
    prio_str = (
        f"`{result.priority}` _(provisional — subject to maintainer review)_"
        if result.priority
        else "`needs-triage` _(awaiting maintainer severity assessment)_"
    )

    lines = [
        COMMENT_MARKER,
        f"Thanks for opening this issue, @{author}. Automated triage has categorized it as follows:",
        "",
        f"- **Category:** {cat_str}",
        f"- **Components / Platforms:** {comp_str}",
        f"- **Priority:** {prio_str}",
    ]

    if result.security_alert:
        lines.extend(
            [
                "",
                f"> **Urgent Security Notice:** This issue matched security-related indicators and has been flagged for urgent maintainer review. If you are reporting an undisclosed vulnerability, **please do not post exploit details or secrets publicly** — submit them privately via [GitHub Security Advisories]({SECURITY_ADVISORY_URL}).",
            ]
        )

    if result.missing_diagnostics:
        lines.extend(
            [
                "",
                f"> **Tip:** Adding output from `bitchat --version` and `bitchat --configure` (or redacted excerpts from `~/.bitchat/bitchat.log`) helps speed up diagnosis. Never share `~/.bitchat/identity.json`. See [`SUPPORT.md`]({SUPPORT_GUIDE_URL}).",
            ]
        )

    lines.extend(
        [
            "",
            "<sub>Automated labels are provisional and maintainers will review and adjust them as needed.</sub>",
        ]
    )
    return "\n".join(lines)


class GitHubClient:
    """Minimal GitHub REST API client using `GITHUB_TOKEN` and stdlib urllib."""

    def __init__(self, repo: str, token: str, api_url: str = "https://api.github.com") -> None:
        self.repo = repo
        self.token = token
        self.api_url = api_url.rstrip("/")

    def _request(self, method: str, path: str, payload: dict[str, Any] | list[Any] | None = None) -> Any:
        url = f"{self.api_url}{path}"
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        req = urllib.request.Request(
            url,
            data=data,
            method=method,
            headers={
                "Authorization": f"Bearer {self.token}",
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "User-Agent": "bitchat-issue-triage/1.0",
                **({"Content-Type": "application/json"} if data is not None else {}),
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw.strip() else None
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"GitHub API {method} {path} returned HTTP {exc.code}: {err_body}") from exc

    def list_repo_labels(self) -> set[str]:
        labels: set[str] = set()
        page = 1
        while page <= 5:
            items = self._request("GET", f"/repos/{self.repo}/labels?per_page=100&page={page}")
            if not items:
                break
            for item in items:
                labels.add(item["name"])
            if len(items) < 100:
                break
            page += 1
        return labels

    def add_labels(self, issue_number: int, labels: list[str]) -> None:
        if not labels:
            return
        self._request("POST", f"/repos/{self.repo}/issues/{issue_number}/labels", {"labels": labels})

    def remove_label(self, issue_number: int, label: str) -> None:
        encoded = urllib.request.quote(label, safe="")
        try:
            self._request("DELETE", f"/repos/{self.repo}/issues/{issue_number}/labels/{encoded}")
        except RuntimeError as exc:
            if "HTTP 404" not in str(exc):
                raise

    def find_triage_comment(self, issue_number: int) -> dict[str, Any] | None:
        page = 1
        while page <= 5:
            comments = self._request(
                "GET", f"/repos/{self.repo}/issues/{issue_number}/comments?per_page=100&page={page}"
            )
            if not comments:
                break
            for c in comments:
                body = c.get("body") or ""
                if COMMENT_MARKER in body:
                    return c
            if len(comments) < 100:
                break
            page += 1
        return None

    def create_comment(self, issue_number: int, body: str) -> None:
        self._request("POST", f"/repos/{self.repo}/issues/{issue_number}/comments", {"body": body})

    def update_comment(self, comment_id: int, body: str) -> None:
        self._request("PATCH", f"/repos/{self.repo}/issues/comments/{comment_id}", {"body": body})


def run_triage_from_event(event_path: Path, repo: str, token: str, api_url: str) -> int:
    payload = json.loads(event_path.read_text(encoding="utf-8"))
    action = payload.get("action", "opened")
    issue = payload.get("issue")
    if not issue or "pull_request" in issue:
        print("Skipping non-issue or pull request event.")
        return 0

    issue_number = int(issue["number"])
    title = issue.get("title") or ""
    body = issue.get("body") or ""
    author = (issue.get("user") or {}).get("login") or "contributor"
    existing_labels = [lbl["name"] for lbl in issue.get("labels", []) if isinstance(lbl, dict) and lbl.get("name")]

    result = classify_issue(title=title, body=body, existing_labels=existing_labels, event_action=action)
    client = GitHubClient(repo=repo, token=token, api_url=api_url)

    # Filter target labels to labels that actually exist on the repository
    repo_labels = client.list_repo_labels()
    existing_set = set(existing_labels)
    desired = [lbl for lbl in result.all_target_labels() if lbl in repo_labels]
    to_add = [lbl for lbl in desired if lbl not in existing_set]

    if to_add:
        client.add_labels(issue_number, to_add)
        print(f"Issue #{issue_number}: added labels {to_add}")
    else:
        print(f"Issue #{issue_number}: labels already up to date ({sorted(existing_set)})")

    # Remove `needs-triage` ONLY if it was auto-present from the form on `opened` AND triage
    # produced a high-confidence non-urgent classification (result.needs_triage is False).
    if action == "opened" and not result.needs_triage and "needs-triage" in existing_set:
        client.remove_label(issue_number, "needs-triage")
        print(f"Issue #{issue_number}: removed provisional needs-triage (confident classification)")

    # Idempotent comment handling — never post duplicates on edits or retries
    comment_body = render_acknowledgement(result, author)
    existing_comment = client.find_triage_comment(issue_number)
    if existing_comment is None:
        client.create_comment(issue_number, comment_body)
        print(f"Issue #{issue_number}: posted automated triage acknowledgement")
    elif (existing_comment.get("body") or "").strip() != comment_body.strip():
        client.update_comment(int(existing_comment["id"]), comment_body)
        print(f"Issue #{issue_number}: updated existing triage comment #{existing_comment['id']}")
    else:
        print(f"Issue #{issue_number}: existing triage comment unchanged (no duplicate posted)")

    return 0


def main() -> int:
    event_path_str = os.environ.get("GITHUB_EVENT_PATH", "")
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    token = os.environ.get("GITHUB_TOKEN", "")
    api_url = os.environ.get("GITHUB_API_URL", "https://api.github.com")

    if not event_path_str or not repo or not token:
        print("Missing GITHUB_EVENT_PATH, GITHUB_REPOSITORY, or GITHUB_TOKEN.", file=sys.stderr)
        return 1

    return run_triage_from_event(Path(event_path_str), repo=repo, token=token, api_url=api_url)


if __name__ == "__main__":
    raise SystemExit(main())
