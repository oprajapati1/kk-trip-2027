import { useState, useEffect } from 'react'

const CACHE_KEY = 'sea-weather-cache'
const CACHE_TTL_MS = 60 * 60 * 1000

const PHASE_CITY = {
  'pre-trip':   { city: 'Chicago', lat: 41.88, lon: -87.63 },
  'bangkok':    { city: 'Bangkok', lat: 13.76, lon: 100.50 },
  'islands':    { city: 'Koh Tao', lat: 10.10, lon: 99.84 },
  'yogyakarta': { city: 'Yogyakarta', lat: -7.80, lon: 110.37 },
  'vipassana':  { city: 'Chiang Mai', lat: 18.79, lon: 98.98 },
  'buffer':     { city: 'Bangkok', lat: 13.76, lon: 100.50 },
  'post-trip':  { city: 'Boston', lat: 42.36, lon: -71.06 },
}

export function useWeather(phase) {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    const key = import.meta.env.VITE_WEATHER_KEY
    if (!key || !phase) return
    const cacheKey = `${CACHE_KEY}-${phase}`
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey))
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        setWeather(cached.data)
        return
      }
    } catch {}
    const { lat, lon } = PHASE_CITY[phase] || PHASE_CITY['bangkok']
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`)
      .then((r) => r.json())
      .then((data) => {
        const parsed = {
          temp: Math.round(data.main.temp),
          feels: Math.round(data.main.feels_like),
          desc: data.weather[0].description,
          city: PHASE_CITY[phase]?.city || 'Bangkok',
        }
        setWeather(parsed)
        localStorage.setItem(cacheKey, JSON.stringify({ data: parsed, ts: Date.now() }))
      })
      .catch(() => {})
  }, [phase])

  return weather
}
