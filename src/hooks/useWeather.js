import { useState, useEffect } from 'react'
import { isRainSoon } from './rain'

const CACHE_PREFIX = 'kk-weather-cache'
const CACHE_TTL_MS = 60 * 60 * 1000
const API = 'https://api.openweathermap.org/data/2.5'

// phase: a PHASES entry from data/trip.js. Returns null when there is no city, no key, or a fetch fails.
export function useWeather(phase) {
  const [state, setState] = useState({ key: null, data: null })
  const phaseKey = phase?.key
  const loc = phase?.weather

  useEffect(() => {
    const apiKey = import.meta.env.VITE_WEATHER_KEY
    if (!apiKey || !loc) return
    const cacheKey = `${CACHE_PREFIX}-${phaseKey}`
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey))
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        setState({ key: phaseKey, data: cached.data })
        return
      }
    } catch {}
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
  return loc && state.key === phaseKey ? state.data : null
}
