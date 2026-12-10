import { describe, it, expect } from 'vitest'
import { getCriticalRef } from '../hooks/useCriticalRef'

const now = new Date('2027-06-03T10:00:00+09:00')
const hotel = { id: 'h', type: 'hotel', title: 'Hakone ryokan', reference: 'R1', date: { start: '2027-06-03', end: '2027-06-04' }, contextWindow: { start: '2027-06-03T12:00:00+09:00', end: '2027-06-04T11:00:00+09:00' } }
const train = { id: 't', type: 'transport', title: 'Romancecar', reference: 'RC9', contextWindow: { start: '2027-06-03T08:00:00+09:00', end: '2027-06-03T12:00:00+09:00' } }

describe('getCriticalRef', () => {
  it('prefers the booking active now', () => expect(getCriticalRef([hotel, train], now, '2027-06-03')).toEqual({ label: 'Romancecar', value: 'RC9' }))
  it('falls back to tonight’s hotel', () => expect(getCriticalRef([hotel], now, '2027-06-03')).toEqual({ label: 'Hakone ryokan', value: 'R1' }))
  it('skips bookings without a reference', () => expect(getCriticalRef([{ ...train, reference: '' }, { ...hotel, reference: null }], now, '2027-06-03')).toBeNull())
  it('handles no bookings', () => expect(getCriticalRef([], now, '2027-06-03')).toBeNull())
  it('survives bookings with missing or bad fields', () => {
    expect(getCriticalRef([{ id: 'x', reference: 'Z' }, { id: 'y', reference: 'Q', contextWindow: { start: 'nope', end: '' } }, null], now, '2027-06-03')).toBeNull()
  })
})
