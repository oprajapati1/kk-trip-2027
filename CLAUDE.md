# KK's trip app: notes for Claude Code

A trip PWA for Om's friend KK (26, solo, Japan + Korea, May 27 – Jun 12, 2027). Live at kk-trip-2027.vercel.app; pushing `main` deploys. Never edit the sibling `../sea-trip` app.

## Handoffs from KK's Claude project
KK plans in a Claude project on claude.ai whose files live in `../japan-korea/claude-project/`. When Om pastes a "Trip app handoff" (format: `../japan-korea/claude-project/06-change-handoff.md`):

1. **Read the whole handoff first.** Route changes (city order, nights, flights) ripple through `src/data/trip.js` PHASES starts, `BOOKING_SEED`, `TODO_SEED`, day numbers and `TRIP.dayCount`. Confirm them with Om before coding.
2. **Make the changes in the data files:**

   | Change | File |
   |---|---|
   | Days, stops, rain plans | `src/data/dailyLocations.js` (use the `pin()` helper; coords are `[lon, lat]`) |
   | Bookings | `src/data/bookings.js` `BOOKING_SEED` |
   | To-dos | `src/data/todos.js` |
   | Packing | `src/data/packing.js` |

   Keep each day at most `load: 3`. Look up addresses, hours and prices the handoff marks "unknown". Anything you can't verify gets "(check before going)".
3. **Reach her phone.** Her phone keeps its own copy of to-dos and bookings, so seed edits alone don't reach it. When you remove or add seed to-dos or bookings, add a new entry to `PLAN_UPDATES` in `src/data/planUpdates.js` (it runs once on her phone: removed to-dos go unless ticked off, new ones are added, retired bookings go unless she edited them). Never edit an entry that has shipped.
3b. **Don't overwrite her edits.** Seed changes only reach bookings she hasn't edited in the app (`mergeBookings`: edited seeds win, deleted seeds stay deleted). If the handoff says she already updated a booking in the app, leave its seed alone, or tell Om what she should change by hand.
4. **Check it.** Run `npx vitest run`, `npm run lint` and `npm run build`, then click through the changed days at 375×812.
5. **Ship it.** Commit with the Co-Authored-By trailer, then push `main` (this deploys).
6. **Re-export her project files.** Run `npm run export-claude-project`. It rewrites `02-itinerary.md` and `03-bookings-todos-packing.md`. If her preferences changed, edit `01-about-kk.md` by hand.
7. **Tell Om which files changed.** KK replaces those in her project's Context, so the project treats earlier changes as done.

## Sync
KK's data (to-dos, bookings, budget, journal, packing, rain days) syncs through `/api/state` (Vercel function, `api/`) to the free Upstash Redis `kk-trip-sync` connected in Vercel. Devices join with a link `…/#sync=CODE` or by pasting it in the top card. Only codes whose SHA-256 is in `api/_codes.js` can save. Merging is item by item (`src/sync/engine.js`); add any new persisted data key to `SYNC_KEYS`. The link itself is in the git-ignored `sync-link.local`.

## Data rules
- Trip-local dates use `localDateAt` / `dayBounds` from `src/data/trip.js`, never `toISOString` for dates.
- Booking times are ISO with offsets (`airportIso`, `tripLocalIso`).
