import { useEffect, useState } from 'react'

import { InstrumentDial } from '@/components/InstrumentDial'
import { GlassButton } from '@/components/liquid-glass/glass-button'

export interface BenchmarkDialEntry {
  id: string
  label: string
  value: number
  min?: number
  max: number
  unit: string
  displayValue: string
  baselineLabel?: string
  subtitle: string
  accentColor?: string
}

export interface BenchmarkDataset {
  version: string
  measured_at: string
  environment: {
    os: string
    arch: string
    cpu: string
    rustc: string
    build_profile: string
  }
  dials: BenchmarkDialEntry[]
}

export function PerformanceDials({ dataUrl }: { dataUrl: string }) {
  const [dataset, setDataset] = useState<BenchmarkDataset | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [replayToken, setReplayToken] = useState(0)

  useEffect(() => {
    let active = true
    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<BenchmarkDataset>
      })
      .then((json) => {
        if (active) setDataset(json)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load benchmark data')
      })
    return () => {
      active = false
    }
  }, [dataUrl])

  if (error) {
    return (
      <div className="perf-dials-status" role="status">
        Unable to load live benchmark dataset ({error}). See the full measured data tables below.
      </div>
    )
  }

  if (!dataset || !Array.isArray(dataset.dials) || dataset.dials.length === 0) {
    return (
      <div className="perf-dials-status" role="status">
        Loading measured v0.7.0 benchmark readings…
      </div>
    )
  }

  return (
    <div className="perf-dials-shell">
      <div className="perf-dials-toolbar">
        <div className="perf-dials-env">
          <span className="chip chip--cobalt">Release Build ({dataset.environment.build_profile})</span>
          <span className="chip">{dataset.environment.os} ({dataset.environment.arch})</span>
          <span className="chip">{dataset.environment.rustc}</span>
        </div>
        <GlassButton
          type="button"
          size="sm"
          material="tinted"
          pull={false}
          className="bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors"
          onClick={() => setReplayToken((n) => n + 1)}
        >
          Replay Dial Sweep
        </GlassButton>
      </div>

      <div className="perf-dials-grid">
        {dataset.dials.map((dial, idx) => (
          <InstrumentDial
            key={dial.id}
            value={dial.value}
            min={dial.min ?? 0}
            max={dial.max}
            label={dial.label}
            unit={dial.unit}
            displayValue={dial.displayValue}
            baselineLabel={dial.baselineLabel}
            subtitle={dial.subtitle}
            accentColor={dial.accentColor ?? '#58A6FF'}
            numerals={true}
            hand={true}
            trail={0.55}
            duration={1200}
            bounce={0.24}
            staggerDelay={idx * 90}
            replayOnClick={true}
            replayToken={replayToken}
          />
        ))}
      </div>
    </div>
  )
}

export default PerformanceDials
