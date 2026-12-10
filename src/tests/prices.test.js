import { describe, it, expect } from 'vitest'
import { withDollars } from '../data/prices'

const rates = { JPY: 150, KRW: 1405 }
const d = t => withDollars(t, rates)

describe('withDollars', () => {
  it('puts dollars first with the yen after', () => {
    expect(d('¥500')).toBe('$3 (¥500)')
    expect(d('Shinkansen ~¥14,000')).toBe('Shinkansen ~$93 (~¥14,000)')
  })
  it('handles lists, ranges and "+"', () => {
    expect(d('Bowls from ¥500, knives ¥5,000+')).toBe('Bowls from $3 (¥500), knives $33+ (¥5,000+)')
    expect(d('¥1,000–5,000')).toBe('$7–33 (¥1,000–5,000)')
  })
  it('does won too, rounding bigger amounts to $5', () => {
    expect(d('₩60,000–180,000')).toBe('$43–130 (₩60,000–180,000)')
    expect(d('₩3,000')).toBe('$2 (₩3,000)')
  })
  it('never shows $0 for small amounts', () => {
    expect(d('¥50 coin')).toBe('$1 (¥50) coin')
  })
  it('does not double up brackets', () => {
    expect(d('Draw an omikuji fortune (¥100).')).toBe('Draw an omikuji fortune ($1 · ¥100).')
  })
  it('leaves text without prices alone', () => {
    expect(d('Free')).toBe('Free')
    expect(d(null)).toBe(null)
    expect(d('Line 2, exit 1')).toBe('Line 2, exit 1')
  })
})
