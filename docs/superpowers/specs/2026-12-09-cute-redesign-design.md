# KK app: cute, readable redesign

## Why
KK (26, not very tech-savvy) said the app "looks too technical, too wordy". She wants it cute, with icons,
easy to read, but she does **not** want to lose the detail: every stop's description, hours, price, how to get
there and tip must stay. Less bright than the first pastel mockup. Light and dark mode. Om added: tapping a stop
should open it in a maps app. Om warned this "might be a revert", so it lives on branch `cute-redesign`;
`main` stays deployable as-is.

## Goals
- Muted pastel look (the mockup Om approved, "This is it"): warm cream light mode, deep plum dark mode.
- Light/dark follows the phone; a sun/moon button overrides it and is remembered.
- One friendly rounded font (Nunito), no typewriter/monospace text, no ALL-CAPS labels, nothing under 12px.
- Stop cards: coloured icon by type, name, full description, chips for hours and price, a "getting there" line,
  a tip box, and **Directions** (Google Maps, transit) plus **Naver Map** for Korea stops.
- Plain words: tabs Today, Trip, To-do, Money, Journal; "Show on Today from/until" instead of "surface window".
- Map follows the mode (light-v11 / dark-v11); pins coloured by type.

## Non-goals
- No changes to itinerary content, dates, bookings logic, time zones or stored data.
- No new screens.

## Anti-goals
- Hiding detail behind taps to look "simple" (she explicitly wants the detail).
- Bright/saturated colours.

## Approaches
1. **Restyle through the theme tokens + one shared StopCard (picked, Claude's call).** Every component already
   reads colours from `useTheme()`, so light/dark is a token change; the three places that draw a stop
   (Today, DayDetail, PinSheet) share one new component. Smallest diff, easy to revert (one branch).
2. CSS variables / stylesheet rewrite. Cleaner long-term but touches every inline style twice; bigger revert.
3. UI library (e.g. Chakra). New dependency surface and a rewrite; overkill for a personal trip app.

## Decisions (Claude's calls, approved via the mockup)
- Palette: light bg #F3EEE8, card #FBF8F4, border #E6DCD3, text #3E2A31, body #4F3F44, muted #6E5A60,
  chip #EDE4DC/#5E4A50, tip #F2E9DD/#6B4E2A, accent #9B4F66. Dark bg #221C21, card #2E262C, border #3D3339,
  text #F1E7EA, body #D8CCD0, muted #B3A3A8, chip #3A3036/#D2C3C8, tip #3B3127/#E8CFA6, accent #E3A6B8.
- `primary` becomes the mode accent; the city colour moves to `cityColor` (used for the small city stripe).
- Icons: `@tabler/icons-react` outline icons.
- Maps: Google `maps/dir/?api=1&destination=lat,lon&travelmode=transit`; Naver `map.naver.com/p/search/<name>`
  for jeju/seoul days. Links open in a new tab (on phones the OS hands them to the app).

## Left to the builder
Exact spacing, which icon per type, sweep of the remaining screens (To-do, Money, Journal, Bookings) to the new
font/sizes/wording.
