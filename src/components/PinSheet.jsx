import { IconX } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import StopCard from './StopCard'

// Bottom sheet for a stop tapped on the map: the same full card as the day screen.
export default function PinSheet({ pin, onClose }) {
  const theme = useTheme()
  if (!pin) return null

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: theme.scrim, display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        role="dialog" aria-label={pin.name}
        style={{
          width: '100%', maxWidth: 600, margin: '0 auto', maxHeight: '80vh', overflowY: 'auto',
          background: theme.background, borderRadius: '22px 22px 0 0', borderTop: `1px solid ${theme.border}`,
          padding: '10px 16px calc(16px + env(safe-area-inset-bottom))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: theme.border }} />
        </div>
        <StopCard pin={pin} phaseKey={pin.phase} />
        <button onClick={onClose} style={{
          width: '100%', marginTop: 12, padding: 11, borderRadius: 99, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          background: theme.card, border: `1px solid ${theme.border}`, color: theme.text, fontSize: 14, fontWeight: 600,
        }}><IconX size={16} aria-hidden="true" />Close</button>
      </div>
    </div>
  )
}
