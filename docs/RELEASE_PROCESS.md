# BitChat Release Engineering Process (`v0.7.2`)

This document defines the canonical, reproducible release process for **BitChat RustPy** (`100% Native Rust`).

---

## 1. Authoritative Version Sources

The single source of truth for the active release version is **`Cargo.toml`** (`[workspace.package] version`). Every active manifest, installer, website file, and doc verified by `scripts/check_versions.py` must match it:

| Surface | File(s) |
|---|---|
| **Rust Workspace** | `Cargo.toml`, `Cargo.lock` (`bitchat-core`, `bitchat-tui`, `bitchat-cli`, `bitchat-fw-helper`) |
| **Windows Installer & Helper** | `packaging/windows/bitchat.iss`, `packaging/windows/version_info.txt`, `packaging/windows/assets.py`, `rust/bitchat-fw-helper/bitchat-fw-helper.manifest`, `packaging/windows/legal/{PRIVACY_POLICY,TERMS_OF_USE}.txt` |
| **WinGet Manifests** | `packaging/windows/winget/Java-Mx.BitChat.yaml`, `manifests/j/Java-Mx/BitChat/<version>/*.yaml` |
| **Linux Packaging** | `packaging/linux/rpm/bitchat.spec`, `packaging/linux/arch/PKGBUILD`, `packaging/linux/snap/{snapcraft.yaml,README.md}`, `packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml` |
| **macOS Packaging** | `packaging/macos/bitchat.rb` |
| **Website & Release Metadata** | `website-src/package.json`, `website-src/src/releases.ts`, `website/assets/data/releases.json`, `website/assets/data/benchmarks-v<version>.json`, `website/*.html`, `website/assets/js/{downloads,main}.js` |
| **Documentation & Legal** | `README.md`, `CHANGELOG.md`, `PRIVACY_POLICY.md`, `TERMS_OF_USE.md`, `SECURITY.md`, `SUPPORT.md`, `docs/{INDEX,DEVELOPMENT,REQUIREMENTS,DOWNLOAD,UNINSTALLATION,RELEASE_PROCESS}.md`, `docs/download/index.html`, `docs/platform/*.md`, `docs/protocol/*.md`, `docs/security/*.md`, `.github/ISSUE_TEMPLATE/*.md` |

> **Policy:** Never bump version strings before feature implementation, security fixes, and tests pass. Historical release reports (`docs/release/V0.*`), historical changelogs, and older `manifests/j/Java-Mx/BitChat/<older>/` folders are preserved untouched.

---

## 2. Pre-Release Verification Gate

Before tagging a release on `main`:

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo audit
cargo build --release -p bitchat-cli -p bitchat-fw-helper
python scripts/check_versions.py --check-runtime
```

Website validation:

```bash
cd website-src && npm run typecheck && npm run build
```

---

## 3. Automated Cross-Platform Release Pipeline (`.github/workflows/release.yml`)

Pushing an annotated tag `v<version>` (for example `git tag -a v0.7.2 -m "BitChat v0.7.2" && git push origin v0.7.2`) triggers `.github/workflows/release.yml`:

1. **Windows x64 (`windows-latest`):** Compiles pure-Rust `--release` `bitchat.exe` and `bitchat-fw-helper.exe`, builds the least-privilege Inno Setup installer `BitChat-<version>-windows-x64.exe` (`PrivilegesRequired=lowest`), standalone portable archive `BitChat-<version>-windows-x64.zip` (standard-user, zero elevated helpers), and standard-user `BitChat-<version>-windows-x64.msix`, verifying zero Python runtime dependencies.
2. **Linux x86_64 (`ubuntu-latest`):** Compiles pure-Rust `--release` `bitchat` (`zbus 6.12` BlueZ + Tokio LAN), packages `bitchat_<version>_amd64.deb`, genuine ELF 64-bit Type 2 `BitChat-<version>-x86_64.AppImage` (via official `appimagetool` with `--require-appimagetool` and `APPIMAGE_EXTRACT_AND_RUN=1`), and `io.github.java_mx.bitchat.flatpak` with complete hicolor icons and desktop metadata.
3. **macOS arm64 (`macos-latest`):** Compiles pure-Rust `--release` `bitchat`, packages `BitChat-<version>-macos-arm64.tar.gz`, and verifies archive contents, executable permissions, `--version`, `--help`, and `--configure`.
4. **Release Validation, SLSA Build Provenance & Publication:**
   - Generates unified `SHA256SUMS.txt` across all platform assets and runs `python3 scripts/verify_release_assets.py --dist-dir dist` to guarantee every expected asset and Rustyard Store wildcard pattern (`BitChat-*-windows-x64.zip`, `BitChat-*-x86_64.AppImage`, `BitChat-*-macos-arm64.tar.gz`) matches **exactly one** binary with valid SHA-256 checksums and zero Python artifacts.
   - Generates GitHub SLSA build-provenance attestations via `actions/attest-build-provenance@v4` (scoped to minimal `id-token: write` and `attestations: write` permissions on the `publish` job) covering every published binary and `SHA256SUMS.txt`.
   - Publishes the GitHub Release using `docs/release/V<version>-RELEASE-NOTES.md`.

---

## 4. Post-Release Checksum Synchronization, WinGet & Rustyard Store

After `.github/workflows/release.yml` finishes publishing the GitHub Release:

1. Download the published `SHA256SUMS.txt` and record the exact SHA-256 digests and byte sizes of every published asset (never use placeholder hashes).
2. Update:
   - `manifests/j/Java-Mx/BitChat/<version>/Java-Mx.BitChat.installer.yaml`
   - `packaging/windows/winget/Java-Mx.BitChat.yaml`
   - `website/assets/data/releases.json`
   - `docs/DOWNLOAD.md` and `docs/download/index.html`
3. Validate the WinGet manifests locally with `winget validate --manifest manifests/j/Java-Mx/BitChat/<version>/`.
4. Commit and push the checksum synchronization to `main`.
5. Submit the validated `manifests/j/Java-Mx/BitChat/<version>/` files to `microsoft/winget-pkgs` via pull request and track merge status transparently.
6. **Rustyard Store Synchronization:** Because the external Rustyard manifest (`registry/apps/bitchat.toml` in [`rustyardorg/rustyard`](https://github.com/rustyardorg/rustyard)) tracks GitHub Releases via version-agnostic wildcard patterns (`BitChat-*-windows-x64.zip`, `BitChat-*-x86_64.AppImage`, `BitChat-*-macos-arm64.tar.gz`), future releases published by `.github/workflows/release.yml` are picked up automatically with SHA-256 verification and GitHub build-provenance attestations — no manual manifest bump is needed unless asset filenames or supported architectures change.
