import { useRef } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import DayTimeline from '../DayTimeline'

const NAV_HEIGHT = 56 // px — bottom nav height

export default function DrawerPanel({ children }) {
  const theme = useTheme()
  const { drawerOpen, setDrawerOpen } = useAppStore()
  const start = useRef({ x: 0, y: 0 })

  // Only the top bar (handle + day row) opens/closes the panel, so scrolling
  // the day's plan never collapses it. Sideways swipes along the day row are ignored.
  const handleTouchStart = e => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const handleTouchEnd = e => {
    const dy = e.changedTouches[0].clientY - start.current.y
    const dx = e.changedTouches[0].clientX - start.current.x
    if (Math.abs(dx) > Math.abs(dy)) return
    if (dy < -30) setDrawerOpen(true)
    if (dy > 30) setDrawerOpen(false)
  }

  // Collapsed: shows ~80px above the nav bar (handle + timeline)
  const collapsedTranslate = `calc(70dvh - 80px)`
  const expandedTranslate = `0px`

  return (
    <div
      className="glass-panel spring-expand"
      style={{
        position: 'fixed', bottom: NAV_HEIGHT, left: 0, right: 0, zIndex: 50,
        height: '70dvh',
        transform: `translateY(${drawerOpen ? expandedTranslate : collapsedTranslate})`,
        background: theme.glassBackground,
        borderTop: `1px solid ${theme.border}`,
        borderRadius: '16px 16px 0 0',
        display: 'flex', flexDirection: 'column',
        willChange: 'transform',
      }}
    >
      <div data-testid="drawer-grabber" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} style={{ flexShrink: 0 }}>
      {/* Drag handle */}
      <div
        style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 6px', cursor: 'pointer', flexShrink: 0 }}
        onClick={() => setDrawerOpen(!drawerOpen)}
      >
        <div style={{ width: 40, height: 5, borderRadius: 3, background: theme.border }} />
      </div>

      {/* Timeline strip always visible */}
      <DayTimeline />
      </div>

      {/* Scrollable panel content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}
