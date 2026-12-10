// "Open in Maps" links for a stop. Google Maps transit directions everywhere; Naver Map too in
// Korea, where Google's walking and driving directions don't work. On a phone the OS opens the app.
const KOREA = new Set(['jeju', 'seoul'])

export function mapsLinks(pin, phaseKey) {
  if (!pin || !Array.isArray(pin.coords) || pin.coords.length < 2) return []
  const [lon, lat] = pin.coords
  const links = [{ label: 'Directions', url: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=transit` }]
  if (KOREA.has(phaseKey)) links.push({ label: 'Naver Map', url: `https://map.naver.com/p/search/${encodeURIComponent(pin.name)}` })
  return links
}
