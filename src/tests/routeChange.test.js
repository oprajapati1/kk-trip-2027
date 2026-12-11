import { describe, it, expect } from 'vitest'
import { PHASES, phaseAt } from '../data/trip'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import { BOOKING_SEED } from '../data/bookings'
import { TODO_SEED } from '../data/todos'
import { PACKING } from '../data/packing'

const day = n => DAILY_LOCATIONS.find(d => d.dayNum === n)
const names = n => day(n).pins.map(p => p.name)
const everything = JSON.stringify([DAILY_LOCATIONS, BOOKING_SEED, TODO_SEED, PACKING])

describe('Hakone dropped, Osaka 3 nights (KK confirmed 2026-12-10)', () => {
  it('has no Hakone anywhere', () => {
    expect(PHASES.some(p => p.key === 'hakone')).toBe(false)
    expect(everything).not.toMatch(/Hakone|Romancecar|Odawara|ryokan/i)
  })
  it('switches to Osaka on Jun 3', () => {
    expect(phaseAt(new Date('2027-06-03T09:00:00+09:00')).key).toBe('osaka')
    expect(day(8).phase).toBe('osaka')
  })
  it('Day 5: chopstick class added, Ginza moved off it', () => {
    expect(names(5).join()).toMatch(/[Cc]hopstick/)
    expect(names(5).join()).not.toMatch(/Ginza/)
  })
  it('Day 7: Ginza in the evening, plus Harajuku resale', () => {
    expect(day(7).blocks.evening).toMatch(/Ginza/)
    expect(names(7).join()).toMatch(/resale/i)
  })
  it('Day 6: Shinjuku resale', () => expect(names(6).join()).toMatch(/resale/i))
  it('Day 8: Shinagawa bullet train, Kuromon, Minamihorie, Dotonbori', () => {
    expect(names(8).join()).toMatch(/Shinagawa/)
    for (const n of ['Kuromon', 'Dotonbori', 'Hozenji', 'Minamihorie']) expect(names(8).join()).toContain(n)
  })
  it('Day 9: Uji hydrangeas and matcha, Shinsekai at night', () => {
    for (const n of ['Mimurotoji', 'matcha', 'Shinsekai']) expect(names(9).join()).toContain(n)
    expect(day(9).rainPlan).toBeTruthy()
  })
  it('Day 10: Arashiyama, Nakazakicho, Ura-Namba; rain plan skips Arashiyama', () => {
    expect(names(10)).toEqual(['Arashiyama bamboo grove', 'Nakazakicho', 'Ura-Namba'])
    expect(day(10).rainPlan).toMatch(/Nakazakicho/)
  })
  it('Osaka hotel is 3 nights from Jun 3; new bookings exist', () => {
    const h = BOOKING_SEED.find(b => b.id === 'hotel-osaka')
    expect(h.date).toEqual({ start: '2027-06-03', end: '2027-06-06' })
    for (const id of ['shinkansen', 'chopstick-class', 'uji-matcha']) expect(BOOKING_SEED.some(b => b.id === id)).toBe(true)
  })
  it('every stop that needs a booking points at a real one', () => {
    for (const d of DAILY_LOCATIONS) for (const p of d.pins) if (p.bookingId) expect(BOOKING_SEED.some(b => b.id === p.bookingId)).toBe(true)
  })
  it('no day is overloaded', () => { for (const d of DAILY_LOCATIONS) expect(d.load).toBeLessThanOrEqual(3) })
})
