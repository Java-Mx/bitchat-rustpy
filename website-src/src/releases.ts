export type DetectedOS = 'windows' | 'linux' | 'macos' | 'unknown'
export type DetectedArch = 'x64' | 'arm64' | 'unknown'

export type DetectedPlatform = {
  os: DetectedOS
  arch: DetectedArch
}

export type ReleasePackage = {
  id: string
  platform: 'windows' | 'linux' | 'macos' | 'source'
  label: string
  shortLabel: string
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
  tag: 'v0.5.0',
  version: '0.5.0',
  releaseUrl: 'https://github.com/Java-Mx/bitchat-rustpy/releases/tag/v0.5.0',
  releasesFallbackUrl: GITHUB_RELEASES_URL,
  source: 'verified-fallback',
  packages: [
    {
      id: 'win-exe',
      platform: 'windows',
      label: 'Windows x64 Installer (.exe)',
      shortLabel: 'Windows (x64)',
      filename: 'BitChat-0.5.0-windows-x64.exe',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/BitChat-0.5.0-windows-x64.exe',
      sizeLabel: '15.78 MB',
      note: 'Windows 10/11 x64 Inno Setup (user scope, unsigned). WinGet: winget install bitchat-rustpy',
    },
    {
      id: 'linux-deb',
      platform: 'linux',
      label: 'Linux Debian / Ubuntu (.deb)',
      shortLabel: 'Linux (.deb)',
      filename: 'bitchat_0.5.0_amd64.deb',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/bitchat_0.5.0_amd64.deb',
      sizeLabel: '16.04 MB',
      note: 'Linux x86_64 native .deb package with desktop entry and hicolor icons.',
    },
    {
      id: 'linux-appimage',
      platform: 'linux',
      label: 'Linux Portable (.AppImage)',
      shortLabel: 'Linux (AppImage)',
      filename: 'BitChat-0.5.0-x86_64.AppImage',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/BitChat-0.5.0-x86_64.AppImage',
      sizeLabel: '18.04 MB',
      note: 'Standalone x86_64 executable for Linux distributions.',
    },
    {
      id: 'linux-flatpak',
      platform: 'linux',
      label: 'Linux Flatpak (.flatpak)',
      shortLabel: 'Linux (Flatpak)',
      filename: 'io.github.java_mx.bitchat.flatpak',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/io.github.java_mx.bitchat.flatpak',
      sizeLabel: '15.34 MB',
      note: 'Sandboxed x86_64 Flatpak bundle.',
    },
    {
      id: 'macos-wheel',
      platform: 'macos',
      label: 'macOS Apple Silicon (arm64 wheel)',
      shortLabel: 'macOS (arm64 wheel)',
      filename: 'bitchat-0.5.0-cp312-abi3-macosx_11_0_arm64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/bitchat-0.5.0-cp312-abi3-macosx_11_0_arm64.whl',
      sizeLabel: '1.41 MB',
      note: 'LAN & Offline active; BLE Central experimental; no BLE Peripheral or .dmg/.pkg installer in v0.5.0.',
    },
    {
      id: 'win-wheel',
      platform: 'windows',
      label: 'Python Wheel — Windows (x64)',
      shortLabel: 'Windows Wheel',
      filename: 'bitchat-0.5.0-cp312-abi3-win_amd64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/bitchat-0.5.0-cp312-abi3-win_amd64.whl',
      sizeLabel: '1.64 MB',
      note: 'Prebuilt Python 3.12+ ABI3 wheel for Windows x64.',
    },
    {
      id: 'linux-wheel',
      platform: 'linux',
      label: 'Python Wheel — Linux (x86_64)',
      shortLabel: 'Linux Wheel',
      filename: 'bitchat-0.5.0-cp312-abi3-linux_x86_64.whl',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/bitchat-0.5.0-cp312-abi3-linux_x86_64.whl',
      sizeLabel: '2.47 MB',
      note: 'Prebuilt Python 3.12+ ABI3 wheel for Linux x86_64.',
    },
    {
      id: 'sdist',
      platform: 'source',
      label: 'Source Distribution (.tar.gz)',
      shortLabel: 'Source (.tar.gz)',
      filename: 'bitchat-0.5.0.tar.gz',
      url: 'https://github.com/Java-Mx/bitchat-rustpy/releases/download/v0.5.0/bitchat-0.5.0.tar.gz',
      sizeLabel: '508.17 KB',
      note: 'Full Python + Rust source archive (requires Python 3.12+ and Rust toolchain).',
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
      label: 'Windows x64 Installer (.exe)',
      shortLabel: 'Windows (x64)',
      filename: name,
      url,
      sizeLabel,
      note: 'Windows 10/11 x64 Inno Setup (user scope, unsigned). WinGet: winget install bitchat-rustpy',
    }
  }
  if (name.endsWith('_amd64.deb')) {
    return {
      id: 'linux-deb',
      platform: 'linux',
      label: 'Linux Debian / Ubuntu (.deb)',
      shortLabel: 'Linux (.deb)',
      filename: name,
      url,
      sizeLabel,
      note: 'Linux x86_64 native .deb package with desktop entry and hicolor icons.',
    }
  }
  if (name.endsWith('.AppImage')) {
    return {
      id: 'linux-appimage',
      platform: 'linux',
      label: 'Linux Portable (.AppImage)',
      shortLabel: 'Linux (AppImage)',
      filename: name,
      url,
      sizeLabel,
      note: 'Standalone x86_64 executable for Linux distributions.',
    }
  }
  if (name.endsWith('.flatpak')) {
    return {
      id: 'linux-flatpak',
      platform: 'linux',
      label: 'Linux Flatpak (.flatpak)',
      shortLabel: 'Linux (Flatpak)',
      filename: name,
      url,
      sizeLabel,
      note: 'Sandboxed x86_64 Flatpak bundle.',
    }
  }
  if (name.includes('macosx') && name.endsWith('.whl')) {
    return {
      id: 'macos-wheel',
      platform: 'macos',
      label: 'macOS Apple Silicon (arm64 wheel)',
      shortLabel: 'macOS (arm64 wheel)',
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
      label: 'Python Wheel — Windows (x64)',
      shortLabel: 'Windows Wheel',
      filename: name,
      url,
      sizeLabel,
      note: 'Prebuilt Python 3.12+ ABI3 wheel for Windows x64.',
    }
  }
  if (name.includes('linux') && name.endsWith('.whl')) {
    return {
      id: 'linux-wheel',
      platform: 'linux',
      label: 'Python Wheel — Linux (x86_64)',
      shortLabel: 'Linux Wheel',
      filename: name,
      url,
      sizeLabel,
      note: 'Prebuilt Python 3.12+ ABI3 wheel for Linux x86_64.',
    }
  }
  if (name.endsWith('.tar.gz')) {
    return {
      id: 'sdist',
      platform: 'source',
      label: 'Source Distribution (.tar.gz)',
      shortLabel: 'Source (.tar.gz)',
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
  'linux-deb',
  'linux-appimage',
  'linux-flatpak',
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
    // Only Apple Silicon arm64 wheel is published; Intel macOS builds from source.
    if (platform.arch === 'x64') return find('sdist') ?? find('macos-wheel')
    return find('macos-wheel') ?? find('sdist')
  }
  return null
}
