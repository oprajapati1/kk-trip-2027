import { describe, it, expect } from 'vitest'
import { CITY_STOPS, TRAVEL_LEGS, dayRoute, nearbyStops, CITY_ZOOM } from '../data/mapData'
import { DAILY_LOCATIONS } from '../data/dailyLocations'

const day = date => DAILY_LOCATIONS.find(d => d.date === date)

describe('CITY_STOPS', () => {
  it('lists the five cities in trip order with nights and first day', () => {
    expect(CITY_STOPS.map(c => [c.key, c.nights, c.firstDate])).toEqual([
      ['tokyo', 5, '2027-05-29'],
      ['hakone', 1, '2027-06-03'],
      ['osaka', 2, '2027-06-04'],
      ['jeju', 1, '2027-06-06'],
      ['seoul', 5, '2027-06-07'],
    ])
  })
  it('gives each city a label, flag, colour and map point', () => {
    for (const c of CITY_STOPS) {
      expect(c.label).toBeTruthy(); expect(c.flag).toBeTruthy(); expect(c.color).toMatch(/^#/)
      expect(c.coords).toHaveLength(2)
    }
  })
  it('switches from city bubbles to stops at a sensible zoom', () => expect(CITY_ZOOM).toBe(8))
})

describe('TRAVEL_LEGS', () => {
  it('labels how she gets between each pair of cities', () => {
    expect(TRAVEL_LEGS.map(l => [l.from, l.to, l.mode, l.label])).toEqual([
      ['tokyo', 'hakone', 'train', 'Romancecar · ~80 min'],
      ['hakone', 'osaka', 'train', 'Bullet train · ~2 h'],
      ['osaka', 'jeju', 'flight', 'Flight · ~2 h'],
      ['jeju', 'seoul', 'flight', 'Flight · ~1 h 10'],
    ])
    for (const l of TRAVEL_LEGS) expect(l.mid).toHaveLength(2)
  })
})

describe('dayRoute', () => {
  it('joins the day’s stops in order', () => {
    const d = day('2027-05-31')
    expect(dayRoute(d)).toEqual(d.pins.map(p => p.coords))
  })
  it('skips stops without a location and needs two points to draw', () => {
    expect(dayRoute({ pins: [{ coords: [1, 2] }, { name: 'x' }] })).toEqual([])
    expect(dayRoute({ pins: [] })).toEqual([])
  })
})

describe('nearbyStops', () => {
  it('shows other days’ stops in the same city, once each, not today’s', () => {
    const d = day('2027-05-31')
    const near = nearbyStops(d)
    const todayIds = new Set(d.pins.map(p => p.id))
    expect(near.length).toBeGreaterThan(0)
    expect(near.every(n => !todayIds.has(n.pin.id))).toBe(true)
    expect(new Set(near.map(n => n.pin.id)).size).toBe(near.length)
    expect(near.every(n => DAILY_LOCATIONS.find(x => x.date === n.date).phase === 'tokyo')).toBe(true)
  })
})
