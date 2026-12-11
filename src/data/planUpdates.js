// Changes to the seed bookings and to-dos after KK first opened the app. Her phone keeps its own
// copy of the to-do list, so each update is applied there once (see useAppStore's rehydrate).
// Add a new entry for each future plan change; never edit an entry that has shipped.
import { TODO_SEED } from './todos.js'

export const PLAN_UPDATES = [
  {
    id: '2026-12-10-drop-hakone',
    retireBookings: ['ryokan-hakone', 'romancecar', 'tea-ceremony'],
    retireTodos: ['book-ryokan', 'book-tea', 'book-romancecar'],
    addTodos: ['book-chopsticks', 'book-uji-matcha', 'book-shinkansen', 'check-mimurotoji'],
    updateTodos: ['book-hotel-osaka'],
  },
]

export const RETIRED_BOOKING_IDS = new Set(PLAN_UPDATES.flatMap(u => u.retireBookings))
export const ALL_PLAN_UPDATE_IDS = PLAN_UPDATES.map(u => u.id)

// Apply updates not yet in `applied` to her to-dos. Removed to-dos go unless she ticked them off;
// new ones are added once (so deleting one later sticks); changed ones get the new text and due date
// unless already done. Her own to-dos are never touched.
export function applyPlanUpdates(todos, applied = []) {
  let list = Array.isArray(todos) ? [...todos] : []
  const done = new Set(applied)
  for (const u of PLAN_UPDATES) {
    if (done.has(u.id)) continue
    list = list.filter(t => !(u.retireTodos.includes(t.id) && !t.completed))
    list = list.map(t => {
      if (!u.updateTodos.includes(t.id) || t.completed) return t
      const seed = TODO_SEED.find(s => s.id === t.id)
      return seed ? { ...t, text: seed.text, dueDate: seed.dueDate ?? t.dueDate } : t
    })
    const top = list.reduce((m, t) => Math.max(m, t.sort ?? 0), 0)
    u.addTodos.forEach((id, i) => {
      if (list.some(t => t.id === id)) return
      const seed = TODO_SEED.find(s => s.id === id)
      if (!seed) return
      list.push({ id, text: seed.text, category: seed.category, urgent: seed.urgent, dueDate: seed.dueDate ?? null, completed: false, sort: top + i + 1, createdAt: new Date().toISOString() })
    })
    done.add(u.id)
  }
  return { todos: list, applied: [...done] }
}
