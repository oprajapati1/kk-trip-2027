import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { phaseAt, localDateAt, dayNumberAt } from '../data/trip'
import { useTripNow } from '../hooks/useCurrentPhase'

describe('phaseAt', () => {
  it('is pre-trip before departure', () => expect(phaseAt(new Date('2027-05-27T16:59:00-04:00')).key).toBe('pre-trip'))
  it('is transit-out at departure', () => expect(phaseAt(new Date('2027-05-27T17:00:00-04:00')).key).toBe('transit-out'))
  it('is tokyo at placeholder landing', () => expect(phaseAt(new Date('2027-05-29T00:00:00+09:00')).key).toBe('tokyo'))
  it('uses the booked arrival when present', () => {
    const b = [{ id: 'flight-bos-tyo', arrives: '2027-05-28T22:10:00+09:00' }]
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), b).key).toBe('tokyo')
  })
  it('ignores a blank or missing override', () => {
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), [{ id: 'flight-bos-tyo', arrives: '' }]).key).toBe('transit-out')
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), []).key).toBe('transit-out')
  })
  it('switches at local midnight', () => {
    expect(phaseAt(new Date('2027-06-02T23:59:00+09:00')).key).toBe('tokyo')
    expect(phaseAt(new Date('2027-06-03T00:00:00+09:00')).key).toBe('hakone')
    expect(phaseAt(new Date('2027-06-06T23:59:00+09:00')).key).toBe('jeju')
    expect(phaseAt(new Date('2027-06-07T00:00:00+09:00')).key).toBe('seoul')
  })
  it('is post-trip after placeholder landing (KE91 lands mid-morning)', () => {
    expect(phaseAt(new Date('2027-06-12T10:29:00-04:00')).key).toBe('transit-home')
    expect(phaseAt(new Date('2027-06-12T10:30:00-04:00')).key).toBe('post-trip')
  })
  it('uses the booked home arrival when present', () => {
    const b = [{ id: 'flight-icn-bos', arrives: '2027-06-12T12:00:00-04:00' }]
    expect(phaseAt(new Date('2027-06-12T11:00:00-04:00'), b).key).toBe('transit-home')
  })
})
describe('localDateAt', () => {
  it('uses the phase time zone, not UTC or device', () => {
    expect(localDateAt(new Date('2027-06-03T00:30:00+09:00'))).toBe('2027-06-03')
    expect(localDateAt(new Date('2027-05-27T22:00:00-04:00'))).toBe('2027-05-27')
  })
})
describe('dayNumberAt', () => {
  it('is null before and after the trip', () => {
    expect(dayNumberAt(new Date('2027-01-15T12:00:00-05:00'))).toBeNull()
    expect(dayNumberAt(new Date('2027-06-14T12:00:00-04:00'))).toBeNull()
  })
  it('counts 1..17', () => {
    expect(dayNumberAt(new Date('2027-05-27T18:00:00-04:00'))).toBe(1)
    expect(dayNumberAt(new Date('2027-06-12T10:00:00+09:00'))).toBe(17)
  })
})
describe('useTripNow', () => {
  it('moves to the next day without a reload', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2027-06-02T23:59:30+09:00'))
    const { result } = renderHook(() => useTripNow())
    expect(result.current.phase.key).toBe('tokyo')
    act(() => vi.advanceTimersByTime(60_000))
    expect(result.current.phase.key).toBe('hakone')
    expect(result.current.date).toBe('2027-06-03')
    vi.useRealTimers()
  })
})

import { dayBounds } from '../data/trip'
describe('dayBounds', () => {
  it('uses the day’s city clock, not the device clock', () => {
    const [s, e] = dayBounds('2027-06-04', 'osaka')
    expect(s).toBe(Date.parse('2027-06-04T00:00:00+09:00'))
    expect(e).toBe(Date.parse('2027-06-05T00:00:00+09:00') - 1)
  })
  it('uses Boston time for travel-out days', () => {
    expect(dayBounds('2027-05-27', 'transit-out')[0]).toBe(Date.parse('2027-05-27T00:00:00-04:00'))
  })
})

import { tripLocalIso } from '../data/trip'
describe('tripLocalIso', () => {
  it('reads a typed time in the city clock for that date', () => {
    expect(tripLocalIso('2027-06-05T00:00')).toBe('2027-06-05T00:00:00+09:00')
    expect(tripLocalIso('2027-05-27T17:00')).toBe('2027-05-27T17:00:00-04:00')
    expect(tripLocalIso('2027-06-14T09:00')).toBe('2027-06-14T09:00:00-04:00')
    expect(tripLocalIso('')).toBe('')
  })
})
