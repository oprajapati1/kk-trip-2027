// Single source of truth for KK's trip: dates, phases, time zones, currencies.
export const TRIP = {
  name: 'Japan + Korea 2027',
  departure: '2027-05-27T17:00:00-04:00',
  firstDate: '2027-05-27',
  lastDate: '2027-06-12',
  dayCount: 17,
  homeTz: 'America/New_York',
}

const NY = 'America/New_York'
const TYO = 'Asia/Tokyo'
const SEL = 'Asia/Seoul'
const TRAVEL = '#8a817a'

export const PHASES = [
  { key: 'pre-trip',     label: 'Pre-trip',     start: null,                        tz: NY,  currency: 'USD', color: TRAVEL,    flag: '🇺🇸', weather: null },
  { key: 'transit-out',  label: 'In the air',   start: '2027-05-27T17:00:00-04:00', tz: NY,  currency: 'USD', color: TRAVEL,    flag: '✈️', weather: null },
  { key: 'tokyo',        label: 'Tokyo',        start: '2027-05-29T00:00:00+09:00', tz: TYO, currency: 'JPY', color: '#6a4ce2', flag: '🇯🇵', weather: { city: 'Tokyo', lat: 35.658, lon: 139.7016 }, overrideFromBooking: 'flight-bos-tyo' },
  { key: 'hakone',       label: 'Hakone',       start: '2027-06-03T00:00:00+09:00', tz: TYO, currency: 'JPY', color: '#2f8f5b', flag: '🇯🇵', weather: { city: 'Hakone', lat: 35.233, lon: 139.105 } },
  { key: 'osaka',        label: 'Osaka',        start: '2027-06-04T00:00:00+09:00', tz: TYO, currency: 'JPY', color: '#e8752a', flag: '🇯🇵', weather: { city: 'Osaka', lat: 34.6667, lon: 135.5013 } },
  { key: 'jeju',         label: 'Jeju',         start: '2027-06-06T00:00:00+09:00', tz: SEL, currency: 'KRW', color: '#0f9aa8', flag: '🇰🇷', weather: { city: 'Jeju', lat: 33.4996, lon: 126.5312 } },
  { key: 'seoul',        label: 'Seoul',        start: '2027-06-07T00:00:00+09:00', tz: SEL, currency: 'KRW', color: '#d4537e', flag: '🇰🇷', weather: { city: 'Seoul', lat: 37.5636, lon: 126.985 } },
  { key: 'transit-home', label: 'Heading home', start: '2027-06-12T00:00:00+09:00', tz: SEL, currency: 'USD', color: TRAVEL,    flag: '✈️', weather: null },
  // Placeholder: Korean Air KE91 lands Boston ~10:30 the same morning (research notes).
  { key: 'post-trip',    label: 'Home',         start: '2027-06-12T10:30:00-04:00', tz: NY,  currency: 'USD', color: TRAVEL,    flag: '🇺🇸', weather: null, overrideFromBooking: 'flight-icn-bos' },
]

function effectiveStart(phase, bookings) {
  if (phase.start === null) return -Infinity
  if (phase.overrideFromBooking && Array.isArray(bookings)) {
    const b = bookings.find(x => x && x.id === phase.overrideFromBooking)
    const t = b && b.arrives ? Date.parse(b.arrives) : NaN
    if (!Number.isNaN(t)) return t
  }
  return Date.parse(phase.start)
}

export function phaseAt(now, bookings = []) {
  const t = now.getTime()
  let current = PHASES[0]
  for (const p of PHASES) if (effectiveStart(p, bookings) <= t) current = p
  return current
}

export function dateInTz(now, timeZone) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function localDateAt(now, bookings = []) {
  return dateInTz(now, phaseAt(now, bookings).tz)
}

export function dayNumberAt(now, bookings = []) {
  const d = localDateAt(now, bookings)
  if (d < TRIP.firstDate || d > TRIP.lastDate) return null
  return Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(TRIP.firstDate + 'T00:00:00Z')) / 86400000) + 1
}

export function phaseByKey(key) {
  return PHASES.find(p => p.key === key) || PHASES[0]
}

// UTC offset ('+09:00') of a time zone around a given calendar date.
function offsetOn(date, timeZone) {
  const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(new Date(date + 'T12:00:00Z'))
    .find(p => p.type === 'timeZoneName').value // 'GMT+09:00' or 'GMT'
  return part === 'GMT' ? '+00:00' : part.slice(3)
}

// [start, end] epoch ms of a trip date in that day's city clock.
export function dayBounds(date, phaseKey) {
  const off = offsetOn(date, phaseByKey(phaseKey).tz)
  const start = Date.parse(`${date}T00:00:00${off}`)
  return [start, start + 86400000 - 1]
}

// 'YYYY-MM-DDTHH:MM' typed for a trip date → ISO with that date's city offset
// (Japan/Korea +09:00 May 29 – Jun 12 KST; Boston otherwise).
export function tripLocalIso(localValue) {
  if (!localValue) return ''
  const date = localValue.slice(0, 10)
  const phase = phaseAt(new Date(`${date}T12:00:00+09:00`))
  const tz = phase.key === 'post-trip' || phase.key === 'pre-trip' || phase.key === 'transit-out' ? TRIP.homeTz : phase.tz
  return `${localValue.slice(0, 16)}:00${offsetOn(date, tz)}`
}
