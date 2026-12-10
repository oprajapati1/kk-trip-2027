// Route line drawn on the map: Tokyo → Hakone → Osaka → Jeju → Seoul (city points from trip.js).
import { PHASES } from './trip'

export const ROUTE_COORDS = ['tokyo', 'hakone', 'osaka', 'jeju', 'seoul']
  .map(k => PHASES.find(p => p.key === k).weather)
  .map(w => [w.lon, w.lat])
