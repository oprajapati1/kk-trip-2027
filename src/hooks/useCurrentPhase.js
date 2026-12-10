import { useMemo } from 'react'

const PHASE_RANGES = [
  { key: 'bangkok-arrival', start: '2026-05-14', end: '2026-05-15' },
  { key: 'vietnam',         start: '2026-05-16', end: '2026-05-17' },
  { key: 'khao-sok',        start: '2026-05-18', end: '2026-05-20' },
  { key: 'chiang-mai',      start: '2026-05-21', end: '2026-05-21' },
  { key: 'vipassana',       start: '2026-05-22', end: '2026-05-31' },
  { key: 'buffer',          start: '2026-06-01', end: '2026-06-02' },
]

export function computePhase(date) {
  const d = date.toISOString().slice(0, 10)
  for (const { key, start, end } of PHASE_RANGES) {
    if (d >= start && d <= end) return key
  }
  return d < '2026-05-14' ? 'pre-trip' : 'post-trip'
}

export function useCurrentPhase() {
  return useMemo(() => computePhase(new Date()), [])
}
