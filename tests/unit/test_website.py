"""Automated validation suite for the BitChat official website."""

from __future__ import annotations

import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
WEBSITE_DIR = REPO_ROOT / "website"


class SimpleHTMLValidator(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[str] = []
        self.images: list[str] = []
        self.scripts: list[str] = []
        self.stylesheets: list[str] = []
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_dict = dict(attrs)
        if tag == "a" and "href" in attr_dict:
            href = attr_dict["href"]
            if href:
                self.links.append(href)
        elif tag == "img" and "src" in attr_dict:
            src = attr_dict["src"]
            if src:
                self.images.append(src)
        elif tag == "script" and "src" in attr_dict:
            src = attr_dict["src"]
            if src:
                self.scripts.append(src)
        elif (
            tag == "link"
            and attr_dict.get("rel") == "stylesheet"
            and "href" in attr_dict
        ):
            href = attr_dict["href"]
            if href:
                self.stylesheets.append(href)


REQUIRED_PAGES = [
    "index.html",
    "downloads.html",
    "performance.html",
    "docs.html",
    "security.html",
    "privacy.html",
    "terms.html",
    "about.html",
    "roadmap.html",
    "404.html",
]

REQUIRED_ASSETS = [
    "robots.txt",
    "sitemap.xml",
    "assets/css/style.css",
    "assets/liquid-glass/bitchat-glass.css",
    "assets/liquid-glass/bitchat-glass.js",
    "assets/js/main.js",
    "assets/js/downloads.js",
    "assets/data/releases.json",
    "assets/data/benchmarks-v0.7.0.json",
    "assets/img/brand/bitchat-mark-white.svg",
    "assets/img/brand/bitchat-icon-32.svg",
    "assets/img/brand/Bitchat-Icon-Framed.svg",
    "assets/img/brand/bitchat.ico",
    "assets/img/diagrams/architecture.svg",
    "assets/img/diagrams/noise-flow.svg",
    "assets/img/screenshots/06_lan_active_chat.svg",
    "assets/img/screenshots/04_peers_screen.svg",
    "assets/img/screenshots/22_telemetry_screen.svg",
    "assets/img/screenshots/01_home_screen.svg",
    "assets/img/screenshots/21_commands_help.svg",
]


def test_required_website_files_exist():
    """Verify that all core website HTML pages and static assets exist."""
    assert WEBSITE_DIR.is_dir(), f"Website directory missing at {WEBSITE_DIR}"

    for page in REQUIRED_PAGES:
        page_path = WEBSITE_DIR / page
        assert page_path.is_file(), f"Required HTML page missing: {page}"
        content = page_path.read_text(encoding="utf-8")
        assert len(content) > 200, f"Page {page} content is suspiciously short"

    for asset in REQUIRED_ASSETS:
        asset_path = WEBSITE_DIR / asset
        assert asset_path.is_file(), f"Required asset missing: {asset}"


def test_html_parsing_and_internal_references():
    """Parse every HTML file and verify all local references resolve to files on disk."""
    for page in REQUIRED_PAGES:
        page_path = WEBSITE_DIR / page
        content = page_path.read_text(encoding="utf-8")

        validator = SimpleHTMLValidator()
        validator.feed(content)

        # Check stylesheets
        for css in validator.stylesheets:
            if not css.startswith(("http://", "https://", "//")):
                css_file = (WEBSITE_DIR / css.split("?")[0]).resolve()
                assert css_file.is_file(), (
                    f"In {page}: CSS reference '{css}' does not exist on disk"
                )

        # Check scripts
        for js in validator.scripts:
            if not js.startswith(("http://", "https://", "//")):
                js_file = (WEBSITE_DIR / js.split("?")[0]).resolve()
                assert js_file.is_file(), (
                    f"In {page}: JS reference '{js}' does not exist on disk"
                )

        # Check images
        for img in validator.images:
            if not img.startswith(("http://", "https://", "data:", "//")):
                img_file = (WEBSITE_DIR / img.split("?")[0]).resolve()
                assert img_file.is_file(), (
                    f"In {page}: Image reference '{img}' does not exist on disk"
                )

        # Check internal links
        for link in validator.links:
            parsed = urlparse(link)
            if not parsed.scheme and not link.startswith(("#", "mailto:", "tel:")):
                path_part = parsed.path
                if path_part:
                    target_file = (WEBSITE_DIR / path_part).resolve()
                    assert target_file.is_file() or target_file.is_dir(), (
                        f"In {page}: Broken internal link '{link}' (target {target_file} not found)"
                    )


def test_releases_json_schema_and_checksum_consistency():
    """Verify that releases.json matches the authoritative Cargo.toml version and WinGet manifest."""
    import tomllib

    version = str(
        tomllib.loads((REPO_ROOT / "Cargo.toml").read_text(encoding="utf-8"))[
            "workspace"
        ]["package"]["version"]
    ).strip()

    data_path = WEBSITE_DIR / "assets" / "data" / "releases.json"
    assert data_path.is_file()

    with open(data_path, encoding="utf-8") as f:
        data = json.load(f)

    assert data["version"] == version
    assert data["release_tag"] == f"v{version}"
    assert len(data["packages"]) >= 7

    # Zero Python wheels (.whl) should appear in v0.7.0+ Rust-only release packages.
    for pkg in data["packages"]:
        assert not pkg["filename"].endswith(".whl"), (
            f"Retired Python wheel found in releases.json: {pkg['filename']}"
        )

    # Ensure windows installer checksum is either a real 64-char SHA-256 or
    # an explicit pre-release pending marker and never reuses historical hashes.
    installer_manifest = (
        REPO_ROOT
        / "manifests"
        / "j"
        / "Java-Mx"
        / "BitChat"
        / version
        / "Java-Mx.BitChat.installer.yaml"
    ).read_text(encoding="utf-8")
    manifest_sha = next(
        line.split(":", 1)[1].strip()
        for line in installer_manifest.splitlines()
        if line.strip().startswith("InstallerSha256:")
    )

    win_pkg = next(p for p in data["packages"] if p["id"] == "win-exe")
    assert win_pkg["filename"] == f"BitChat-{version}-windows-x64.exe"
    pending_markers = {
        "PENDING_WINDOWS_CI_BUILD_SHA256",
        f"Published in v{version} SHA256SUMS.txt upon release",
    }
    assert len(win_pkg["sha256"]) == 64 or win_pkg["sha256"] in pending_markers
    assert win_pkg["sha256"] not in {
        "6B13585BDBC59F9C09F31E36BD59EC85C7876F2FA4B980F4C0AF2EE222298230",
        "EDE1BA35C33E3FDA1AB10E9DF98AB05DC37BE17113C97F25B09EC3E61DD96541",
        "56CA4F535E9C93AFFAB1571E85B90CAF96C1FFAE3F1FCE3EA8BF5B257488E9CE",
        "CF126A9E190F12DFD05E7D7CAACCC482DD409978A840C33A59F4656FD91F9E26",
    }
    if len(manifest_sha) == 64 and len(win_pkg["sha256"]) == 64:
        assert win_pkg["sha256"] == manifest_sha

    # Verify zero obsolete Java-Mx/bitchat-python repository links remain in website HTML/JSON
    for page in WEBSITE_DIR.glob("*.html"):
        text = page.read_text(encoding="utf-8")
        assert "Java-Mx/bitchat-python" not in text, (
            f"Obsolete repo link Java-Mx/bitchat-python found in {page.name}"
        )

    # Cross-OS CI release artifacts must have either a real 64-char SHA-256
    # or an explicit pre-release pending marker.
    for pkg_id in (
        "win-msix",
        "linux-deb",
        "linux-appimage",
        "linux-flatpak",
        "macos-tarball",
        "source-archive",
    ):
        pkg = next(p for p in data["packages"] if p["id"] == pkg_id)
        if pkg["sha256"] in {
            "PENDING_CI_RELEASE_BUILD",
            f"Published in v{version} SHA256SUMS.txt upon release",
            "GitHub Tag Archive",
        }:
            continue
        assert len(pkg["sha256"]) == 64
        assert pkg["size_bytes"] > 0


def test_sitemap_xml_validity():
    """Verify sitemap.xml is valid XML and contains all primary pages."""
    sitemap_path = WEBSITE_DIR / "sitemap.xml"
    assert sitemap_path.is_file()

    tree = ET.parse(sitemap_path)
    root = tree.getroot()

    urls: list[str] = [
        elem.text
        for elem in root.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
        if elem.text is not None
    ]
    assert len(urls) >= 7

    expected_pages = [
        "downloads.html",
        "performance.html",
        "docs.html",
        "security.html",
        "roadmap.html",
        "about.html",
        "privacy.html",
        "terms.html",
    ]
    for expected in expected_pages:
        assert any(expected in u for u in urls), (
            f"Page {expected} missing in sitemap.xml"
        )


def test_no_placeholders_in_html():
    """Ensure no developer placeholders, fake simulators, or lorem ipsum remain in any page."""
    forbidden = [
        "LOREM IPSUM",
        "TODO:",
        "PLACEHOLDER_TEXT",
        "FIXME",
        "[INSERT ",
        "READY · DEMO",
        "SIMULATE HOP",
        "A7521A44DA6675F6",
        "41E9C02F7B18A904",
        "BITCHAT-DEPLOY-STATUS",
        "SELECTED PEER ID",
    ]

    for page in REQUIRED_PAGES:
        content = (WEBSITE_DIR / page).read_text(encoding="utf-8").upper()
        for phrase in forbidden:
            assert phrase not in content, (
                f"Found forbidden placeholder or simulator artifact '{phrase}' in {page}"
            )
