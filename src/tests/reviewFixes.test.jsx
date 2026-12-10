import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useAppStore } from '../store/useAppStore'

const flyTo = vi.fn()
vi.mock('mapbox-gl', () => {
  class Map {
    constructor() { this.handlers = {} }
    addControl() {} on() {} remove() {} setStyle() {} getZoom() { return 12 } fitBounds(...a) { flyTo(...a) }
    flyTo(...a) { flyTo(...a) }
  }
  class Marker { setLngLat() { return this } addTo() { return this } remove() {} }
  class AttributionControl {}
  class GeolocateControl {}
  return { default: { Map, Marker, AttributionControl, GeolocateControl, accessToken: '' } }
})
vi.mock('../hooks/useCurrentPhase', () => ({
  useCurrentPhase: () => 'tokyo',
  useTripNow: () => ({ now: new Date('2026-12-09T12:00:00Z'), phase: null, date: '2026-12-09', dayNum: null }),
}))

beforeEach(() => {
  flyTo.mockClear()
  window.matchMedia = vi.fn().mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
})

describe('switching light/dark on the map', () => {
  it('does not fly the camera back out to the whole day', async () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'test')
    const { default: MapPane } = await import('../components/layout/MapPane')
    useAppStore.setState({ themeMode: 'light', selectedDay: '2027-05-31' })
    render(<MapPane onPinTap={() => {}} />)
    const flightsAfterOpening = flyTo.mock.calls.length
    act(() => useAppStore.getState().setThemeMode('dark'))
    expect(flyTo.mock.calls.length).toBe(flightsAfterOpening)
  })
})

describe('Trip list city names', () => {
  it('uses readable text colour, not the bright city colour', async () => {
    const { default: Overview } = await import('../features/overview/Overview')
    useAppStore.setState({ themeMode: 'light', selectedDay: null })
    render(<Overview />)
    const label = screen.getAllByText('Osaka')[0]
    expect(label.style.color).not.toBe('rgb(232, 117, 42)')
  })
})
