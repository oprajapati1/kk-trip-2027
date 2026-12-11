// Seed bookings for KK's trip. Everything starts as 'tbd' with no reference; she fills them in
// as she books (her edits win by id). contextWindow = when Today surfaces the booking.
// Flights carry optional from/to (IATA) and departs/arrives (ISO with offset); a filled-in
// `arrives` on flight-bos-tyo / flight-icn-bos moves the Tokyo / Home phase start (data/trip.js).

export const BOOKING_TYPES = ['flight', 'hotel', 'activity', 'contact', 'transport', 'visa', 'insurance']

import { tripLocalIso } from './trip.js'

// UTC offsets for the trip's airports on the trip dates (Boston is on EDT in May/June).
const AIRPORT_OFFSET = { BOS: '-04:00', HND: '+09:00', NRT: '+09:00', KIX: '+09:00', ITM: '+09:00', CJU: '+09:00', GMP: '+09:00', ICN: '+09:00' }

// 'YYYY-MM-DDTHH:MM' typed in the airport's local time → ISO with that airport's offset.
export function airportIso(localValue, iata) {
  if (!localValue) return ''
  const off = AIRPORT_OFFSET[(iata || '').trim().toUpperCase()]
  return off ? `${localValue.slice(0, 16)}:00${off}` : localValue
}

// Stored ISO → the airport-local 'YYYY-MM-DDTHH:MM' for a datetime-local input.
export function isoToLocalInput(iso) {
  return iso ? iso.slice(0, 16) : ''
}

// 'BOS → HND · dep May 27 18:30 · arr May 28 22:10' (times in each airport's local clock).
export function flightSummary(b) {
  if (!b || b.type !== 'flight') return ''
  const t = iso => {
    const v = isoToLocalInput(iso)
    if (!v) return ''
    const d = new Date(v.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    return `${d} ${v.slice(11, 16)}`
  }
  const parts = []
  if (b.from || b.to) parts.push(`${b.from || '?'} → ${b.to || '?'}`)
  if (t(b.departs)) parts.push(`dep ${t(b.departs)}`)
  if (t(b.arrives)) parts.push(`arr ${t(b.arrives)}`)
  return parts.join(' · ')
}

const tbd = { status: 'tbd', reference: null }

export const BOOKING_SEED = [
  // ── Flights ───────────────────────────────────────────
  {
    id: 'flight-bos-tyo', type: 'flight', title: 'Boston → Tokyo', date: '2027-05-27', ...tbd,
    from: 'BOS', to: 'HND', departs: '', arrives: '',
    details: { notes: 'Evening departure after work, most likely one stop. Fill in the landing time so the app switches to Tokyo when you land.' },
    contextWindow: { start: '2027-05-27T08:00:00-04:00', end: '2027-05-29T12:00:00+09:00' },
  },
  {
    id: 'flight-kix-cju', type: 'flight', title: 'Osaka → Jeju', date: '2027-06-06', ...tbd,
    from: 'KIX', to: 'CJU', departs: '2027-06-06T12:00:00+09:00', arrives: '2027-06-06T14:00:00+09:00',
    details: { airline: "T'way Air (TW332, daily)", notes: 'Times are the published schedule; check when booking. Rapi:t from Namba ~9:00.' },
    contextWindow: { start: '2027-06-06T07:00:00+09:00', end: '2027-06-06T15:00:00+09:00' },
  },
  {
    id: 'flight-cju-gmp', type: 'flight', title: 'Jeju → Seoul Gimpo', date: '2027-06-07', ...tbd,
    from: 'CJU', to: 'GMP', departs: '', arrives: '',
    details: { notes: 'Early-to-mid afternoon. Flights run all day; ~1 h.' },
    contextWindow: { start: '2027-06-07T11:00:00+09:00', end: '2027-06-07T20:00:00+09:00' },
  },
  {
    id: 'flight-icn-bos', type: 'flight', title: 'Seoul → Boston', date: '2027-06-12', ...tbd,
    from: 'ICN', to: 'BOS', departs: '', arrives: '',
    details: { airline: 'Korean Air KE91 (nonstop, ~9:30 → ~10:30 same day)', notes: 'Option: fly Sun Jun 13 instead. Leave Myeongdong ~6:00.' },
    contextWindow: { start: '2027-06-12T04:30:00+09:00', end: '2027-06-12T12:00:00-04:00' },
  },

  // ── Stays ─────────────────────────────────────────────
  {
    id: 'hotel-tokyo', type: 'hotel', title: 'Tokyo hotel (Shibuya)', date: { start: '2027-05-29', end: '2027-06-03' }, ...tbd,
    details: { notes: '5 nights, check out Thu Jun 3. Add Fri May 28 if your flight lands that night. On the morning of Jun 2, ask the desk to send your big bag to the Osaka hotel (takkyubin).' },
    contextWindow: { start: '2027-05-28T15:00:00+09:00', end: '2027-06-03T11:00:00+09:00' },
  },
  {
    id: 'hotel-osaka', type: 'hotel', title: 'Osaka hotel (Namba)', date: { start: '2027-06-03', end: '2027-06-06' }, ...tbd,
    details: { notes: '3 nights, your Kansai base (Uji Jun 4, Arashiyama Jun 5). Your big bag arrives here from Tokyo on Jun 3.' },
    contextWindow: { start: '2027-06-03T12:00:00+09:00', end: '2027-06-06T10:00:00+09:00' },
  },
  {
    id: 'hotel-jeju', type: 'hotel', title: 'Jeju hotel (Seongsan)', date: { start: '2027-06-06', end: '2027-06-07' }, ...tbd,
    details: { notes: '1 night near Seongsan Ilchulbong.' },
    contextWindow: { start: '2027-06-06T14:00:00+09:00', end: '2027-06-07T11:00:00+09:00' },
  },
  {
    id: 'hotel-seoul', type: 'hotel', title: 'Seoul hotel (Myeongdong)', date: { start: '2027-06-07', end: '2027-06-12' }, ...tbd,
    details: { notes: '5 nights. Near an airport limousine bus stop for the 6 AM ride on Jun 12.' },
    contextWindow: { start: '2027-06-07T15:00:00+09:00', end: '2027-06-12T07:00:00+09:00' },
  },

  // ── Things to book ────────────────────────────────────
  {
    id: 'shibuya-sky', type: 'activity', title: 'Shibuya Sky sunset slot', date: '2027-05-29', ...tbd,
    details: { notes: 'Tickets open 14 days ahead (Japan time). Aim 45–60 min before sunset. Bring your passport.' },
    contextWindow: { start: '2027-05-29T15:00:00+09:00', end: '2027-05-29T21:00:00+09:00' },
  },
  {
    id: 'chopstick-class', type: 'activity', title: 'Chopstick-making class, Asakusa', date: '2027-05-31', ...tbd,
    details: { notes: 'Near Senso-ji, slot after ~10:00. Studio not picked yet; many have free cancellation.' },
    contextWindow: { start: '2027-05-31T07:00:00+09:00', end: '2027-05-31T14:00:00+09:00' },
  },
  {
    id: 'shinkansen', type: 'transport', title: 'Bullet train Shinagawa → Shin-Osaka', date: '2027-06-03', ...tbd,
    details: { notes: 'Tokaido Shinkansen (Nozomi), morning, ~2.5 h. Reserved seat. Big bag already sent ahead.' },
    contextWindow: { start: '2027-06-03T07:00:00+09:00', end: '2027-06-03T14:00:00+09:00' },
  },
  {
    id: 'uji-matcha', type: 'activity', title: 'Uji matcha experience', date: '2027-06-04', ...tbd,
    details: { notes: 'Near Byodoin, after Mimurotoji. Venue not picked yet (Taihoan or Tsuen Tea were ideas).' },
    contextWindow: { start: '2027-06-04T09:00:00+09:00', end: '2027-06-04T16:00:00+09:00' },
  },
  {
    id: 'jeju-taxi-tour', type: 'transport', title: 'Jeju taxi or driver (both days)', date: { start: '2027-06-06', end: '2027-06-07' }, ...tbd,
    details: { notes: 'Airport → Seongsan Sun; Darangshi → Woljeongri → airport Mon. Kakao T works too.' },
    contextWindow: { start: '2027-06-06T13:30:00+09:00', end: '2027-06-07T15:00:00+09:00' },
  },
  {
    id: 'clinic-consult', type: 'activity', title: 'Daybeau Clinic consultation', date: '2027-06-08', ...tbd,
    details: { address: '494 Gangnam-daero, Gangnam', notes: 'Consultation + treatments. No makeup.' },
    contextWindow: { start: '2027-06-08T08:30:00+09:00', end: '2027-06-08T14:00:00+09:00' },
  },
  {
    id: 'head-spa', type: 'activity', title: 'Moclock head spa', date: '2027-06-08', ...tbd,
    details: { address: '2F, 520 Gangnam-daero (Nonhyeon Exit 3)', notes: 'After the clinic. Reservation only.' },
    contextWindow: { start: '2027-06-08T13:00:00+09:00', end: '2027-06-08T18:00:00+09:00' },
  },
  {
    id: 'colour-analysis', type: 'activity', title: 'Hybrid Rainbow Studio colour analysis', date: '2027-06-10', ...tbd,
    details: { address: 'Songpa-gu (exact address with booking)', notes: 'Books up months ahead.' },
    contextWindow: { start: '2027-06-10T11:00:00+09:00', end: '2027-06-10T18:00:00+09:00' },
  },
  {
    id: 'ounail', type: 'activity', title: 'OU Nail, Hongdae', date: '2027-06-11', ...tbd,
    details: { notes: 'Book on KakaoTalk (ID OUNAIL). Closed Mondays.' },
    contextWindow: { start: '2027-06-11T08:30:00+09:00', end: '2027-06-11T14:00:00+09:00' },
  },
  {
    id: 'esim', type: 'contact', title: 'eSIM (Japan + Korea)', date: '2027-05-27', ...tbd,
    details: { notes: 'Install before leaving; switch it on when you land.' },
    contextWindow: { start: '2027-05-27T08:00:00-04:00', end: '2027-05-29T23:59:00+09:00' },
  },
  {
    id: 'insurance', type: 'insurance', title: 'Travel insurance', date: { start: '2027-05-27', end: '2027-06-12' }, ...tbd,
    details: { notes: 'Policy number and emergency phone go here.' },
    contextWindow: { start: '2027-05-27T08:00:00-04:00', end: '2027-05-27T23:59:00-04:00' },
  },
]

// Surface-window input → stored value: an untouched value keeps its original offset; a typed
// one is read in the city clock for its date.
export function resolveWindowValue(typed, original) {
  if (original && typed === isoToLocalInput(original)) return original
  return tripLocalIso(typed)
}
