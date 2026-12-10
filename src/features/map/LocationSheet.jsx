import { useTheme } from '../../theme/useTheme'
import { PHASES } from '../../data/phases'

export default function LocationSheet({ location, onClose }) {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }
  const phase = PHASES.find((p) => p.id === location.phase || p.themeKey === location.themeKey)

  return (
    <div
      style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: theme.background, border: `1px solid ${theme.border}`,
        borderRadius: '16px 16px 0 0', padding: '20px 20px',
        paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
        zIndex: 10,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ ...mono, fontSize: 11, color: theme.primary, marginBottom: 4 }}>{location.name}</div>
          {phase && (
            <>
              <div style={{ fontSize: 16, fontWeight: 300, marginBottom: 4 }}>{phase.flag} {phase.title}</div>
              <div style={{ fontSize: 12, color: theme.muted, marginBottom: 4 }}>{phase.dates}</div>
              <div style={{ fontSize: 12, color: theme.muted, fontStyle: 'italic', marginBottom: 4 }}>{phase.vibe}</div>
              <div style={{ ...mono, fontSize: 13, color: theme.primary }}>{phase.budget}</div>
            </>
          )}
        </div>
        <button onClick={onClose} style={{
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: 6, padding: '4px 10px', color: theme.muted,
          ...mono, fontSize: 11, cursor: 'pointer',
        }}>✕</button>
      </div>
    </div>
  )
}
