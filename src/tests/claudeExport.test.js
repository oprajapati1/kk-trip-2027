import { describe, it, expect } from 'vitest'
import { buildItinerary, buildBookings } from '../export/claudeProject.js'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import { BOOKING_SEED } from '../data/bookings'
import { TODO_SEED } from '../data/todos'

describe('Claude project export', () => {
  const it_ = buildItinerary('2027-01-15')
  it('has every day and every stop with its details', () => {
    expect(it_).toContain('exported from KK\'s trip app on 2027-01-15'.replace('exported', 'Exported'))
    for (const d of DAILY_LOCATIONS) {
      expect(it_).toContain(`## Day ${d.dayNum} ·`)
      for (const p of d.pins) {
        expect(it_).toContain(`#### ${p.name}`)
        if (p.tips) expect(it_).toContain(p.tips)
        if (p.hours) expect(it_).toContain(p.hours)
      }
      if (d.rainPlan) expect(it_).toContain(d.rainPlan)
    }
  })
  it('lists every booking and to-do', () => {
    const b = buildBookings('2027-01-15')
    for (const x of BOOKING_SEED) expect(b).toContain(x.title)
    for (const t of TODO_SEED) expect(b).toContain(t.text)
  })
})
