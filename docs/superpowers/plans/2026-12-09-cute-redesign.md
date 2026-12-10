# Cute redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Restyle the KK app to the approved muted pastel light/dark look, keep all detail, add Maps buttons.
**Architecture:** Mode-aware tokens in `src/theme/tokens.js` resolved by `useTheme()`; shared `StopCard`; `mapsLinks()` helper.
**Tech Stack:** React 19, Zustand, Vitest, @tabler/icons-react.
**Spec:** docs/superpowers/specs/2026-12-09-cute-redesign-design.md

## Global Constraints
- Branch `cute-redesign` only; never edit `sea-trip`. Commits end with the Co-Authored-By trailer.
- No text under 12px; no monospace; sentence case labels.
- Every pin field (note, hours, cost, practical, tips) still renders.

## Review Focus
- Mode switch while the map is open (style reload must re-add pins).
- Pins without coords or with empty fields (no empty chips).
- Korea vs Japan maps links (Naver only for jeju/seoul).
- Contrast of muted text in both modes.
- Persisted store from the old version (no `themeMode`) loads without crashing.

### Task 1: Mode-aware theme
Files: `src/theme/tokens.js`, `src/theme/useTheme.js`, `src/store/useAppStore.js`, `src/tests/useTheme.test.js`
- Produces: `themeFor(phaseKey, mode)`, store `themeMode` ('auto'|'light'|'dark') + `setThemeMode`, `useTheme()` → `{ phase, mode, primary, cityColor, background, card, surface, border, text, body, muted, chipBg, chipText, tipBg, tipText, typeColor(type) → {bg, fg}, mapStyle, glassBackground, navItems, animations }`.
- [ ] Tests: light tokens = spec hexes; dark ditto; `cityColor` = PHASES colour; `mapStyle` light-v11/dark-v11; auto follows `matchMedia`; store default 'auto', setter persists.
- [ ] Implement, run `npx vitest run`, commit.

### Task 2: Maps links
Files: `src/data/mapsLinks.js`, `src/tests/mapsLinks.test.js`
- Produces: `mapsLinks(pin, phaseKey) → [{ label, url }]`.
- [ ] Tests: Tokyo pin → one Google "Directions" link with `destination=35.658,139.7016&travelmode=transit`; Seoul pin → Google + "Naver Map" with encoded name; pin without coords → [].
- [ ] Implement, run, commit.

### Task 3: StopCard + day screens
Files: `src/components/StopCard.jsx`, `DayDetail.jsx`, `Today.jsx`, `PinSheet.jsx`, `src/tests/StopCard.test.jsx`
- [ ] Tests: renders name, note, hours chip, cost chip, practical, tip, Directions link (href, target _blank); omits chips for null fields.
- [ ] Implement; use it in all three places; plan blocks get sun/sun-high/moon icons and full text.
- [ ] Run, commit.

### Task 4: App-wide sweep
Files: index.html (Nunito), index.css, BottomNav, FloatingTodayCard (sun/moon toggle), MapPane (mode style + coloured pins), Overview, DayTimeline, Checklist, Budget, Journal, BookingsDrawer, CurrencyWidget, ConversionTable, RainPlanCard.
- [ ] Replace monospace/uppercase/tiny sizes, hard-coded dark rgba with tokens; tab labels Today/Trip/To-do/Money/Journal; "Show on Today from/until".
- [ ] `npx vitest run`, `npm run lint`, `npm run build`; click through both modes at 375×812; commit.
