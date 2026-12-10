import { useState } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'

const CATEGORIES = ['Food', 'Transport', 'Activity', 'Other']

export default function SpendSheet({ onClose }) {
  const theme = useTheme()
  const addSpend = useAppStore((s) => s.addSpend)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [note, setNote] = useState('')
  const mono = { fontFamily: 'Courier New, monospace' }

  const handleConfirm = () => {
    const num = parseFloat(amount)
    if (!num || num <= 0) return
    addSpend({ amount: num, category, note, currency: 'USD' })
    onClose()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'flex-end',
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 600, margin: '0 auto',
          background: theme.background,
          border: `1px solid ${theme.border}`,
          borderRadius: '16px 16px 0 0',
          padding: '24px 20px',
          paddingBottom: 'calc(24px + env(safe-area-inset-bottom))',
        }}
      >
        <div style={{ ...mono, fontSize: 11, color: theme.muted, marginBottom: 16, letterSpacing: 2 }}>LOG SPEND</div>

        <input
          type='number' inputMode='decimal' placeholder='0.00'
          value={amount} onChange={(e) => setAmount(e.target.value)}
          autoFocus
          style={{
            width: '100%', background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '12px 16px', color: theme.text,
            fontSize: 28, fontFamily: 'Courier New, monospace', marginBottom: 16,
            outline: 'none',
          }}
        />

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} style={{
              flex: 1, padding: '8px 4px', borderRadius: 8,
              background: category === cat ? theme.primary + '22' : theme.surface,
              border: `1px solid ${category === cat ? theme.primary : theme.border}`,
              color: category === cat ? theme.primary : theme.muted,
              ...mono, fontSize: 10, cursor: 'pointer',
            }}>{cat}</button>
          ))}
        </div>

        <input
          type='text' placeholder='Note (optional)'
          value={note} onChange={(e) => setNote(e.target.value)}
          style={{
            width: '100%', background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '10px 14px', color: theme.text,
            fontSize: 14, fontFamily: 'Georgia, serif', marginBottom: 20,
            outline: 'none',
          }}
        />

        <button onClick={handleConfirm} style={{
          width: '100%', padding: '14px',
          background: theme.primary, border: 'none', borderRadius: 10,
          color: '#000', ...mono, fontSize: 13, fontWeight: 700, cursor: 'pointer',
        }}>Add</button>
      </div>
    </div>
  )
}
