import { describe, it, expect } from 'vitest'
import { DAILY_LOCATIONS } from '../data/dailyLocations'

const VALID_PHASES = [
  'pre-trip', 'bangkok-arrival', 'vietnam', 'khao-sok',
  'chiang-mai', 'vipassana', 'buffer', 'post-trip',
]
const VALID_PIN_TYPES = [
  'arrival', 'accommodation', 'activity', 'food', 'transport', 'temple', 'beach', 'party',
]

describe('DAILY_LOCATIONS', () => {
  it('has 21 day entries (May 14 – June 3)', () => {
    expect(DAILY_LOCATIONS.length).toBe(21)
    expect(DAILY_LOCATIONS[0].date).toBe('2026-05-14')
    expect(DAILY_LOCATIONS[DAILY_LOCATIONS.length - 1].date).toBe('2026-06-03')
  })

  it('every day has required fields', () => {
    DAILY_LOCATIONS.forEach(day => {
      expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(typeof day.dayNum).toBe('number')
      expect(typeof day.label).toBe('string')
      expect(VALID_PHASES).toContain(day.phase)
      expect(day.camera.center).toHaveLength(2)
      expect(typeof day.camera.zoom).toBe('number')
      expect(Array.isArray(day.pins)).toBe(true)
    })
  })

  it('every pin has required fields', () => {
    DAILY_LOCATIONS.forEach(day => {
      day.pins.forEach(pin => {
        expect(typeof pin.id).toBe('string')
        expect(typeof pin.name).toBe('string')
        expect(pin.coords).toHaveLength(2)
        expect(VALID_PIN_TYPES).toContain(pin.type)
      })
    })
  })

  it('dayNums are sequential 1-21', () => {
    DAILY_LOCATIONS.forEach((day, i) => {
      expect(day.dayNum).toBe(i + 1)
    })
  })

  it('Vietnam itinerary is present (Hanoi pins on day 3)', () => {
    const day3 = DAILY_LOCATIONS.find(d => d.dayNum === 3)
    expect(day3.phase).toBe('vietnam')
    const hasHanoi = day3.pins.some(p => p.name.toLowerCase().includes('hanoi') || p.name.toLowerCase().includes('old quarter'))
    expect(hasHanoi).toBe(true)
  })
})
