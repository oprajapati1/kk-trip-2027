import { useState, useEffect } from 'react'

const CACHE_KEY = 'kk-currency-cache'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

// Static fallback. Rates are "1 USD = X local". Checked 2026-12-09
// (Korea Customs table ~1,405 KRW; JPY from the ~9.35 KRW/JPY cross rate).
export const getStaticRates = () => ({
  JPY: 150,
  KRW: 1405,
})

export const parseCurrencyResponse = (data) => ({
  JPY: data.conversion_rates.JPY,
  KRW: data.conversion_rates.KRW,
})

export const CURRENCY_SYMBOL = { USD: '$', JPY: '¥', KRW: '₩' }
export const CURRENCY_LABEL = { USD: 'US Dollar', JPY: 'Japanese Yen', KRW: 'Korean Won' }

export function formatMoney(value, currency) {
  const sym = CURRENCY_SYMBOL[currency] ?? ''
  if (currency === 'JPY' || currency === 'KRW') return sym + Math.round(value).toLocaleString('en-US')
  return sym + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function useCurrency() {
  const [rates, setRates] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY))
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.rates
    } catch { /* unreadable cache: use static rates */ }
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
