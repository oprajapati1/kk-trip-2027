import { useState, useEffect } from 'react'
import { useTheme } from '../theme/useTheme'
import { useCurrentPhase } from '../hooks/useCurrentPhase'

const PHASE_TZ = {
  'pre-trip':   'America/Chicago',
  'bangkok':    'Asia/Bangkok',
  'islands':    'Asia/Bangkok',
  'yogyakarta': 'Asia/Jakarta',
  'vipassana':  'Asia/Bangkok',
  'buffer':     'Asia/Bangkok',
  'post-trip':  'America/Chicago',
}

function formatTime(tz) {
  return new Date().toLocaleTimeString('en-US', {
    timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

export default function TimezoneClocks() {
  const theme = useTheme()
  const phase = useCurrentPhase()
  const [, setTick] = useState(0)
  const mono = { fontFamily: 'Courier New, monospace' }

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000)
    return () => clearInterval(id)
  }, [])

  const localTz = PHASE_TZ[phase] || 'Asia/Bangkok'
  const isHome = localTz === 'America/Chicago'

  const clocks = isHome
    ? [{ tz: 'America/Chicago', label: 'Chicago' }]
    : [
        { tz: 'America/Chicago', label: 'Chicago' },
        { tz: localTz, label: localTz.split('/')[1].replace(/_/g, ' ') },
      ]

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {clocks.map(({ tz, label }) => (
        <div key={tz} style={{
          flex: 1, textAlign: 'center',
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: 8, padding: '8px 4px',
        }}>
          <div style={{ ...mono, fontSize: 16, color: theme.text }}>{formatTime(tz)}</div>
          <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>{label.toUpperCase()}</div>
        </div>
      ))}
    </div>
  )
}
