# BitChat Release Engineering Process (`v0.7.0`)

This document describes the official release process for BitChat (`https://github.com/Java-Mx/bitchat-rustpy`), reflecting the actual build scripts (`packaging/windows/build.py`, `packaging/windows/msix/build_msix.py`, `packaging/linux/build.py`, `packaging/macos/build_macos.py`) and GitHub Actions workflows (`.github/workflows/ci.yml`, `.github/workflows/build.yml`, `.github/workflows/security.yml`, `.github/workflows/release.yml`, and `.github/workflows/msix-store.yml`).

---

## 1. Version Synchronization Locations

BitChat uses Semantic Versioning (`MAJOR.MINOR.PATCH`, currently `0.7.0`). Every release must update the version consistently across the following files:

| File | Field / Location |
| :--- | :--- |
| `pyproject.toml` | `[project] version = "0.7.0"` |
| `src/bitchat/__init__.py` | `__version__ = "0.7.0"` |
| `Cargo.toml` | `[workspace.package] version = "0.7.0"` (inherited by `rust/bitchat-core`, `rust/bitchat-cli`, and `rust/bitchat-fw-helper`) |
| `Cargo.lock` & `uv.lock` | Workspace package versions synchronized via `cargo update --workspace --offline` and `uv lock` |
| `packaging/windows/bitchat.iss` | `#define MyAppVersion "0.7.0"` (preserving `AppId={{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}}`) |
| `packaging/windows/version_info.txt` | `filevers=(0, 6, 0, 0)`, `prodvers=(0, 6, 0, 0)`, `FileVersion`, `ProductVersion` |
| `packaging/windows/msix/AppxManifest.xml.template` | Converted automatically from `0.7.0` to 4-part `0.7.0.0` by `packaging/windows/msix/build_msix.py` |
| `packaging/windows/winget/Java-Mx.BitChat.yaml` & `manifests/j/Java-Mx/BitChat/0.7.0/` | `PackageVersion: 0.7.0`, `PackageIdentifier: Java-Mx.BitChat`, `Moniker: bitchat-rustpy`, `InstallerUrl`, and real Windows CI `InstallerSha256` |
| `packaging/linux/flatpak/io.github.java_mx.bitchat.metainfo.xml` | `<release version="0.5.1" date="YYYY-MM-DD">` |
| `packaging/linux/rpm/bitchat.spec` | `Version: 0.5.1` |
| `packaging/linux/arch/PKGBUILD` | `pkgver=0.5.1` |
| `packaging/linux/snap/snapcraft.yaml` | `version: '0.5.1'` |
| `CHANGELOG.md` | Release section header `## [0.5.1] - YYYY-MM-DD` |
| `README.md`, `docs/DOWNLOAD.md`, `docs/download/index.html`, `website/` | Direct download links, `sudo apt install ./bitchat_0.5.1_amd64.deb`, `BitChat-0.5.1-x86_64.AppImage`, WinGet commands, and verified SHA-256 checksums |

Automated tests in `tests/unit/test_package.py`, `tests/unit/test_packaging_windows.py`, `tests/unit/test_packaging_linux.py`, and `tests/unit/test_documentation.py` verify that these version strings remain synchronized.

---

## 2. Pre-Release Validation Gates

Before creating a release commit or tag, all Rust and Python quality gates must pass locally and in CI:

### 2.1 Rust Core Checks (`rust/bitchat-core`)

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --no-default-features -- -D warnings
cargo test --workspace --no-default-features
```

### 2.2 Native Extension Build & Differential Verification

```bash
uv run --no-sync maturin develop --release
uv run --no-sync pytest tests/unit/test_native_core.py -q
```

### 2.3 Python Lint, Type Check, Test & Documentation Gates

```bash
uv run --no-sync ruff check .
uv run --no-sync ruff format --check .
uv run --no-sync pyright
uv run --no-sync pytest -q
```

---

## 3. Local Packaging Scripts

### 3.1 Windows Standalone Installer & WinGet Manifest (`packaging/windows/build.py`)

Running `uv run python packaging/windows/build.py` performs a 5-stage build pipeline on Windows x64:

1. **Pre-build Validation:** Synchronizes `packaging/windows/version_info.txt` with `pyproject.toml` and verifies icon assets (`assets/icons/bitchat.ico`).
2. **PyInstaller Standalone Freeze:** Compiles `bitchat.exe` using `packaging/windows/bitchat.spec`, bundling the compiled `bitchat._bitchat_core` Rust extension, Textual TCSS stylesheets (`src/bitchat/tui/styles/app.tcss`), and WinRT BLE backends.
3. **Inno Setup Compilation (`ISCC.exe`):** Compiles `packaging/windows/bitchat.iss` into `dist/BitChat-<version>-windows-x64.exe` (supporting per-user install by default without UAC elevation, optional `--startup-launch` shortcut, safe `PATH` registration, and comprehensive uninstall cleanup).
4. **Optional Authenticode Signing:**
   - If `WINDOWS_SIGNING_CERT` (or `WINDOWS_SIGNING_THUMBPRINT`) is configured, signs both `bitchat.exe` and `BitChat-<version>-windows-x64.exe` using `signtool.exe` with SHA-256 (`fd SHA256`) and an RFC 3161 timestamp server.
   - If no signing certificate is configured (`WINDOWS_SIGNING_REQUIRED != "true"`), the build succeeds and records `"signed": false` in `dist/BitChat-<version>-windows-x64.metadata.json`. Unsigned builds **must not** be advertised as Authenticode-signed.
5. **Checksums & WinGet Manifest Generation:** Generates `dist/BitChat-<version>-windows-x64.exe.sha256` and updates `packaging/windows/winget/Java-Mx.BitChat.yaml` plus multi-file manifests in `manifests/j/Java-Mx/BitChat/<version>/`.

### 3.2 Linux Distributables (`packaging/linux/build.py`)

Running `uv run python packaging/linux/build.py --build-flatpak` on Linux x86_64 produces:

1. **Standalone Binary:** Frozen via PyInstaller (`packaging/linux/bitchat.spec`) with `bitchat._bitchat_core` bundled.
2. **Debian Package (`.deb`):** `dist/bitchat_<version>_amd64.deb` and `.sha256`, including `/usr/bin/bitchat`, desktop launcher, icons, and `postrm` cleanup hooks.
3. **AppImage:** `dist/BitChat-<version>-x86_64.AppImage` and `.sha256`.
4. **Flatpak Bundle:** `dist/io.github.java_mx.bitchat.flatpak` and `.sha256` (fail-closed when `--build-flatpak` is passed).

### 3.3 Windows MSIX / Microsoft Store Channel (`packaging/windows/msix/build_msix.py`)

Running `.github/workflows/msix-store.yml` (`workflow_dispatch` only) or `uv run python packaging/windows/msix/build_msix.py` produces a Store-ready `.msix` package from the frozen PyInstaller onedir bundle (explicitly excluding `bitchat-fw-helper.exe` for Microsoft Store compliance). Real Store uploads require Partner Center identity/publisher variables, `--store-release`, WACK (`appcert.exe`) validation, and manual owner submission.

---

## 4. Automated GitHub Actions Release Workflow (`.github/workflows/release.yml`)

Pushing a version tag matching `v*` (e.g., `git tag -a v0.5.1 -m "Release v0.5.1" && git push origin v0.5.1`) or triggering `workflow_dispatch` on `.github/workflows/release.yml` runs four coordinated jobs:

1. **`build-linux` (`ubuntu-latest`, `x86_64`):**
   - Sets up Python 3.12 (`uv`), stable Rust toolchain (`dtolnay/rust-toolchain@stable`), and system packages (`libdbus-1-dev`, `dpkg-dev`, `flatpak-builder`).
   - Runs `ruff`, `pyright`, and `pytest`.
   - Builds the Linux ABI3 wheel (`bitchat-<version>-cp312-abi3-linux_x86_64.whl`) and source distribution (`bitchat-<version>.tar.gz`) via `uv build`.
   - Builds `.deb`, `.AppImage`, and `.flatpak` artifacts along with `.sha256` checksum files.
2. **`build-windows` (`windows-latest`, `x64`):**
   - Sets up Python 3.12 (`uv`), stable Rust toolchain, and Inno Setup 6.
   - Builds the Windows ABI3 wheel (`bitchat-<version>-cp312-abi3-win_amd64.whl`).
   - Runs Windows packaging and uninstaller unit tests.
   - Runs `packaging/windows/build.py` to produce `BitChat-<version>-windows-x64.exe` and `.sha256`.
   - Performs an end-to-end silent install smoke test (`--version`, `--help`, `--startup status`, `--uninstall --dry-run`, and `unins000.exe`).
3. **`build-macos` (`macos-latest`, Apple Silicon `arm64`):**
   - Sets up Python 3.12 (`uv`) and stable Rust toolchain.
   - Runs native core, interoperability, and package verification tests.
   - Builds the macOS ABI3 wheel (`bitchat-<version>-cp312-abi3-macosx_*_arm64.whl`) and verifies `bitchat --version`.
   - *(Note: macOS `.dmg`/`.pkg` installers and macOS BLE Peripheral GATT hosting are not yet implemented; Intel macOS is supported via source builds.)*
4. **`publish` (`ubuntu-latest`):**
   - Collects all Linux, Windows, and macOS artifacts, generates `.sha256` files for wheels and sdist archives, verifies that all mandatory artifacts exist, and publishes the GitHub Release via `softprops/action-gh-release@v3`.

### Official Release Asset Inventory (`v0.7.0`)

Every official `v0.7.0` release publishes the following verified standalone Rust-native artifacts and optional dev/legacy compatibility wheels with checksums:

1. `BitChat-0.7.0-windows-x64.exe` + `.sha256` (standalone Rust-native Inno Setup installer)
2. `BitChat-0.7.0-windows-x64.msix` + `.sha256` (standalone Rust-native Windows MSIX package)
3. `bitchat_0.7.0_amd64.deb` + `.sha256` (install via `sudo apt install ./bitchat_0.7.0_amd64.deb`)
4. `BitChat-0.7.0-x86_64.AppImage` + `.sha256` (run via `chmod +x BitChat-0.7.0-x86_64.AppImage && ./BitChat-0.7.0-x86_64.AppImage`)
5. `io.github.java_mx.bitchat.flatpak` + `.sha256`
6. `BitChat-0.7.0-macos-arm64.tar.gz` + `.sha256` (standalone Rust-native Apple Silicon binary)
7. `bitchat-0.7.0-cp312-abi3-win_amd64.whl` + `.sha256` (optional dev/legacy wheel)
8. `bitchat-0.7.0-cp312-abi3-linux_x86_64.whl` + `.sha256` (optional dev/legacy wheel)
9. `bitchat-0.7.0-cp312-abi3-macosx_*_arm64.whl` + `.sha256` (optional dev/legacy wheel)
10. `bitchat-0.7.0.tar.gz` + `.sha256`
11. `Java-Mx.BitChat.yaml` + unified `SHA256SUMS.txt` (WinGet manifest; upstream PR submitted to `microsoft/winget-pkgs` after Windows CI populates the real `.exe` SHA-256)

---

## 5. Post-Release Verification

After `.github/workflows/release.yml` completes:

1. Verify that all release assets are attached to `https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v<version>` and that every `.sha256` file matches its corresponding binary asset.
2. Update `docs/DOWNLOAD.md` and `docs/download/index.html` if the release workflow generated a new Windows `.exe` SHA-256 hash or byte size.
3. Verify that the GitHub Release body contains the full structured release notes from `CHANGELOG.md`.
