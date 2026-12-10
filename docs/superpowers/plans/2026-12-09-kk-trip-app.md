# KK Trip App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A copy of Om's `sea-trip` PWA, rebuilt as KK's Japan + Korea trip companion (May 27 – Jun 12, 2027), with researched day data, rain plans, JPY/KRW and no trace of Om's trip.

**Architecture:** Copy `sea-trip` to `kk-trip/` with a fresh git repo. A single `src/data/trip.js` becomes the source of truth for dates, phases (start instants, time zones, cities, currencies) and every component reads it. Day content lives in `src/data/dailyLocations.js`, bookings and todos in seed files merged into the Zustand store as today.

**Tech Stack:** React 19, Vite 8, Zustand 5 (persist), mapbox-gl 3, vite-plugin-pwa, Vitest 4 + Testing Library + jsdom. JavaScript (no TypeScript).

**Spec:** `/Users/omprajapati/AllRepos/SoutheastAsiaWoo/docs/superpowers/specs/2026-12-09-kk-japan-korea-app-design.md` (read it before any task). Source itinerary: `japan-korea/trip-draft.template.html` (`D` and `P` arrays). KK's answers: `japan-korea/kk-answers.md`.

## Global Constraints

- Never edit anything under `/Users/omprajapati/AllRepos/SoutheastAsiaWoo/sea-trip/`. All work is in `/Users/omprajapati/AllRepos/SoutheastAsiaWoo/kk-trip/`.
- No new npm dependencies.
- Persist key `kk-trip-2027`, version 1, no migrate function. Cache keys prefixed `kk-` (`kk-weather-cache`, `kk-currency-cache`).
- Trip: Thu 2027-05-27 → Sat 2027-06-12, 17 days. Phases in order: `pre-trip`, `transit-out`, `tokyo`, `hakone`, `osaka`, `jeju`, `seoul`, `transit-home`, `post-trip`.
- Phase start instants: `transit-out` 2027-05-27T17:00-04:00; `tokyo` 2027-05-29T00:00+09:00 (placeholder, overridden by booking `flight-bos-tyo`.arrives); `hakone` 2027-06-03T00:00+09:00; `osaka` 2027-06-04T00:00+09:00; `jeju` 2027-06-06T00:00+09:00; `seoul` 2027-06-07T00:00+09:00; `transit-home` 2027-06-12T00:00+09:00; `post-trip` 2027-06-12T21:00-04:00 (placeholder, overridden by booking `flight-icn-bos`.arrives).
- Time zones: Japan phases `Asia/Tokyo`, Korea phases `Asia/Seoul`, `pre-trip`/`transit-out`/`post-trip` `America/New_York`, `transit-home` `Asia/Seoul`.
- Never derive a calendar date with `toISOString()`. Dates come from `localDateAt()` (Task 3).
- All new `contextWindow` and flight times are ISO strings with an explicit UTC offset.
- City colours: tokyo `#6a4ce2`, hakone `#2f8f5b`, osaka `#e8752a`, jeju `#0f9aa8`, seoul `#d4537e`, travel (transit/pre/post) `#8a817a`.
- Currencies: USD base, JPY for Japan phases, KRW for Korea phases, USD otherwise. No EUR, AED, THB, VND, IDR anywhere.
- No day has `load` above 3 (anchor plans).
- Facts not verified in research carry "(check before going)" in their `tips`.
- App name: "KK Japan + Korea 2027", short name "KK 2027".

## Review Focus

1. **App left open across midnight or a city change** → Today, the floating card and the theme switch to the new day/phase within a minute, without a reload. (Test in Task 3.)
2. **No API keys, or offline** → weather and currency fall back silently; the manual "It's raining" switch still shows the rain plan. (Test in Task 6.)
3. **KK edits or deletes seed bookings** (removes `flight-bos-tyo`, leaves `arrives` blank, clears a reference) → phase falls back to placeholders and the critical ref shows nothing instead of crashing. (Tests in Tasks 3 and 7.)
4. **Opening the app months before the trip** → pre-trip countdown to 2027-05-27T17:00-04:00, day numbers absent, floating card reads "Japan + Korea 2027". (Tests in Tasks 3 and 8.)
5. **Phone still on Boston time while in Japan, or vice versa** → the trip date is the date in the phase's time zone, not the device's. (Test in Task 3.)

---

### Task 1: Research pass and itinerary update

No code. Produces the verified facts the data tasks (9, 10) need. May run alongside Tasks 2–8.

**Files:**
- Create: `kk-trip/docs/research-notes.md` (create `kk-trip/docs/` if Task 2 hasn't run; Task 2 must not overwrite it)
- Modify: `japan-korea/trip-draft.template.html` (`D`, `P`, `NOTES`), then rebuild `japan-korea/trip-draft.html`

- [ ] **Step 1: Research each item in the spec's "Research pass" list with web search.** For every fact record: the fact, the source URL, the date checked. Include for each pin: opening hours and closed days on its planned weekday, coordinates (to 4 decimals), how to get there from the day's previous stop (line, station, minutes, rough cost). Include a rain plan B near each day May 29 – Jun 7, plus 2–3 hotel options per city and Hakone ryokan with private baths.
- [ ] **Step 2: Check route-level results.** If there is no direct KIX→CJU flight on Sun 2027-06-06 (or schedules aren't out yet and the 2026 schedule had none), or any other finding forces a change to city order or nights, STOP and report to Om with the options. Do not apply route changes without KK's OK. Same-city changes (reordering Seoul days around appointments, swapping a stop closed that weekday) are applied directly.
- [ ] **Step 3: Apply changes to `trip-draft.template.html`** (`D` day blocks, `P` pins, `NOTES`), keep every day's `load` ≤ 3, then rebuild `trip-draft.html` by replacing `__REGION__` with `/private/tmp/claude-501/s/254502907159/scratchpad/geo/region.json` (if that file is gone, re-fetch `https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json` and re-run the extraction from the earlier session: Japan 392, Korea 410, North Korea 408, China 156, Russia 643, box 121–147°E, 29.5–44.5°N, 2-decimal rounding).
- [ ] **Step 4: Republish** the calendar artifact (slug `ac20bebe-f92c-4960-8ce5-7e94dd0340e1`) with `publish_files` and the latest `base_version`.
- [ ] **Step 5: Commit** (after Task 2 exists): `git add docs/research-notes.md && git commit -m "docs: research notes for itinerary"`

---

### Task 2: Scaffold kk-trip and delete unused code

**Files:**
- Create: `kk-trip/` (copy of `sea-trip` minus `.git`, `node_modules`, `dist`, `.env`, `.DS_Store`, `docs/`)
- Delete in `kk-trip/src`: `components/Card.jsx`, `components/CurrencyStrip.jsx`, `components/TimezoneClocks.jsx`, `data/flights.js`, `data/todos.js`, `features/budget/SpendSheet.jsx`, `features/flights/` (both files), `features/itinerary/Itinerary.jsx`, `features/map/` (both files), `features/today/AgendaCard.jsx`, `features/today/FlightCountdown.jsx`, `features/today/PhaseInsert.jsx`, `features/today/WeatherCard.jsx`
- Modify: `package.json` (`name: "kk-trip"`), `vite.config.js` (manifest `name`/`short_name` per Global Constraints), `index.html` (`<title>`), `src/store/useAppStore.js` (persist name/version, remove `migrate`, `backfillDueDates`, `migrateTodos`)
- Copy into `kk-trip/docs/`: the spec and this plan
- Test: `src/tests/useAppStore.test.js`

- [ ] **Step 1: Copy.** `rsync -a --exclude .git --exclude node_modules --exclude dist --exclude .env --exclude .DS_Store --exclude docs sea-trip/ kk-trip/`, then `git init`, `npm install`.
- [ ] **Step 2: Write the failing test** in `useAppStore.test.js`:

```js
it('persists under the kk-trip key at version 1', () => {
  expect(useAppStore.persist.getOptions().name).toBe('kk-trip-2027')
  expect(useAppStore.persist.getOptions().version).toBe(1)
})
```

- [ ] **Step 3: Run** `npx vitest run src/tests/useAppStore.test.js` → FAIL (name is `sea-trip-2026`).
- [ ] **Step 4: Update the store** persist options; delete the migration helpers and the `onRehydrateStorage` todo backfill; keep `mergeBookings`. Delete the unused files listed above. Rename `package.json`, manifest and title.
- [ ] **Step 5: Run** `npx vitest run && npm run build` → all pass, build succeeds (old trip data still present; that's expected here).
- [ ] **Step 6: Commit** `git add -A && git commit -m "chore: scaffold kk-trip from sea-trip, drop unused code"`

---

### Task 3: trip.js and time-zone-correct phase

**Files:**
- Create: `src/data/trip.js`
- Rewrite: `src/hooks/useCurrentPhase.js`; delete `src/data/phases.js` and update its importers (`Today.jsx`, `FloatingTodayCard.jsx`) to import from `trip.js`
- Test: `src/tests/useCurrentPhase.test.js` (replace contents)

**Interfaces:**
- Produces (in `trip.js`):
  - `TRIP = { name: 'Japan + Korea 2027', departure: '2027-05-27T17:00:00-04:00', firstDate: '2027-05-27', lastDate: '2027-06-12', dayCount: 17, homeTz: 'America/New_York' }`
  - `PHASES: Array<{ key, label, start /* ISO or null for pre-trip */, tz, currency, color, flag, weather: { city, lat, lon } | null, overrideFromBooking?: 'flight-bos-tyo' | 'flight-icn-bos' }>` in the Global Constraints order. Labels: Pre-trip, In the air, Tokyo, Hakone, Osaka, Jeju, Seoul, Heading home, Home. Weather: tokyo 35.658,139.7016; hakone 35.233,139.105; osaka 34.6667,135.5013; jeju 33.4996,126.5312; seoul 37.5636,126.985; transit and home phases null.
  - `phaseAt(now: Date, bookings?: Booking[]) -> Phase` (object from `PHASES`)
  - `localDateAt(now: Date, bookings?) -> 'YYYY-MM-DD'` in the current phase's tz (via `Intl.DateTimeFormat('en-CA', { timeZone })`)
  - `dayNumberAt(now: Date, bookings?) -> number | null` (1 on 2027-05-27 … 17 on 2027-06-12, else null)
- Produces (hook): `useTripNow() -> { now: Date, phase: Phase, date: string, dayNum: number | null }`, re-computed every 60 s and reading `bookings` from the store. `useCurrentPhase()` stays exported and returns `useTripNow().phase.key` so `useTheme` keeps working.

- [ ] **Step 1: Write the failing tests:**

```js
describe('phaseAt', () => {
  it('is pre-trip before departure', () => expect(phaseAt(new Date('2027-05-27T16:59:00-04:00')).key).toBe('pre-trip'))
  it('is transit-out at departure', () => expect(phaseAt(new Date('2027-05-27T17:00:00-04:00')).key).toBe('transit-out'))
  it('is tokyo at placeholder landing', () => expect(phaseAt(new Date('2027-05-29T00:00:00+09:00')).key).toBe('tokyo'))
  it('uses the booked arrival when present', () => {
    const b = [{ id: 'flight-bos-tyo', arrives: '2027-05-28T22:10:00+09:00' }]
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), b).key).toBe('tokyo')
  })
  it('ignores a blank or missing override', () => {
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), [{ id: 'flight-bos-tyo', arrives: '' }]).key).toBe('transit-out')
    expect(phaseAt(new Date('2027-05-28T23:00:00+09:00'), []).key).toBe('transit-out')
  })
  it('switches at local midnight', () => {
    expect(phaseAt(new Date('2027-06-02T23:59:00+09:00')).key).toBe('tokyo')
    expect(phaseAt(new Date('2027-06-03T00:00:00+09:00')).key).toBe('hakone')
    expect(phaseAt(new Date('2027-06-06T23:59:00+09:00')).key).toBe('jeju')
    expect(phaseAt(new Date('2027-06-07T00:00:00+09:00')).key).toBe('seoul')
  })
  it('is post-trip after placeholder landing', () => {
    expect(phaseAt(new Date('2027-06-12T20:59:00-04:00')).key).toBe('transit-home')
    expect(phaseAt(new Date('2027-06-12T21:00:00-04:00')).key).toBe('post-trip')
  })
})
describe('localDateAt', () => {
  it('uses the phase time zone, not UTC or device', () => {
    expect(localDateAt(new Date('2027-06-03T00:30:00+09:00'))).toBe('2027-06-03') // UTC is still Jun 2
    expect(localDateAt(new Date('2027-05-27T22:00:00-04:00'))).toBe('2027-05-27') // UTC is already May 28
  })
})
describe('dayNumberAt', () => {
  it('is null before and after the trip', () => {
    expect(dayNumberAt(new Date('2027-01-15T12:00:00-05:00'))).toBeNull()
    expect(dayNumberAt(new Date('2027-06-14T12:00:00-04:00'))).toBeNull()
  })
  it('counts 1..17', () => {
    expect(dayNumberAt(new Date('2027-05-27T18:00:00-04:00'))).toBe(1)
    expect(dayNumberAt(new Date('2027-06-12T10:00:00+09:00'))).toBe(17)
  })
})
describe('useTripNow', () => {
  it('moves to the next day without a reload', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2027-06-02T23:59:30+09:00'))
    const { result } = renderHook(() => useTripNow())
    expect(result.current.phase.key).toBe('tokyo')
    act(() => vi.advanceTimersByTime(60_000))
    expect(result.current.phase.key).toBe('hakone')
    expect(result.current.date).toBe('2027-06-03')
    vi.useRealTimers()
  })
})
```

- [ ] **Step 2: Run** `npx vitest run src/tests/useCurrentPhase.test.js` → FAIL (module not found).
- [ ] **Step 3: Implement** `trip.js` and the hooks. `phaseAt` takes the last phase whose effective start ≤ now (effective start = override booking's `arrives` if it parses to a valid date, else `start`).
- [ ] **Step 4: Run** the test file → PASS. Run `npx vitest run` → only tests tied to old trip data may fail (fixed in Tasks 4–10).
- [ ] **Step 5: Commit** `git commit -am "feat: trip.js with instant-based phases and trip-local dates"`

---

### Task 4: Themes and Vipassana removal

**Files:**
- Modify: `src/theme/tokens.js` (one entry per phase key; `primary` = phase colour, keep the existing dark base, `mapStyle: 'mapbox://styles/mapbox/dark-v11'`, `navItems` = `['today','overview','checklist','budget','journal']` for all, `animations: true`)
- Delete: `src/features/vipassana/`
- Modify (remove all Vipassana branches and `?bypass`): `src/App.jsx`, `src/features/journal/Journal.jsx`, `src/features/today/Today.jsx`, `src/components/FloatingTodayCard.jsx`, `src/components/layout/MapPane.jsx`, `src/components/DayTimeline.jsx`, `src/features/overview/Overview.jsx`
- Modify: `src/features/today/DayDetail.jsx` and `src/features/overview/Overview.jsx` to take labels/colours from `PHASES` instead of local `PHASE_LABEL`/`PHASE_COLOR` maps
- Test: `src/tests/useTheme.test.js` (replace contents)

**Interfaces:** Consumes `PHASES` from Task 3. Produces `PHASE_TOKENS[key]` for every `PHASES[i].key`.

- [ ] **Step 1: Write the failing tests:**

```js
it('has tokens for every phase', () => {
  for (const p of PHASES) expect(PHASE_TOKENS[p.key]?.primary).toBe(p.color)
})
it('has no vipassana tokens', () => expect(PHASE_TOKENS.vipassana).toBeUndefined())
```

- [ ] **Step 2: Run** `npx vitest run src/tests/useTheme.test.js` → FAIL.
- [ ] **Step 3: Implement** the token table and remove every Vipassana branch listed above. Overview's collapsed-block logic goes; it renders every day.
- [ ] **Step 4: Run** tests → PASS; `grep -rni vipassana src` → no matches; `npm run build` → succeeds.
- [ ] **Step 5: Commit** `git commit -am "feat: per-city themes, remove Vipassana mode"`

---

### Task 5: Yen, won and spend categories

**Files:**
- Modify: `src/hooks/useCurrency.js`, `src/components/CurrencyWidget.jsx`, `src/components/ConversionTable.jsx`, `src/features/budget/Budget.jsx`
- Test: `src/tests/useCurrency.test.js` (replace contents)

**Interfaces:** Consumes `phase.currency` from `useTripNow()`. Produces:
- `getStaticRates() -> { JPY: number, KRW: number }` (use the current USD rates found in Task 1 research, else JPY 150, KRW 1400, with a dated comment)
- `parseCurrencyResponse(data) -> { JPY, KRW }`
- `formatMoney(value: number, currency: 'USD'|'JPY'|'KRW') -> string` exported from `useCurrency.js`: USD `$12.50`, JPY `¥1,500`, KRW `₩14,000` (JPY/KRW rounded to whole units)
- Spend categories in `Budget.jsx`: `food`, `transport`, `shopping`, `beauty`, `activities`, `stay`; reference line shows "~$100/day · shopping $300–700 · treatments $400–800"

- [ ] **Step 1: Write the failing tests:**

```js
it('has only trip currencies', () => expect(Object.keys(getStaticRates()).sort()).toEqual(['JPY', 'KRW']))
it('parses the API response', () => expect(parseCurrencyResponse({ conversion_rates: { JPY: 151.2, KRW: 1388.5, EUR: 0.9 } })).toEqual({ JPY: 151.2, KRW: 1388.5 }))
it('formats money', () => {
  expect(formatMoney(12.5, 'USD')).toBe('$12.50')
  expect(formatMoney(1499.6, 'JPY')).toBe('¥1,500')
  expect(formatMoney(14000.4, 'KRW')).toBe('₩14,000')
})
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**; cache key `kk-currency-cache`; widget/table/budget pick the active currency from the phase (USD outside Japan/Korea); conversion table presets JPY and KRW; remove every old currency code and symbol.
- [ ] **Step 4: Run** tests → PASS; `grep -rnE "THB|VND|EUR|AED|IDR|฿|₫" src` → no matches.
- [ ] **Step 5: Commit** `git commit -am "feat: JPY/KRW currency and KK spend categories"`

---

### Task 6: Weather per city and rain detection

**Files:**
- Modify: `src/hooks/useWeather.js`
- Create: `src/hooks/rain.js`
- Test: `src/tests/rain.test.js`, `src/tests/useWeather.test.js`

**Interfaces:** Consumes `phase.weather` from `PHASES`. Produces:
- `isRainSoon({ current, forecast }, now: Date) -> boolean` in `rain.js`: true if `current.weather[0].main` ∈ {Rain, Drizzle, Thunderstorm}, or any 3-hour slot in `forecast.list` with `dt` within the next 12 h has `pop >= 0.5`
- `useWeather(phase: Phase) -> null | { temp, feels, desc, city, rainSoon }`: fetches `/data/2.5/weather` and `/data/2.5/forecast` (units metric) for `phase.weather`; returns null when `phase.weather` is null, the key is missing, or a fetch fails. Cache key `kk-weather-cache-<phase.key>`, 60 min TTL.

- [ ] **Step 1: Write the failing tests** (`rain.test.js`):

```js
const now = new Date('2027-06-04T09:00:00+09:00'); const t = h => Math.floor(now / 1000) + h * 3600
it('rain now', () => expect(isRainSoon({ current: { weather: [{ main: 'Rain' }] }, forecast: { list: [] } }, now)).toBe(true))
it('likely rain within 12h', () => expect(isRainSoon({ current: { weather: [{ main: 'Clouds' }] }, forecast: { list: [{ dt: t(6), pop: 0.6 }] } }, now)).toBe(true))
it('ignores rain after 12h', () => expect(isRainSoon({ current: { weather: [{ main: 'Clear' }] }, forecast: { list: [{ dt: t(15), pop: 0.9 }] } }, now)).toBe(false))
it('handles missing data', () => expect(isRainSoon({}, now)).toBe(false))
```

and (`useWeather.test.js`): with `VITE_WEATHER_KEY` unset (`vi.stubEnv('VITE_WEATHER_KEY', '')`), `renderHook(() => useWeather(PHASES.find(p => p.key === 'tokyo')))` returns `null` and `fetch` is never called.

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `git commit -am "feat: per-city weather with rain-soon detection"`

---

### Task 7: Critical reference from bookings

**Files:**
- Rewrite: `src/hooks/useCriticalRef.js`
- Modify: `src/components/FloatingTodayCard.jsx` (render nothing for the ref row when null)
- Test: `src/tests/useCriticalRef.test.js` (replace contents)

**Interfaces:** Produces `getCriticalRef(bookings: Booking[], now: Date, today: 'YYYY-MM-DD') -> { label: string, value: string } | null` and `useCriticalRef()` (uses store bookings + `useTripNow()`). Rule: among bookings with a non-empty `reference` whose `contextWindow` covers `now`, pick the one with the latest `contextWindow.start`; else the `type: 'hotel'` booking with a non-empty reference whose `date.start <= today < date.end`; else null. Label = booking `title`.

- [ ] **Step 1: Write the failing tests:**

```js
const now = new Date('2027-06-03T10:00:00+09:00')
const hotel = { id: 'h', type: 'hotel', title: 'Hakone ryokan', reference: 'R1', date: { start: '2027-06-03', end: '2027-06-04' }, contextWindow: { start: '2027-06-03T12:00:00+09:00', end: '2027-06-04T11:00:00+09:00' } }
const train = { id: 't', type: 'transport', title: 'Romancecar', reference: 'RC9', contextWindow: { start: '2027-06-03T08:00:00+09:00', end: '2027-06-03T12:00:00+09:00' } }
it('prefers the booking active now', () => expect(getCriticalRef([hotel, train], now, '2027-06-03')).toEqual({ label: 'Romancecar', value: 'RC9' }))
it('falls back to tonight’s hotel', () => expect(getCriticalRef([hotel], now, '2027-06-03')).toEqual({ label: 'Hakone ryokan', value: 'R1' }))
it('skips bookings without a reference', () => expect(getCriticalRef([{ ...train, reference: '' }, { ...hotel, reference: null }], now, '2027-06-03')).toBeNull())
it('handles no bookings', () => expect(getCriticalRef([], now, '2027-06-03')).toBeNull())
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `git commit -am "feat: critical ref derived from bookings"`

---

### Task 8: Today, floating card, Overview and rain plan

**Files:**
- Modify: `src/features/today/Today.jsx`, `src/components/FloatingTodayCard.jsx`, `src/features/overview/Overview.jsx`, `src/components/DayTimeline.jsx`, `src/features/today/DayDetail.jsx`, `src/store/useAppStore.js`
- Create: `src/features/today/RainPlanCard.jsx`
- Test: `src/tests/useAppStore.test.js`, `src/tests/RainPlanCard.test.jsx`

**Interfaces:** Consumes `useTripNow()`, `useWeather()` (`rainSoon`), `TRIP`. Produces:
- Store: persisted `rainDays: { [date: string]: true }` and `toggleRainDay(date: string)`
- `RainPlanCard({ day, rainSoon }: { day: DailyLocation, rainSoon: boolean })`: renders nothing when `day.rainPlan` is absent; when present, shows the plan if `rainSoon` or `rainDays[day.date]`, otherwise shows only an "It's raining" button that toggles `rainDays[day.date]`
- Today: pre-trip countdown targets `TRIP.departure`; on-trip header reads `Day ${dayNum} of ${TRIP.dayCount}`; RainPlanCard sits above the PLAN section. Floating card reads `Day N of 17` on trip and `Japan + Korea 2027` otherwise. Overview header reads "17 DAYS · MAY 27 → JUNE 12" built from `TRIP`. All "today" lookups use `useTripNow().date`, never `toISOString()`.

- [ ] **Step 1: Write the failing tests:**

```js
// useAppStore.test.js
it('toggles a rain day', () => {
  const { result } = renderHook(() => useAppStore())
  act(() => result.current.toggleRainDay('2027-06-04'))
  expect(result.current.rainDays['2027-06-04']).toBe(true)
  act(() => result.current.toggleRainDay('2027-06-04'))
  expect(result.current.rainDays['2027-06-04']).toBeUndefined()
})
// RainPlanCard.test.jsx
const day = { date: '2027-06-04', rainPlan: 'Namba Parks and Shinsaibashi arcade' }
it('shows the plan when rain is coming', () => { render(<RainPlanCard day={day} rainSoon />); expect(screen.getByText(/Namba Parks/)).toBeInTheDocument() })
it('offers the manual switch otherwise', async () => {
  render(<RainPlanCard day={day} rainSoon={false} />)
  expect(screen.queryByText(/Namba Parks/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /it's raining/i }))
  expect(screen.getByText(/Namba Parks/)).toBeInTheDocument()
})
it('renders nothing without a rain plan', () => { const { container } = render(<RainPlanCard day={{ date: '2027-06-08' }} rainSoon />); expect(container).toBeEmptyDOMElement() })
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `grep -rn "toISOString().slice(0, 10)" src` → no matches; `grep -rnE "\b21\b" src/features src/components` → none tied to day counts.
- [ ] **Step 5: Commit** `git commit -am "feat: trip-aware Today/Overview and rain plan card"`

---

### Task 9: KK's day data and map route

Depends on Task 1 (verified facts).

**Files:**
- Rewrite: `src/data/dailyLocations.js`, `src/data/locations.js` (keep only `ROUTE_COORDS`: city points in route order Tokyo → Hakone → Osaka → Jeju → Seoul, coordinates from `PHASES[].weather`)
- Modify: `src/features/today/DayDetail.jsx` `TYPE_ICON` for the pin types below
- Test: `src/tests/dailyLocations.test.js` (replace contents)

**Interfaces:** Day shape = Om's existing shape plus `load: 0|1|2|3` and optional `rainPlan: string`. Pin `type` ∈ {arrival, departure, accommodation, activity, food, cafe, shopping, beauty, temple, nature, party, transport, rain}. Pins carry `bookingId` where a seed booking exists (ids from Task 10's list). Content comes from the updated `D`/`P` arrays plus `docs/research-notes.md`: each move between areas has its transit step in `blocks`, each pin's `practical` says how to reach it.

- [ ] **Step 1: Write the failing tests:**

```js
it('has 17 consecutive days from May 27 to Jun 12', () => {
  expect(DAILY_LOCATIONS.map(d => d.date)).toEqual(Array.from({ length: 17 }, (_, i) => isoDayPlus('2027-05-27', i)))
  expect(DAILY_LOCATIONS.map(d => d.dayNum)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1))
})
it('uses only real phase keys', () => { for (const d of DAILY_LOCATIONS) expect(PHASES.some(p => p.key === d.phase)).toBe(true) })
it('never overloads a day', () => { for (const d of DAILY_LOCATIONS) expect(d.load).toBeLessThanOrEqual(3) })
it('has a rain plan for every day May 29 – Jun 7', () => {
  for (const d of DAILY_LOCATIONS.filter(d => d.date >= '2027-05-29' && d.date <= '2027-06-07')) expect(d.rainPlan?.length).toBeGreaterThan(10)
})
it('every pin is complete and typed', () => {
  for (const p of DAILY_LOCATIONS.flatMap(d => d.pins)) {
    expect(PIN_TYPES).toContain(p.type); expect(p.practical?.length).toBeGreaterThan(5)
    expect(p.coords[0]).toBeGreaterThan(126); expect(p.coords[0]).toBeLessThan(140.5)
  }
})
it('mentions no shellfish dishes as recommendations', () => {
  const text = JSON.stringify(DAILY_LOCATIONS).toLowerCase()
  for (const w of ['oyster', 'clam', 'mussel', 'shrimp', 'squid']) expect(text).not.toMatch(new RegExp(`try (the )?${w}`))
})
```

(`isoDayPlus` is a 3-line test helper; `PIN_TYPES` is exported from `dailyLocations.js`.)

- [ ] **Step 2: Run** → FAIL. **Step 3: Write the data.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `git commit -am "feat: KK's 17-day itinerary data"`

---

### Task 10: Bookings, todos and packing seeds

Depends on Task 1.

**Files:**
- Rewrite: `src/data/bookings.js` (`BOOKING_SEED`), `src/data/packing.js`, `TODO_SEED` in `src/store/useAppStore.js`
- Modify: `src/features/bookings/BookingsDrawer.jsx` and Today's `BookingCard` to show and edit flight `from`, `to`, `departs`, `arrives` when `type === 'flight'`
- Test: `src/tests/seeds.test.js`

**Interfaces:** Booking shape = Om's existing shape plus optional flight fields `from`, `to` (IATA), `departs`, `arrives` (ISO with offset). Required seed ids (all `status: 'tbd'`, `reference: null`): `flight-bos-tyo`, `flight-kix-cju`, `flight-cju-gmp`, `flight-icn-bos`, `hotel-tokyo`, `ryokan-hakone`, `hotel-osaka`, `hotel-jeju`, `hotel-seoul`, `shibuya-sky`, `romancecar`, `tea-ceremony`, `jeju-taxi-tour`, `clinic-consult`, `head-spa`, `colour-analysis`, `ounail`, `esim`, `insurance`. (If Task 1 changed the route, adjust flight ids to match and update Global Constraints.)

- [ ] **Step 1: Write the failing tests:**

```js
it('seeds every required booking once', () => { const ids = BOOKING_SEED.map(b => b.id); expect(new Set(ids).size).toBe(ids.length); for (const id of REQUIRED) expect(ids).toContain(id) })
it('every context window has offsets and sits in Dec 2026 – Jun 2027', () => {
  for (const b of BOOKING_SEED) for (const k of ['start', 'end']) { expect(b.contextWindow[k]).toMatch(/[+-]\d\d:\d\d$/); const t = new Date(b.contextWindow[k]); expect(t >= new Date('2026-12-01T00:00:00-05:00') && t <= new Date('2027-06-14T00:00:00-04:00')).toBe(true) }
})
it('every pin bookingId resolves', () => { const ids = new Set(BOOKING_SEED.map(b => b.id)); for (const p of DAILY_LOCATIONS.flatMap(d => d.pins)) if (p.bookingId) expect(ids.has(p.bookingId)).toBe(true) })
it('todos are due flights first', () => { const s = [...TODO_SEED].sort((a, b) => a.dueDate.localeCompare(b.dueDate)); expect(s[0].text).toMatch(/flight/i) })
it('packing has no Vipassana or island leftovers', () => expect(JSON.stringify(PACKING)).not.toMatch(/vipassana|white clothes|island/i))
```

(`REQUIRED` is the id list above, inlined in the test; export `TODO_SEED` from the store module.)

- [ ] **Step 2: Run** → FAIL. **Step 3: Write the seeds** using due dates from the spec's todo order (flights 2027-02-28; ryokan and hotels 2027-03-31; tea ceremony, Shibuya Sky, clinic, OUNail, colour analysis 2027-05-01; eSIM, insurance, Visit Japan Web, K-ETA 2027-05-20) and the spec's packing list. Add the flight fields to the drawer and booking card. **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `git commit -am "feat: KK bookings, todos and packing seeds"`

---

### Task 11: Leftover sweep, click-through and handoff

**Files:** any fixes found; `.env` (copied by Om's keys, not committed); `README.md` (rewrite: what the app is, env vars, deploy steps)

- [ ] **Step 1: Sweep:** `grep -rniE "bangkok|hanoi|chiang|khao|phi phi|vipassana|ellen|etihad|airasia|sea-trip|sea trip|SE Asia|2026-0[56]|THB|VND|฿|₫" src index.html vite.config.js` → no matches.
- [ ] **Step 2: Verify:** `npx vitest run && npm run lint && npm run build` → all pass.
- [ ] **Step 3: Click-through** with `npm run dev` in the browser pane at 375×812 and 1280×800: check the pre-trip Today view (countdown to May 27, 5 PM), then open each of the 17 days from Overview and confirm the map camera, pins, rain plan text and booking cards render with no console errors. On-trip states are covered by the Task 3 and Task 8 tests, not by changing the clock.
- [ ] **Step 4: Create** `.env` by copying the three keys from `sea-trip/.env` (Om's own keys, already on this machine); confirm `.env` is git-ignored.
- [ ] **Step 5: GitHub:** `gh repo create kk-trip-2027 --private --source . --push`. Report the repo URL to Om with the Vercel steps: import repo, framework Vite, add `VITE_MAPBOX_TOKEN`, `VITE_WEATHER_KEY`, `VITE_EXCHANGE_KEY`, deploy, add the new URL to the Mapbox token's allowed URLs if it's restricted.
- [ ] **Step 6: Commit** `git commit -am "chore: README and final sweep" && git push`
