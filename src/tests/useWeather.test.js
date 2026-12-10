import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWeather } from '../hooks/useWeather'
import { PHASES } from '../data/trip'

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

describe('useWeather', () => {
  it('returns null without a key and never fetches', () => {
    vi.stubEnv('VITE_WEATHER_KEY', '')
    const fetchSpy = vi.fn(); vi.stubGlobal('fetch', fetchSpy)
    const { result } = renderHook(() => useWeather(PHASES.find(p => p.key === 'tokyo')))
    expect(result.current).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
  it('returns null for a phase with no weather city', () => {
    vi.stubEnv('VITE_WEATHER_KEY', 'k')
    const fetchSpy = vi.fn(); vi.stubGlobal('fetch', fetchSpy)
    const { result } = renderHook(() => useWeather(PHASES.find(p => p.key === 'transit-out')))
    expect(result.current).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

import { act } from '@testing-library/react'
describe('useWeather refresh', () => {
  it('keeps showing weather and refetches after the cache expires', async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2027-06-04T08:00:00+09:00'))
    vi.stubEnv('VITE_WEATHER_KEY', 'k')
    const data = { temp: 20, feels: 20, desc: 'cloudy', city: 'Osaka', rainSoon: false }
    localStorage.setItem('kk-weather-cache-osaka', JSON.stringify({ data, ts: Date.now() - 40 * 60 * 1000 }))
    const fetchSpy = vi.fn(() => Promise.resolve({ json: () => Promise.resolve({ main: { temp: 18, feels_like: 17 }, weather: [{ main: 'Rain', description: 'rain' }], list: [] }) }))
    vi.stubGlobal('fetch', fetchSpy)
    const { result } = renderHook(() => useWeather(PHASES.find(p => p.key === 'osaka')))
    expect(result.current?.temp).toBe(20)
    expect(fetchSpy).not.toHaveBeenCalled()
    await act(async () => { vi.advanceTimersByTime(25 * 60 * 1000) })
    expect(fetchSpy).toHaveBeenCalled()
    await act(async () => { await vi.runOnlyPendingTimersAsync() })
    expect(result.current?.rainSoon).toBe(true)
    vi.useRealTimers(); localStorage.clear()
  })
})
