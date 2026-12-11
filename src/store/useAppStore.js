import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BOOKING_SEED } from '../data/bookings'
import { TODO_SEED } from '../data/todos'
import { localDateAt } from '../data/trip'
import { applyPlanUpdates, RETIRED_BOOKING_IDS, ALL_PLAN_UPDATE_IDS } from '../data/planUpdates'

// Default todos seeded on first run. Open items only — completed/booked items removed
// as state advances. After first run the array is fully user-owned via CRUD actions.
export { TODO_SEED }

function seedTodos() {
  return TODO_SEED.map((t, i) => ({
    id: t.id || crypto.randomUUID(),
    text: t.text,
    category: t.category,
    urgent: t.urgent,
    dueDate: t.dueDate ?? null,
    completed: false,
    sort: i,
    createdAt: new Date().toISOString(),
  }))
}

// Merge seed bookings with persisted user edits/additions (user wins by id).
// Merge seed bookings with persisted ones: her edited seeds win by id, unedited seeds always come
// from the current BOOKING_SEED (so seed fixes reach her), deleted seeds stay deleted, and her own
// bookings are appended.
// What a brand-new install starts with (the sync uses it as a new device's starting point).
export function starterState() {
  return { todos: seedTodos(), packing: {}, budget: [], journal: [], bookings: mergeBookings([]), deletedSeedIds: [], rainDays: {}, appliedPlanUpdates: ALL_PLAN_UPDATE_IDS }
}

export function mergeBookings(persisted, deletedSeedIds = []) {
  const persistedArr = Array.isArray(persisted) ? persisted.filter(Boolean) : []
  const deleted = new Set(Array.isArray(deletedSeedIds) ? deletedSeedIds : [])
  const persistedById = new Map(persistedArr.map(b => [b.id, b]))
  const merged = BOOKING_SEED
    .filter(b => !deleted.has(b.id))
    .map(b => { const p = persistedById.get(b.id); return p && p.edited ? p : b })
  const seedIds = new Set(BOOKING_SEED.map(b => b.id))
  for (const b of persistedArr) {
    // A seed booking removed from the plan stays only if she edited it (she may have booked it).
    if (seedIds.has(b.id) || (RETIRED_BOOKING_IDS.has(b.id) && !b.edited)) continue
    merged.push(b)
  }
  return merged
}

export const useAppStore = create(
  persist(
    (set) => ({
      // Persisted ──────────────────────────────────────────────────
      todos: seedTodos(),
      packing: {},
      budget: [],
      journal: [],
      bookings: mergeBookings([]),
      deletedSeedIds: [],
      appliedPlanUpdates: ALL_PLAN_UPDATE_IDS,
      rainDays: {},
      themeMode: 'auto',
      setThemeMode: (themeMode) => set({ themeMode }),

      // Rain plan: manual "It's raining" switch per trip date
      toggleRainDay: (date) =>
        set((s) => {
          const next = { ...(s.rainDays || {}) }
          if (next[date]) delete next[date]
          else next[date] = true
          return { rainDays: next }
        }),

      // Todos ────────────────────────────────────────
      addTodo: ({ text, category, urgent, dueDate } = {}) =>
        set((s) => ({
          todos: [
            {
              id: crypto.randomUUID(),
              text: text || 'New todo',
              category: category || 'other',
              urgent: !!urgent,
              dueDate: dueDate || null,
              completed: false,
              sort: -1,                      // floats to top
              createdAt: new Date().toISOString(),
            },
            ...s.todos.map(t => ({ ...t, sort: t.sort + 1 })),
          ],
        })),

      updateTodo: (id, patch) =>
        set((s) => ({
          todos: s.todos.map(t => (t.id === id ? { ...t, ...patch } : t)),
        })),

      toggleTodo: (id) =>
        set((s) => ({
          todos: s.todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),

      deleteTodo: (id) =>
        set((s) => ({ todos: s.todos.filter(t => t.id !== id) })),

      reorderTodos: (orderedIds) =>
        set((s) => {
          const indexById = new Map(orderedIds.map((id, i) => [id, i]))
          return {
            todos: [...s.todos].sort((a, b) => {
              const ai = indexById.has(a.id) ? indexById.get(a.id) : 9999
              const bi = indexById.has(b.id) ? indexById.get(b.id) : 9999
              return ai - bi
            }).map((t, i) => ({ ...t, sort: i })),
          }
        }),

      resetTodosToSeed: () => set({ todos: seedTodos() }),

      // Bookings ─────────────────────────────────────
      addBooking: (booking) =>
        set((s) => ({
          bookings: [{ id: crypto.randomUUID(), status: 'tbd', details: {}, ...booking }, ...s.bookings],
        })),

      updateBooking: (id, patch) =>
        set((s) => ({
          bookings: s.bookings.map(b => (b.id === id ? { ...b, ...patch, edited: true, details: { ...b.details, ...(patch.details || {}) } } : b)),
        })),

      deleteBooking: (id) =>
        set((s) => ({
          bookings: s.bookings.filter(b => b.id !== id),
          deletedSeedIds: BOOKING_SEED.some(b => b.id === id)
            ? [...new Set([...(s.deletedSeedIds || []), id])]
            : (s.deletedSeedIds || []),
        })),

      // Packing (legacy, keep) ───────────────────────
      togglePack: (id) =>
        set((s) => ({ packing: { ...s.packing, [id]: !s.packing[id] } })),

      // Budget ───────────────────────────────────────
      addSpend: ({ amount, category, note, currency }) =>
        set((s) => ({
          budget: [...s.budget, {
            id: crypto.randomUUID(),
            date: localDateAt(new Date(), s.bookings),
            amount, category, note: note || '', currency: currency || 'USD',
          }],
        })),

      // Journal ──────────────────────────────────────
      addJournal: ({ emoji, text }) =>
        set((s) => ({
          journal: [...s.journal, {
            id: crypto.randomUUID(),
            date: localDateAt(new Date(), s.bookings),
            emoji: emoji || '', text,
          }],
        })),

      // Session state (not persisted) ─────────────────────────────
      selectedDay: null,
      drawerOpen: false,
      activePanel: 'today',
      bookingsDrawerOpen: false,

      setSelectedDay: (date) => set({ selectedDay: date }),
      // Zoom the map back out to all five cities (not saved between visits).
      tripViewNonce: 0,
      // Open a day from the map; the nonce makes the map fly there even if that day is already open.
      dayViewNonce: 0,
      openDay: (date) => set((st) => ({ selectedDay: date, activePanel: 'today', drawerOpen: true, dayViewNonce: st.dayViewNonce + 1 })),
      showWholeTrip: () => set((st) => ({ selectedDay: null, drawerOpen: false, tripViewNonce: st.tripViewNonce + 1 })),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      setActivePanel: (panel) => set({ activePanel: panel, drawerOpen: true }),
      setBookingsDrawerOpen: (open) => set({ bookingsDrawerOpen: open }),
    }),
    {
      name: 'kk-trip-2027',
      version: 1,
      partialize: (s) => ({
        todos: s.todos,
        packing: s.packing,
        budget: s.budget,
        journal: s.journal,
        bookings: s.bookings,
        rainDays: s.rainDays,
        themeMode: s.themeMode,
        deletedSeedIds: s.deletedSeedIds,
        appliedPlanUpdates: s.appliedPlanUpdates,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        if (!Array.isArray(state.todos)) {
          state.todos = seedTodos()
          state.appliedPlanUpdates = ALL_PLAN_UPDATE_IDS
        }
        const { todos, applied } = applyPlanUpdates(state.todos, Array.isArray(state.appliedPlanUpdates) ? state.appliedPlanUpdates : [])
        state.todos = todos
        state.appliedPlanUpdates = applied
        if (!Array.isArray(state.deletedSeedIds)) state.deletedSeedIds = []
        state.bookings = mergeBookings(state.bookings, state.deletedSeedIds)
        if (!state.rainDays || typeof state.rainDays !== 'object') state.rainDays = {}
        if (!['auto', 'light', 'dark'].includes(state.themeMode)) state.themeMode = 'auto'
      },
    }
  )
)
