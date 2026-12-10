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
