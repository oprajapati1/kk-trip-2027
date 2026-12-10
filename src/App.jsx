import { useState, useEffect } from 'react'
import { useTheme } from './theme/useTheme'
import MapPane from './components/layout/MapPane'
import SidePanel from './components/layout/SidePanel'
import DrawerPanel from './components/layout/DrawerPanel'
import PanelContent from './components/layout/PanelContent'
import BottomNav from './components/BottomNav'
import FloatingTodayCard from './components/FloatingTodayCard'
import PinSheet from './components/PinSheet'
import BookingsDrawer from './features/bookings/BookingsDrawer'

const MQ = typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)') : null

export default function App() {
  const theme = useTheme()
  const [selectedPin, setSelectedPin] = useState(null)
  const [isDesktop, setIsDesktop] = useState(MQ ? MQ.matches : false)

  useEffect(() => {
    if (!MQ) return
    const handler = e => setIsDesktop(e.matches)
    MQ.addEventListener('change', handler)
    return () => MQ.removeEventListener('change', handler)
  }, [])

  // Keep the page behind the app (overscroll, phone status bar) in the same light/dark colours.
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--app-bg', theme.background)
    root.style.setProperty('--app-text', theme.text)
    root.style.colorScheme = theme.mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.background)
  }, [theme.background, theme.text, theme.mode])

  return (
    <div
      className={theme.animations ? '' : 'no-animations'}
      style={{
        width: '100dvw', height: '100dvh', overflow: 'hidden',
        background: theme.background, color: theme.text,
        fontFamily: "'Nunito', system-ui, sans-serif",
        display: isDesktop ? 'flex' : 'block',
        position: 'relative',
      }}
    >
      {/* Map pane — always mounted, fills left 60% on desktop, fullscreen on mobile */}
      <div style={{
        flex: isDesktop ? '0 0 60vw' : undefined,
        position: isDesktop ? 'relative' : 'fixed',
        inset: isDesktop ? undefined : 0,
        zIndex: 0,
        height: isDesktop ? '100dvh' : '100dvh',
      }}>
        <MapPane onPinTap={setSelectedPin} />
        <FloatingTodayCard />
      </div>

      {/* Panel — desktop side or mobile bottom drawer */}
      {isDesktop ? (
        <SidePanel>
          <PanelContent />
        </SidePanel>
      ) : (
        <DrawerPanel>
          <PanelContent />
        </DrawerPanel>
      )}

      {/* Bottom nav — always visible */}
      <BottomNav />

      {/* Pin info sheet */}
      <PinSheet pin={selectedPin} onClose={() => setSelectedPin(null)} />

      {/* Bookings drawer (mounted globally — visibility is store-driven) */}
      <BookingsDrawer />

    </div>
  )
}
