import { IconHeart, IconMap2, IconChecklist, IconWallet, IconNotebook } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { useAppStore } from '../store/useAppStore'

const NAV_CONFIG = {
  today:     { label: 'Today',   icon: IconHeart },
  overview:  { label: 'Trip',    icon: IconMap2 },
  checklist: { label: 'To-do',   icon: IconChecklist },
  budget:    { label: 'Money',   icon: IconWallet },
  journal:   { label: 'Journal', icon: IconNotebook },
}

export default function BottomNav() {
  const theme = useTheme()
  const { activePanel, setActivePanel } = useAppStore()

  return (
    <nav
      className="glass-panel"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: theme.glassBackground, borderTop: `1px solid ${theme.border}`,
        display: 'flex', paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {theme.navItems.map(key => {
        const item = NAV_CONFIG[key]
        if (!item) return null
        const isActive = activePanel === key
        const Icon = item.icon
        return (
          <button
            key={key}
            onClick={() => setActivePanel(key)}
            aria-current={isActive ? 'page' : undefined}
            style={{
              flex: 1, padding: '9px 4px 8px', background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              color: isActive ? theme.primary : theme.muted,
              transition: theme.animations ? 'color 0.2s' : 'none',
            }}
          >
            <Icon size={22} stroke={isActive ? 2.2 : 1.7} aria-hidden="true" />
            <span style={{ fontSize: 12, fontWeight: isActive ? 700 : 600 }}>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
