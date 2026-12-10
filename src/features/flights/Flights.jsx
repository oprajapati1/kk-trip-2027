import { FLIGHTS } from '../../data/flights'
import { BOOKINGS } from '../../data/bookings'
import { useTheme } from '../../theme/useTheme'
import FlightCard from './FlightCard'

export default function Flights() {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }
  const now = new Date()
  const nextFlight = FLIGHTS.find((f) => f.departure > now)

  return (
    <div style={{ padding: '24px 16px' }}>
      <h2 style={{ fontWeight: 300, fontSize: 22, marginBottom: 20 }}>Flights</h2>

      {nextFlight && (
        <>
          <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, marginBottom: 8 }}>NEXT FLIGHT</div>
          <div style={{ marginBottom: 20 }}>
            <FlightCard flight={nextFlight} hero />
          </div>
        </>
      )}

      <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, marginBottom: 12 }}>ALL SEGMENTS</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        {FLIGHTS.map((f) => (
          <FlightCard key={f.id} flight={f} />
        ))}
      </div>

      <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, margin: '24px 0 12px' }}>ALL BOOKINGS</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {BOOKINGS.map((b) => {
          const color = b.status === 'confirmed' ? '#16A34A' : '#E8A838'
          return (
            <div key={b.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', background: theme.surface,
              border: `1px solid ${theme.border}`, borderRadius: 10,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, color: theme.text }}>{b.text}</span>
                <span style={{ ...mono, fontSize: 11, color: theme.muted, marginLeft: 8 }}>{b.detail}</span>
              </div>
              <span style={{ ...mono, fontSize: 9, letterSpacing: 1, color, textTransform: 'uppercase' }}>{b.status}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
