import { useTheme } from '../theme/useTheme'

const TYPE_ICON = {
  arrival: '✈', departure: '✈', accommodation: '⌂', activity: '◎', food: '◆', cafe: '☕',
  shopping: '🛍', beauty: '✿', temple: '⛩', nature: '▲', party: '✦', transport: '→', rain: '☔',
}

export default function PinSheet({ pin, onClose }) {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }

  if (!pin) return null

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end' }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="glass-panel"
        style={{
          width: '100%', maxWidth: 600, margin: '0 auto',
          background: theme.glassBackground,
          borderRadius: '20px 20px 0 0',
          borderTop: `1px solid ${theme.border}`,
          padding: '16px 20px calc(20px + env(safe-area-inset-bottom))',
          transform: 'translateY(0)',
          animation: 'none',
        }}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
          <div style={{ width: 32, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 18, lineHeight: 1.2, opacity: 0.8 }}>{TYPE_ICON[pin.type] || '◎'}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 500, color: theme.text, lineHeight: 1.2 }}>{pin.name}</div>
            {pin.cost && <div style={{ ...mono, fontSize: 10, color: theme.primary, marginTop: 3 }}>{pin.cost}</div>}
          </div>
        </div>

        {/* Info fields */}
        {[
          { label: 'HOURS', value: pin.hours },
          { label: 'NOTE', value: pin.note },
          { label: 'PRACTICAL', value: pin.practical },
          { label: 'TIP', value: pin.tips },
        ].filter(f => f.value).map(({ label, value }) => (
          <div key={label} style={{ marginBottom: 10 }}>
            <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.55 }}>{value}</div>
          </div>
        ))}

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '10px', marginTop: 10,
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 10, color: theme.muted,
            ...mono, fontSize: 10, cursor: 'pointer',
          }}
        >Dismiss</button>
      </div>
    </div>
  )
}
