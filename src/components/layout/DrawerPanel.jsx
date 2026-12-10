import { useRef } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import DayTimeline from '../DayTimeline'

const NAV_HEIGHT = 56 // px — bottom nav height

export default function DrawerPanel({ children }) {
  const theme = useTheme()
  const { drawerOpen, setDrawerOpen } = useAppStore()
  const startY = useRef(0)

  const handleTouchStart = e => { startY.current = e.touches[0].clientY }
  const handleTouchEnd = e => {
    const delta = e.changedTouches[0].clientY - startY.current
    if (delta < -30) setDrawerOpen(true)
    if (delta > 30) setDrawerOpen(false)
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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Drag handle */}
      <div
        style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 2px', cursor: 'pointer', flexShrink: 0 }}
        onClick={() => setDrawerOpen(!drawerOpen)}
      >
        <div style={{ width: 36, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
      </div>

      {/* Timeline strip always visible */}
      <DayTimeline />

      {/* Scrollable panel content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}
