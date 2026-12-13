import './index.css'

import {
  StrictMode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
} from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassButton, type GlassButtonSize } from '@/components/liquid-glass/glass-button'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import Antigravity from '@/components/Antigravity.jsx'
import CrystalizedBall from '@/components/CrystalizedBall.jsx'
import ParticleText from '@/components/ParticleText.jsx'
import { LiquidGlass } from '@/components/ui/liquid-glass'

type ButtonVariant = 'primary' | 'secondary'

const PRIMARY_GLASS_CLASS =
  'bg-[#0A2454] text-white border border-white/22 hover:bg-[#0E2E69] transition-colors'
const SECONDARY_GLASS_CLASS =
  'bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors'
const INACTIVE_FILTER_CLASS =
  'bg-[#071120]/75 text-[#B7C7E6] border border-[#B7C7E6]/18 hover:text-white hover:bg-[#0C1D38]/85 transition-colors'

const HEADER_LIQUID_STYLE: CSSProperties = {
  backgroundColor: 'rgba(3, 9, 20, 0.58)',
  border: '1px solid rgba(183, 199, 230, 0.22)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 14px 36px rgba(0, 0, 0, 0.42)',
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
    case 'menu':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      )
    case 'close':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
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

type AceternitySurfaceProps = {
  nodes: ChildNode[]
  className: string
  radius: number
  bevelDepth: number
  scale: number
  aberration: number
  frost: number
  style: CSSProperties
  ariaLabel?: string
  ariaLive?: 'off' | 'polite' | 'assertive'
}

function AceternityGlassSurface({
  nodes,
  className,
  radius,
  bevelDepth,
  scale,
  aberration,
  frost,
  style,
  ariaLabel,
  ariaLive,
}: AceternitySurfaceProps) {
  const slotRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const slot = slotRef.current
    if (!slot) return
    nodes.forEach((node) => slot.appendChild(node))
  }, [nodes])

  return (
    <LiquidGlass
      radius={radius}
      bevelDepth={bevelDepth}
      scale={scale}
      aberration={aberration}
      frost={frost}
      tint={0.04}
      className={className}
      style={style}
      aria-label={ariaLabel}
      aria-live={ariaLive}
    >
      <div ref={slotRef} style={{ display: 'contents' }} />
    </LiquidGlass>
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
      material="tinted"
      value={query}
      onValueChange={handleChange}
      placeholder={placeholder}
      aria-label="Filter packages by filename, format, or SHA-256"
      clearLabel="Clear package filter"
      start={renderIcon('search')}
      className="w-full sm:w-80 bg-[#050D1B]/90 text-white border border-[#B7C7E6]/22"
      inputClassName="text-white placeholder:text-[#7D93BA]"
    />
  )
}

function MobileMenuGlassToggle() {
  const [open, setOpen] = useState(false)

  const syncDom = useCallback((nextOpen: boolean) => {
    const mobileNav = document.querySelector('.mobile-nav')
    if (mobileNav) {
      mobileNav.classList.toggle('open', nextOpen)
    }
    setOpen(nextOpen)
  }, [])

  useEffect(() => {
    const mobileNav = document.querySelector('.mobile-nav')
    const onLinkClick = () => syncDom(false)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') syncDom(false)
    }
    const links = mobileNav ? Array.from(mobileNav.querySelectorAll('a')) : []
    links.forEach((a) => a.addEventListener('click', onLinkClick))
    document.addEventListener('keydown', onKeyDown)
    return () => {
      links.forEach((a) => a.removeEventListener('click', onLinkClick))
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [syncDom])

  return (
    <GlassButton
      size="sm"
      material="tinted"
      className={`${SECONDARY_GLASS_CLASS} !px-2.5`}
      aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={open}
      icon={renderIcon(open ? 'close' : 'menu')}
      onClick={() => syncDom(!open)}
    />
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
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }, [])

  if (!visible) return null

  return (
    <LiquidGlass
      radius={999}
      bevelDepth={10}
      scale={24}
      aberration={0}
      frost={0.6}
      tint={0.04}
      style={HEADER_LIQUID_STYLE}
      className="inline-flex"
    >
      <GlassButton
        size="md"
        material="tinted"
        pull={false}
        className="bg-transparent text-white !px-3"
        aria-label="Back to top"
        icon={renderIcon('chevron-up')}
        onClick={scrollToTop}
      />
    </LiquidGlass>
  )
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
    createRoot(wrapper).render(
      <AceternityGlassSurface
        nodes={nodes}
        className="nav-inner nav-glass-bar"
        radius={999}
        bevelDepth={12}
        scale={32}
        aberration={0}
        frost={0.8}
        style={HEADER_LIQUID_STYLE}
      />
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
    const isPrimary = variant === 'primary'

    const mountHost = document.createElement('span')
    mountHost.className = extraClass ? 'bitchat-glass-slot bitchat-glass-slot--full' : 'bitchat-glass-slot'
    anchor.replaceWith(mountHost)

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

function upgradeMobileMenuToggle() {
  const host = document.querySelector<HTMLElement>('[data-glass-menu-toggle]')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  createRoot(host).render(
    <StrictMode>
      <MobileMenuGlassToggle />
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

function upgradeAmbientBackground() {
  if (document.getElementById('bitchat-antigravity-bg')) return
  const host = document.createElement('div')
  host.id = 'bitchat-antigravity-bg'
  host.setAttribute('aria-hidden', 'true')
  document.body.prepend(host)
  createRoot(host).render(
    <StrictMode>
      <Antigravity
        colors={['#0A2454', '#2F5FBF', '#B7C7E6']}
        count={650}
        magnetRadius={8}
        ringRadius={7}
        particleSize={0.8}
        waveAmplitude={0.8}
        ambient={0.2}
        opacity={0.6}
        autoAnimate
        interactive
        clickBurst={false}
        maxDevicePixelRatio={1.25}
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
  old.replaceWith(host)
  createRoot(host).render(
    <StrictMode>
      <CrystalizedBall
        preset="nebula"
        color="#2F5FBF"
        size={0.8}
        particleCount={9000}
        hoverStrength={0.7}
      />
    </StrictMode>
  )
}

function upgradeParticleTextShowcase() {
  const host = document.getElementById('bitchat-particle-text')
  if (!host || host.dataset.glassMounted === 'true') return
  host.dataset.glassMounted = 'true'
  createRoot(host).render(
    <StrictMode>
      <ParticleText
        text="BitChat RustPy"
        particleSize={2}
        density={2}
        color="#00e1ff"
        highlightColor="#ffffff"
        highlightMode="motion"
        shape="circle"
        intro="spiral"
        scatter={240}
        gatherDuration={2400}
        stagger={690}
        clickBurst
        burstStrength={1.7}
        pointerRepel={40}
        repelRadius={150}
        idleDrift={1.3}
        trigger="hover"
        fontSize="clamp(3.5rem, 11vw, 8.5rem)"
        fontWeight={800}
        fontFamily="inherit"
        glow
      />
    </StrictMode>
  )
}

function mountAll() {
  upgradeAmbientBackground()
  upgradeHeroBall()
  upgradeParticleTextShowcase()
  // 1. Mount single-pass Aceternity LiquidGlass on scroll-reactive floating header
  upgradeStickyHeaderLiquidGlass()

  // 2. Mount unified Liquid Glass interactive controls
  upgradeAnchorButtons()
  upgradeCopyButtons()
  upgradeTransportTabs()
  upgradeFilterGroups()
  upgradePackageSearch()
  upgradeMobileMenuToggle()
  upgradeBackToTop()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountAll)
} else {
  mountAll()
}
