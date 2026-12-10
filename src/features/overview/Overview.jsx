import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { PHASES, TRIP } from '../../data/trip'
import { useTripNow } from '../../hooks/useCurrentPhase'

const PHASE_COLOR = Object.fromEntries(PHASES.map(p => [p.key, p.color]))
const PHASE_LABEL = Object.fromEntries(PHASES.map(p => [p.key, p.label]))

function iconsFor(day) {
  const icons = []
  const types = new Set(day.pins.map(p => p.type))
  if (types.has('arrival') || types.has('transport')) icons.push('✈')
  if (types.has('accommodation')) icons.push('🛏')
  if (types.has('temple') || types.has('activity')) icons.push('🎯')
  // Multi-pin day with transport = transition day
  if (types.has('transport') && day.pins.length > 2) icons.push('🔄')
  return icons.join(' ')
}

export default function Overview() {
  const theme = useTheme()
  const { selectedDay, setSelectedDay, setActivePanel } = useAppStore()
  const { date: today } = useTripNow()
  const mono = { fontFamily: 'Courier New, monospace' }

  const rendered = DAILY_LOCATIONS.map(day => ({ kind: 'day', day }))

  function selectDay(date) {
    setSelectedDay(date)
    setActivePanel('today')
  }

  return (
    <div style={{ padding: '16px 12px 80px' }}>
      <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 14, padding: '0 4px' }}>
        {TRIP.dayCount} DAYS · MAY 27 → JUNE 12
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rendered.map(item => {
          const day = item.day
          const color = PHASE_COLOR[day.phase] || theme.primary
          const isToday = day.date === today
          const isSelected = day.date === selectedDay
          const dateObj = new Date(day.date + 'T12:00:00')
          const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' })
          const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

          return (
            <button
              key={day.date}
              onClick={() => selectDay(day.date)}
              style={{
                display: 'flex', alignItems: 'stretch', gap: 10,
                background: isSelected ? color + '15' : isToday ? color + '08' : theme.surface,
                border: `1px solid ${isSelected ? color + '88' : isToday ? color + '44' : theme.border}`,
                borderRadius: 8, padding: '10px 12px',
                cursor: 'pointer', textAlign: 'left',
                transition: theme.animations ? 'background 0.15s' : 'none',
              }}
            >
              <div style={{ width: 4, background: color, borderRadius: 2, flexShrink: 0 }} />
              <div style={{ width: 44, flexShrink: 0, textAlign: 'left' }}>
                <div style={{ ...mono, fontSize: 14, fontWeight: 700, color: isToday ? color : theme.text, lineHeight: 1 }}>{day.dayNum}</div>
                <div style={{ ...mono, fontSize: 8, color: theme.muted, marginTop: 3, letterSpacing: 1 }}>
                  {weekday.toUpperCase()}
                </div>
                <div style={{ ...mono, fontSize: 8, color: theme.muted, marginTop: 1, letterSpacing: 1 }}>
                  {monthDay.toUpperCase()}
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color, marginBottom: 3 }}>
                  {(PHASE_LABEL[day.phase] || day.phase).toUpperCase()}
                  {isToday && <span style={{ color, marginLeft: 6 }}>· TODAY</span>}
                </div>
                <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.35 }}>
                  {day.label}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  {iconsFor(day)}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
