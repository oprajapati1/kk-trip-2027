import { useCurrency } from '../hooks/useCurrency'
import { useTheme } from '../theme/useTheme'

export default function CurrencyStrip() {
  const rates = useCurrency()
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }

  const items = [
    { code: 'THB', label: '฿', value: rates.THB },
    { code: 'IDR', label: 'Rp', value: Math.round(rates.IDR / 1000) + 'K' },
    { code: 'EUR', label: '€', value: rates.EUR.toFixed(2) },
  ]

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {items.map(({ code, label, value }) => (
        <div key={code} style={{
          flex: 1, textAlign: 'center',
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: 8, padding: '8px 4px',
        }}>
          <div style={{ ...mono, fontSize: 11, color: theme.primary }}>{label} {value}</div>
          <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>per $1</div>
        </div>
      ))}
    </div>
  )
}
