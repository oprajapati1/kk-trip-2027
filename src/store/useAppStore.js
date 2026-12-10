import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BOOKING_SEED } from '../data/bookings'
import { localDateAt } from '../data/trip'

// Default todos seeded on first run. Open items only — completed/booked items removed
// as state advances. After first run the array is fully user-owned via CRUD actions.
export const TODO_SEED = [
  // Flights first: book by end of February
  { id: 'book-flight-bos-tyo', text: 'Book flight Boston → Tokyo (Thu May 27, evening)', category: 'booking', urgent: true, dueDate: '2027-02-28' },
  { id: 'book-flight-icn-bos', text: 'Book flight Seoul → Boston (Korean Air KE91, Sat Jun 12, or Sun Jun 13)', category: 'booking', urgent: true, dueDate: '2027-02-28' },
  { id: 'book-flight-kix-cju', text: "Book flight Osaka → Jeju (T'way, Sun Jun 6, 12:00)", category: 'booking', urgent: true, dueDate: '2027-02-28' },
  { id: 'book-flight-cju-gmp', text: 'Book flight Jeju → Seoul Gimpo (Mon Jun 7, afternoon)', category: 'booking', urgent: true, dueDate: '2027-02-28' },
  // Colour analysis books up months ahead
  { id: 'book-colour-analysis', text: 'Book Hybrid Rainbow Studio colour analysis (Thu Jun 10)', category: 'booking', urgent: true, dueDate: '2027-03-15' },
  // Stays
  { id: 'book-ryokan', text: 'Book Hakone ryokan with a private bath (Jun 3, confirm tattoo policy)', category: 'booking', urgent: false, dueDate: '2027-03-31' },
  { id: 'book-hotel-tokyo', text: 'Book Tokyo hotel in Shibuya (5 nights from May 29, or 6 from May 28)', category: 'booking', urgent: false, dueDate: '2027-03-31' },
  { id: 'book-hotel-osaka', text: 'Book Osaka hotel in Namba (Jun 4–6)', category: 'booking', urgent: false, dueDate: '2027-03-31' },
  { id: 'book-hotel-jeju', text: 'Book Jeju hotel near Seongsan (Jun 6)', category: 'booking', urgent: false, dueDate: '2027-03-31' },
  { id: 'book-hotel-seoul', text: 'Book Seoul hotel in Myeongdong (Jun 7–12)', category: 'booking', urgent: false, dueDate: '2027-03-31' },
  // About a month out
  { id: 'book-tea', text: 'Book tea ceremony in Gion (Sat Jun 5, afternoon)', category: 'booking', urgent: false, dueDate: '2027-05-01' },
  { id: 'book-clinic', text: 'Book Daybeau Clinic consultation (Tue Jun 8, morning)', category: 'booking', urgent: false, dueDate: '2027-05-01' },
  { id: 'book-head-spa', text: 'Book Moclock head spa (Tue Jun 8, after the clinic)', category: 'booking', urgent: false, dueDate: '2027-05-01' },
  { id: 'book-ounail', text: 'Book OU Nail on KakaoTalk, ID OUNAIL (Fri Jun 11)', category: 'booking', urgent: false, dueDate: '2027-05-01' },
  { id: 'book-shibuya-sky', text: 'Book Shibuya Sky sunset slot (opens ~11 AM Boston time, 14 days before May 29)', category: 'booking', urgent: true, dueDate: '2027-05-14' },
  // Last two weeks
  { id: 'book-romancecar', text: 'Reserve Romancecar seat Shinjuku → Hakone (Jun 3, ~10 AM)', category: 'booking', urgent: false, dueDate: '2027-05-20' },
  { id: 'book-jeju-driver', text: 'Arrange Jeju taxi or driver for Jun 6–7 (or plan on Kakao T)', category: 'booking', urgent: false, dueDate: '2027-05-20' },
  { id: 'esim', text: 'Buy an eSIM covering Japan and Korea', category: 'gear', urgent: false, dueDate: '2027-05-20' },
  { id: 'insurance', text: 'Buy travel insurance', category: 'admin', urgent: false, dueDate: '2027-05-20' },
  { id: 'visit-japan-web', text: 'Fill in Visit Japan Web (immigration + customs QR codes)', category: 'visa', urgent: false, dueDate: '2027-05-20' },
  { id: 'korea-entry', text: 'Check k-eta.go.kr (US exempt through 2027) and fill in the Korea e-Arrival Card before Jun 6', category: 'visa', urgent: false, dueDate: '2027-05-20' },
]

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
export function mergeBookings(persisted, deletedSeedIds = []) {
  const persistedArr = Array.isArray(persisted) ? persisted.filter(Boolean) : []
  const deleted = new Set(Array.isArray(deletedSeedIds) ? deletedSeedIds : [])
  const persistedById = new Map(persistedArr.map(b => [b.id, b]))
  const merged = BOOKING_SEED
    .filter(b => !deleted.has(b.id))
    .map(b => { const p = persistedById.get(b.id); return p && p.edited ? p : b })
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
      todos: seedTodos(),
      packing: {},
      budget: [],
      journal: [],
      bookings: mergeBookings([]),
      deletedSeedIds: [],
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
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        if (!Array.isArray(state.todos)) {
          state.todos = seedTodos()
        }
        if (!Array.isArray(state.deletedSeedIds)) state.deletedSeedIds = []
        state.bookings = mergeBookings(state.bookings, state.deletedSeedIds)
        if (!state.rainDays || typeof state.rainDays !== 'object') state.rainDays = {}
        if (!['auto', 'light', 'dark'].includes(state.themeMode)) state.themeMode = 'auto'
      },
    }
  )
)
