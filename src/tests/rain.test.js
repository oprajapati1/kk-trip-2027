import { describe, it, expect } from 'vitest'
import { isRainSoon } from '../hooks/rain'

const now = new Date('2027-06-04T09:00:00+09:00'); const t = h => Math.floor(now / 1000) + h * 3600

describe('isRainSoon', () => {
  it('rain now', () => expect(isRainSoon({ current: { weather: [{ main: 'Rain' }] }, forecast: { list: [] } }, now)).toBe(true))
  it('likely rain within 12h', () => expect(isRainSoon({ current: { weather: [{ main: 'Clouds' }] }, forecast: { list: [{ dt: t(6), pop: 0.6 }] } }, now)).toBe(true))
  it('ignores rain after 12h', () => expect(isRainSoon({ current: { weather: [{ main: 'Clear' }] }, forecast: { list: [{ dt: t(15), pop: 0.9 }] } }, now)).toBe(false))
  it('handles missing data', () => expect(isRainSoon({}, now)).toBe(false))
})
