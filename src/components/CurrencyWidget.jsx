import { useState } from 'react'
import { useTheme } from '../theme/useTheme'
import { useCurrentPhase } from '../hooks/useCurrentPhase'
import { useCurrency } from '../hooks/useCurrency'

const PHASE_CURRENCY = {
  'pre-trip': 'USD',
  'bangkok-arrival': 'THB',
  'vietnam': 'VND',
  'khao-sok': 'THB',
  'phi-phi': 'THB',
  'chiang-mai': 'THB',
  'vipassana': 'THB',
  'buffer': 'THB',
  'post-trip': 'USD',
}
const SYM = { USD: '$', THB: '฿', EUR: '€', AED: 'د.إ', VND: '₫' }
const ROW_CURRENCIES = ['USD', 'THB', 'VND', 'EUR', 'AED']

function formatLocal(val, currency) {
  if (currency === 'VND') return Math.round(val).toLocaleString()
  if (currency === 'IDR') return Math.round(val).toLocaleString()
  return val.toFixed(2)
}

export default function CurrencyWidget() {
  const theme = useTheme()
  const phase = useCurrentPhase()
  const rates = useCurrency()
  const [expanded, setExpanded] = useState(false)
  const [input, setInput] = useState({ currency: 'USD', value: '' })
  const mono = { fontFamily: 'Courier New, monospace' }

  const activeCurrency = PHASE_CURRENCY[phase] || 'USD'

  function toUSD(value, currency) {
    const n = parseFloat(value) || 0
    if (currency === 'USD') return n
    const r = rates[currency]
    return r ? n / r : n
  }

  function fromUSD(usd, currency) {
    if (currency === 'USD') return usd
    const r = rates[currency]
    return r ? usd * r : usd
  }

  function getDisplay(currency) {
    if (!input.value) return ''
    const usd = toUSD(input.value, input.currency)
    return formatLocal(fromUSD(usd, currency), currency)
  }

  if (!expanded) {
    const localRate = fromUSD(1, activeCurrency)
    const pill = activeCurrency === 'USD'
      ? 'USD'
      : activeCurrency === 'VND'
        ? `₫ ${Math.round(localRate).toLocaleString()} / $1`
        : `${SYM[activeCurrency]} ${localRate.toFixed(activeCurrency === 'EUR' ? 2 : 0)} / $1`
    return (
      <button
        onClick={() => setExpanded(true)}
        style={{
          ...mono, fontSize: 10, color: theme.primary, letterSpacing: 1,
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: 20, padding: '4px 10px', cursor: 'pointer',
          transition: theme.animations ? 'all 0.2s' : 'none',
        }}
      >{pill}</button>
    )
  }

  return (
    <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted }}>CONVERT</span>
        <button onClick={() => setExpanded(false)} style={{ background: 'none', border: 'none', color: theme.muted, cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
      </div>
      {ROW_CURRENCIES.map(currency => (
        <div key={currency} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
          <span style={{ ...mono, fontSize: 9, color: currency === activeCurrency ? theme.primary : theme.muted, width: 24, flexShrink: 0 }}>{SYM[currency]}</span>
          <input
            type="number" inputMode="decimal"
            value={input.currency === currency ? input.value : getDisplay(currency)}
            onChange={e => setInput({ currency, value: e.target.value })}
            placeholder="0"
            style={{
              flex: 1, background: 'transparent',
              border: `1px solid ${input.currency === currency ? theme.primary + '66' : theme.border}`,
              borderRadius: 6, padding: '4px 8px',
              color: theme.text, ...mono, fontSize: 12, outline: 'none',
            }}
          />
          <span style={{ ...mono, fontSize: 8, color: theme.muted, width: 26 }}>{currency}</span>
        </div>
      ))}
    </div>
  )
}
