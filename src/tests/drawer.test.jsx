import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import DrawerPanel from '../components/layout/DrawerPanel'
import { useAppStore } from '../store/useAppStore'

vi.mock('../hooks/useCurrentPhase', () => ({ useCurrentPhase: () => 'tokyo', useTripNow: () => ({ date: '2026-12-09' }) }))

function swipe(el, dy, dx = 0) {
  fireEvent.touchStart(el, { touches: [{ clientX: 100, clientY: 300 }] })
  fireEvent.touchEnd(el, { changedTouches: [{ clientX: 100 + dx, clientY: 300 + dy }] })
}

beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
  useAppStore.setState({ drawerOpen: true })
})

describe('bottom panel', () => {
  it('scrolling the content down does not close it', () => {
    render(<DrawerPanel><div>Day plan</div></DrawerPanel>)
    swipe(screen.getByText('Day plan'), 120)
    expect(useAppStore.getState().drawerOpen).toBe(true)
  })
  it('dragging down from the top bar closes it', () => {
    render(<DrawerPanel><div>Day plan</div></DrawerPanel>)
    swipe(screen.getByTestId('drawer-grabber'), 120)
    expect(useAppStore.getState().drawerOpen).toBe(false)
  })
  it('a sideways swipe along the day row does not close it', () => {
    render(<DrawerPanel><div>Day plan</div></DrawerPanel>)
    swipe(screen.getByTestId('drawer-grabber'), 40, 160)
    expect(useAppStore.getState().drawerOpen).toBe(true)
  })
})
