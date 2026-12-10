import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FloatingTodayCard from '../components/FloatingTodayCard'
import { useAppStore } from '../store/useAppStore'

vi.mock('../hooks/useCurrentPhase', () => ({
  useCurrentPhase: () => 'tokyo',
  useTripNow: () => ({ now: new Date(), phase: null, date: '2026-12-09', dayNum: null }),
}))
vi.mock('../hooks/useCriticalRef', () => ({ useCriticalRef: () => null }))

describe('map buttons', () => {
  it('has a whole-trip button that zooms out and clears the day', () => {
    window.matchMedia = vi.fn().mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
    useAppStore.setState({ selectedDay: '2027-05-31', tripViewNonce: 0 })
    render(<FloatingTodayCard />)
    fireEvent.click(screen.getByRole('button', { name: 'Show the whole trip' }))
    expect(useAppStore.getState().selectedDay).toBeNull()
    expect(useAppStore.getState().tripViewNonce).toBe(1)
  })
})

describe('top buttons on a phone with a notch', () => {
  it('sit below the notch and are easy to tap', () => {
    window.matchMedia = vi.fn().mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
    const { container } = render(<FloatingTodayCard />)
    expect(container.firstChild.style.top).toContain('safe-area-inset-top')
    const btn = screen.getByRole('button', { name: /switch to (dark|light) mode/i })
    expect(parseInt(btn.style.width)).toBeGreaterThanOrEqual(40)
  })
})
