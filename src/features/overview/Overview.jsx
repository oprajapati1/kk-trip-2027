import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { PHASE_TOKENS } from '../../theme/tokens'

const PHASE_COLOR = Object.fromEntries(
  Object.entries(PHASE_TOKENS).map(([k, v]) => [k, v.primary])
)

const PHASE_LABEL = {
  'pre-trip': 'Pre-trip',
  'bangkok-arrival': 'Bangkok',
  'vietnam': 'Vietnam',
  'khao-sok': 'Khao Sok',
  'phi-phi': 'Phi Phi',
  'chiang-mai': 'Chiang Mai',
  'vipassana': 'Vipassana',
  'buffer': 'Buffer',
  'post-trip': 'Home',
}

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
  const today = new Date().toISOString().slice(0, 10)
  const mono = { fontFamily: 'Courier New, monospace' }

  // Group consecutive Vipassana days into a single collapsed entry to reduce noise.
  // We render the first vipassana day, then a "DAYS X–Y" placeholder, then the last.
  const rendered = []
  let inVipassanaBlock = false
  for (let i = 0; i < DAILY_LOCATIONS.length; i++) {
    const day = DAILY_LOCATIONS[i]
    const next = DAILY_LOCATIONS[i + 1]
    const isMidVipassana = day.phase === 'vipassana'
      && day.dayNum > 10 && day.dayNum < 17  // collapse days 11–16 (May 24–29)
    if (isMidVipassana) {
      if (!inVipassanaBlock) {
        rendered.push({ kind: 'vipassana-block', startDayNum: day.dayNum, endDayNum: 17, startDate: day.date })
        inVipassanaBlock = true
      }
      continue
    }
    inVipassanaBlock = false
    rendered.push({ kind: 'day', day })
    void next
  }

  function selectDay(date) {
    setSelectedDay(date)
    setActivePanel('today')
  }

  return (
    <div style={{ padding: '16px 12px 80px' }}>
      <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 14, padding: '0 4px' }}>
        21 DAYS · MAY 14 → JUNE 3
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rendered.map(item => {
          if (item.kind === 'vipassana-block') {
            const color = PHASE_COLOR['vipassana']
            return (
              <button
                key={`block-${item.startDayNum}`}
                onClick={() => selectDay(item.startDate)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: theme.surface, border: `1px solid ${theme.border}`,
                  borderRadius: 8, padding: '12px 12px',
                  cursor: 'pointer', textAlign: 'left',
                  opacity: 0.7,
                }}
              >
                <div style={{ width: 4, alignSelf: 'stretch', background: color, borderRadius: 2 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...mono, fontSize: 10, letterSpacing: 2, color }}>
                    DAYS {item.startDayNum}–{item.endDayNum} · NOBLE SILENCE
                  </div>
                  <div style={{ fontSize: 12, color: theme.muted, marginTop: 3 }}>
                    May 24 – May 29 · Vipassana
                  </div>
                </div>
              </button>
            )
          }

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
