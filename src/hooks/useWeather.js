import { useState, useEffect } from 'react'
import { isRainSoon } from './rain'

const CACHE_PREFIX = 'kk-weather-cache'
const CACHE_TTL_MS = 60 * 60 * 1000
const API = 'https://api.openweathermap.org/data/2.5'

function readCache(phaseKey) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}-${phaseKey}`))
    return cached && Date.now() - cached.ts < CACHE_TTL_MS ? cached.data : null
  } catch {
    return null // unreadable cache: refetch
  }
}

// phase: a PHASES entry from data/trip.js. Returns null when there is no city, no key, or a fetch fails.
export function useWeather(phase) {
  const [state, setState] = useState({ key: null, data: null })
  const phaseKey = phase?.key
  const loc = phase?.weather

  const cached = loc ? readCache(phaseKey) : null

  useEffect(() => {
    const apiKey = import.meta.env.VITE_WEATHER_KEY
    if (!apiKey || !loc || readCache(phaseKey)) return
    const cacheKey = `${CACHE_PREFIX}-${phaseKey}`
    let cancelled = false
    const q = `lat=${loc.lat}&lon=${loc.lon}&appid=${apiKey}&units=metric`
    Promise.all([
      fetch(`${API}/weather?${q}`).then(r => r.json()),
      fetch(`${API}/forecast?${q}`).then(r => r.json()),
    ])
      .then(([current, forecast]) => {
        const parsed = {
          temp: Math.round(current.main.temp),
          feels: Math.round(current.main.feels_like),
          desc: current.weather[0].description,
          city: loc.city,
          rainSoon: isRainSoon({ current, forecast }, new Date()),
        }
        localStorage.setItem(cacheKey, JSON.stringify({ data: parsed, ts: Date.now() }))
        if (!cancelled) setState({ key: phaseKey, data: parsed })
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [phaseKey, loc])

  // Never show one city's weather under another phase.
  if (!loc) return null
  return state.key === phaseKey ? state.data : cached
}
