import { describe, it, expect } from 'vitest'
import { computePhase } from '../hooks/useCurrentPhase'

describe('computePhase', () => {
  it('returns pre-trip before May 14', () => {
    expect(computePhase(new Date('2026-05-01'))).toBe('pre-trip')
  })
  it('returns bangkok-arrival on May 14', () => {
    expect(computePhase(new Date('2026-05-14'))).toBe('bangkok-arrival')
  })
  it('returns vietnam on May 16-17', () => {
    expect(computePhase(new Date('2026-05-16'))).toBe('vietnam')
    expect(computePhase(new Date('2026-05-17'))).toBe('vietnam')
  })
  it('returns khao-sok on May 18-20', () => {
    expect(computePhase(new Date('2026-05-19'))).toBe('khao-sok')
    expect(computePhase(new Date('2026-05-20'))).toBe('khao-sok')
  })
  it('returns chiang-mai on May 21 only', () => {
    expect(computePhase(new Date('2026-05-21'))).toBe('chiang-mai')
  })
  it('returns vipassana on May 22 (arrival day)', () => {
    expect(computePhase(new Date('2026-05-22'))).toBe('vipassana')
  })
  it('returns vipassana on May 25', () => {
    expect(computePhase(new Date('2026-05-25'))).toBe('vipassana')
  })
  it('returns vipassana on May 31 (departure day)', () => {
    expect(computePhase(new Date('2026-05-31'))).toBe('vipassana')
  })
  it('returns buffer on June 1', () => {
    expect(computePhase(new Date('2026-06-01'))).toBe('buffer')
  })
  it('returns post-trip after June 2', () => {
    expect(computePhase(new Date('2026-06-05'))).toBe('post-trip')
  })
})
