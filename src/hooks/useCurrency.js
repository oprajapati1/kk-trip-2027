import { useState, useEffect } from 'react'

const CACHE_KEY = 'sea-currency-cache-v2'                          // bumped — schema added AED/VND
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

// Static fallback. Rates are "1 USD = X local". Updated May 4 2026.
export const getStaticRates = () => ({
  EUR: 0.855,
  AED: 3.6735,
  THB: 32.79,
  VND: 26316,
  IDR: 16400,                                                       // legacy, kept for back-compat
})

export const parseCurrencyResponse = (data) => ({
  EUR: data.conversion_rates.EUR,
  AED: data.conversion_rates.AED,
  THB: data.conversion_rates.THB,
  VND: data.conversion_rates.VND,
  IDR: data.conversion_rates.IDR,
})

export function useCurrency() {
  const [rates, setRates] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY))
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.rates
    } catch {}
    return getStaticRates()
  })

  useEffect(() => {
    const key = import.meta.env.VITE_EXCHANGE_KEY
    if (!key) return
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return
    fetch(`https://v6.exchangerate-api.com/v6/${key}/latest/USD`)
      .then((r) => r.json())
      .then((data) => {
        const parsed = parseCurrencyResponse(data)
        setRates(parsed)
        localStorage.setItem(CACHE_KEY, JSON.stringify({ rates: parsed, ts: Date.now() }))
      })
      .catch(() => {})
  }, [])

  return rates
}
