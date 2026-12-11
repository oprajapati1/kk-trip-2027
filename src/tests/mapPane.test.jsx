import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { useAppStore } from '../store/useAppStore'

const fitBounds = vi.fn()
const flyTo = vi.fn()
const CITY_OSAKA_OPEN = '2027-06-03'
vi.mock('mapbox-gl', () => {
  class Map {
    addControl() {} on() {} remove() {} setStyle() {} getZoom() { return 5 }
    flyTo(...a) { flyTo(...a) }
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
  flyTo.mockClear()
  window.innerWidth = 1024; window.innerHeight = 768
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
    fireEvent.click(screen.getByLabelText(/^Osaka, 3 nights/))
    expect(useAppStore.getState().selectedDay).toBe(CITY_OSAKA_OPEN)
    expect(useAppStore.getState().activePanel).toBe('today')
  })
  it('numbers the chosen day’s stops in order', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    expect(screen.getByLabelText(/^Stop 1: Senso-ji/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Stop 2: Chopstick-making class/)).toBeInTheDocument()
  })
  it('lets Mapbox position every marker (no inline position that would push them off their spot)', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    const markers = [...document.querySelectorAll('[aria-label^="Stop "], [title*="(day "]')]
    expect(markers.length).toBeGreaterThan(2)
    for (const m of markers) expect(m.style.position).toBe('')
  })
  it('clears the old day’s stops when she picks another day', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    act(() => useAppStore.setState({ selectedDay: '2027-06-08' }))
    expect(screen.queryByLabelText(/^Stop 1: Senso-ji/)).toBeNull()
  })
  it('fits the chosen day’s stops into the part of the map she can see', async () => {
    window.innerWidth = 375; window.innerHeight = 812
    useAppStore.setState({ selectedDay: '2027-05-31', drawerOpen: true })
    await renderMap()
    window.innerWidth = 1024; window.innerHeight = 768
    const [bounds, opts] = fitBounds.mock.calls.at(-1)
    expect(bounds[0][0]).toBeLessThan(bounds[1][0])
    expect(opts.padding.bottom).toBeGreaterThan(300)
    expect(opts.maxZoom).toBeLessThanOrEqual(15)
  })
  it('the whole-trip button zooms back out and clears the day', async () => {
    useAppStore.setState({ selectedDay: '2027-05-31' })
    await renderMap()
    act(() => useAppStore.getState().showWholeTrip())
    expect(useAppStore.getState().selectedDay).toBeNull()
    expect(fitBounds).toHaveBeenCalled()
  })
  it('tapping a stop uses whether the drawer is open now, not when the day was picked', async () => {
    window.innerWidth = 375; window.innerHeight = 812
    useAppStore.setState({ selectedDay: '2027-05-31', drawerOpen: true })
    await renderMap()
    act(() => useAppStore.setState({ drawerOpen: false }))
    fireEvent.click(screen.getByLabelText(/^Stop 1:/))
    expect(flyTo.mock.calls.at(-1)[0].padding.bottom).toBe(170)
  })
  it('never reserves more room than the map has (phone turned sideways)', async () => {
    window.innerWidth = 740; window.innerHeight = 360
    useAppStore.setState({ selectedDay: '2027-05-31', drawerOpen: true })
    await renderMap()
    const { padding } = fitBounds.mock.calls.at(-1)[1]
    expect(padding.top + padding.bottom).toBeLessThanOrEqual(360 - 100)
  })
  it('tapping a city bubble for the day already open still flies there', async () => {
    useAppStore.setState({ selectedDay: '2027-06-03' })
    await renderMap()
    const before = fitBounds.mock.calls.length
    fireEvent.click(screen.getByLabelText(/^Osaka, 3 nights/))
    expect(fitBounds.mock.calls.length).toBeGreaterThan(before)
  })
})
