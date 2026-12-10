import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { phaseAt, localDateAt, dayNumberAt } from '../data/trip'

export function useTripNow() {
  const bookings = useAppStore(s => s.bookings)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return {
    now,
    phase: phaseAt(now, bookings),
    date: localDateAt(now, bookings),
    dayNum: dayNumberAt(now, bookings),
  }
}

export function useCurrentPhase() {
  return useTripNow().phase.key
}
