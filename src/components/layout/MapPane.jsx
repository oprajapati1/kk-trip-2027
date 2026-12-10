import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { ROUTE_COORDS } from '../../data/locations'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { CITY_STOPS, CITY_ANCHOR, TRAVEL_LEGS, CITY_ZOOM, dayRoute, nearbyStops, focusPins } from '../../data/mapData'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ''

const TRIP_BOUNDS = CITY_STOPS.reduce(
  (b, c) => [[Math.min(b[0][0], c.coords[0]), Math.min(b[0][1], c.coords[1])], [Math.max(b[1][0], c.coords[0]), Math.max(b[1][1], c.coords[1])]],
  [[180, 90], [-180, -90]],
)
const FONT = 'Nunito, system-ui, sans-serif'
const hasCoords = p => Array.isArray(p?.coords) && p.coords.length === 2
const lineData = coords => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } })

// Route between cities (dashed) and the path through the chosen day's stops (solid).
function ensureLayers(map, theme, dayCoords) {
  if (!map.getSource) return
  if (!map.getSource('route')) map.addSource('route', { type: 'geojson', data: lineData(ROUTE_COORDS) })
  if (!map.getLayer('route-line')) {
    map.addLayer({
      id: 'route-line', type: 'line', source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': theme.primary, 'line-width': 2.5, 'line-opacity': 0.6, 'line-dasharray': [2, 2] },
    })
  }
  if (!map.getSource('day-route')) map.addSource('day-route', { type: 'geojson', data: lineData(dayCoords) })
  else map.getSource('day-route').setData(lineData(dayCoords))
  if (!map.getLayer('day-route-line')) {
    map.addLayer({
      id: 'day-route-line', type: 'line', source: 'day-route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': theme.primary, 'line-width': 3, 'line-opacity': 0.75 },
    })
  }
  map.setPaintProperty?.('route-line', 'line-color', theme.primary)
  map.setPaintProperty?.('day-route-line', 'line-color', theme.primary)
}

function el(tag, css, text) {
  const e = document.createElement(tag)
  e.style.cssText = css.join(';')
  if (text != null) e.textContent = text
  return e
}

// Pill label shown under a pin.
function nameTag(t, text, top) {
  return el('div', [
    'position:absolute', `top:${top}px`, 'left:50%', 'transform:translateX(-50%)', 'white-space:nowrap',
    `font:600 12px ${FONT}`, `color:${t.text}`, `background:${t.card}`, 'padding:1px 7px', 'border-radius:99px',
    `border:1px solid ${t.border}`, 'pointer-events:none',
  ], text)
}

export default function MapPane({ onPinTap }) {
  const theme = useTheme()
  const { selectedDay, openDay, tripViewNonce, dayViewNonce } = useAppStore()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const overview = useRef([])  // city bubbles + travel labels (shown zoomed out)
  const stops = useRef([])     // the chosen day's numbered stops
  const smalls = useRef([])    // other stops, small dots (shown zoomed in)
  const currentStyle = useRef(theme.mapStyle)
  const themeRef = useRef(theme)
  const dayCoordsRef = useRef([])
  const prevDay = useRef(selectedDay)
  useEffect(() => { themeRef.current = theme }, [theme])

  const token = import.meta.env.VITE_MAPBOX_TOKEN

  // Leave room for the bottom drawer on phones so flown-to places land in the visible part.
  function padding() {
    // Read the drawer now (not from the last render): she may have swiped it since.
    const drawerOpen = useAppStore.getState().drawerOpen
    const phone = window.innerWidth < 768
    const top = 84 // clears the title card and the buttons beside it
    // open drawer covers 70% of the screen plus the 56px tab bar; +36 leaves room for the name under a pin
    const wanted = phone ? (drawerOpen ? Math.round(window.innerHeight * 0.70) + 92 : 170) : 50
    // Always leave at least 100px of map to frame the stops in (a phone turned sideways is short).
    const bottom = Math.max(0, Math.min(wanted, window.innerHeight - top - 100))
    return { top, left: 40, right: 64, bottom }
  }

  // Whole-trip view: extra room at the sides for the city bubbles that hang off each point.
  function tripPadding() {
    const p = padding()
    const top = Math.min(110, Math.round(window.innerHeight * 0.15))
    const bottom = Math.max(0, Math.min(p.bottom + 50, window.innerHeight - top - 100))
    return { top, left: 95, right: 105, bottom }
  }

  function applyZoomVisibility() {
    if (!map.current) return
    const zoom = map.current.getZoom()
    const zoomedOut = zoom < CITY_ZOOM
    const show = (e, on) => { e.style.visibility = on ? 'visible' : 'hidden'; e.style.pointerEvents = on ? 'auto' : 'none' }
    overview.current.forEach(m => show(m.el, zoomedOut && zoom >= (m.minZoom || 0)))
    smalls.current.forEach(m => show(m.el, !zoomedOut))
  }

  // Init map once
  useEffect(() => {
    if (map.current || !token) return
    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: theme.mapStyle,
      bounds: TRIP_BOUNDS,
      fitBoundsOptions: { padding: tripPadding() },
      projection: 'globe',
      attributionControl: false,
    })
    map.current = m
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left')
    m.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true }, trackUserLocation: true, showUserHeading: true,
    }), 'top-right')
    const draw = () => ensureLayers(m, themeRef.current, dayCoordsRef.current)
    m.on('load', draw)
    m.on('style.load', draw)
    m.on('zoom', applyZoomVisibility)
    return () => {
      overview.current.forEach(x => x.marker.remove())
      smalls.current.forEach(x => x.marker.remove())
      stops.current.forEach(x => x.remove())
      overview.current = []; smalls.current = []; stops.current = []
      m.remove(); map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  // Switch the map between light and dark with the app (full reload so our layers come back).
  useEffect(() => {
    if (!map.current || theme.mapStyle === currentStyle.current) return
    currentStyle.current = theme.mapStyle
    map.current.setStyle(theme.mapStyle, { diff: false })
  }, [theme.mapStyle])

  // City bubbles and travel labels: tap a city to open her first day there.
  useEffect(() => {
    if (!map.current) return
    overview.current.forEach(m => m.marker.remove())
    overview.current = []
    const t = themeRef.current

    for (const city of CITY_STOPS) {
      const box = el('button', [
        'display:flex', 'align-items:center', 'gap:6px', 'padding:4px 10px 4px 6px', 'border-radius:14px', 'cursor:pointer',
        `background:${t.card}`, `border:2px solid ${city.color}`, `color:${t.text}`, 'text-align:left',
        `box-shadow:0 2px 8px ${t.scrim}`, 'white-space:nowrap', 'margin:3px',
      ])
      box.setAttribute('aria-label', `${city.label}, ${city.nights} night${city.nights === 1 ? '' : 's'}. Open the first day there`)
      box.appendChild(el('span', ['font-size:18px', 'line-height:1'], city.flag))
      const words = el('span', ['display:flex', 'flex-direction:column', 'line-height:1.15'])
      words.appendChild(el('span', [`font:700 14px ${FONT}`], city.label))
      words.appendChild(el('span', [`font:600 12px ${FONT}`, `color:${t.muted}`], `${city.nights} night${city.nights === 1 ? '' : 's'}`))
      box.appendChild(words)
      box.addEventListener('click', e => {
        e.stopPropagation()
        openDay(city.openDate)
      })
      overview.current.push({ el: box, marker: new mapboxgl.Marker({ element: box, anchor: CITY_ANCHOR[city.key] || 'bottom' }).setLngLat(city.coords).addTo(map.current) })
    }

    for (const leg of TRAVEL_LEGS) {
      const tag = el('div', [
        `font:600 12px ${FONT}`, `color:${t.muted}`, `background:${t.glassBackground}`, 'padding:2px 8px',
        'border-radius:99px', `border:1px solid ${t.border}`, 'white-space:nowrap', 'pointer-events:none',
      ], `${leg.mode === 'flight' ? '✈︎' : '🚆'} ${leg.short}`)
      tag.title = leg.label
      overview.current.push({ el: tag, minZoom: leg.minZoom, marker: new mapboxgl.Marker({ element: tag, anchor: 'center' }).setLngLat(leg.mid).addTo(map.current) })
    }
    applyZoomVisibility()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme.mode, token])

  // The chosen day: numbered stops joined by a line, plus her other stops nearby as small dots.
  // With no day chosen, every stop on the trip is a small dot when zoomed in.
  useEffect(() => {
    if (!map.current) return
    stops.current.forEach(m => m.remove())
    smalls.current.forEach(m => m.marker.remove())
    stops.current = []
    smalls.current = []
    const t = themeRef.current
    const day = selectedDay ? DAILY_LOCATIONS.find(d => d.date === selectedDay) : null

    dayCoordsRef.current = day ? dayRoute(day) : []
    if (map.current.getSource?.('day-route')) map.current.getSource('day-route').setData(lineData(dayCoordsRef.current))

    const others = day ? nearbyStops(day) : (() => {
      const seen = new Set(); const all = []
      for (const d of DAILY_LOCATIONS) for (const pin of d.pins) {
        if (seen.has(pin.id) || !hasCoords(pin)) continue
        seen.add(pin.id); all.push({ pin, date: d.date, dayNum: d.dayNum })
      }
      return all
    })()

    for (const { pin, date, dayNum } of others) {
      const tone = t.typeColor(pin.type)
      const dot = el('div', ['width:14px', 'height:14px', 'cursor:pointer'])
      dot.appendChild(el('div', [
        'width:12px', 'height:12px', 'border-radius:50%', `background:${tone.bg}`, `border:2px solid ${tone.fg}`,
        'opacity:0.85', 'pointer-events:none',
      ]))
      dot.title = `${pin.name} (day ${dayNum})`
      dot.addEventListener('click', e => {
        e.stopPropagation()
        const d = DAILY_LOCATIONS.find(x => x.date === date)
        onPinTap({ ...pin, phase: d.phase, dayNum, date })
      })
      smalls.current.push({ el: dot, marker: new mapboxgl.Marker({ element: dot, anchor: 'center' }).setLngLat(pin.coords).addTo(map.current) })
    }

    if (day) {
      day.pins.filter(hasCoords).forEach((pin, i) => {
        const tone = t.typeColor(pin.type)
        const wrap = el('div', ['width:28px', 'height:28px', 'cursor:pointer'])
        const badge = el('div', [
          'width:28px', 'height:28px', 'border-radius:50%', 'display:flex', 'align-items:center', 'justify-content:center',
          `background:${tone.bg}`, `border:3px solid ${tone.fg}`, `color:${tone.fg}`, `font:700 13px ${FONT}`,
          `box-shadow:0 1px 5px ${t.scrim}`, 'transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1)', 'pointer-events:none',
        ], String(i + 1))
        wrap.appendChild(badge)
        wrap.appendChild(nameTag(t, pin.name, 31))
        wrap.setAttribute('aria-label', `Stop ${i + 1}: ${pin.name}`)
        wrap.addEventListener('mouseenter', () => { badge.style.transform = 'scale(1.2)' })
        wrap.addEventListener('mouseleave', () => { badge.style.transform = 'scale(1)' })
        wrap.addEventListener('click', e => {
          e.stopPropagation()
          map.current.flyTo({ center: pin.coords, zoom: Math.max(map.current.getZoom(), 14), duration: 700, padding: padding(), essential: true })
          onPinTap({ ...pin, phase: day.phase })
        })
        stops.current.push(new mapboxgl.Marker({ element: wrap, anchor: 'center' }).setLngLat(pin.coords).addTo(map.current))
      })
    }
    applyZoomVisibility()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDay, theme.mode, token])

  // Fly to a day only when the chosen day changes (not when light/dark switches);
  // going back to no day zooms out to the whole trip.
  useEffect(() => {
    if (!map.current) return
    const was = prevDay.current
    prevDay.current = selectedDay
    if (!selectedDay) {
      if (was) map.current.fitBounds?.(TRIP_BOUNDS, { padding: tripPadding(), duration: 1000 })
      return
    }
    const day = DAILY_LOCATIONS.find(d => d.date === selectedDay)
    if (!day) return
    // Fit the day's stops into the part of the map she can actually see (above the drawer on a phone).
    const pts = focusPins(day).map(p => p.coords)
    if (pts.length >= 2) {
      const lons = pts.map(p => p[0]), lats = pts.map(p => p[1])
      map.current.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
        { padding: padding(), maxZoom: 15, duration: 1200, essential: true })
    } else {
      map.current.flyTo({ center: pts[0] || day.camera.center, zoom: pts.length ? 14 : day.camera.zoom, padding: padding(), duration: 1200, essential: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDay, dayViewNonce])

  // "Whole trip" button (only when pressed, not when the map first appears).
  const seenTripNonce = useRef(tripViewNonce)
  useEffect(() => {
    if (!map.current || tripViewNonce === seenTripNonce.current) return
    seenTripNonce.current = tripViewNonce
    map.current.fitBounds?.(TRIP_BOUNDS, { padding: tripPadding(), duration: 1000 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripViewNonce])

  if (!token) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.background, flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: theme.text }}>The map isn't set up yet</div>
        <div style={{ fontSize: 13, color: theme.muted }}>Add VITE_MAPBOX_TOKEN to turn it on</div>
      </div>
    )
  }

  return <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
}
