# KK's Japan + Korea trip app: design

**Date:** 2026-12-09
**Status:** Approved by Om, 2026-12-09
**For:** KK (Om's friend), solo trip, Thu 2027-05-27 → Sat 2027-06-12 (Sun 06-13 return is an option)
**Built by:** Om, from his `sea-trip` app

## Why this exists

KK saw Om's `sea-trip` app and wants the same thing for her trip: every feature, her itinerary. She is a first-time solo traveller in this region (she has been to Tokyo/Osaka/Kyoto before, with others), and her stated worries are logistics: getting between cities and countries, hotels, using transit, getting lost, being lonely, plans falling apart. The app's job is to make each day obvious: what's happening, where to go next, how to get there, which booking to show, and what to do if it rains.

Success looks like: on any day of the trip she opens the app and, in a few seconds, knows what she's doing now, how to get to the next place, and has the right confirmation number in front of her. No day has more than three anchor plans.

## Goals

1. Her own copy of the app with all of Om's current features: map-first layout, Today view, Overview, bookings vault, checklist (todos + packing), spend tracker with currency conversion, journal, PWA/offline.
2. Her 17-day itinerary loaded as the app's data, matching the approved calendar page (`japan-korea/trip-draft.html`, published at https://claude.ai/artifact/NFo7mmqRLPLMBWEbXVMF6g).
3. Rain handling: every Japan day, and the Jeju day, has a nearby indoor plan B, and Today offers it when the forecast says rain.
4. Logistics spelled out: every day that moves between places says exactly how, step by step.
5. Facts that matter (opening days, transit, flights) checked before they go into the data.

## Non-goals

- Making the app reusable for any trip (option B, rejected for now).
- Accounts, a backend, or syncing between her devices. Data stays on her phone, like Om's.
- Booking anything through the app.
- Translation, language features, live transit routing (she uses Google Maps in Japan, Naver Map in Korea; the app links out).

## Anti-goals (fail even if it works)

- Overloaded days. More than three anchor plans in a day, or no downtime.
- Unchecked facts shown as certain. If something wasn't verified, the tip says so.
- Anything that changes or breaks Om's `sea-trip` app or his saved data.
- Leftover pieces of Om's trip showing up in hers (Vipassana, baht, Bangkok, his booking refs).

## Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Copy `sea-trip` into a new project and adapt it for KK | Fastest way to get exactly what she saw. Two codebases to maintain from then on. | **Chosen** by Om |
| B | Rework `sea-trip` so each trip is one settings file, both trips run from one codebase | Reusable for future trips and friends, but much more work now and risks Om's app | Rejected for now |
| C | Grow the published calendar page into her app | Quick, but no Mapbox map, no offline PWA, fewer features. Not "the same app" | Rejected |

## What's already decided

### Trip shape (approved by KK)

| Dates (2027) | Base | Nights |
|---|---|---|
| Thu May 27 → Fri May 28 | Boston → Tokyo (in the air, one stop likely; lands Fri night or Sat) | — |
| Sat May 29 – Wed Jun 2 | Tokyo (Shibuya) | 5 (6 if she lands Fri night) |
| Thu Jun 3 | Hakone (ryokan with private onsen) | 1 |
| Fri Jun 4 – Sat Jun 5 | Osaka (Namba), Kyoto day trip on Sat | 2 |
| Sun Jun 6 | Jeju (fly from Kansai) | 1 |
| Mon Jun 7 – Fri Jun 11 | Seoul (Myeongdong) | 5 |
| Sat Jun 12 | Incheon → Boston direct, lands same day | — |

Day-by-day content (morning/afternoon/evening, stops, things to book) is in `japan-korea/trip-draft.template.html`, in the `D` and `P` arrays. That is the source for the new data files. Her questionnaire answers are in `japan-korea/kk-answers.md` (pace, budget, food limits such as no shellfish or squid, tattoos, worries).

### The app

- **New project:** `/Users/omprajapati/AllRepos/SoutheastAsiaWoo/kk-trip/`, copied from `sea-trip` without `.git`, `node_modules`, `dist` or `.env`, with a fresh git repo. Nothing in `sea-trip` is edited.
- **Separate saved data:** a new persist key (`kk-trip-2027`, version 1, no migrations from Om's versions) and new cache keys for weather and currency, so the two apps never mix if opened in the same browser.
- **One trip file:** a new `src/data/trip.js` holds trip dates and the list of phases, with each phase's city, coordinates, time zone, currency, theme and nav set. Every hook and component that currently has its own phase table (weather, currency, spend, phase calculation, critical ref, Today card, Overview, day detail) reads from it. This fixes a real problem in `sea-trip`, where the weather table uses phase keys (`bangkok`, `islands`, `yogyakarta`) that don't match the phase keys actually in use.
- **Phases:** `pre-trip`, `transit-out`, `tokyo`, `hakone`, `osaka`, `jeju`, `seoul`, `transit-home`, `post-trip`. The Jun 7 Jeju→Seoul day counts as `seoul` (that's where she sleeps), matching the calendar page.
- **"Today" in her time zone:** the current date and phase come from the local date in the phase's time zone (Japan and Korea are both UTC+9; Boston before and after), not from `toISOString()`, which uses UTC and flips the date at the wrong hour. The same applies to the critical-ref and countdown logic.
- **Themes:** one theme per city, using the calendar page colours (Tokyo `#6a4ce2`, Hakone `#2f8f5b`, Osaka `#e8752a`, Jeju `#0f9aa8`, Seoul `#d4537e`, travel `#8a817a`), on the existing dark map style.
- **Vipassana removed completely:** `VipassanaMode`, its overlay and `?bypass` in `App.jsx`, its theme and nav set, `VIPASSANA_START`, `getVipassanaDay` in `PhaseInsert`, and the Vipassana packing items.
- **Critical reference:** `useCriticalRef` stops using hardcoded dates. It shows the most relevant booking reference from the bookings vault for today (the booking whose `contextWindow` covers now; otherwise tonight's hotel), or nothing until she has bookings.
- **Bookings seed:** every flight, hotel and bookable activity from the plan as `status: 'tbd'` entries with titles, dates and `contextWindow`s, no references. She fills them in as she books. Same merge rule as Om's app (her edits win by id).
- **Todos seed:** the "to book" list, with due dates so the urgent ones surface first. Suggested order: flights first (book by about end of Feb 2027), then ryokan and hotels, then the tea ceremony, Shibuya Sky, clinic consultation, OUNail and colour analysis about 3–4 weeks out, then eSIM, insurance, Visit Japan Web and K-ETA check in the last two weeks.
- **Currency:** USD base with JPY and KRW (static fallback rates plus the existing exchange-rate API); conversion table presets in yen and won. Remove EUR, AED, THB, VND, IDR.
- **Weather:** per-phase city coordinates from `trip.js`.
- **Rain plan:** new optional `rainPlan` string on each day in `dailyLocations`, with optional extra pins of `type: 'rain'`. Today shows a "Rain plan" card when the forecast for the current city shows rain, and she can also switch it on by hand ("It's raining"), since the forecast can be wrong.
- **Getting there:** each day's `blocks` text includes the transit step (line, station, rough time, cost) for moves between areas, and each pin's `practical` field says how to reach it. Travel days (Jun 3, 4, 6, 7, 12) get the most detail.
- **Packing list:** rewritten for her: rain jacket and compact umbrella, layers, comfortable walking shoes, tattoo cover stickers, space for shopping (she plans to buy a bag there), plug adapters (Japan type A, Korea type C/F), copies of ID.
- **Spend tracker:** unchanged mechanics, categories adjusted for her (food, transport, shopping, beauty/clinic, activities, stay), with her rough budgets shown as reference: about $100/day day-to-day, $300–700 shopping, $400–800 treatments.
- **Deploy:** its own Vercel project and URL, set up the same way as `sea-trip` (a GitHub repo connected to Vercel; there's no Vercel CLI on this machine). Uses the same three keys as `sea-trip` (Mapbox, OpenWeather, ExchangeRate) from Om's accounts, in a new `.env` for `kk-trip` and the Vercel project settings. Who creates the GitHub repo and Vercel project, and whether the Mapbox token needs her URL added, is set out under Open items (agreed by Om).
- **Tests:** existing tests updated to the new data. New tests for the phase calculation, including late-night time-zone edges, and for the rain-plan switch.

### Research pass (before the day data is final)

Done once, results written to `kk-trip/docs/research-notes.md` with a source for each fact, then entered into the data:

- Flight options and rough prices: Boston → Tokyo on the evening of May 27 (landing time sets night 1); a direct Osaka (KIX) → Jeju flight on Sun Jun 6 (if there isn't one, the order changes to Osaka → Seoul → Jeju → Seoul); Jeju → Gimpo on Jun 7; Incheon → Boston on Jun 12 and 13.
- Opening hours and closed days for every pin on its planned weekday.
- Where her saved places are: OUNail (Hongdae), Hrbrid Rainbow Studio, Moclock, Daybeau Clinic. Move the Seoul days around them if needed.
- Two or three hotel options per city in her range (budget to treat-yourself, her answers say a mix), plus Hakone ryokan with private baths.
- A rain plan B near each Japan day and the Jeju day.
- Entry rules for a US citizen in 2027: Korea K-ETA, Visit Japan Web.
- Typical rainy-season start dates for Tokyo, Osaka and Jeju, for the "Good to know" notes.

Anything that can't be confirmed stays in the data with "(check before going)" in its tip.

**Who and when (Claude's call):** Claude does the research pass with web search, as the first step. App work that doesn't depend on the day data (copy, `trip.js`, Vipassana removal, currency, themes, rain-plan mechanics, dead-code cleanup) runs alongside it. The first deploy waits until the researched data is in.

**When research changes the plan (approved by Om):** changes inside one city, such as swapping two Seoul days around an appointment or replacing a stop that's closed that weekday, are made directly. Changes to the route (city order, nights per city) go back to KK first. If there's no direct KIX→Jeju flight, the fallback is Osaka → Seoul → Jeju → Seoul, and it needs KK's OK. Either way, `japan-korea/trip-draft.html` gets the same edits and is republished, so the calendar page and the app always match.

### Unused sea-trip code (Claude's call, corrected 2026-12-09)

A code survey found these `sea-trip` files are not reachable from the app at all, so KK has never seen them: the Flights view and `FlightCard`, `FlightCountdown`, `TimezoneClocks`, `CurrencyStrip`, `Card`, `SpendSheet`, `Itinerary`, `TripMap`, `LocationSheet`, `AgendaCard`, `WeatherCard`, `PhaseInsert`, `data/flights.js` and `data/todos.js`. They are deleted in `kk-trip` rather than adapted. The earlier plan to rework the flights screens and clocks is dropped. Flight bookings still get optional `from`/`to` airport codes and `departs`/`arrives` fields (ISO with offset): the booking cards show them, and the phase calculation uses the two long-haul `arrives` times (below). Today's pre-trip countdown counts down to the departure instant in `trip.js`.

### Time zones and phase changes (Claude's call)

`trip.js` defines each phase by a start instant (ISO with UTC offset), not by a date. The phase is whichever one started most recently, and "today" is the local date in that phase's time zone. Planned instants:

- `transit-out`: 2027-05-27T17:00-04:00 (leaves work)
- `tokyo`: the booked landing time at Haneda/Narita (placeholder 2027-05-29T00:00+09:00 until booked)
- `hakone`, `osaka`, `jeju`, `seoul`: 00:00 +09:00 on Jun 3, 4, 6 and 7
- `transit-home`: 2027-06-12T00:00+09:00
- `post-trip`: the booked landing time in Boston (placeholder 2027-06-12T21:00-04:00)

Placeholders are replaced by the flight bookings' `arrives` times once entered. Tests cover the instants on each side of every boundary.

## Left to the builder

- Component-level changes, file-by-file edits, and the order of work.
- Exact copy in the UI, icons and theme details beyond the colours above.
- How the rain-plan card looks and where it sits in Today, as long as it shows above the day plan when active.
- Exact due dates for todos, within the order above.
- Whether to keep or drop small `sea-trip` leftovers that don't matter to her (for example the `locations.js` legacy file), as long as nothing of Om's trip shows.

## Open items

- Deploy (agreed by Om): Claude creates a private GitHub repo with `gh` and pushes; Om connects it in Vercel and adds the three env vars, and adds the new URL to the Mapbox token if it's URL-restricted. Not done until Om confirms.

- Return on Sat Jun 12 or Sun Jun 13. Build for Jun 12; the trip file must make adding a day a data change only.
- Night 1 in Tokyo (Fri May 28 or Sat May 29) depends on the flight she books. Same rule: data change only.
