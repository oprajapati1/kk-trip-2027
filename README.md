# KK Japan + Korea 2027

A trip companion PWA for KK's solo trip: Tokyo → Hakone → Osaka (+ Kyoto) → Jeju → Seoul, Thu May 27 – Sat Jun 12, 2027. Adapted from Om's `sea-trip` app.

- **Map-first:** pick a day to see its stops; the route line runs Tokyo → Hakone → Osaka → Jeju → Seoul.
- **Today:** countdown before the trip; during it, the day's plan, active bookings, weather, and a rain plan (shown when rain is forecast or when she taps "It's raining").
- **Overview:** all 17 days at a glance.
- **Bookings vault:** seeded with everything to book (`tbd`); she adds confirmation numbers. Filling in a flight's landing time moves the app into Tokyo / home at the right moment.
- **Checklist:** to-book todos with due dates, plus a packing list.
- **Spend:** yen/won/dollar converter and spend log.
- **Journal**, offline support, installable on the home screen.

Dates follow the city she's in (Japan/Korea time on the trip, Boston time before and after), not the phone's clock.

## Data

| File | What |
|---|---|
| `src/data/trip.js` | Dates, phases, time zones, currencies, colours |
| `src/data/dailyLocations.js` | The 17 days: plan, stops, how to get there, rain plans |
| `src/data/bookings.js` | Seed bookings |
| `src/data/packing.js` | Packing list |
| `docs/research-notes.md` | Sources for hours, closed days, flights (checked 2026-12-09) |

## Run

```bash
npm install
npm run dev
```

```bash
npx vitest run
```

## Environment

Create `.env` (git-ignored):

```
VITE_MAPBOX_TOKEN=...
VITE_WEATHER_KEY=...     # OpenWeather
VITE_EXCHANGE_KEY=...    # exchangerate-api.com
```

Without keys the app still works: no map tiles, no live weather (the manual rain switch still works), and static exchange rates.

## Deploy (Vercel)

1. Import this GitHub repo in Vercel (framework preset: Vite).
2. Add the three `VITE_*` variables above in Project Settings → Environment Variables.
3. Deploy.
4. If the Mapbox token is restricted by URL, add the new Vercel URL to its allowed URLs.
