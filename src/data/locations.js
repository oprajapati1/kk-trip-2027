// Used by the original full-route map (legacy TripMap.jsx). New MapPane uses DAILY_LOCATIONS instead.

export const LOCATIONS = [
  { id: 'chicago',    name: 'Chicago',    coords: [-87.6298, 41.8781], themeKey: 'pre-trip',        phase: 'pre-trip' },
  { id: 'frankfurt',  name: 'Frankfurt',  coords: [8.6821, 50.1109],   themeKey: 'pre-trip',        phase: 'pre-trip' },
  { id: 'abudhabi',   name: 'Abu Dhabi',  coords: [54.3773, 24.4539],  themeKey: 'pre-trip',        phase: 'transit' },
  { id: 'bangkok1',   name: 'Bangkok',    coords: [100.5018, 13.7563], themeKey: 'bangkok-arrival', phase: 'bangkok-arrival' },
  { id: 'hanoi',      name: 'Hanoi',      coords: [105.8500, 21.0285], themeKey: 'vietnam',         phase: 'vietnam' },
  { id: 'khaosok',    name: 'Khao Sok',   coords: [98.5800, 8.9400],   themeKey: 'khao-sok',        phase: 'khao-sok' },
  { id: 'phiphi',     name: 'Koh Phi Phi',coords: [98.7700, 7.7340],   themeKey: 'phi-phi',         phase: 'phi-phi' },
  { id: 'chiangmai',  name: 'Chiang Mai', coords: [98.9817, 18.7883],  themeKey: 'chiang-mai',      phase: 'chiang-mai' },
  { id: 'wat-chom-tong', name: 'Wat Chom Tong', coords: [98.6822, 18.5536], themeKey: 'vipassana', phase: 'vipassana' },
  { id: 'bangkok2',   name: 'Bangkok',    coords: [100.5018, 13.7563], themeKey: 'buffer',          phase: 'buffer' },
  { id: 'boston',     name: 'Boston',     coords: [-71.0589, 42.3601], themeKey: 'post-trip',       phase: 'post-trip' },
]

// Route line drawn on the map. Vietnam itinerary order.
export const ROUTE_COORDS = [
  [-87.6298, 41.8781],   // Chicago
  [8.6821, 50.1109],     // Frankfurt
  [54.3773, 24.4539],    // Abu Dhabi
  [100.5018, 13.7563],   // Bangkok
  [105.8500, 21.0285],   // Hanoi
  [100.5018, 13.7563],   // Bangkok (transit back)
  [98.5800, 8.9400],     // Khao Sok
  [98.7700, 7.7340],     // Phi Phi
  [98.9817, 18.7883],    // Chiang Mai
  [98.6822, 18.5536],    // Wat Chom Tong
  [100.5018, 13.7563],   // Bangkok (buffer)
  [54.3773, 24.4539],    // Abu Dhabi (return)
  [-71.0589, 42.3601],   // Boston
]
