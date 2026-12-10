import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useAppStore } from '../store/useAppStore'
import { BOOKING_SEED } from '../data/bookings'

beforeEach(() => {
  useAppStore.setState({
    todos: [
      { id: 'a', text: 'first',  category: 'admin', urgent: false, dueDate: null, completed: false, sort: 0, createdAt: '' },
      { id: 'b', text: 'second', category: 'gear',  urgent: true,  dueDate: null, completed: false, sort: 1, createdAt: '' },
    ],
    packing: {},
    budget: [],
    journal: [],
    bookings: [...BOOKING_SEED],
  })
})

describe('useAppStore — todos CRUD', () => {
  it('toggles a todo', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.toggleTodo('a'))
    expect(result.current.todos.find(t => t.id === 'a').completed).toBe(true)
    act(() => result.current.toggleTodo('a'))
    expect(result.current.todos.find(t => t.id === 'a').completed).toBe(false)
  })

  it('adds a todo at the top', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.addTodo({ text: 'fresh', category: 'visa', urgent: true }))
    expect(result.current.todos[0].text).toBe('fresh')
    expect(result.current.todos[0].urgent).toBe(true)
    expect(result.current.todos.length).toBe(3)
  })

  it('updates a todo', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.updateTodo('b', { text: 'edited' }))
    expect(result.current.todos.find(t => t.id === 'b').text).toBe('edited')
  })

  it('deletes a todo', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.deleteTodo('a'))
    expect(result.current.todos.length).toBe(1)
    expect(result.current.todos[0].id).toBe('b')
  })

  it('reorders todos', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.reorderTodos(['b', 'a']))
    const sorted = [...result.current.todos].sort((x, y) => x.sort - y.sort)
    expect(sorted[0].id).toBe('b')
    expect(sorted[1].id).toBe('a')
  })
})

describe('useAppStore — bookings CRUD', () => {
  it('adds a booking at the top with generated id', () => {
    const { result } = renderHook(() => useAppStore())
    const before = result.current.bookings.length
    act(() => result.current.addBooking({
      type: 'flight', title: 'Test flight', date: '2027-06-05',
      contextWindow: { start: '2027-06-05T00:00:00+09:00', end: '2027-06-05T23:59:00+09:00' },
    }))
    expect(result.current.bookings.length).toBe(before + 1)
    expect(result.current.bookings[0].title).toBe('Test flight')
    expect(typeof result.current.bookings[0].id).toBe('string')
  })

  it('updates a booking via shallow + details merge', () => {
    const { result } = renderHook(() => useAppStore())
    const id = BOOKING_SEED[0].id
    act(() => result.current.updateBooking(id, { reference: 'NEW-REF', details: { notes: 'updated' } }))
    const updated = result.current.bookings.find(b => b.id === id)
    expect(updated.reference).toBe('NEW-REF')
    expect(updated.details.notes).toBe('updated')
    // Existing details preserved
    expect(updated.details.airline).toBe(BOOKING_SEED[0].details.airline)
  })

  it('deletes a booking', () => {
    const { result } = renderHook(() => useAppStore())
    const id = BOOKING_SEED[0].id
    act(() => result.current.deleteBooking(id))
    expect(result.current.bookings.find(b => b.id === id)).toBeUndefined()
  })
})

describe('useAppStore — other CRUD', () => {
  it('toggles a packing item', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.togglePack('p1'))
    expect(result.current.packing['p1']).toBe(true)
  })

  it('adds a budget entry', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.addSpend({ amount: 5.50, category: 'food', note: 'Ramen', currency: 'JPY' }))
    expect(result.current.budget).toHaveLength(1)
    expect(result.current.budget[0].amount).toBe(5.50)
  })

  it('adds a journal entry', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.addJournal({ emoji: '🌊', text: 'Crystal water.' }))
    expect(result.current.journal).toHaveLength(1)
    expect(result.current.journal[0].emoji).toBe('🌊')
  })
})

describe('useAppStore — persistence', () => {
  it('persists under the kk-trip key at version 1', () => {
    expect(useAppStore.persist.getOptions().name).toBe('kk-trip-2027')
    expect(useAppStore.persist.getOptions().version).toBe(1)
  })
})

describe('useAppStore — rain days', () => {
  it('toggles a rain day', () => {
    useAppStore.setState({ rainDays: {} })
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.toggleRainDay('2027-06-04'))
    expect(result.current.rainDays['2027-06-04']).toBe(true)
    act(() => result.current.toggleRainDay('2027-06-04'))
    expect(result.current.rainDays['2027-06-04']).toBeUndefined()
  })
  it('persists rain days', () => {
    expect(useAppStore.persist.getOptions().partialize({ rainDays: { '2027-06-04': true } }).rainDays).toEqual({ '2027-06-04': true })
  })
})

import { mergeBookings } from '../store/useAppStore'
describe('mergeBookings', () => {
  it('keeps deleted seed bookings deleted', () => {
    const merged = mergeBookings(BOOKING_SEED.filter(b => b.id !== 'jeju-taxi-tour'), ['jeju-taxi-tour'])
    expect(merged.map(b => b.id)).not.toContain('jeju-taxi-tour')
  })
  it('uses the current seed for bookings she never edited', () => {
    const stale = BOOKING_SEED.map(b => b.id === 'hotel-osaka' ? { ...b, details: { notes: 'old' } } : b)
    expect(mergeBookings(stale, []).find(b => b.id === 'hotel-osaka').details.notes).not.toBe('old')
  })
  it('keeps her edits', () => {
    const edited = BOOKING_SEED.map(b => b.id === 'hotel-osaka' ? { ...b, reference: 'ABC', edited: true } : b)
    expect(mergeBookings(edited, []).find(b => b.id === 'hotel-osaka').reference).toBe('ABC')
  })
  it('deleting a seed booking remembers it', () => {
    useAppStore.setState({ bookings: [...BOOKING_SEED], deletedSeedIds: [] })
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.deleteBooking('esim'))
    expect(result.current.deletedSeedIds).toContain('esim')
    act(() => result.current.updateBooking('hotel-osaka', { reference: 'X' }))
    expect(result.current.bookings.find(b => b.id === 'hotel-osaka').edited).toBe(true)
  })
})
