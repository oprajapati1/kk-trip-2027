import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'

// Indoor plan B for a day. Shows itself when the forecast says rain, or when KK flips the switch.
export default function RainPlanCard({ day, rainSoon }) {
  const theme = useTheme()
  const manual = useAppStore(s => !!s.rainDays?.[day?.date])
  const toggleRainDay = useAppStore(s => s.toggleRainDay)
  if (!day?.rainPlan) return null
  const mono = { fontFamily: 'Courier New, monospace' }
  const show = rainSoon || manual

  if (!show) {
    return (
      <button
        onClick={() => toggleRainDay(day.date)}
        style={{
          width: '100%', marginBottom: 14, padding: '8px 12px', borderRadius: 8,
          background: theme.surface, border: `1px dashed ${theme.border}`,
          color: theme.muted, cursor: 'pointer', textAlign: 'left', fontSize: 12,
        }}
      >☔ It's raining: show the indoor plan</button>
    )
  }

  return (
    <div style={{
      marginBottom: 14, padding: '10px 12px', borderRadius: 10,
      background: theme.surface, border: `1px solid ${theme.primary}55`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.primary }}>
          ☔ RAIN PLAN{rainSoon && !manual ? ' · RAIN LIKELY' : ''}
        </span>
        {manual && (
          <button onClick={() => toggleRainDay(day.date)} style={{
            background: 'none', border: 'none', color: theme.muted, cursor: 'pointer', ...mono, fontSize: 9,
          }}>hide</button>
        )}
      </div>
      <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.5 }}>{day.rainPlan}</div>
    </div>
  )
}
