import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTheme } from '../theme/useTheme'

vi.mock('../hooks/useCurrentPhase', () => ({
  useCurrentPhase: () => 'vipassana',
}))

describe('useTheme', () => {
  it('returns vipassana tokens when phase is vipassana', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.primary).toBe('#7C9F88')        // sage
    expect(result.current.animations).toBe(false)
    expect(result.current.navItems).toEqual(['journal'])
  })
})
