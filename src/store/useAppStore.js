import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BOOKING_SEED } from '../data/bookings'

// Default todos seeded on first run. Open items only — completed/booked items removed
// as state advances. After first run the array is fully user-owned via CRUD actions.
const TODO_SEED = [
  { id: 'nuremberg-fra-train', text: 'Book Nuremberg → FRA train May 13 (~5 PM, bahn.de, ~€30-60)', category: 'booking', urgent: true, dueDate: '2026-05-10' },
  { id: 'bangkok-hostel-may31', text: 'Book Bangkok hostel May 31 - June 2 (2 nights, Sukhumvit/BTS area, $20-40)', category: 'booking', urgent: true, dueDate: '2026-05-10' },
  { id: 'modify-stamps', text: 'Modify Stamps Backpackers booking from 2 nights to 1 night (Hostelworld)', category: 'booking', urgent: true, dueDate: '2026-05-10' },
  { id: 'sak-yant-bangphra', text: 'Confirm Sak Yant Bang Phra June 1 (awaiting reply from sakyantbangphra.com, walk-in fallback)', category: 'booking', urgent: false, dueDate: '2026-05-15' },
]

function migrateTodos(persisted) {
  if (Array.isArray(persisted)) return persisted
  // Old shape: { id: boolean }. Convert to seeded array preserving any toggled state.
  const checked = persisted && typeof persisted === 'object' ? persisted : {}
  return TODO_SEED.map((t, i) => ({
    id: crypto.randomUUID(),
    text: t.text,
    category: t.category,
    urgent: t.urgent,
    dueDate: t.dueDate ?? null,
    completed: !!checked[`t${i + 1}`],
    sort: i,
    createdAt: new Date().toISOString(),
  }))
}

// v2 → v3: merge new seed (urgency/dueDate fields) into existing persisted todos by text match.
// Preserves user-added todos and `completed` state. Adds any seed entries the user doesn't have.
function backfillDueDates(persisted) {
  const arr = Array.isArray(persisted) ? persisted : []
  const seedByText = new Map(TODO_SEED.map(t => [t.text, t]))
  const seenSeedTexts = new Set()
  const updated = arr.map(todo => {
    const seed = seedByText.get(todo.text)
    if (!seed) return todo
    seenSeedTexts.add(todo.text)
    return {
      ...todo,
      urgent: seed.urgent,
      dueDate: seed.dueDate ?? todo.dueDate ?? null,
      category: seed.category,
    }
  })
  // Append any new seed entries the user doesn't have yet.
  const additions = TODO_SEED
    .filter(t => !seenSeedTexts.has(t.text))
    .map((t, i) => ({
      id: crypto.randomUUID(),
      text: t.text, category: t.category, urgent: t.urgent,
      dueDate: t.dueDate ?? null, completed: false,
      sort: updated.length + i,
      createdAt: new Date().toISOString(),
    }))
  return [...updated, ...additions]
}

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
function mergeBookings(persisted) {
  const persistedArr = Array.isArray(persisted) ? persisted : []
  const persistedById = new Map(persistedArr.map(b => [b.id, b]))
  const merged = BOOKING_SEED.map(b => persistedById.get(b.id) || b)
  // Append user-added bookings (ids not in seed).
  const seedIds = new Set(BOOKING_SEED.map(b => b.id))
  for (const b of persistedArr) {
    if (!seedIds.has(b.id)) merged.push(b)
  }
  return merged
}

export const useAppStore = create(
  persist(
    (set) => ({
      // Persisted ──────────────────────────────────────────────────
      todos: [],
      packing: {},
      budget: [],
      journal: [],
      bookings: mergeBookings([]),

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
          bookings: s.bookings.map(b => (b.id === id ? { ...b, ...patch, details: { ...b.details, ...(patch.details || {}) } } : b)),
        })),

      deleteBooking: (id) =>
        set((s) => ({ bookings: s.bookings.filter(b => b.id !== id) })),

      // Packing (legacy, keep) ───────────────────────
      togglePack: (id) =>
        set((s) => ({ packing: { ...s.packing, [id]: !s.packing[id] } })),

      // Budget ───────────────────────────────────────
      addSpend: ({ amount, category, note, currency }) =>
        set((s) => ({
          budget: [...s.budget, {
            id: crypto.randomUUID(),
            date: new Date().toISOString().slice(0, 10),
            amount, category, note: note || '', currency: currency || 'USD',
          }],
        })),

      // Journal ──────────────────────────────────────
      addJournal: ({ emoji, text }) =>
        set((s) => ({
          journal: [...s.journal, {
            id: crypto.randomUUID(),
            date: new Date().toISOString().slice(0, 10),
            emoji: emoji || '', text,
          }],
        })),

      // Session state (not persisted) ─────────────────────────────
      selectedDay: null,
      drawerOpen: false,
      activePanel: 'today',
      bookingsDrawerOpen: false,

      setSelectedDay: (date) => set({ selectedDay: date }),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      setActivePanel: (panel) => set({ activePanel: panel, drawerOpen: true }),
      setBookingsDrawerOpen: (open) => set({ bookingsDrawerOpen: open }),
    }),
    {
      name: 'sea-trip-2026',
      version: 6,
      migrate: (state, fromVersion) => {
        if (!state) return state
        if (fromVersion < 2) {
          state.todos = migrateTodos(state.todos)
          state.bookings = mergeBookings(state.bookings)
        }
        if (fromVersion < 3) {
          state.todos = backfillDueDates(state.todos)
        }
        if (fromVersion < 6) {
          // State as of May 9 evening — Vipassana corrected to May 22-31, ENP cancelled,
          // Stamps reduced to 1 night. Wipe & re-seed todos + bookings with open-only seed.
          // Preserves user-added entries (id not in seed) and todo completed state.
          const seedTodoIds = new Set(TODO_SEED.map(t => t.id))
          const userAdditionsT = (state.todos || []).filter(t => t.id && !seedTodoIds.has(t.id))
          state.todos = [...seedTodos(), ...userAdditionsT]
          const seedBookingIds = new Set(BOOKING_SEED.map(b => b.id))
          const userBookings = (state.bookings || []).filter(b => b.id && !seedBookingIds.has(b.id))
          state.bookings = [...BOOKING_SEED, ...userBookings]
        }
        return state
      },
      partialize: (s) => ({
        todos: s.todos,
        packing: s.packing,
        budget: s.budget,
        journal: s.journal,
        bookings: s.bookings,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        if (!Array.isArray(state.todos) || state.todos.length === 0) {
          state.todos = seedTodos()
        }
        state.bookings = mergeBookings(state.bookings)
      },
    }
  )
)
