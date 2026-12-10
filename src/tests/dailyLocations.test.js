import { describe, it, expect } from 'vitest'
import { DAILY_LOCATIONS, PIN_TYPES } from '../data/dailyLocations'
import { ROUTE_COORDS } from '../data/locations'
import { PHASES } from '../data/trip'

function isoDayPlus(iso, n) {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10)
}

describe('DAILY_LOCATIONS', () => {
  it('has 17 consecutive days from May 27 to Jun 12', () => {
    expect(DAILY_LOCATIONS.map(d => d.date)).toEqual(Array.from({ length: 17 }, (_, i) => isoDayPlus('2027-05-27', i)))
    expect(DAILY_LOCATIONS.map(d => d.dayNum)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1))
  })
  it('uses only real phase keys', () => { for (const d of DAILY_LOCATIONS) expect(PHASES.some(p => p.key === d.phase)).toBe(true) })
  it('never overloads a day', () => { for (const d of DAILY_LOCATIONS) expect(d.load).toBeLessThanOrEqual(3) })
  it('has a rain plan for every day May 29 – Jun 7', () => {
    for (const d of DAILY_LOCATIONS.filter(d => d.date >= '2027-05-29' && d.date <= '2027-06-07')) expect(d.rainPlan?.length).toBeGreaterThan(10)
  })
  it('every pin is complete and typed', () => {
    for (const p of DAILY_LOCATIONS.flatMap(d => d.pins)) {
      expect(PIN_TYPES).toContain(p.type); expect(p.practical?.length).toBeGreaterThan(5)
      expect(p.coords[0]).toBeGreaterThan(126); expect(p.coords[0]).toBeLessThan(140.5)
    }
  })
  it('every day has a camera', () => { for (const d of DAILY_LOCATIONS) expect(d.camera.center).toHaveLength(2) })
  it('mentions no shellfish dishes as recommendations', () => {
    const text = JSON.stringify(DAILY_LOCATIONS).toLowerCase()
    for (const w of ['oyster', 'clam', 'mussel', 'shrimp', 'squid']) expect(text).not.toMatch(new RegExp(`try (the )?${w}`))
  })
})
describe('ROUTE_COORDS', () => {
  it('runs Tokyo → Hakone → Osaka → Jeju → Seoul', () => {
    const key = k => { const w = PHASES.find(p => p.key === k).weather; return [w.lon, w.lat] }
    expect(ROUTE_COORDS).toEqual(['tokyo', 'hakone', 'osaka', 'jeju', 'seoul'].map(key))
  })
})
