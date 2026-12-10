import { describe, it, expect } from 'vitest'
import { getCriticalRef } from '../hooks/useCriticalRef'

describe('getCriticalRef', () => {
  it('returns hotel ref before departure', () => {
    expect(getCriticalRef('2026-05-01').value).toBe('BB26040820581707')
  })
  it('returns Etihad ref on flight to Bangkok day', () => {
    expect(getCriticalRef('2026-05-13').label).toBe('Etihad')
    expect(getCriticalRef('2026-05-13').value).toBe('7CUC95')
  })
  it('returns taxi WhatsApp during Chiang Mai entry day', () => {
    expect(getCriticalRef('2026-05-23').value).toBe('+66 897010291')
  })
  it('returns retreat phone during Vipassana', () => {
    expect(getCriticalRef('2026-05-26').value).toBe('+66 933 181662')
  })
  it('returns Etihad for return flight day', () => {
    expect(getCriticalRef('2026-06-02').label).toBe('Etihad return')
  })
})
