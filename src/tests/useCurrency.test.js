import { describe, it, expect } from 'vitest'
import { getStaticRates, parseCurrencyResponse } from '../hooks/useCurrency'

describe('useCurrency', () => {
  it('returns static fallback rates for all trip currencies', () => {
    const rates = getStaticRates()
    expect(rates.THB).toBeCloseTo(32.79)
    expect(rates.EUR).toBeCloseTo(0.855)
    expect(rates.AED).toBeCloseTo(3.6735)
    expect(rates.VND).toBe(26316)
  })

  it('parses API response to rates object', () => {
    const mockResponse = {
      conversion_rates: { EUR: 0.91, AED: 3.67, THB: 35.2, VND: 26000, IDR: 16500 }
    }
    const rates = parseCurrencyResponse(mockResponse)
    expect(rates.THB).toBe(35.2)
    expect(rates.VND).toBe(26000)
    expect(rates.AED).toBe(3.67)
  })
})
