import { useTheme } from '../theme/useTheme'
import { useAppStore } from '../store/useAppStore'

const NAV_CONFIG = {
  today:     { label: 'Today',    icon: '◉' },
  overview:  { label: 'Overview', icon: '▤' },
  checklist: { label: 'Check',    icon: '✓' },
  budget:    { label: 'Spend',    icon: '$' },
  journal:   { label: 'Journal',  icon: '◎' },
}

export default function BottomNav() {
  const theme = useTheme()
  const { activePanel, setActivePanel } = useAppStore()

  return (
    <nav
      className="glass-panel"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: theme.glassBackground,
        borderTop: `1px solid ${theme.border}`,
        display: 'flex',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {theme.navItems.map(key => {
        const item = NAV_CONFIG[key]
        if (!item) return null
        const isActive = activePanel === key
        return (
          <button
            key={key}
            onClick={() => setActivePanel(key)}
            style={{
              flex: 1, padding: '10px 4px 8px',
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              color: isActive ? theme.primary : theme.muted,
              transition: theme.animations ? 'color 0.2s' : 'none',
            }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ fontFamily: 'Courier New, monospace', fontSize: 8, letterSpacing: 1, textTransform: 'uppercase' }}>
              {item.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
