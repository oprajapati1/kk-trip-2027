import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTheme } from '../theme/useTheme'
import { themeFor } from '../theme/tokens'
import { PHASES } from '../data/trip'
import { useAppStore } from '../store/useAppStore'

vi.mock('../hooks/useCurrentPhase', () => ({ useCurrentPhase: () => 'seoul' }))

function mockSystemDark(dark) {
  window.matchMedia = vi.fn().mockImplementation(q => ({
    matches: dark && q.includes('dark'), media: q,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }))
}

describe('themeFor', () => {
  it('light mode uses the soft cream palette', () => {
    const t = themeFor('tokyo', 'light')
    expect(t).toMatchObject({ mode: 'light', background: '#F3EEE8', card: '#FBF8F4', text: '#3E2A31', muted: '#6E5A60', chipBg: '#EDE4DC', tipBg: '#F2E9DD', primary: '#9B4F66', mapStyle: 'mapbox://styles/mapbox/light-v11' })
  })
  it('dark mode uses the deep plum palette', () => {
    const t = themeFor('tokyo', 'dark')
    expect(t).toMatchObject({ mode: 'dark', background: '#221C21', card: '#2E262C', text: '#F1E7EA', muted: '#B3A3A8', tipText: '#E8CFA6', primary: '#E3A6B8', mapStyle: 'mapbox://styles/mapbox/dark-v11' })
  })
  it('keeps each city colour as cityColor', () => {
    for (const p of PHASES) expect(themeFor(p.key, 'light').cityColor).toBe(p.color)
  })
  it('gives every stop type an icon colour in both modes', () => {
    for (const mode of ['light', 'dark']) {
      const c = themeFor('tokyo', mode).typeColor('temple')
      expect(c.bg).toMatch(/^#/); expect(c.fg).toMatch(/^#/)
      expect(themeFor('tokyo', mode).typeColor('nope')).toEqual(themeFor('tokyo', mode).typeColor('activity'))
    }
  })
})

describe('useTheme', () => {
  beforeEach(() => useAppStore.setState({ themeMode: 'auto' }))
  it('follows the phone setting on auto', () => {
    mockSystemDark(true)
    expect(renderHook(() => useTheme()).result.current.mode).toBe('dark')
    mockSystemDark(false)
    expect(renderHook(() => useTheme()).result.current.mode).toBe('light')
  })
  it('a chosen mode overrides the phone', () => {
    mockSystemDark(true)
    const { result } = renderHook(() => useTheme())
    act(() => useAppStore.getState().setThemeMode('light'))
    expect(result.current.mode).toBe('light')
    expect(result.current.phase).toBe('seoul')
    expect(result.current.navItems).toEqual(['today', 'overview', 'checklist', 'budget', 'journal'])
  })
})
