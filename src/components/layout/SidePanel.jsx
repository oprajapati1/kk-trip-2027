import { useTheme } from '../../theme/useTheme'
import DayTimeline from '../DayTimeline'

export default function SidePanel({ children }) {
  const theme = useTheme()

  return (
    <div
      className="glass-panel"
      style={{
        width: '40vw', height: '100dvh', flexShrink: 0,
        background: theme.glassBackground,
        borderLeft: `1px solid ${theme.border}`,
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Day timeline at top */}
      <div style={{ flexShrink: 0, borderBottom: `1px solid ${theme.border}`, padding: '8px 0 4px' }}>
        <DayTimeline />
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}
