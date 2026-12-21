import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'

export interface InstrumentDialProps {
  /** Measured numeric value plotted on the dial scale */
  value: number
  /** Lower bound of the dial scale (default 0) */
  min?: number
  /** Upper bound of the dial scale */
  max: number
  /** Clear metric title displayed below the dial */
  label: string
  /** Exact unit label (e.g. "µs", "ms", "MB", "k ops/s", "MB/s") */
  unit: string
  /** Optional formatted primary readout string */
  displayValue?: string
  /** Honest comparison/baseline note (only when measured or cited) */
  baselineLabel?: string
  /** Workload or measurement scope note */
  subtitle?: string
  /** Print scale numerals outside major ticks */
  numerals?: boolean
  /** Render the mechanical pointer hand */
  hand?: boolean
  /** Fade factor for lit ticks toward scale origin (0..1) */
  trail?: number
  /** Maximum dial width in pixels */
  size?: number
  /** Color of lit ticks and needle tip */
  accentColor?: string
  /** Color of unlit ticks */
  trackColor?: string
  /** Color of primary text and pointer */
  textColor?: string
  /** Sweep settle duration in milliseconds */
  duration?: number
  /** Mechanical needle overshoot factor (0 = critically damped) */
  bounce?: number
  /** Optional stagger delay before initial sweep (ms) */
  staggerDelay?: number
  /** Allow clicking or pressing Enter/Space to replay the needle sweep */
  replayOnClick?: boolean
  /** External replay trigger counter */
  replayToken?: number
  className?: string
  style?: CSSProperties
}

const START_DEG = -135
const END_DEG = 135
const SWEEP_DEG = END_DEG - START_DEG
const TICK_COUNT = 48

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo
  return Math.min(hi, Math.max(lo, v))
}

function polarToCartesian(cx: number, cy: number, r: number, degFromTop: number): [number, number] {
  const rad = ((degFromTop - 90) * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

/** Smooth underdamped spring-like settle curve for hairline needle motion. */
function easeMechanicalSettle(t: number, bounce: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  if (bounce <= 0.001) {
    return 1 - Math.pow(1 - t, 3)
  }
  const c4 = (2 * Math.PI) / 3
  const damping = Math.pow(2, -9 * t)
  const overshoot = Math.sin((t * 8 - 0.75) * c4) * bounce * 0.42
  return 1 - damping * (1 - overshoot)
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function InstrumentDial({
  value,
  min = 0,
  max,
  label,
  unit,
  displayValue,
  baselineLabel,
  subtitle,
  numerals = true,
  hand = true,
  trail = 0.55,
  size = 224,
  accentColor = '#58A6FF',
  trackColor = 'rgba(183, 199, 230, 0.22)',
  textColor = '#FFFFFF',
  duration = 1250,
  bounce = 0.26,
  staggerDelay = 0,
  replayOnClick = true,
  replayToken = 0,
  className = '',
  style,
}: InstrumentDialProps) {
  const id = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const timerRef = useRef<number | null>(null)

  const safeMax = max > min ? max : min + 1
  const targetFraction = clamp((value - min) / (safeMax - min), 0, 1)

  const [progress, setProgress] = useState<number>(() =>
    prefersReducedMotion() ? targetFraction : 0,
  )
  const [hasEntered, setHasEntered] = useState<boolean>(() => prefersReducedMotion())

  const runSweep = useCallback(
    (delayMs: number) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }

      if (prefersReducedMotion()) {
        setProgress(targetFraction)
        return
      }

      setProgress(0)
      const startAnimation = () => {
        const startTs = performance.now()
        const tick = (now: number) => {
          const elapsed = now - startTs
          const t = clamp(elapsed / Math.max(duration, 200), 0, 1)
          const eased = easeMechanicalSettle(t, bounce)
          setProgress(clamp(targetFraction * eased, 0, 1.04))
          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick)
          } else {
            setProgress(targetFraction)
            rafRef.current = null
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }

      if (delayMs > 0) {
        timerRef.current = window.setTimeout(startAnimation, delayMs)
      } else {
        startAnimation()
      }
    },
    [bounce, duration, targetFraction],
  )

  useEffect(() => {
    if (prefersReducedMotion()) {
      setHasEntered(true)
      setProgress(targetFraction)
      return
    }
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true)
      runSweep(staggerDelay)
      return
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEntered(true)
          runSweep(staggerDelay)
          obs.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    obs.observe(node)
    return () => {
      obs.disconnect()
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [runSweep, staggerDelay, targetFraction])

  useEffect(() => {
    if (replayToken > 0 && hasEntered) {
      runSweep(staggerDelay)
    }
  }, [replayToken, hasEntered, runSweep, staggerDelay])

  const handleActivate = () => {
    if (!replayOnClick) return
    runSweep(0)
  }

  const cx = 120
  const cy = 122
  const outerR = 92
  const majorInnerR = 76
  const minorInnerR = 83
  const numeralR = 104

  const clampedProg = clamp(progress, 0, 1)
  const activeTickLimit = clampedProg * TICK_COUNT
  const needleAngle = START_DEG + clamp(progress, 0, 1.03) * SWEEP_DEG
  const [needleTipX, needleTipY] = polarToCartesian(cx, cy, 73, needleAngle)
  const [needleTailX, needleTailY] = polarToCartesian(cx, cy, 16, needleAngle + 180)

  const formattedVal = displayValue ?? (value >= 100 ? value.toFixed(0) : value.toFixed(2))
  const ariaText = `${label}: ${formattedVal} ${unit}${baselineLabel ? ` (${baselineLabel})` : ''}`

  const majorMarks = [0, 0.25, 0.5, 0.75, 1]
  const formatScaleNumeral = (v: number): string => {
    if (v === 0) return '0'
    if (v >= 1000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`
    if (Number.isInteger(v)) return String(v)
    return v.toFixed(v < 10 ? 1 : 0)
  }

  return (
    <div
      ref={containerRef}
      role="meter"
      tabIndex={replayOnClick ? 0 : undefined}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={safeMax}
      aria-valuenow={Number(value.toFixed(3))}
      aria-valuetext={ariaText}
      aria-describedby={subtitle ? `${id}-sub` : undefined}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (replayOnClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          handleActivate()
        }
      }}
      className={`perf-dial-card ${replayOnClick ? 'cursor-pointer' : ''} ${className}`.trim()}
      style={{
        maxWidth: `${Math.max(size + 36, 250)}px`,
        ...style,
      }}
      title={replayOnClick ? `${ariaText} — click to replay sweep` : ariaText}
    >
      <div className="perf-dial-svg-wrap" style={{ width: '100%', maxWidth: `${size}px` }}>
        <svg
          viewBox="0 0 240 220"
          width="100%"
          height="auto"
          aria-hidden="true"
          style={{ display: 'block', overflow: 'visible' }}
        >
          {/* Subtle inner reference ring */}
          <circle
            cx={cx}
            cy={cy}
            r={66}
            fill="none"
            stroke="rgba(183, 199, 230, 0.10)"
            strokeWidth="1"
          />

          {/* 49 hairline radial ticks */}
          {Array.from({ length: TICK_COUNT + 1 }, (_, i) => {
            const frac = i / TICK_COUNT
            const deg = START_DEG + frac * SWEEP_DEG
            const isMajor = i % 12 === 0
            const [x1, y1] = polarToCartesian(cx, cy, isMajor ? majorInnerR : minorInnerR, deg)
            const [x2, y2] = polarToCartesian(cx, cy, outerR, deg)
            const isLit = i <= activeTickLimit && clampedProg > 0.002
            let opacity = 1
            if (isLit && activeTickLimit > 0 && trail > 0) {
              const rel = i / Math.max(activeTickLimit, 1)
              opacity = clamp(1 - trail * (1 - rel), 0.28, 1)
            }
            return (
              <line
                key={i}
                x1={x1.toFixed(2)}
                y1={y1.toFixed(2)}
                x2={x2.toFixed(2)}
                y2={y2.toFixed(2)}
                stroke={isLit ? accentColor : trackColor}
                strokeOpacity={isLit ? opacity : 1}
                strokeWidth={isMajor ? 1.8 : 1.05}
                strokeLinecap="round"
              />
            )
          })}

          {/* Scale numerals outside major ticks */}
          {numerals &&
            majorMarks.map((frac) => {
              const deg = START_DEG + frac * SWEEP_DEG
              const [nx, ny] = polarToCartesian(cx, cy, numeralR, deg)
              const markVal = min + frac * (safeMax - min)
              return (
                <text
                  key={frac}
                  x={nx.toFixed(1)}
                  y={ny.toFixed(1)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#7D93BA"
                  fontSize="9.5"
                  fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace"
                >
                  {formatScaleNumeral(markVal)}
                </text>
              )
            })}

          {/* Hairline mechanical needle */}
          {hand && (
            <g>
              <line
                x1={needleTailX.toFixed(2)}
                y1={needleTailY.toFixed(2)}
                x2={needleTipX.toFixed(2)}
                y2={needleTipY.toFixed(2)}
                stroke={textColor}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <circle cx={cx} cy={cy} r="4.5" fill="#071120" stroke={accentColor} strokeWidth="1.6" />
              <circle cx={cx} cy={cy} r="1.6" fill={textColor} />
            </g>
          )}

          {/* Primary numeric readout */}
          <text
            x={cx}
            y={cy + 39}
            textAnchor="middle"
            fill={textColor}
            fontSize="24"
            fontWeight="800"
            fontFamily="Manrope, Segoe UI, sans-serif"
            letterSpacing="-0.03em"
          >
            {formattedVal}
          </text>
          <text
            x={cx}
            y={cy + 58}
            textAnchor="middle"
            fill="#9EB4DC"
            fontSize="11"
            fontWeight="600"
            fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace"
          >
            {unit}
          </text>
        </svg>
      </div>

      <div className="perf-dial-meta">
        <h3 className="perf-dial-title">{label}</h3>
        {baselineLabel && <p className="perf-dial-baseline">{baselineLabel}</p>}
        {subtitle && (
          <p id={`${id}-sub`} className="perf-dial-sub">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

export default InstrumentDial
