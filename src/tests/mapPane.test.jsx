import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { useAppStore } from '../store/useAppStore'

const fitBounds = vi.fn()
vi.mock('mapbox-gl', () => {
  class Map {
    addControl() {} on() {} remove() {} setStyle() {} getZoom() { return 5 } flyTo() {}
    fitBounds(...a) { fitBounds(...a) }
  }
  class Marker {
    constructor({ element }) { this.element = element }
    setLngLat() { return this }
    addTo() { document.body.appendChild(this.element); return this }
    remove() { this.element.remove() }
  }
  class AttributionControl {}
  class GeolocateControl {}
  return { default: { Map, Marker, AttributionControl, GeolocateControl, accessToken: '' } }
})
vi.mock('../hooks/useCurrentPhase', () => ({ useCurrentPhase: () => 'tokyo' }))

beforeEach(() => {
  fitBounds.mockClear()
  vi.stubEnv('VITE_MAPBOX_TOKEN', 'test')
  window.matchMedia = vi.fn().mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
  useAppStore.setState({ themeMode: 'light', selectedDay: null, activePanel: 'overview', drawerOpen: false })
})

async function renderMap() {
  const { default: MapPane } = await import('../components/layout/MapPane')
  return render(<MapPane onPinTap={() => {}} />)
}

describe('map', () => {
  it('shows a bubble for each city with its nights', async () => {
    await renderMap()
    expect(screen.getByLabelText(/^Tokyo, 5 nights/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Jeju, 1 night\./)).toBeInTheDocument()
  })
  it('tapping a city opens her first day there', async () => {
    await renderMap()
    fireEvent.click(screen.getByLabelText(/^Osaka, 2 nights/))
    expect(useAppStore.getState().selectedDay).toBe('2027-06-04')
    expect(useAppStore.getState().activePanel).toBe('today')
  })
  it('numbers the chosen day’s stops in order', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    expect(screen.getByLabelText(/^Stop 1: Senso-ji/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Stop 2: Kappabashi/)).toBeInTheDocument()
  })
  it('clears the old day’s stops when she picks another day', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    act(() => useAppStore.setState({ selectedDay: '2027-06-08' }))
    expect(screen.queryByLabelText(/^Stop 1: Senso-ji/)).toBeNull()
  })
  it('the whole-trip button zooms back out and clears the day', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    act(() => useAppStore.getState().showWholeTrip())
    expect(useAppStore.getState().selectedDay).toBeNull()
    expect(fitBounds).toHaveBeenCalled()
  })
})
