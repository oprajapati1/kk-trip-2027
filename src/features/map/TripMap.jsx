import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import { useTheme } from '../../theme/useTheme'
import { LOCATIONS, ROUTE_COORDS } from '../../data/locations'
import LocationSheet from './LocationSheet'

export default function TripMap() {
  const theme = useTheme()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const [selectedLocation, setSelectedLocation] = useState(null)

  const token = import.meta.env.VITE_MAPBOX_TOKEN
  mapboxgl.accessToken = token || ''

  useEffect(() => {
    if (map.current || !token) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [100.5018, 13.7563],
      zoom: 3,
      projection: 'globe',
    })

    map.current.on('load', () => {
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: ROUTE_COORDS },
        },
      })
      map.current.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': theme.primary,
          'line-width': 2,
          'line-opacity': 0.7,
          'line-dasharray': [2, 2],
        },
      })

      LOCATIONS.forEach((loc) => {
        const el = document.createElement('div')
        el.style.cssText = [
          'width:12px', 'height:12px', 'border-radius:50%',
          `background:${theme.primary}`,
          'border:2px solid rgba(255,255,255,0.6)',
          'cursor:pointer',
          `box-shadow:0 0 8px ${theme.primary}88`,
        ].join(';')
        el.addEventListener('click', (e) => {
          e.stopPropagation()
          setSelectedLocation(loc)
        })
        new mapboxgl.Marker(el).setLngLat(loc.coords).addTo(map.current)
      })
    })

    return () => { map.current?.remove(); map.current = null }
  }, [token])

  if (!token) {
    return (
      <div style={{
        padding: '24px 16px', color: theme.muted, textAlign: 'center', paddingTop: 80,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
      }}>
        <div style={{ fontFamily: 'Courier New, monospace', fontSize: 11, letterSpacing: 2 }}>MAP UNAVAILABLE</div>
        <div style={{ fontSize: 13, lineHeight: 1.6 }}>
          Set <code style={{ fontFamily: 'Courier New, monospace', fontSize: 12 }}>VITE_MAPBOX_TOKEN</code> to enable the interactive route map.
        </div>
      </div>
    )
  }

  return (
    <div
      style={{ position: 'relative', height: 'calc(100dvh - 80px)' }}
      onClick={() => setSelectedLocation(null)}
    >
      <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
      {selectedLocation && (
        <LocationSheet location={selectedLocation} onClose={() => setSelectedLocation(null)} />
      )}
    </div>
  )
}
