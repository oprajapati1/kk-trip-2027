import { useState } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { useCurrency, CURRENCY_SYMBOL as SYM } from '../../hooks/useCurrency'
import { useTripNow } from '../../hooks/useCurrentPhase'
import ConversionTable from '../../components/ConversionTable'

const CATEGORIES = ['food', 'transport', 'shopping', 'beauty', 'activities', 'stay']
const CATEGORY_LABEL = { food: 'Food', transport: 'Transport', shopping: 'Shopping', beauty: 'Beauty', activities: 'Activities', stay: 'Stay' }

function SpendSheet({ onClose }) {
  const theme = useTheme()
  const { phase } = useTripNow()
  const rates = useCurrency()
  const addSpend = useAppStore(s => s.addSpend)
  const [amount, setAmount] = useState('')
  const [cat, setCat] = useState('food')
  const [note, setNote] = useState('')
  const mono = { fontFamily: 'Courier New, monospace' }

  const localCurrency = phase.currency || 'USD'
  const sym = SYM[localCurrency]

  function toUSD(val) {
    const n = parseFloat(val) || 0
    if (localCurrency === 'USD') return n
    const r = rates[localCurrency]
    return r ? n / r : n
  }

  function handleAdd() {
    const num = parseFloat(amount)
    if (!num || num <= 0) return
    addSpend({ amount: toUSD(num), category: cat, note, currency: localCurrency })
    onClose()
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end' }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 600, margin: '0 auto',
          background: theme.background, border: `1px solid ${theme.border}`,
          borderRadius: '16px 16px 0 0',
          padding: '20px 18px calc(20px + env(safe-area-inset-bottom))',
        }}
      >
        <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 2, marginBottom: 12 }}>LOG IN {localCurrency}</div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span style={{ ...mono, fontSize: 20, color: theme.primary }}>{sym}</span>
          <input
            type='number' inputMode='decimal' placeholder='0'
            value={amount} onChange={e => setAmount(e.target.value)} autoFocus
            style={{
              flex: 1, background: theme.surface, border: `1px solid ${theme.border}`,
              borderRadius: 8, padding: '10px 12px', color: theme.text,
              fontSize: 24, fontFamily: 'Courier New, monospace', outline: 'none',
            }}
          />
        </div>

        {amount && parseFloat(amount) > 0 && (
          <div style={{ ...mono, fontSize: 9, color: theme.muted, marginBottom: 12 }}>
            = ${toUSD(amount).toFixed(2)} USD
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding: '4px 9px', borderRadius: 20,
              background: cat === c ? theme.primary + '22' : theme.surface,
              border: `1px solid ${cat === c ? theme.primary : theme.border}`,
              color: cat === c ? theme.primary : theme.muted,
              fontFamily: 'Courier New, monospace', fontSize: 9, cursor: 'pointer',
            }}>{CATEGORY_LABEL[c]}</button>
          ))}
        </div>

        <input
          type='text' placeholder='Note (optional)' value={note} onChange={e => setNote(e.target.value)}
          style={{
            width: '100%', background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '8px 12px', color: theme.text,
            fontSize: 13, fontFamily: 'Georgia, serif', outline: 'none', marginBottom: 14,
          }}
        />

        <button onClick={handleAdd} style={{
          width: '100%', padding: 12, background: theme.primary, border: 'none',
          borderRadius: 10, color: '#000',
          fontFamily: 'Courier New, monospace', fontSize: 12, fontWeight: 700, cursor: 'pointer',
        }}>Add</button>
      </div>
    </div>
  )
}

export default function Budget() {
  const theme = useTheme()
  const budget = useAppStore(s => s.budget)
  const [show, setShow] = useState(false)
  const mono = { fontFamily: 'Courier New, monospace' }

  const total = budget.reduce((s, e) => s + e.amount, 0)
  const byDay = budget.reduce((acc, e) => {
    acc[e.date] = [...(acc[e.date] || []), e]
    return acc
  }, {})
  const days = Object.keys(byDay).sort((a, b) => b.localeCompare(a))

  return (
    <div style={{ padding: '12px 14px 80px' }}>
      <ConversionTable />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted }}>TRIP TOTAL</div>
        <div style={{ ...mono, fontSize: 20, color: theme.primary }}>${total.toFixed(2)}</div>
      </div>
      <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1, marginTop: -10, marginBottom: 16 }}>
        ~$100/day · shopping $300–700 · treatments $400–800
      </div>

      {days.length === 0 && (
        <div style={{ textAlign: 'center', color: theme.muted, fontSize: 13, paddingTop: 40 }}>
          No entries yet.<br />Tap + to log a spend.
        </div>
      )}

      {days.map(day => {
        const entries = byDay[day]
        const dayTotal = entries.reduce((s, e) => s + e.amount, 0)
        return (
          <div key={day} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: theme.muted }}>
                {new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
              </span>
              <span style={{ ...mono, fontSize: 10, color: theme.primary }}>${dayTotal.toFixed(2)}</span>
            </div>
            {entries.map(e => (
              <div key={e.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '5px 9px', background: theme.surface,
                border: `1px solid ${theme.border}`, borderRadius: 7, marginBottom: 2,
              }}>
                <span style={{ fontSize: 12, color: theme.text }}>{e.note || e.category}</span>
                <span style={{ ...mono, fontSize: 10, color: theme.primary }}>${e.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )
      })}

      {/* FAB */}
      <button
        onClick={() => setShow(true)}
        style={{
          position: 'fixed', bottom: 'calc(60px + env(safe-area-inset-bottom))', right: 18,
          width: 48, height: 48, borderRadius: '50%',
          background: theme.primary, border: 'none', color: '#000',
          fontSize: 20, cursor: 'pointer',
          boxShadow: `0 4px 16px ${theme.primary}55`,
        }}
      >+</button>

      {show && <SpendSheet onClose={() => setShow(false)} />}
    </div>
  )
}
