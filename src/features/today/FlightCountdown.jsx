import { useState, useEffect } from 'react'
import Card from '../../components/Card'
import { useTheme } from '../../theme/useTheme'
import { FLIGHTS } from '../../data/flights'

function getNextFlight() {
  const now = new Date()
  return FLIGHTS.find((f) => f.departure > now) || null
}

function formatCountdown(ms) {
  if (ms <= 0) return 'Boarding now'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  if (h > 48) return `${Math.floor(h / 24)}d ${h % 24}h`
  return `${h}h ${m}m`
}

export default function FlightCountdown() {
  const theme = useTheme()
  const [flight] = useState(getNextFlight)
  const [countdown, setCountdown] = useState('')
  const mono = { fontFamily: 'Courier New, monospace' }

  useEffect(() => {
    if (!flight) return
    const tick = () => setCountdown(formatCountdown(flight.departure - new Date()))
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [flight])

  if (!flight) return null

  return (
    <Card accent>
      <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, marginBottom: 6 }}>
        NEXT FLIGHT
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 18, color: theme.text }}>{flight.route}</div>
          <div style={{ ...mono, fontSize: 11, color: theme.muted, marginTop: 2 }}>
            {flight.airline} · {flight.departure.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {' '}
            {flight.departure.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ ...mono, fontSize: 20, color: theme.primary, fontWeight: 700 }}>{countdown}</div>
          <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>
            {flight.status === 'todo' ? '⚠ BOOK FIRST' : 'CONFIRMED'}
          </div>
        </div>
      </div>
    </Card>
  )
}
