export type Platform = 'windows' | 'linux' | 'macos' | 'source'
export type PackageIconKey =
  | 'windows'
  | 'debian'
  | 'fedora'
  | 'linux'
  | 'flatpak'
  | 'macos'
  | 'source'
export type DetectedOS = 'windows' | 'linux' | 'macos' | 'unknown'
export type DetectedArch = 'x64' | 'arm64' | 'unknown'

export type DetectedPlatform = {
  os: DetectedOS
  arch: DetectedArch
}

export type ReleasePackage = {
  id: string
  platform: Platform
  iconKey: PackageIconKey
  platformName: string
  architecture: string
  extension: string
  label: string
  shortLabel: string
  buttonLabel: string
  filename: string
  url: string
  sizeLabel: string
  note: string
}

export type ReleaseCatalog = {
  tag: string
  version: string
  releaseUrl: string
  releasesFallbackUrl: string
  source: 'github-api' | 'verified-fallback'
  packages: ReleasePackage[]
}

export const GITHUB_RELEASES_URL = 'https://github.com/Java-Mx/bitchat-rustpy/releases'
const GITHUB_LATEST_API_URL = 'https://api.github.com/repos/Java-Mx/bitchat-rustpy/releases/latest'

const FALLBACK_CATALOG: ReleaseCatalog = {
  tag: 'v0.6.0',
  version: '0.6.0',
  releaseUrl: 'https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.6.0',
  releasesFallbackUrl: GITHUB_RELEASES_URL,
  source: 'verified-fallback',
  packages: [
    {
      id: 'win-exe',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows',
      architecture: 'x64',
      extension: '.exe',
      label: 'Windows x64 Installer (.exe)',
      shortLabel: 'Windows (x64)',
      buttonLabel: 'Download Windows (x64)',
      filename: 'BitChat-0.6.0-windows-x64.exe',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/BitChat-0.6.0-windows-x64.exe',
      sizeLabel: 'Rust-native',
      note: 'Windows 10/11 x64 Inno Setup (standalone Rust-native, zero Python, unsigned). WinGet: winget install bitchat-rustpy',
    },
    {
      id: 'win-msix',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows MSIX',
      architecture: 'x64',
      extension: '.msix',
      label: 'Windows x64 MSIX Package (.msix)',
      shortLabel: 'Windows MSIX (x64)',
      buttonLabel: 'Download Windows MSIX',
      filename: 'BitChat-0.6.0-windows-x64.msix',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/BitChat-0.6.0-windows-x64.msix',
      sizeLabel: 'Rust-native',
      note: 'Direct MSIX package (unsigned staging; not Microsoft Store approved). Requires trusted cert or local trust for direct install.',
    },
    {
      id: 'linux-deb',
      platform: 'linux',
      iconKey: 'debian',
      platformName: 'Debian / Ubuntu',
      architecture: 'amd64',
      extension: '.deb',
      label: 'Debian / Ubuntu (.deb)',
      shortLabel: 'Debian / Ubuntu (.deb)',
      buttonLabel: 'Download Debian / Ubuntu (.deb)',
      filename: 'bitchat_0.6.0_amd64.deb',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/bitchat_0.6.0_amd64.deb',
      sizeLabel: 'Rust-native',
      note: 'Standalone Rust binary for Debian/Ubuntu (zero Python). Install: sudo apt install ./bitchat_0.6.0_amd64.deb',
    },
    {
      id: 'linux-appimage',
      platform: 'linux',
      iconKey: 'linux',
      platformName: 'Linux Portable',
      architecture: 'x86_64',
      extension: '.AppImage',
      label: 'Linux Portable (.AppImage)',
      shortLabel: 'Linux Portable',
      buttonLabel: 'Download Linux Portable',
      filename: 'BitChat-0.6.0-x86_64.AppImage',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/BitChat-0.6.0-x86_64.AppImage',
      sizeLabel: 'Rust-native',
      note: 'Portable Rust-native x86_64 executable for Linux. Run: chmod +x BitChat-0.6.0-x86_64.AppImage && ./BitChat-0.6.0-x86_64.AppImage',
    },
    {
      id: 'linux-flatpak',
      platform: 'linux',
      iconKey: 'flatpak',
      platformName: 'Linux Flatpak',
      architecture: 'x86_64',
      extension: '.flatpak',
      label: 'Linux Flatpak (.flatpak)',
      shortLabel: 'Linux Flatpak',
      buttonLabel: 'Download Linux Flatpak',
      filename: 'io.github.java_mx.bitchat.flatpak',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/io.github.java_mx.bitchat.flatpak',
      sizeLabel: 'Rust-native',
      note: 'Sandboxed x86_64 Flatpak bundle. Install: flatpak install --user io.github.java_mx.bitchat.flatpak',
    },
    {
      id: 'macos-tarball',
      platform: 'macos',
      iconKey: 'macos',
      platformName: 'macOS',
      architecture: 'arm64',
      extension: '.tar.gz',
      label: 'macOS Apple Silicon Standalone (.tar.gz)',
      shortLabel: 'macOS (arm64)',
      buttonLabel: 'Download macOS (arm64)',
      filename: 'BitChat-0.6.0-macos-arm64.tar.gz',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/BitChat-0.6.0-macos-arm64.tar.gz',
      sizeLabel: 'Rust-native',
      note: 'Standalone Rust binary for Apple Silicon (LAN & Offline active; native Rust CoreBluetooth unimplemented in v0.6.0).',
    },
    {
      id: 'macos-wheel',
      platform: 'macos',
      iconKey: 'macos',
      platformName: 'macOS',
      architecture: 'arm64',
      extension: '.whl',
      label: 'Python ABI3 Wheel — macOS (arm64 Dev/Legacy)',
      shortLabel: 'macOS Wheel',
      buttonLabel: 'Download macOS Wheel',
      filename: 'bitchat-0.6.0-cp312-abi3-macosx_11_0_arm64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/bitchat-0.6.0-cp312-abi3-macosx_11_0_arm64.whl',
      sizeLabel: 'Dev/Legacy',
      note: 'Optional Python 3.12+ ABI3 wheel for developer tooling and legacy Textual UI compatibility.',
    },
    {
      id: 'win-wheel',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows',
      architecture: 'x64',
      extension: '.whl',
      label: 'Python ABI3 Wheel — Windows (x64 Dev/Legacy)',
      shortLabel: 'Windows Wheel',
      buttonLabel: 'Download Windows (x64)',
      filename: 'bitchat-0.6.0-cp312-abi3-win_amd64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/bitchat-0.6.0-cp312-abi3-win_amd64.whl',
      sizeLabel: 'Dev/Legacy',
      note: 'Optional Python 3.12+ ABI3 wheel for Windows x64. Install: pip install bitchat-0.6.0-cp312-abi3-win_amd64.whl',
    },
    {
      id: 'linux-wheel',
      platform: 'linux',
      iconKey: 'linux',
      platformName: 'Linux Python Wheel',
      architecture: 'x86_64',
      extension: '.whl',
      label: 'Python ABI3 Wheel — Linux (x86_64 Dev/Legacy)',
      shortLabel: 'Linux Wheel',
      buttonLabel: 'Download Linux (x86_64)',
      filename: 'bitchat-0.6.0-cp312-abi3-linux_x86_64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/bitchat-0.6.0-cp312-abi3-linux_x86_64.whl',
      sizeLabel: 'Dev/Legacy',
      note: 'Optional Python 3.12+ ABI3 wheel for Linux x86_64. Install: pip install bitchat-0.6.0-cp312-abi3-linux_x86_64.whl',
    },
    {
      id: 'sdist',
      platform: 'source',
      iconKey: 'source',
      platformName: 'Source',
      architecture: 'Rust 1.80+',
      extension: '.tar.gz',
      label: 'Source Distribution (.tar.gz)',
      shortLabel: 'Source',
      buttonLabel: 'Download Source',
      filename: 'bitchat-0.6.0.tar.gz',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.6.0/bitchat-0.6.0.tar.gz',
      sizeLabel: 'Source',
      note: 'Complete Rust workspace + compatibility source archive (standalone binary builds with Cargo alone).',
    },
  ],
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${(bytes / 1024).toFixed(2)} KB`
}

type GitHubAsset = {
  name?: string
  browser_download_url?: string
  size?: number
}

type GitHubRelease = {
  tag_name?: string
  html_url?: string
  prerelease?: boolean
  draft?: boolean
  assets?: GitHubAsset[]
}

function classifyAsset(asset: GitHubAsset, version: string): ReleasePackage | null {
  const name = String(asset.name || '')
  const url = String(asset.browser_download_url || '')
  if (!name || !url) return null
  const sizeLabel = formatBytes(Number(asset.size || 0))

  if (name.endsWith('-windows-x64.exe')) {
    return {
      id: 'win-exe',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows',
      architecture: 'x64',
      extension: '.exe',
      label: 'Windows x64 Installer (.exe)',
      shortLabel: 'Windows (x64)',
      buttonLabel: 'Download Windows (x64)',
      filename: name,
      url,
      sizeLabel,
      note: 'Windows 10/11 x64 Inno Setup (user scope, unsigned). WinGet: winget install bitchat-rustpy',
    }
  }
  if (name.endsWith('-windows-x64.msix') || name.endsWith('.msix')) {
    return {
      id: 'win-msix',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows MSIX',
      architecture: 'x64',
      extension: '.msix',
      label: 'Windows x64 MSIX Package (.msix)',
      shortLabel: 'Windows MSIX (x64)',
      buttonLabel: 'Download Windows MSIX',
      filename: name,
      url,
      sizeLabel,
      note: 'Direct MSIX package (distinct from Microsoft Store approval). Unsigned MSIX requires local cert trust.',
    }
  }
  if (name.includes('-macos-') && name.endsWith('.tar.gz')) {
    const isArm = name.includes('arm64')
    return {
      id: 'macos-tarball',
      platform: 'macos',
      iconKey: 'macos',
      platformName: 'macOS',
      architecture: isArm ? 'arm64' : 'x86_64',
      extension: '.tar.gz',
      label: isArm ? 'macOS Apple Silicon Standalone (.tar.gz)' : 'macOS Standalone (.tar.gz)',
      shortLabel: isArm ? 'macOS (arm64)' : 'macOS',
      buttonLabel: isArm ? 'Download macOS (arm64)' : 'Download macOS',
      filename: name,
      url,
      sizeLabel,
      note: `Standalone Rust binary for macOS (LAN & Offline active; native Rust CoreBluetooth unimplemented in v${version}).`,
    }
  }
  if (name.endsWith('_amd64.deb') || name.endsWith('.deb')) {
    return {
      id: 'linux-deb',
      platform: 'linux',
      iconKey: 'debian',
      platformName: 'Debian / Ubuntu',
      architecture: 'amd64',
      extension: '.deb',
      label: 'Debian / Ubuntu (.deb)',
      shortLabel: 'Debian / Ubuntu (.deb)',
      buttonLabel: 'Download Debian / Ubuntu (.deb)',
      filename: name,
      url,
      sizeLabel,
      note: `For Debian, Ubuntu, and Debian-based Linux distributions. Install: sudo apt install ./${name}`,
    }
  }
  if (name.endsWith('.rpm')) {
    return {
      id: 'linux-rpm',
      platform: 'linux',
      iconKey: 'fedora',
      platformName: 'Fedora / RPM',
      architecture: 'x86_64',
      extension: '.rpm',
      label: 'Fedora (.rpm)',
      shortLabel: 'Fedora (.rpm)',
      buttonLabel: 'Download Fedora (.rpm)',
      filename: name,
      url,
      sizeLabel,
      note: `For Fedora and RPM-based Linux distributions. Install: sudo dnf install ./${name}`,
    }
  }
  if (name.endsWith('.AppImage')) {
    return {
      id: 'linux-appimage',
      platform: 'linux',
      iconKey: 'linux',
      platformName: 'Linux Portable',
      architecture: 'x86_64',
      extension: '.AppImage',
      label: 'Linux Portable (.AppImage)',
      shortLabel: 'Linux Portable',
      buttonLabel: 'Download Linux Portable',
      filename: name,
      url,
      sizeLabel,
      note: `Portable x86_64 executable for Linux distributions. Run: chmod +x ${name} && ./${name}`,
    }
  }
  if (name.endsWith('.flatpak')) {
    return {
      id: 'linux-flatpak',
      platform: 'linux',
      iconKey: 'flatpak',
      platformName: 'Linux Flatpak',
      architecture: 'x86_64',
      extension: '.flatpak',
      label: 'Linux Flatpak (.flatpak)',
      shortLabel: 'Linux Flatpak',
      buttonLabel: 'Download Linux Flatpak',
      filename: name,
      url,
      sizeLabel,
      note: `Sandboxed x86_64 Flatpak bundle. Install: flatpak install --user ${name}`,
    }
  }
  if (name.includes('macosx') && name.endsWith('.whl')) {
    return {
      id: 'macos-wheel',
      platform: 'macos',
      iconKey: 'macos',
      platformName: 'macOS',
      architecture: 'arm64',
      extension: '.whl',
      label: 'macOS Apple Silicon (arm64 wheel)',
      shortLabel: 'macOS (arm64)',
      buttonLabel: 'Download macOS (arm64)',
      filename: name,
      url,
      sizeLabel,
      note: `LAN & Offline active; BLE Central experimental; no BLE Peripheral or .dmg/.pkg installer in v${version}.`,
    }
  }
  if (name.includes('win_amd64') && name.endsWith('.whl')) {
    return {
      id: 'win-wheel',
      platform: 'windows',
      iconKey: 'windows',
      platformName: 'Windows',
      architecture: 'x64',
      extension: '.whl',
      label: 'Python ABI3 Wheel — Windows (x64)',
      shortLabel: 'Windows Wheel',
      buttonLabel: 'Download Windows (x64)',
      filename: name,
      url,
      sizeLabel,
      note: `Prebuilt Python 3.12+ ABI3 wheel for Windows x64. Install: pip install ${name}`,
    }
  }
  if (name.includes('linux') && name.endsWith('.whl')) {
    return {
      id: 'linux-wheel',
      platform: 'linux',
      iconKey: 'linux',
      platformName: 'Linux Python Wheel',
      architecture: 'x86_64',
      extension: '.whl',
      label: 'Python ABI3 Wheel — Linux (x86_64)',
      shortLabel: 'Linux Wheel',
      buttonLabel: 'Download Linux (x86_64)',
      filename: name,
      url,
      sizeLabel,
      note: `Prebuilt Python 3.12+ ABI3 wheel for Linux x86_64. Install: pip install ${name}`,
    }
  }
  if (name.endsWith('.tar.gz')) {
    return {
      id: 'sdist',
      platform: 'source',
      iconKey: 'source',
      platformName: 'Source',
      architecture: 'Python 3.12+ / Rust',
      extension: '.tar.gz',
      label: 'Source Distribution (.tar.gz)',
      shortLabel: 'Source',
      buttonLabel: 'Download Source',
      filename: name,
      url,
      sizeLabel,
      note: 'Full Python + Rust source archive (requires Python 3.12+ and Rust toolchain).',
    }
  }
  return null
}

const PACKAGE_ORDER = [
  'win-exe',
  'win-msix',
  'linux-deb',
  'linux-rpm',
  'linux-appimage',
  'linux-flatpak',
  'macos-tarball',
  'macos-wheel',
  'win-wheel',
  'linux-wheel',
  'sdist',
]

let cachedCatalogPromise: Promise<ReleaseCatalog> | null = null

export function getFallbackCatalog(): ReleaseCatalog {
  return FALLBACK_CATALOG
}

export function fetchLatestReleaseCatalog(): Promise<ReleaseCatalog> {
  if (cachedCatalogPromise) return cachedCatalogPromise
  cachedCatalogPromise = (async () => {
    try {
      const resp = await fetch(GITHUB_LATEST_API_URL, {
        headers: { Accept: 'application/vnd.github+json' },
      })
      if (!resp.ok) return FALLBACK_CATALOG
      const data = (await resp.json()) as GitHubRelease
      if (!data || data.draft || data.prerelease || !Array.isArray(data.assets)) {
        return FALLBACK_CATALOG
      }
      const tag = String(data.tag_name || FALLBACK_CATALOG.tag)
      const version = tag.replace(/^v/i, '')
      const parsed = data.assets
        .map((asset) => classifyAsset(asset, version))
        .filter((pkg): pkg is ReleasePackage => pkg !== null)
      if (parsed.length === 0) return FALLBACK_CATALOG
      parsed.sort(
        (a, b) =>
          (PACKAGE_ORDER.indexOf(a.id) === -1 ? 99 : PACKAGE_ORDER.indexOf(a.id)) -
          (PACKAGE_ORDER.indexOf(b.id) === -1 ? 99 : PACKAGE_ORDER.indexOf(b.id))
      )
      return {
        tag,
        version,
        releaseUrl: String(data.html_url || GITHUB_RELEASES_URL),
        releasesFallbackUrl: GITHUB_RELEASES_URL,
        source: 'github-api',
        packages: parsed,
      }
    } catch {
      return FALLBACK_CATALOG
    }
  })()
  return cachedCatalogPromise
}

export function detectPlatformSync(): DetectedPlatform {
  if (typeof window === 'undefined') return { os: 'unknown', arch: 'unknown' }
  const nav = window.navigator as Navigator & {
    userAgentData?: {
      platform?: string
      getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; platform?: string }>
    }
  }
  const ua = (nav.userAgent || '').toLowerCase()
  const plat = (nav.userAgentData?.platform || nav.platform || '').toLowerCase()

  let os: DetectedOS = 'unknown'
  if (plat.includes('win') || ua.includes('windows')) os = 'windows'
  else if (plat.includes('mac') || ua.includes('macintosh') || ua.includes('mac os')) os = 'macos'
  else if (plat.includes('linux') || ua.includes('linux') || ua.includes('x11')) os = 'linux'

  let arch: DetectedArch = 'unknown'
  if (ua.includes('arm64') || ua.includes('aarch64') || plat.includes('arm')) arch = 'arm64'
  else if (ua.includes('win64') || ua.includes('x64') || ua.includes('x86_64') || ua.includes('amd64') || ua.includes('wow64')) {
    arch = 'x64'
  }
  return { os, arch }
}

export async function detectPlatformAsync(): Promise<DetectedPlatform> {
  const base = detectPlatformSync()
  if (typeof window === 'undefined') return base
  const nav = window.navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; platform?: string }>
    }
  }
  if (nav.userAgentData && typeof nav.userAgentData.getHighEntropyValues === 'function') {
    try {
      const info = await nav.userAgentData.getHighEntropyValues(['architecture', 'platform'])
      const archRaw = String(info.architecture || '').toLowerCase()
      const platRaw = String(info.platform || '').toLowerCase()
      let os = base.os
      if (platRaw.includes('win')) os = 'windows'
      else if (platRaw.includes('mac')) os = 'macos'
      else if (platRaw.includes('linux')) os = 'linux'
      let arch = base.arch
      if (archRaw.includes('arm')) arch = 'arm64'
      else if (archRaw.includes('x86')) arch = 'x64'
      return { os, arch }
    } catch {
      return base
    }
  }
  return base
}

export function recommendPackage(catalog: ReleaseCatalog, platform: DetectedPlatform): ReleasePackage | null {
  const find = (id: string) => catalog.packages.find((p) => p.id === id) ?? null
  if (platform.os === 'windows') return find('win-exe') ?? find('win-wheel')
  if (platform.os === 'linux') return find('linux-deb') ?? find('linux-appimage') ?? find('linux-flatpak')
  if (platform.os === 'macos') {
    if (platform.arch === 'x64') return find('sdist') ?? find('macos-tarball') ?? find('macos-wheel')
    return find('macos-tarball') ?? find('macos-wheel') ?? find('sdist')
  }
  return null
}
