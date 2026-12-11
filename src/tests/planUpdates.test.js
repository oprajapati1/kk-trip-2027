import { describe, it, expect } from 'vitest'
import { applyPlanUpdates, PLAN_UPDATES, RETIRED_BOOKING_IDS } from '../data/planUpdates'
import { mergeBookings } from '../store/useAppStore'
import { TODO_SEED } from '../data/todos'
import { BOOKING_SEED } from '../data/bookings'

const todo = (id, extra = {}) => ({ id, text: id, completed: false, sort: 0, ...extra })
const ID = '2026-12-10-drop-hakone'

describe('applyPlanUpdates (to-dos already on her phone)', () => {
  const before = [todo('book-ryokan'), todo('book-tea', { completed: true }), todo('book-romancecar'), todo('book-hotel-osaka', { text: 'Book Osaka hotel in Namba (Jun 4–6)' }), todo('mine', { text: 'My own' })]
  const { todos, applied } = applyPlanUpdates(before, [])

  it('removes to-dos for things no longer in the plan', () => {
    expect(todos.map(t => t.id)).not.toContain('book-ryokan')
    expect(todos.map(t => t.id)).not.toContain('book-romancecar')
  })
  it('keeps a removed to-do she already ticked off', () => expect(todos.find(t => t.id === 'book-tea')?.completed).toBe(true))
  it('adds the new to-dos once', () => {
    for (const id of ['book-shinkansen', 'book-chopsticks', 'book-uji-matcha', 'check-mimurotoji']) {
      expect(todos.filter(t => t.id === id)).toHaveLength(1)
      expect(todos.find(t => t.id === id).text).toBe(TODO_SEED.find(t => t.id === id).text)
    }
  })
  it('updates changed to-do text', () => expect(todos.find(t => t.id === 'book-hotel-osaka').text).toMatch(/Jun 3/))
  it('leaves her own to-dos alone', () => expect(todos.find(t => t.id === 'mine').text).toBe('My own'))
  it('records the update so it runs only once', () => {
    expect(applied).toContain(ID)
    const again = applyPlanUpdates(todos.filter(t => t.id !== 'book-shinkansen'), applied)
    expect(again.todos.map(t => t.id)).not.toContain('book-shinkansen')
  })
  it('every new to-do exists in the seed', () => {
    for (const u of PLAN_UPDATES) for (const id of u.addTodos) expect(TODO_SEED.some(t => t.id === id)).toBe(true)
  })
})

describe('mergeBookings with retired seed bookings', () => {
  it('drops a removed booking she never touched', () => {
    const old = [...BOOKING_SEED, { id: 'romancecar', type: 'transport', title: 'Romancecar Shinjuku → Hakone' }]
    expect(mergeBookings(old, []).map(b => b.id)).not.toContain('romancecar')
  })
  it('keeps a removed booking she edited (she may have booked it)', () => {
    const old = [...BOOKING_SEED, { id: 'ryokan-hakone', type: 'hotel', title: 'Hakone ryokan', reference: 'R1', edited: true }]
    expect(mergeBookings(old, []).find(b => b.id === 'ryokan-hakone')?.reference).toBe('R1')
  })
  it('retired ids are no longer seeds', () => {
    for (const id of RETIRED_BOOKING_IDS) expect(BOOKING_SEED.some(b => b.id === id)).toBe(false)
  })
})
