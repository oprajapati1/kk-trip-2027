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

export default function MapPane({ onPinTap }) {
  const theme = useTheme()
  const { selectedDay } = useAppStore()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markers = useRef([])
  const currentStyle = useRef(theme.mapStyle)
  const themeRef = useRef(theme)
  themeRef.current = theme

  const token = import.meta.env.VITE_MAPBOX_TOKEN
  mapboxgl.accessToken = token || ''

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
      center: [95, 15],
      zoom: 3,
      projection: 'globe',
      attributionControl: false,
    })
    map.current.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left')
    map.current.on('load', () => addRouteLayer(map.current, themeRef.current.primary))
    map.current.on('style.load', () => addRouteLayer(map.current, themeRef.current.primary))
    return () => { clearMarkers(); map.current?.remove(); map.current = null }
  }, [token])

  // Sync map style on phase change
  useEffect(() => {
    if (!map.current || theme.mapStyle === currentStyle.current) return
    currentStyle.current = theme.mapStyle
    map.current.setStyle(theme.mapStyle)
  }, [theme.mapStyle])

  // Render pins when selectedDay changes
  useEffect(() => {
    if (!map.current) return
    clearMarkers()
    if (!selectedDay) return

    const day = DAILY_LOCATIONS.find(d => d.date === selectedDay)
    if (!day) return

    map.current.flyTo({
      center: day.camera.center, zoom: day.camera.zoom,
      duration: 1200, curve: 1.4, essential: true,
    })

    day.pins.forEach(pin => {
      // Outer element: Mapbox owns its `transform` for translate(x, y) positioning.
      // Inner element: we own its transform for visual hover/click scaling. NEVER touch outer.style.transform.
      const el = document.createElement('div')
      el.style.cssText = 'width:14px;height:14px;cursor:pointer;'

      const inner = document.createElement('div')
      const t = themeRef.current
      const isVipassana = t.phase === 'vipassana'
      inner.style.cssText = [
        'width:14px', 'height:14px', 'border-radius:50%',
        `background:${t.primary}`,
        'border:2px solid rgba(255,255,255,0.85)',
        `box-shadow:0 0 10px ${t.primary}66`,
        'transform-origin:center center',
        'pointer-events:none',                                                // outer captures the click
        isVipassana ? '' : 'transition:transform 0.2s cubic-bezier(0.34,1.56,0.64,1)',
      ].filter(Boolean).join(';')
      el.appendChild(inner)

      if (!isVipassana) {
        el.addEventListener('mouseenter', () => { inner.style.transform = 'scale(1.6)' })
        el.addEventListener('mouseleave', () => { inner.style.transform = 'scale(1)' })
      }
      el.addEventListener('click', e => {
        e.stopPropagation()
        if (!isVipassana) {
          inner.style.transform = 'scale(1.6)'
          setTimeout(() => { inner.style.transform = 'scale(1)' }, 300)
        }
        if (!Array.isArray(pin.coords) || pin.coords.length !== 2) return
        const currentZoom = map.current.getZoom()
        map.current.flyTo({
          center: pin.coords,
          zoom: Math.max(currentZoom, 14),
          duration: 700,
          essential: true,
        })
        onPinTap(pin)
      })

      markers.current.push(
        new mapboxgl.Marker({ element: el, anchor: 'center' }).setLngLat(pin.coords).addTo(map.current)
      )
    })
  }, [selectedDay, theme.primary, theme.phase])

  if (!token) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.background, flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: 'Courier New, monospace', fontSize: 10, color: theme.muted, letterSpacing: 2 }}>MAP UNAVAILABLE</div>
        <div style={{ fontSize: 12, color: theme.muted }}>Set VITE_MAPBOX_TOKEN to enable</div>
      </div>
    )
  }

  return <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
}
