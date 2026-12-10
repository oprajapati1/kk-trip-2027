import { TypeIcon } from '../../components/icons'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { PHASES, TRIP } from '../../data/trip'
import { useTripNow } from '../../hooks/useCurrentPhase'

const PHASE_COLOR = Object.fromEntries(PHASES.map(p => [p.key, p.color]))
const PHASE_LABEL = Object.fromEntries(PHASES.map(p => [p.key, p.label]))

const ICON_ORDER = ['arrival', 'departure', 'transport', 'accommodation', 'temple', 'nature', 'shopping', 'beauty', 'food', 'cafe', 'party', 'activity']

// Up to four little type icons for a day's stops, in the stop-card colours.
function DayIcons({ day, theme }) {
  const types = new Set(day.pins.map(p => p.type))
  const shown = ICON_ORDER.filter(t => types.has(t)).slice(0, 4)
  return (
    <span style={{ display: 'inline-flex', gap: 5 }}>
      {shown.map(t => (
        <span key={t} style={{ display: 'inline-flex', width: 22, height: 22, borderRadius: '50%', alignItems: 'center', justifyContent: 'center', background: theme.typeColor(t).bg, color: theme.typeColor(t).fg }}>
          <TypeIcon type={t} size={13} stroke={1.8} aria-hidden="true" />
        </span>
      ))}
    </span>
  )
}

export default function Overview() {
  const theme = useTheme()
  const { selectedDay, setSelectedDay, setActivePanel } = useAppStore()
  const { date: today } = useTripNow()

  const rendered = DAILY_LOCATIONS.map(day => ({ kind: 'day', day }))

  function selectDay(date) {
    setSelectedDay(date)
    setActivePanel('today')
  }

  return (
    <div style={{ padding: '16px 12px 80px' }}>
      <div style={{ fontSize: 12, color: theme.muted, marginBottom: 14, padding: '0 4px' }}>
        {TRIP.dayCount} days · May 27 to June 12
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
                <div style={{ fontSize: 14, fontWeight: 700, color: isToday ? theme.primary : theme.text, lineHeight: 1 }}>{day.dayNum}</div>
                <div style={{ fontSize: 12, color: theme.muted, marginTop: 3 }}>
                  {weekday}
                </div>
                <div style={{ fontSize: 12, color: theme.muted, marginTop: 1 }}>
                  {monthDay}
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: theme.muted, marginBottom: 3 }}>
                  {PHASE_LABEL[day.phase] || day.phase}
                  {isToday && <span style={{ color: theme.primary, marginLeft: 6 }}>· Today</span>}
                </div>
                <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.35 }}>
                  {day.label}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  <DayIcons day={day} theme={theme} />
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
