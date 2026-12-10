import { useTheme } from '../theme/useTheme'
import { PHASES } from '../data/trip'

const PHASE = Object.fromEntries(PHASES.map(p => [p.key, p]))

function longDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

// Day header: city pill, title and date. Shared with Today.
export default function DayHeader({ day, dayCount }) {
  const theme = useTheme()
  const phase = PHASE[day.phase]
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 13, color: theme.muted, marginBottom: 2 }}>
        {longDate(day.date)} · Day {day.dayNum}{dayCount ? ` of ${dayCount}` : ''}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: theme.text, lineHeight: 1.25, marginBottom: 8 }}>{day.label}</div>
      {phase && (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600,
          padding: '4px 11px', borderRadius: 99, background: theme.chipBg, color: theme.chipText,
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: phase.color }} />
          {phase.flag} {phase.label}
        </span>
      )}
    </div>
  )
}

