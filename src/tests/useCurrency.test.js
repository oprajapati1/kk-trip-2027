import { describe, it, expect } from 'vitest'
import { getStaticRates, parseCurrencyResponse, formatMoney } from '../hooks/useCurrency'

describe('useCurrency', () => {
  it('has only trip currencies', () => expect(Object.keys(getStaticRates()).sort()).toEqual(['JPY', 'KRW']))
  it('parses the API response', () => expect(parseCurrencyResponse({ conversion_rates: { JPY: 151.2, KRW: 1388.5, EUR: 0.9 } })).toEqual({ JPY: 151.2, KRW: 1388.5 }))
  it('formats money', () => {
    expect(formatMoney(12.5, 'USD')).toBe('$12.50')
    expect(formatMoney(1499.6, 'JPY')).toBe('¥1,500')
    expect(formatMoney(14000.4, 'KRW')).toBe('₩14,000')
  })
})
