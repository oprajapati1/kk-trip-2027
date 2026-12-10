import { useTheme } from '../../theme/useTheme'

const STATUS_COLOR = { confirmed: '#16A34A', todo: '#E8A838' }

export default function FlightCard({ flight, hero = false }) {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }
  const color = STATUS_COLOR[flight.status]

  return (
    <div style={{
      background: theme.surface,
      border: `1px solid ${hero ? color + '44' : theme.border}`,
      borderRadius: hero ? 16 : 10,
      padding: hero ? 20 : 14,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ ...mono, fontSize: hero ? 18 : 14, color: theme.text, marginBottom: 4 }}>{flight.route}</div>
          <div style={{ ...mono, fontSize: 11, color: theme.muted }}>{flight.airline} · {flight.ref}</div>
          <div style={{ ...mono, fontSize: 11, color: theme.muted, marginTop: 2 }}>
            {flight.departure.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {' · '}
            {flight.departure.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
        <span style={{
          ...mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase',
          color, background: color + '18', padding: '3px 8px', borderRadius: 4, flexShrink: 0,
        }}>{flight.status}</span>
      </div>
    </div>
  )
}
