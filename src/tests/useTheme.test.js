import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTheme } from '../theme/useTheme'
import { PHASE_TOKENS } from '../theme/tokens'
import { PHASES } from '../data/trip'

vi.mock('../hooks/useCurrentPhase', () => ({ useCurrentPhase: () => 'seoul' }))

describe('PHASE_TOKENS', () => {
  it('has tokens for every phase', () => {
    for (const p of PHASES) expect(PHASE_TOKENS[p.key]?.primary).toBe(p.color)
  })
  it('has no vipassana tokens', () => expect(PHASE_TOKENS.vipassana).toBeUndefined())
})
describe('useTheme', () => {
  it('returns the current phase tokens', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.phase).toBe('seoul')
    expect(result.current.primary).toBe('#d4537e')
    expect(result.current.navItems).toEqual(['today', 'overview', 'checklist', 'budget', 'journal'])
  })
})
