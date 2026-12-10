import { useEffect, useRef, useCallback } from 'react'
import mapboxgl from 'mapbox-gl'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { ROUTE_COORDS } from '../../data/locations'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'

function addRouteLayer(map, primary) {
  if (!map.getSource('route')) {
    map.addSource('route', {
      type: 'geojson',
      data: { type: 'Feature', geometry: { type: 'LineString', coordinates: ROUTE_COORDS } },
    })
  }
  if (!map.getLayer('route-line')) {
    map.addLayer({
      id: 'route-line', type: 'line', source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': primary, 'line-width': 2, 'line-opacity': 0.45, 'line-dasharray': [2, 3] },
    })
  }
}

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ''

export default function MapPane({ onPinTap }) {
  const theme = useTheme()
  const { selectedDay } = useAppStore()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markers = useRef([])
  const currentStyle = useRef(theme.mapStyle)
  const themeRef = useRef(theme)
  useEffect(() => { themeRef.current = theme }, [theme])

  const token = import.meta.env.VITE_MAPBOX_TOKEN

  const clearMarkers = useCallback(() => {
    markers.current.forEach(m => m.remove())
    markers.current = []
  }, [])

  // Init map once
  useEffect(() => {
    if (map.current || !token) return
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: theme.mapStyle,
      center: [133, 35.5],
      zoom: 4,
      projection: 'globe',
      attributionControl: false,
    })
    map.current.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left')
    map.current.on('load', () => addRouteLayer(map.current, themeRef.current.primary))
    map.current.on('style.load', () => addRouteLayer(map.current, themeRef.current.primary))
    return () => { clearMarkers(); map.current?.remove(); map.current = null }
  }, [token])

  // Switch the map between light and dark with the app
  useEffect(() => {
    if (!map.current || theme.mapStyle === currentStyle.current) return
    currentStyle.current = theme.mapStyle
    map.current.setStyle(theme.mapStyle)
  }, [theme.mapStyle])

  // Fly to a day only when the chosen day changes (not when light/dark switches).
  useEffect(() => {
    if (!map.current || !selectedDay) return
    const day = DAILY_LOCATIONS.find(d => d.date === selectedDay)
    if (!day) return
    map.current.flyTo({
      center: day.camera.center, zoom: day.camera.zoom,
      duration: 1200, curve: 1.4, essential: true,
    })
  }, [selectedDay])

  // Draw the day's pins; redrawn in place when the colours change.
  useEffect(() => {
    if (!map.current) return
    clearMarkers()
    if (!selectedDay) return

    const day = DAILY_LOCATIONS.find(d => d.date === selectedDay)
    if (!day) return

    day.pins.forEach(pin => {
      // Outer element: Mapbox owns its `transform` for translate(x, y) positioning.
      // Inner element: we own its transform for visual hover/click scaling. NEVER touch outer.style.transform.
      const el = document.createElement('div')
      el.style.cssText = 'width:22px;height:22px;cursor:pointer;'

      const t = themeRef.current
      const tone = t.typeColor(pin.type)
      const inner = document.createElement('div')
      inner.style.cssText = [
        'width:22px', 'height:22px', 'border-radius:50%',
        `background:${tone.bg}`, `border:3px solid ${tone.fg}`,
        `box-shadow:0 1px 4px ${t.scrim}`,
        'transform-origin:center center',
        'pointer-events:none',                                                // outer captures the click
        'transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1)',
      ].join(';')
      el.appendChild(inner)

      // Name under the pin so she can tell stops apart without tapping.
      const label = document.createElement('div')
      label.textContent = pin.name
      label.style.cssText = [
        'position:absolute', 'top:25px', 'left:50%', 'transform:translateX(-50%)',
        'white-space:nowrap', 'font:600 12px Nunito, system-ui, sans-serif',
        `color:${t.text}`, `background:${t.card}`, 'padding:1px 7px', 'border-radius:99px',
        `border:1px solid ${t.border}`, 'pointer-events:none',
      ].join(';')
      el.appendChild(label)

      el.addEventListener('mouseenter', () => { inner.style.transform = 'scale(1.6)' })
      el.addEventListener('mouseleave', () => { inner.style.transform = 'scale(1)' })
      el.addEventListener('click', e => {
        e.stopPropagation()
        inner.style.transform = 'scale(1.6)'
        setTimeout(() => { inner.style.transform = 'scale(1)' }, 300)
        if (!Array.isArray(pin.coords) || pin.coords.length !== 2) return
        const currentZoom = map.current.getZoom()
        map.current.flyTo({
          center: pin.coords,
          zoom: Math.max(currentZoom, 14),
          duration: 700,
          essential: true,
        })
        onPinTap({ ...pin, phase: day.phase })
      })

      markers.current.push(
        new mapboxgl.Marker({ element: el, anchor: 'center' }).setLngLat(pin.coords).addTo(map.current)
      )
    })
  }, [selectedDay, theme.mode, theme.phase])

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
