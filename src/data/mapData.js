// What the map draws besides a day's own stops: a bubble per city, labelled travel legs,
// the path through a day's stops, and the other stops she has planned in the same city.
import { PHASES } from './trip'
import { DAILY_LOCATIONS } from './dailyLocations'

const TRAVEL_TYPES = new Set(['arrival', 'departure', 'transport'])

const CITY_KEYS = ['tokyo', 'hakone', 'osaka', 'jeju', 'seoul']

// Below this zoom the map shows city bubbles; at or above it, individual stops.
export const CITY_ZOOM = 8

export const CITY_STOPS = CITY_KEYS.map(key => {
  const phase = PHASES.find(p => p.key === key)
  const days = DAILY_LOCATIONS.filter(d => d.phase === key)
  // A city's bubble opens the first day she actually spends there, not the day she flies in.
  const settled = days.find(d => !d.pins.some(p => p.type === 'arrival' || p.type === 'departure'))
  return {
    key, label: phase.label, flag: phase.flag, color: phase.color,
    coords: [phase.weather.lon, phase.weather.lat],
    firstDate: days[0].date, openDate: (settled || days[0]).date, nights: days.length, dayNums: days.map(d => d.dayNum),
  }
})

// [from, to, mode, label, short map label, min zoom to show it (Tokyo–Hakone is too close at trip zoom)]
const LEG_INFO = [
  ['tokyo', 'hakone', 'train', 'Romancecar · ~80 min', '80 min', 6.5],
  ['hakone', 'osaka', 'train', 'Bullet train · ~2 h', '2 h', 0],
  ['osaka', 'jeju', 'flight', 'Flight · ~2 h', '2 h', 0],
  ['jeju', 'seoul', 'flight', 'Flight · ~1 h 10', '1 h 10', 0],
]

// Which way each city's bubble sits from its point, so the close-together Japanese cities don't overlap.
export const CITY_ANCHOR = { tokyo: 'bottom-left', hakone: 'top-left', osaka: 'bottom-right', jeju: 'top-right', seoul: 'bottom' }

export const TRAVEL_LEGS = LEG_INFO.map(([from, to, mode, label, short, minZoom]) => {
  const a = CITY_STOPS.find(c => c.key === from).coords
  const b = CITY_STOPS.find(c => c.key === to).coords
  return { from, to, mode, label, short, minZoom, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
})

const hasCoords = p => Array.isArray(p?.coords) && p.coords.length === 2

// Stops to frame on the map for a day: leave out airports and stations when at least two others remain.
export function focusPins(day) {
  const placed = (day?.pins || []).filter(hasCoords)
  const local = placed.filter(p => !TRAVEL_TYPES.has(p.type))
  return local.length >= 2 ? local : placed
}

// The day's stops in visiting order, as a line (empty if fewer than two can be placed).
export function dayRoute(day) {
  const coords = (day?.pins || []).filter(hasCoords).map(p => p.coords)
  return coords.length >= 2 ? coords : []
}

// Stops from her other days in the same city (each once), so she can see what else is nearby.
export function nearbyStops(day) {
  if (!day) return []
  const seen = new Set(day.pins.map(p => p.id))
  const out = []
  for (const d of DAILY_LOCATIONS) {
    if (d.phase !== day.phase || d.date === day.date) continue
    for (const pin of d.pins) {
      if (seen.has(pin.id) || !hasCoords(pin)) continue
      seen.add(pin.id)
      out.push({ pin, date: d.date, dayNum: d.dayNum })
    }
  }
  return out
}
