import { describe, it, expect } from 'vitest'
import { BOOKING_SEED, airportIso, isoToLocalInput } from '../data/bookings'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import { PACKING } from '../data/packing'
import { TODO_SEED } from '../store/useAppStore'
import { phaseAt } from '../data/trip'

const REQUIRED = ['flight-bos-tyo', 'flight-kix-cju', 'flight-cju-gmp', 'flight-icn-bos', 'hotel-tokyo', 'ryokan-hakone', 'hotel-osaka', 'hotel-jeju', 'hotel-seoul', 'shibuya-sky', 'romancecar', 'tea-ceremony', 'jeju-taxi-tour', 'clinic-consult', 'head-spa', 'colour-analysis', 'ounail', 'esim', 'insurance']

describe('seeds', () => {
  it('seeds every required booking once', () => { const ids = BOOKING_SEED.map(b => b.id); expect(new Set(ids).size).toBe(ids.length); for (const id of REQUIRED) expect(ids).toContain(id) })
  it('seeds are all to-book with no reference', () => { for (const b of BOOKING_SEED) { expect(b.status).toBe('tbd'); expect(b.reference).toBeNull() } })
  it('every context window has offsets and sits in Dec 2026 – Jun 2027', () => {
    for (const b of BOOKING_SEED) for (const k of ['start', 'end']) { expect(b.contextWindow[k]).toMatch(/[+-]\d\d:\d\d$/); const t = new Date(b.contextWindow[k]); expect(t >= new Date('2026-12-01T00:00:00-05:00') && t <= new Date('2027-06-14T00:00:00-04:00')).toBe(true) }
  })
  it('every pin bookingId resolves', () => { const ids = new Set(BOOKING_SEED.map(b => b.id)); for (const p of DAILY_LOCATIONS.flatMap(d => d.pins)) if (p.bookingId) expect(ids.has(p.bookingId)).toBe(true) })
  it('todos are due flights first', () => { const s = [...TODO_SEED].sort((a, b) => a.dueDate.localeCompare(b.dueDate)); expect(s[0].text).toMatch(/flight/i) })
  it('packing has no Vipassana or island leftovers', () => expect(JSON.stringify(PACKING)).not.toMatch(/vipassana|white clothes|island/i))
  it('seeded flights leave phase placeholders in charge', () => {
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), BOOKING_SEED).key).toBe('transit-out')
  })
})

describe('flight time entry', () => {
  it('stores local airport times with that airport’s offset', () => {
    expect(airportIso('2027-05-28T22:10', 'HND')).toBe('2027-05-28T22:10:00+09:00')
    expect(airportIso('2027-06-12T10:40', 'bos')).toBe('2027-06-12T10:40:00-04:00')
    expect(airportIso('2027-06-07T15:00', 'GMP')).toBe('2027-06-07T15:00:00+09:00')
  })
  it('leaves unknown airports and blanks alone', () => {
    expect(airportIso('2027-05-28T08:00', 'ORD')).toBe('2027-05-28T08:00')
    expect(airportIso('', 'HND')).toBe('')
  })
  it('shows a stored time back in the airport’s local clock', () => {
    expect(isoToLocalInput('2027-05-28T22:10:00+09:00')).toBe('2027-05-28T22:10')
    expect(isoToLocalInput('')).toBe('')
  })
  it('a booked arrival moves the Tokyo phase', () => {
    const b = [{ id: 'flight-bos-tyo', arrives: airportIso('2027-05-28T22:10', 'HND') }]
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), b).key).toBe('tokyo')
  })
})

import { flightSummary } from '../data/bookings'
describe('flightSummary', () => {
  it('shows route and local times for flights only', () => {
    expect(flightSummary({ type: 'flight', from: 'KIX', to: 'CJU', departs: '2027-06-06T12:00:00+09:00', arrives: '2027-06-06T14:00:00+09:00' })).toBe('KIX → CJU · dep Jun 6 12:00 · arr Jun 6 14:00')
    expect(flightSummary({ type: 'flight', from: 'BOS', to: 'HND', departs: '', arrives: '' })).toBe('BOS → HND')
    expect(flightSummary({ type: 'hotel' })).toBe('')
  })
})

import { resolveWindowValue } from '../data/bookings'
describe('resolveWindowValue', () => {
  it('keeps an untouched stored value exactly', () => {
    expect(resolveWindowValue('2027-06-12T12:00', '2027-06-12T12:00:00-04:00')).toBe('2027-06-12T12:00:00-04:00')
  })
  it('reads an edited or new value in the city clock for that date', () => {
    expect(resolveWindowValue('2027-06-05T09:00', '2027-06-05T10:00:00+09:00')).toBe('2027-06-05T09:00:00+09:00')
    expect(resolveWindowValue('2027-06-05T09:00', undefined)).toBe('2027-06-05T09:00:00+09:00')
  })
})
