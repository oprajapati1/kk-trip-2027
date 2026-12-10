import Card from '../../components/Card'
import { useTheme } from '../../theme/useTheme'
import { TRIP_START } from '../../data/phases'
import { useAppStore } from '../../store/useAppStore'
import { TODOS } from '../../data/todos'

function getVipassanaDay() {
  const start = new Date('2026-05-23')
  const now = new Date()
  return Math.min(10, Math.max(1, Math.ceil((now - start) / 86400000) + 1))
}

export default function PhaseInsert() {
  const theme = useTheme()
  const todos = useAppStore((s) => s.todos)
  const mono = { fontFamily: 'Courier New, monospace' }

  if (theme.phase === 'pre-trip') {
    const urgentUndone = TODOS.filter((t) => t.urgent && !todos[t.id])
    if (!urgentUndone.length) return null
    return (
      <Card accent>
        <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.primary, marginBottom: 8 }}>
          ACTION NEEDED
        </div>
        {urgentUndone.slice(0, 2).map((t) => (
          <div key={t.id} style={{ fontSize: 13, color: theme.text, marginBottom: 4 }}>⚠ {t.text}</div>
        ))}
      </Card>
    )
  }

  if (theme.phase === 'vipassana') {
    const day = getVipassanaDay()
    return (
      <Card accent>
        <div style={{ ...mono, fontSize: 11, letterSpacing: 3, color: theme.primary, marginBottom: 12 }}>
          DAY {day} OF 10 · NOBLE SILENCE
        </div>
        <div style={{ fontSize: 13, color: theme.muted, lineHeight: 1.8, marginBottom: 12 }}>
          Inhale 4 · Hold 7 · Exhale 8
        </div>
        <div style={{ ...mono, fontSize: 10, color: theme.muted, lineHeight: 1.6 }}>
          No phone · No speech · No reading<br />
          Wake 4 AM · Lunch at 11 AM · Sleep 10 PM
        </div>
      </Card>
    )
  }

  if (theme.phase === 'buffer') {
    const isSunday = new Date().getDay() === 0
    return (
      <Card>
        <div style={{ fontSize: 16, color: theme.muted, fontStyle: 'italic' }}>
          No agenda. Eat something good.
        </div>
        {isSunday && (
          <div style={{ ...mono, fontSize: 11, color: theme.primary, marginTop: 8 }}>
            Chatuchak Weekend Market is open today.
          </div>
        )}
      </Card>
    )
  }

  if (theme.phase === 'yogyakarta') {
    const hour = new Date().getHours()
    return (
      <Card>
        <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, marginBottom: 6 }}>TEMPLE NOTE</div>
        {hour < 4 && (
          <div style={{ fontSize: 13, color: theme.primary, marginBottom: 6 }}>
            Borobudur sunrise pickup: 3:30 AM · Set your alarm now.
          </div>
        )}
        <div style={{ fontSize: 12, color: theme.muted, lineHeight: 1.6 }}>
          Prambanan: open until 5:30 PM<br />
          Ratu Boko: sunset views, ~$2 entry
        </div>
      </Card>
    )
  }

  return null
}
