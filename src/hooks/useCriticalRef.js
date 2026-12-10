import { useAppStore } from '../store/useAppStore'
import { useTripNow } from './useCurrentPhase'

const hasRef = b => b && typeof b.reference === 'string' && b.reference.trim() !== ''

// The one reference KK most likely needs right now: an active booking's, else tonight's hotel's.
export function getCriticalRef(bookings, now, today) {
  const list = Array.isArray(bookings) ? bookings.filter(hasRef) : []
  const t = now.getTime()
  let best = null
  let bestStart = -Infinity
  for (const b of list) {
    const s = Date.parse(b.contextWindow?.start)
    const e = Date.parse(b.contextWindow?.end)
    if (Number.isNaN(s) || Number.isNaN(e)) continue
    if (s <= t && t <= e && s > bestStart) { best = b; bestStart = s }
  }
  if (!best) {
    best = list.find(b => b.type === 'hotel' && b.date?.start && b.date?.end && b.date.start <= today && today < b.date.end) || null
  }
  return best ? { label: best.title || 'Ref', value: best.reference.trim() } : null
}

export function useCriticalRef() {
  const bookings = useAppStore(s => s.bookings)
  const { now, date } = useTripNow()
  return getCriticalRef(bookings, now, date)
}
