import './index.css'

import { Menu, MenuContent, MenuTrigger } from '@ui-sdk/react/menu'
import {
  StrictMode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import CrystalizedBall from '@/components/CrystalizedBall.jsx'
import GhostCursor from '@/components/effects/GhostCursor.jsx'
import ParticleText from '@/components/ParticleText.jsx'
import PerformanceDials from '@/components/PerformanceDials'
import { setGlassTempo } from '@/components/liquid-glass/engine'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassButton, type GlassButtonSize } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import {
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
} from '@/components/liquid-glass/glass-menu'
import { SURFACE_CARD } from '@/components/liquid-glass/glass-popup'
import { GlassSelect, type GlassSelectOption } from '@/components/liquid-glass/glass-select'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import {
  GITHUB_RELEASES_URL,
  detectPlatformAsync,
  detectPlatformSync,
  fetchLatestReleaseCatalog,
  getFallbackCatalog,
  recommendPackage,
  type DetectedPlatform,
  type PackageIconKey,
  type ReleaseCatalog,
  type ReleasePackage,
} from '@/releases'

type ButtonVariant = 'primary' | 'secondary'

const PRIMARY_GLASS_CLASS =
  'bg-[#0A2454] text-white border border-white/22 hover:bg-[#0E2E69] transition-colors'
const SECONDARY_GLASS_CLASS =
  'bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors'
const INACTIVE_FILTER_CLASS =
  'bg-[#071120]/75 text-[#B7C7E6] border border-[#B7C7E6]/18 hover:text-white hover:bg-[#0C1D38]/85 transition-colors'

const NAVBAR_GLASS_OPTICS = {
  borderColor: '#B7C7E6',
  borderAlpha: 0.28,
  borderWidth: 1,
  dark: {
    tintColor: '#061124',
    borderColor: '#B7C7E6',
    borderAlpha: 0.3,
  },
}

const MENU_SURFACE_CLASS =
  'z-[350] min-w-56 rounded-3xl p-1.5 text-[15px] text-white outline-none overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-120 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! bitchat-glass-menu-surface'
const SUBMENU_CONTENT_CLASS = 'z-[360] text-white bitchat-glass-submenu'

function isFinePointerDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function currentPageName(): string {
  if (typeof window === 'undefined') return 'index.html'
  const parts = window.location.pathname.split('/').filter(Boolean)
  const last = parts[parts.length - 1] || 'index.html'
  return last.endsWith('.html') ? last : 'index.html'
}

function navigateTo(href: string, external = false) {
  if (external) {
    window.open(href, '_blank', 'noopener,noreferrer')
    return
  }
  if (href.startsWith('#')) {
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      return
    }
  }
  window.location.assign(href)
}

function WindowsIcon() {
  return (
    <svg key="windows" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2 3.8 10.6 2.6v8.5H2V3.8zm9.8-1.4L22 1v10.1H11.8V2.4zM2 12.6h8.6v8.6L2 20v-7.4zm9.8 0H22V23l-10.2-1.4v-9z" />
    </svg>
  )
}

function DebianIcon() {
  return (
    <svg key="debian" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.76 2C7.44 2 3.68 5.96 3.68 11.24c0 4.54 2.74 8.56 7.06 10.36.44.18.88-.18.74-.62-.12-.36-.34-.64-.76-.84-3.36-1.58-5.34-4.74-5.34-8.84 0-4.46 3.04-7.66 7.36-7.66 3.96 0 6.84 2.48 6.84 5.98 0 3.02-1.92 5.2-4.62 5.2-1.66 0-2.96-.96-2.96-2.54 0-1.44 1.08-2.46 2.38-2.46.94 0 1.62.52 1.62 1.24 0 .54-.38.94-.92.94-.32 0-.58-.14-.72-.34-.22-.3-.64-.32-.86-.04-.36.46-.18 1.26.44 1.62.42.24.94.36 1.48.36 1.54 0 2.74-1.12 2.74-2.66 0-1.98-1.68-3.36-3.92-3.36-2.66 0-4.68 1.96-4.68 4.64 0 2.86 2.26 4.94 5.44 4.94 3.92 0 6.82-2.98 6.82-7.16C21.82 5.36 18.08 2 12.76 2z" />
    </svg>
  )
}

function FedoraIcon() {
  return (
    <svg key="fedora" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12v7.2A2.8 2.8 0 0 0 4.8 22H12c5.52 0 10-4.48 10-10S17.52 2 12 2zm3.42 4.6c1.94 0 3.48 1.54 3.48 3.48 0 1.94-1.54 3.48-3.48 3.48h-2.1v2.06c0 2.08-1.68 3.78-3.76 3.78-2.06 0-3.74-1.68-3.74-3.76 0-2.08 1.68-3.76 3.74-3.76h1.9v-1.8c0-1.92 1.54-3.48 3.96-3.48zm0 2.12c-.78 0-1.42.6-1.42 1.36v1.42h1.42c.78 0 1.4-.62 1.4-1.4s-.62-1.38-1.4-1.38zm-5.86 5.26c-.92 0-1.66.74-1.66 1.66 0 .92.74 1.66 1.66 1.66.92 0 1.66-.74 1.66-1.66v-1.66H9.56z" />
    </svg>
  )
}

function LinuxIcon() {
  return (
    <svg key="linux" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.02 2C9.58 2 8.2 3.92 8.2 6.54c0 .84.12 1.66.22 2.4-.94 1.38-2.46 3.58-2.46 6.26 0 1.46.46 2.54 1.24 3.3-.62.36-1.36.68-1.66 1.26-.3.56-.1 1.42.68 1.72.96.36 2.48.24 3.58-.14.66-.22 1.18-.58 1.54-.94.44.08.9.12 1.38.12.48 0 .94-.04 1.38-.12.36.36.88.72 1.54.94 1.1.38 2.62.5 3.58.14.78-.3.98-1.16.68-1.72-.3-.58-1.04-.9-1.66-1.26.78-.76 1.24-1.84 1.24-3.3 0-2.68-1.52-4.88-2.46-6.26.1-.74.22-1.56.22-2.4C17.24 3.92 15.86 2 13.42 2h-1.4zm-1.4 3.45a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7zm2.8 0a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7zM12 7.55c.92 0 1.72.46 1.72.95 0 .48-.8 1.05-1.72 1.05s-1.72-.57-1.72-1.05c0-.49.8-.95 1.72-.95zm0 3.35c1.76 0 3.16 2.04 3.16 4.46 0 1.74-.86 3.04-2.16 3.46-.32.1-.66.16-1 .16s-.68-.06-1-.16c-1.3-.42-2.16-1.72-2.16-3.46 0-2.42 1.4-4.46 3.16-4.46z" />
    </svg>
  )
}

function FlatpakIcon() {
  return (
    <svg key="flatpak" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5 20.5 7.4v9.2L12 21.5 3.5 16.6V7.4L12 2.5z" />
      <path d="M12 12.1 20.5 7.4" />
      <path d="M12 12.1v9.4" />
      <path d="M12 12.1 3.5 7.4" />
      <path d="M12 12.1 20.5 7.4v9.2L12 21.5z" fill="currentColor" fillOpacity="0.32" stroke="none" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg key="macos" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  )
}

function TerminalIcon() {
  return (
    <svg key="source" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  )
}

const packageIcons: Record<PackageIconKey, () => ReactElement> = {
  windows: WindowsIcon,
  debian: DebianIcon,
  fedora: FedoraIcon,
  linux: LinuxIcon,
  flatpak: FlatpakIcon,
  macos: AppleIcon,
  source: TerminalIcon,
}

function renderPackageIcon(iconKey: PackageIconKey | 'unknown'): ReactElement {
  if (iconKey === 'unknown') {
    return (
      <svg key="unknown" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    )
  }
  const Icon = packageIcons[iconKey]
  return <Icon />
}

function renderIcon(name: string | undefined): ReactElement | undefined {
  switch (name) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
        </svg>
      )
    case 'download':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      )
    case 'arrow-down':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19" />
          <polyline points="19 12 12 19 5 12" />
        </svg>
      )
    case 'arrow-right':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      )
    case 'arrow-up-right':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </svg>
      )
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      )
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      )
    case 'file-check':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      )
    case 'copy':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )
    case 'search':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      )
    case 'chevron-up':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      )
    case 'chevron-down':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      )
    case 'menu':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      )
    default:
      return undefined
  }
}

async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fallback below for non-HTTPS local preview contexts.
    }
  }
  const el = document.createElement('textarea')
  el.value = text
  el.setAttribute('readonly', '')
  el.style.position = 'fixed'
  el.style.opacity = '0'
  document.body.appendChild(el)
  el.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(el)
  if (!ok) {
    throw new Error('Clipboard copy failed')
  }
}

function NavbarGlassCard({ nodes }: { nodes: ChildNode[] }) {
  const slotRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const slot = slotRef.current
    if (!slot) return
    nodes.forEach((node) => slot.appendChild(node))
  }, [nodes])

  return (
    <GlassCard
      material="tinted"
      optics={NAVBAR_GLASS_OPTICS}
      className="nav-inner nav-glass-bar rounded-full bg-[#061124]/76"
    >
      <div ref={slotRef} style={{ display: 'contents' }} />
    </GlassCard>
  )
}

function CopyGlassAction({ payload, label }: { payload: string; label: string }) {
  const handleCopy = useCallback(async () => {
    await copyTextToClipboard(payload)
  }, [payload])

  return (
    <GlassActionButton
      size="sm"
      material="tinted"
      className={SECONDARY_GLASS_CLASS}
      icon={renderIcon('copy')}
      pendingLabel="Copying"
      successLabel="Copied"
      errorLabel="Retry"
      resetAfter={1800}
      onAction={handleCopy}
      aria-label={`Copy command: ${payload}`}
    >
      {label}
    </GlassActionButton>
  )
}

function TransportGlassTabs() {
  const [value, setValue] = useState<'ble' | 'lan'>('ble')

  const handleChange = useCallback((next: 'ble' | 'lan') => {
    setValue(next)
    window.dispatchEvent(
      new CustomEvent('bitchat:transport-change', { detail: { transport: next } })
    )
  }, [])

  return (
    <GlassTabs
      aria-label="Select transport path to inspect"
      size="md"
      value={value}
      onValueChange={handleChange}
      highlightClassName="bg-[#0A2454]"
      className="border border-[#B7C7E6]/22 bg-[#040A14]/90"
      options={[
        { value: 'ble', label: 'Bluetooth LE' },
        { value: 'lan', label: 'LAN / Wi-Fi' },
      ]}
    />
  )
}

type FilterOption = {
  value: string
  label: string
}

function PlatformFilterButtons({ options }: { options: FilterOption[] }) {
  const [active, setActive] = useState<string>(options[0]?.value ?? 'all')

  const handleSelect = useCallback((next: string) => {
    setActive(next)
    window.dispatchEvent(
      new CustomEvent('bitchat:filter-change', { detail: { filter: next } })
    )
  }, [])

  return (
    <div className="bitchat-filter-glass-row" role="group" aria-label="Filter packages by platform">
      {options.map((opt) => {
        const isSelected = active === opt.value
        return (
          <GlassButton
            key={opt.value}
            size="sm"
            material="tinted"
            pull={false}
            aria-pressed={isSelected}
            className={isSelected ? PRIMARY_GLASS_CLASS : INACTIVE_FILTER_CLASS}
            onClick={() => handleSelect(opt.value)}
          >
            {opt.label}
          </GlassButton>
        )
      })}
    </div>
  )
}

function PackageGlassSearch({ placeholder }: { placeholder: string }) {
  const [query, setQuery] = useState('')

  const handleChange = useCallback((next: string) => {
    setQuery(next)
    window.dispatchEvent(
      new CustomEvent('bitchat:search-change', { detail: { query: next } })
    )
  }, [])

  return (
    <GlassInput
      size="md"
      material="clear"
      tint={0.78}
      blur={6}
      value={query}
      onValueChange={handleChange}
      placeholder={placeholder}
      aria-label="Filter packages by filename, format, or SHA-256"
      clearLabel="Clear package filter"
      start={renderIcon('search')}
      className="w-full sm:w-80 bg-[#061022]/85 text-white border border-[#B7C7E6]/24"
      inputClassName="border-0 bg-transparent text-white placeholder:text-[#8BA3CC] outline-none"
    />
  )
}

function DesktopDocsGlassMenu({ isActive }: { isActive: boolean }) {
  const { catalog } = useReleaseAndPlatform()
  const winMsix = useMemo(
    () => catalog.packages.find((pkg) => pkg.id === 'win-msix') ?? null,
    [catalog.packages]
  )
  return (
    <Menu>
      <MenuTrigger
        render={
          <GlassButton
            size="md"
            material="tinted"
            pull={false}
            aria-label="Documentation and pages menu"
            className={`${PRIMARY_GLASS_CLASS} ${isActive ? 'ring-1 ring-white/30' : ''}`.trim()}
            icon={renderIcon('chevron-down')}
            iconPosition="end"
          >
            Documentation
          </GlassButton>
        }
      />
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={10}
        data-glass-skip=""
        render={<GlassCard {...SURFACE_CARD} className={MENU_SURFACE_CLASS} />}
      >
        <div className="flex flex-col">
          <GlassMenuItem onSelect={() => navigateTo('docs.html')}>
            Documentation Hub
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('downloads.html')}>
            Downloads &amp; Checksums
          </GlassMenuItem>
          {winMsix && (
            <GlassMenuItem onSelect={() => navigateTo(winMsix.url)}>
              Windows x64 MSIX (.msix)
            </GlassMenuItem>
          )}
          <GlassMenuItem onSelect={() => navigateTo('performance.html')}>
            Performance Benchmarks
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('security.html')}>
            Security &amp; Cryptography
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('performance.html')}>
            Performance
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('roadmap.html')}>
            Engineering Roadmap
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('about.html')}>
            About BitChat
          </GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuSub>
            <GlassMenuSubTrigger>Platform Guides</GlassMenuSubTrigger>
            <GlassMenuSubContent className={SUBMENU_CONTENT_CLASS}>
              <GlassMenuItem
                onSelect={() =>
                  navigateTo('https://github.com/Java-Mx/bitchat-rustpy/blob/main/docs/platform/WINDOWS.md', true)
                }
              >
                Windows Guide
              </GlassMenuItem>
              <GlassMenuItem
                onSelect={() =>
                  navigateTo('https://github.com/Java-Mx/bitchat-rustpy/blob/main/docs/platform/LINUX.md', true)
                }
              >
                Linux Guide
              </GlassMenuItem>
              <GlassMenuItem
                onSelect={() =>
                  navigateTo('https://github.com/Java-Mx/bitchat-rustpy/blob/main/docs/platform/MACOS.md', true)
                }
              >
                macOS Status
              </GlassMenuItem>
              <GlassMenuItem
                onSelect={() =>
                  navigateTo('https://github.com/Java-Mx/bitchat-rustpy/blob/main/SUPPORT.md', true)
                }
              >
                Troubleshooting
              </GlassMenuItem>
            </GlassMenuSubContent>
          </GlassMenuSub>
        </div>
      </MenuContent>
    </Menu>
  )
}

function DesktopDownloadGlassMenu({ label }: { label: string }) {
  const { catalog } = useReleaseAndPlatform()
  const byId = useMemo(() => {
    const map = new Map<string, ReleasePackage>()
    catalog.packages.forEach((pkg) => map.set(pkg.id, pkg))
    return map
  }, [catalog.packages])

  const winExe = byId.get('win-exe')
  const winMsix = byId.get('win-msix')
  const linuxDeb = byId.get('linux-deb')
  const linuxAppImage = byId.get('linux-appimage')
  const macTarball = byId.get('macos-tarball') ?? byId.get('macos-wheel')

  return (
    <Menu>
      <MenuTrigger
        render={
          <GlassButton
            size="md"
            material="tinted"
            pull={false}
            aria-label="Download BitChat packages menu"
            className={PRIMARY_GLASS_CLASS}
            icon={renderIcon('download')}
            iconPosition="start"
          >
            {label}
            <span className="ml-2 inline-flex h-4 w-4 items-center" aria-hidden="true">{renderIcon('chevron-down')}</span>
          </GlassButton>
        }
      />
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={10}
        data-glass-skip=""
        render={<GlassCard {...SURFACE_CARD} className={MENU_SURFACE_CLASS} />}
      >
        <div className="flex flex-col">
          {winExe && (
            <GlassMenuItem onSelect={() => navigateTo(winExe.url)}>
              Windows x64 Installer (.exe)
            </GlassMenuItem>
          )}
          {winMsix && (
            <GlassMenuItem onSelect={() => navigateTo(winMsix.url)}>
              Windows x64 MSIX (.msix)
            </GlassMenuItem>
          )}
          <GlassMenuSeparator />
          {linuxDeb && (
            <GlassMenuItem onSelect={() => navigateTo(linuxDeb.url)}>
              Debian / Ubuntu (.deb)
            </GlassMenuItem>
          )}
          {linuxAppImage && (
            <GlassMenuItem onSelect={() => navigateTo(linuxAppImage.url)}>
              Linux Portable (.AppImage)
            </GlassMenuItem>
          )}
          {macTarball && (
            <GlassMenuItem onSelect={() => navigateTo(macTarball.url)}>
              macOS Apple Silicon ({macTarball.extension})
            </GlassMenuItem>
          )}
          <GlassMenuSeparator />
          <GlassMenuItem onSelect={() => navigateTo('downloads.html')}>
            All Downloads &amp; Checksums
          </GlassMenuItem>
        </div>
      </MenuContent>
    </Menu>
  )
}

function MobileNavigationGlassMenu() {
  const { catalog } = useReleaseAndPlatform()
  const winMsix = useMemo(
    () => catalog.packages.find((pkg) => pkg.id === 'win-msix') ?? null,
    [catalog.packages]
  )
  const page = currentPageName()
  const onHome = page === 'index.html'
  const sectionHref = (hash: string) => (onHome ? hash : `index.html${hash}`)

  return (
    <Menu>
      <MenuTrigger
        render={
          <GlassButton
            size="sm"
            material="tinted"
            pull={false}
            aria-label="Open navigation menu"
            className={`${SECONDARY_GLASS_CLASS} !h-9 !w-9 !px-0`}
            icon={renderIcon('menu')}
          />
        }
      />
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={10}
        data-glass-skip=""
        render={
          <GlassCard
            {...SURFACE_CARD}
            className={`${MENU_SURFACE_CLASS} max-w-[calc(100vw-2rem)]`}
          />
        }
      >
        <div className="flex flex-col">
          <GlassMenuItem onSelect={() => navigateTo(sectionHref('#overview'))}>
            Overview
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo(sectionHref('#how-it-works'))}>
            How It Works
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo(sectionHref('#features'))}>
            Features
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo(sectionHref('#architecture'))}>
            Architecture
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('performance.html')}>
            Performance
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('roadmap.html')}>
            Roadmap
          </GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem onSelect={() => navigateTo('downloads.html')}>
            Downloads &amp; Checksums
          </GlassMenuItem>
          {winMsix && (
            <GlassMenuItem onSelect={() => navigateTo(winMsix.url)}>
              Windows x64 MSIX (.msix)
            </GlassMenuItem>
          )}
          <GlassMenuItem onSelect={() => navigateTo('docs.html')}>
            Documentation Hub
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('performance.html')}>
            Performance Benchmarks
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('security.html')}>
            Security Policy
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo('about.html')}>
            About Architecture
          </GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem
            onSelect={() => navigateTo('https://github.com/Java-Mx/bitchat-rustpy', true)}
          >
            GitHub Repository
          </GlassMenuItem>
        </div>
      </MenuContent>
    </Menu>
  )
}

function useReleaseAndPlatform() {
  const [catalog, setCatalog] = useState<ReleaseCatalog>(() => getFallbackCatalog())
  const [platform, setPlatform] = useState<DetectedPlatform>(() => detectPlatformSync())

  useEffect(() => {
    let active = true
    fetchLatestReleaseCatalog().then((next) => {
      if (active) setCatalog(next)
    })
    detectPlatformAsync().then((next) => {
      if (active) setPlatform(next)
    })
    return () => {
      active = false
    }
  }, [])

  return { catalog, platform }
}

function SmartDownloadGlassButton({
  size,
  variant,
  fallbackHref,
  fallbackLabel,
  includeWindowsMsix = false,
}: {
  size: GlassButtonSize
  variant: ButtonVariant
  fallbackHref: string
  fallbackLabel: string
  includeWindowsMsix?: boolean
}) {
  const { catalog, platform } = useReleaseAndPlatform()
  const rec = useMemo(() => recommendPackage(catalog, platform), [catalog, platform])
  const winMsix = useMemo(
    () => catalog.packages.find((pkg) => pkg.id === 'win-msix') ?? null,
    [catalog.packages]
  )

  const href = rec ? rec.url : fallbackHref || catalog.releasesFallbackUrl
  const label = rec
    ? `Download for ${rec.shortLabel}`
    : fallbackLabel || `Download ${catalog.tag}`
  const isPrimary = variant === 'primary'
  const iconKey: PackageIconKey | 'unknown' = rec ? rec.iconKey : 'unknown'
  const showMsix = includeWindowsMsix && platform.os === 'windows' && winMsix !== null

  const primaryButton = (
    <GlassButton
      asChild
      size={size}
      material="tinted"
      pull={size === 'lg'}
      className={isPrimary ? PRIMARY_GLASS_CLASS : SECONDARY_GLASS_CLASS}
      icon={renderPackageIcon(iconKey)}
      iconPosition="start"
    >
      <a
        href={href}
        title={rec ? `${rec.filename} (${rec.sizeLabel})` : 'View BitChat Releases on GitHub'}
      >
        {label}
      </a>
    </GlassButton>
  )

  if (!showMsix || !winMsix) {
    return primaryButton
  }

  const winExe = catalog.packages.find((pkg) => pkg.id === 'win-exe') ?? null

  return (
    <Menu>
      <MenuTrigger
        render={
          <GlassButton
            size={size}
            material="tinted"
            pull={false}
            aria-label="Choose Windows download package"
            className={isPrimary ? PRIMARY_GLASS_CLASS : SECONDARY_GLASS_CLASS}
            icon={renderPackageIcon('windows')}
            iconPosition="start"
          >
            Download for Windows (x64)
            <span className="ml-2 inline-flex h-4 w-4 items-center" aria-hidden="true">{renderIcon('chevron-down')}</span>
          </GlassButton>
        }
      />
      <MenuContent
        side="bottom"
        align="start"
        sideOffset={10}
        data-glass-skip=""
        render={<GlassCard {...SURFACE_CARD} className={MENU_SURFACE_CLASS} />}
      >
        <div className="flex flex-col">
          <GlassMenuItem onSelect={() => navigateTo((winExe ?? rec ?? winMsix).url)}>
            Windows x64 Installer (.exe)
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigateTo(winMsix.url)}>
            Windows x64 MSIX (.msix)
          </GlassMenuItem>
        </div>
      </MenuContent>
    </Menu>
  )
}

function DownloadPackageSelector() {
  const { catalog, platform } = useReleaseAndPlatform()
  const recommended = useMemo(() => recommendPackage(catalog, platform), [catalog, platform])
  const [selectedId, setSelectedId] = useState<string>('')
  const userTouchedRef = useRef(false)

  useEffect(() => {
    if (!userTouchedRef.current && recommended) {
      setSelectedId(recommended.id)
    } else if (!selectedId && catalog.packages[0]) {
      setSelectedId(catalog.packages[0].id)
    }
  }, [recommended, catalog.packages, selectedId])

  const options = useMemo<GlassSelectOption[]>(
    () =>
      catalog.packages.map((pkg) => ({
        value: pkg.id,
        label: (
          <span className="glass-option-row">
            <span className="glass-option-label">{pkg.label}</span>
            {pkg.sizeLabel ? <span className="glass-option-size"> · {pkg.sizeLabel}</span> : null}
          </span>
        ),
      })),
    [catalog.packages]
  )

  const selectedPkg: ReleasePackage | null = useMemo(
    () => catalog.packages.find((p) => p.id === selectedId) ?? recommended ?? catalog.packages[0] ?? null,
    [catalog.packages, selectedId, recommended]
  )

  const handleSelectChange = useCallback((next: string | null) => {
    if (!next) return
    userTouchedRef.current = true
    setSelectedId(next)
  }, [])

  const downloadHref = selectedPkg ? selectedPkg.url : GITHUB_RELEASES_URL
  const downloadIconKey: PackageIconKey | 'unknown' = selectedPkg ? selectedPkg.iconKey : 'unknown'

  return (
    <div className="download-selector-bar">
      <div className="download-selector-controls">
        <GlassSelect
          label="Choose your download"
          placeholder="Select a platform and package"
          options={options}
          value={selectedPkg?.id ?? ''}
          onValueChange={handleSelectChange}
          tempo="quick"
          className="w-full sm:w-[420px] max-w-full"
        />

        <div className="download-selector-actions">
          <GlassButton
            key={selectedPkg ? `${selectedPkg.id}-${selectedPkg.iconKey}` : 'default-download'}
            asChild
            size="lg"
            material="tinted"
            pull={false}
            className={`${PRIMARY_GLASS_CLASS} download-primary-btn shrink-0`}
            icon={renderPackageIcon(downloadIconKey)}
            iconPosition="start"
          >
            <a href={downloadHref}>
              {selectedPkg ? selectedPkg.buttonLabel : `Download ${catalog.tag}`}
            </a>
          </GlassButton>

          <GlassButton
            asChild
            size="lg"
            material="tinted"
            pull={false}
            className={`${SECONDARY_GLASS_CLASS} download-secondary-btn shrink-0`}
            icon={renderIcon('arrow-up-right')}
            iconPosition="end"
          >
            <a href={GITHUB_RELEASES_URL} target="_blank" rel="noopener noreferrer">
              All GitHub Releases
            </a>
          </GlassButton>
        </div>
      </div>

      {selectedPkg && (
        <div className="download-selector-meta">
          <span className="download-selector-id">
            <span className="chip chip--cobalt">{selectedPkg.platformName} · {selectedPkg.architecture}</span>
            <span className="mono download-selector-file">{selectedPkg.filename}</span>
          </span>
          <span className="download-selector-note">{selectedPkg.note}</span>
        </div>
      )}
    </div>
  )
}

function BackToTopGlassButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [])

  if (!visible) return null

  return (
    <GlassButton
      size="md"
      material="tinted"
      pull={false}
      className={`${SECONDARY_GLASS_CLASS} !px-3 shadow-lg`}
      aria-label="Back to top"
      icon={renderIcon('chevron-up')}
      onClick={scrollToTop}
    />
  )
}

function markHeavySubtreesSkipSnapshot() {
  // Prevent Liquid Glass's synchronous DOM-to-canvas snapshotter from walking thousands
  // of static content nodes or reading back WebGL canvases on scroll / menu open.
  document.querySelectorAll('main, footer').forEach((el) => {
    el.setAttribute('data-glass-skip', '')
  })
}

function upgradeStickyHeaderLiquidGlass() {
  const headerBar = document.querySelector<HTMLElement>('.site-header .nav-inner')
  if (!headerBar || headerBar.dataset.glassMounted === 'true') return
  headerBar.dataset.glassMounted = 'true'

  const nodes = Array.from(headerBar.childNodes)
  const wrapper = document.createElement('div')
  wrapper.className = 'nav-glass-wrapper'
  headerBar.replaceWith(wrapper)

  flushSync(() => {
    createRoot(wrapper).render(<NavbarGlassCard nodes={nodes} />)
  })
}

function upgradeDesktopDocsMenu() {
  const docsLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('a[data-glass-docs-menu]')
  )
  docsLinks.forEach((link) => {
    if (link.dataset.glassMounted === 'true') return
    link.dataset.glassMounted = 'true'
    const isActive = link.classList.contains('active')
    const host = document.createElement('span')
    host.className = 'bitchat-glass-slot'
    link.replaceWith(host)

    createRoot(host).render(
      <StrictMode>
        <DesktopDocsGlassMenu isActive={isActive} />
      </StrictMode>
    )
  })
}

function upgradeAnchorButtons() {
  const nodes = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-glass-btn]'))
  nodes.forEach((anchor) => {
    if (anchor.dataset.glassMounted === 'true') return
    anchor.dataset.glassMounted = 'true'

    const href = anchor.getAttribute('href') || '#'
    const target = anchor.getAttribute('target') || undefined
    const rel = anchor.getAttribute('rel') || undefined
    const label = (anchor.textContent || '').trim()
    const variant = (anchor.dataset.glassVariant as ButtonVariant) || 'secondary'
    const size = (anchor.dataset.glassSize as GlassButtonSize) || 'md'
    const iconName = anchor.dataset.glassIcon || undefined
    const defaultPos =
      iconName === 'arrow-right' || iconName === 'arrow-down' || iconName === 'arrow-up-right'
        ? 'end'
        : 'start'
    const iconPos = (anchor.dataset.glassIconPos as 'start' | 'end') || defaultPos
    const ariaLabel = anchor.getAttribute('aria-label') || undefined
    const extraClass = anchor.dataset.glassFull === 'true' ? 'w-full' : ''
    const isSmartDownload = anchor.hasAttribute('data-smart-download')
    const isHeroSmartDownload = anchor.hasAttribute('data-hero-smart-download')
    const isNavbarDownloadMenu =
      anchor.closest('.nav-desktop-actions') !== null &&
      href === 'downloads.html'
    const isPrimary = variant === 'primary'

    const mountHost = document.createElement('span')
    mountHost.className = extraClass ? 'bitchat-glass-slot bitchat-glass-slot--full' : 'bitchat-glass-slot'
    anchor.replaceWith(mountHost)

    if (isNavbarDownloadMenu) {
      createRoot(mountHost).render(
        <StrictMode>
          <DesktopDownloadGlassMenu label={label} />
        </StrictMode>
      )
      return
    }

    if (isSmartDownload) {
      createRoot(mountHost).render(
        <StrictMode>
          <SmartDownloadGlassButton
            size={size}
            variant={variant}
            fallbackHref={href}
            fallbackLabel={label}
            includeWindowsMsix={isHeroSmartDownload}
          />
        </StrictMode>
      )
      return
    }

    createRoot(mountHost).render(
      <StrictMode>
        <GlassButton
          asChild
          size={size}
          material="tinted"
          pull={size === 'lg'}
          className={`${isPrimary ? PRIMARY_GLASS_CLASS : SECONDARY_GLASS_CLASS} ${extraClass}`.trim()}
          icon={renderIcon(iconName)}
          iconPosition={iconPos}
        >
          <a href={href} target={target} rel={rel} aria-label={ariaLabel}>
            {label}
          </a>
        </GlassButton>
      </StrictMode>
    )
  })
}

function upgradeCopyButtons() {
  const nodes = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-glass-copy]'))
  nodes.forEach((btn) => {
    if (btn.dataset.glassMounted === 'true') return
    btn.dataset.glassMounted = 'true'

    const payload = btn.dataset.glassCopy || ''
    const label = (btn.textContent || 'Copy').trim()

    const mountHost = document.createElement('span')
    mountHost.className = 'bitchat-glass-slot'
    btn.replaceWith(mountHost)

    createRoot(mountHost).render(
      <StrictMode>
        <CopyGlassAction payload={payload} label={label} />
      </StrictMode>
    )
  })
}

function upgradeTransportTabs() {
  const host = document.getElementById('bitchat-transport-tabs-root')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  createRoot(host).render(
    <StrictMode>
      <TransportGlassTabs />
    </StrictMode>
  )
}

function upgradeFilterGroups() {
  const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-glass-filter-group]'))
  groups.forEach((group) => {
    if (group.dataset.glassMounted === 'true') return
    group.dataset.glassMounted = 'true'

    const options: FilterOption[] = Array.from(
      group.querySelectorAll<HTMLButtonElement>('button[data-filter]')
    ).map((btn) => ({
      value: btn.dataset.filter || 'all',
      label: (btn.textContent || '').trim(),
    }))

    if (options.length === 0) return

    createRoot(group).render(
      <StrictMode>
        <PlatformFilterButtons options={options} />
      </StrictMode>
    )
  })
}

function upgradePackageSearch() {
  const input = document.getElementById('pkg-search') as HTMLInputElement | null
  if (!input || input.dataset.glassMounted === 'true') return
  input.dataset.glassMounted = 'true'

  const placeholder = input.placeholder || 'Filter filename, format, or SHA-256…'
  const host = document.createElement('div')
  host.className = 'bitchat-glass-search-slot'
  input.replaceWith(host)

  createRoot(host).render(
    <StrictMode>
      <PackageGlassSearch placeholder={placeholder} />
    </StrictMode>
  )
}

function upgradeDownloadSelector() {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-glass-download-select]'))
  hosts.forEach((host) => {
    if (host.dataset.glassMounted === 'true') return
    host.dataset.glassMounted = 'true'
    createRoot(host).render(
      <StrictMode>
        <DownloadPackageSelector />
      </StrictMode>
    )
  })
}

function upgradeMobileMenuToggle() {
  const host = document.querySelector<HTMLElement>('[data-glass-menu-toggle]')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  createRoot(host).render(
    <StrictMode>
      <MobileNavigationGlassMenu />
    </StrictMode>
  )
}

function upgradeBackToTop() {
  const host = document.querySelector<HTMLElement>('[data-glass-back-top]')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  createRoot(host).render(
    <StrictMode>
      <BackToTopGlassButton />
    </StrictMode>
  )
}

function upgradeGlobalGhostCursor() {
  if (!isFinePointerDevice() || prefersReducedMotion()) return
  if (document.getElementById('bitchat-ghost-cursor')) return

  const host = document.createElement('div')
  host.id = 'bitchat-ghost-cursor'
  host.setAttribute('aria-hidden', 'true')
  host.setAttribute('data-glass-skip', '')
  document.body.appendChild(host)

  createRoot(host).render(
    <StrictMode>
      <GhostCursor
        color="#10367A"
        size={56}
        trailLength={22}
        inertia={0.32}
        turbulence={0.28}
        drift={0.16}
        detail={0.4}
        brightness={1.6}
        bloomStrength={0.25}
        bloomRadius={0.68}
        grainIntensity={0}
        edgeIntensity={0}
        clickPuff={false}
        intro={false}
        theme="dark"
        mixBlendMode="normal"
        maxDevicePixelRatio={1}
        targetPixels={65000}
        zIndex={1}
      />
    </StrictMode>
  )
}

function upgradeHeroBall() {
  const old = document.querySelector<HTMLElement>('.hero-schematic')
  if (!old) return
  const host = document.createElement('div')
  host.className = 'hero-ball'
  host.setAttribute('aria-label', 'Decorative interactive crystal sphere')
  host.setAttribute('data-glass-skip', '')
  old.replaceWith(host)
  createRoot(host).render(
    <StrictMode>
      <CrystalizedBall
        preset="nebula"
        color="#2F5FBF"
        size={0.8}
        particleCount={3200}
        hoverStrength={0.7}
      />
    </StrictMode>
  )
}

function ParticleTextDisplay() {
  const reduced = prefersReducedMotion()
  const finePointer = isFinePointerDevice()

  if (reduced) {
    return (
      <div className="particle-text-fallback" aria-label="BitChat Rustpy">
        <span>BitChat Rustpy</span>
      </div>
    )
  }

  return (
    <ParticleText
      text="BitChat Rustpy"
      particleSize={2}
      density={2}
      color="#05CDFF"
      highlightColor="#05CDFF"
      highlightMode="motion"
      shape="circle"
      intro="gather"
      scatter={160}
      gatherDuration={1000}
      stagger={220}
      clickBurst={finePointer}
      burstStrength={1.2}
      pointerRepel={finePointer ? 40 : 0}
      repelRadius={150}
      idleDrift={0}
      trigger="mount"
      fontSize="clamp(3.5rem, 11vw, 8.5rem)"
      fontWeight={800}
      fontFamily="inherit"
      glow={false}
    />
  )
}

function upgradeParticleTextShowcase() {
  const host = document.getElementById('bitchat-particle-text')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  host.setAttribute('data-glass-skip', '')
  createRoot(host).render(
    <StrictMode>
      <ParticleTextDisplay />
    </StrictMode>
  )
}

function upgradePerformanceDials() {
  const host = document.getElementById('bitchat-performance-dials')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  host.setAttribute('data-glass-skip', '')
  const dataUrl = host.dataset.benchmarksUrl || 'assets/data/benchmarks-v0.7.0.json'
  createRoot(host).render(
    <StrictMode>
      <PerformanceDials dataUrl={dataUrl} />
    </StrictMode>
  )
}

function mountAll() {
  // Unify all Liquid Glass controls (menus, selects, buttons, tabs) to crisp 250ms/200ms tempo
  setGlassTempo('quick')

  // Mark heavy content subtrees so GlassPopup/GlassLayer never stall scroll with DOM walks
  markHeavySubtreesSkipSnapshot()

  // 1. Style sticky floating header with GPU-composited frosted Liquid Glass
  upgradeStickyHeaderLiquidGlass()

  // 2. Mount single global foreground GhostCursor (desktop fine-pointer only), Hero CrystalizedBall, ParticleText, and PerformanceDials
  upgradeGlobalGhostCursor()
  upgradeHeroBall()
  upgradeParticleTextShowcase()
  upgradePerformanceDials()

  // 3. Mount unified Liquid Glass navigation menus, buttons, tabs, inputs, and download selector
  upgradeDesktopDocsMenu()
  upgradeAnchorButtons()
  upgradeCopyButtons()
  upgradeTransportTabs()
  upgradeFilterGroups()
  upgradePackageSearch()
  upgradeDownloadSelector()
  upgradeMobileMenuToggle()
  upgradeBackToTop()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountAll)
} else {
  mountAll()
}
