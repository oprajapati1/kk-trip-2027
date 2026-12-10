import { useState } from 'react'
import { useTheme } from '../theme/useTheme'
import { useCurrency } from '../hooks/useCurrency'

// Bidirectional converter — type in either box, the other updates.
// Pick any currency on either side via dropdown.

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar',         sym: '$' },
  { code: 'THB', label: 'Thai Baht',         sym: '฿' },
  { code: 'VND', label: 'Vietnamese Dong',   sym: '₫' },
  { code: 'EUR', label: 'Euro',              sym: '€' },
  { code: 'AED', label: 'UAE Dirham',        sym: 'د.إ' },
  { code: 'IDR', label: 'Indonesian Rupiah', sym: 'Rp' },
]

const CODE_TO_LABEL = Object.fromEntries(CURRENCIES.map(c => [c.code, c.label]))

function formatVal(val, currency) {
  if (!isFinite(val)) return ''
  if (currency === 'VND' || currency === 'IDR') return Math.round(val).toLocaleString()
  if (val < 0.01 && val > 0) return val.toFixed(4)
  return (Math.round(val * 100) / 100).toString()
}

export default function ConversionTable() {
  const theme = useTheme()
  const rates = useCurrency()
  const mono = { fontFamily: 'Courier New, monospace' }

  // Anchor side = the one the user last typed in. Other side derives.
  const [from, setFrom] = useState({ currency: 'THB', value: '1' })
  const [to, setTo] = useState({ currency: 'USD' })

  // rates[X] = "1 USD = X local"
  function toUSD(value, currency) {
    const n = parseFloat(value) || 0
    if (currency === 'USD') return n
    return rates[currency] ? n / rates[currency] : 0
  }
  function fromUSD(usd, currency) {
    if (currency === 'USD') return usd
    return rates[currency] ? usd * rates[currency] : 0
  }

  const fromAmt = parseFloat(from.value) || 0
  const usdValue = toUSD(from.value, from.currency)
  const toValue = fromUSD(usdValue, to.currency)
  const conversionRate = fromUSD(toUSD(1, from.currency), to.currency)

  function setFromValue(v) {
    setFrom(f => ({ ...f, value: v }))
  }
  function setToValue(v) {
    // Convert back to "from" so the headline stays in sync.
    const n = parseFloat(v) || 0
    const usd = toUSD(n, to.currency)
    const back = fromUSD(usd, from.currency)
    setFromValue(formatVal(back, from.currency))
  }
  function swap() {
    setFrom({ currency: to.currency, value: formatVal(toValue, to.currency) })
    setTo({ currency: from.currency })
  }

  const inputStyle = {
    background: 'rgba(0,0,0,0.25)', border: `1px solid ${theme.border}`,
    borderRadius: 6, padding: '8px 10px',
    color: theme.text, ...mono, fontSize: 14, outline: 'none',
    flex: 1, minWidth: 0,
  }
  const selectStyle = {
    background: 'rgba(0,0,0,0.25)', border: `1px solid ${theme.border}`,
    borderRadius: 6, padding: '8px 8px',
    color: theme.text, ...mono, fontSize: 11, outline: 'none',
    cursor: 'pointer', flexShrink: 0,
  }

  return (
    <div style={{
      background: theme.surface, border: `1px solid ${theme.border}`,
      borderRadius: 10, padding: 12, marginBottom: 16,
    }}>
      <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 10 }}>
        CONVERT
      </div>

      {/* Headline */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: theme.muted, marginBottom: 2 }}>
          {fromAmt} {CODE_TO_LABEL[from.currency]} equals
        </div>
        <div style={{ fontSize: 22, color: theme.primary, fontWeight: 500, lineHeight: 1.15 }}>
          {formatVal(toValue, to.currency)} {CODE_TO_LABEL[to.currency]}
        </div>
        <div style={{ ...mono, fontSize: 9, color: theme.muted, marginTop: 4, letterSpacing: 1 }}>
          1 {from.currency} = {formatVal(conversionRate, to.currency)} {to.currency}
        </div>
      </div>

      {/* From row */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <input
          type="number" inputMode="decimal"
          value={from.value}
          onChange={e => setFromValue(e.target.value)}
          style={inputStyle}
        />
        <select
          value={from.currency}
          onChange={e => setFrom(f => ({ ...f, currency: e.target.value }))}
          style={selectStyle}
        >
          {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} · {c.label}</option>)}
        </select>
      </div>

      {/* Swap button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
        <button
          onClick={swap}
          style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            color: theme.muted, borderRadius: 16, padding: '3px 12px',
            ...mono, fontSize: 11, cursor: 'pointer',
          }}
        >⇅ swap</button>
      </div>

      {/* To row */}
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          type="number" inputMode="decimal"
          value={formatVal(toValue, to.currency)}
          onChange={e => setToValue(e.target.value)}
          style={inputStyle}
        />
        <select
          value={to.currency}
          onChange={e => setTo({ currency: e.target.value })}
          style={selectStyle}
        >
          {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} · {c.label}</option>)}
        </select>
      </div>

      <div style={{ ...mono, fontSize: 8, color: theme.muted, marginTop: 10, letterSpacing: 1, opacity: 0.7 }}>
        RATES UPDATE DAILY · CACHED 24H
      </div>
    </div>
  )
}
