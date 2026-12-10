import Card from '../../components/Card'
import { useTheme } from '../../theme/useTheme'
import { PHASES } from '../../data/phases'

function getTodayAgenda() {
  const today = new Date().toISOString().slice(0, 10)
  const phase = PHASES.find((p) => today >= p.startDate && today <= p.endDate)
  if (!phase) return null
  return { phase, highlight: phase.highlights[0] }
}

export default function AgendaCard() {
  const theme = useTheme()
  const agenda = getTodayAgenda()
  const mono = { fontFamily: 'Courier New, monospace' }

  if (!agenda) return null

  const { highlight } = agenda

  return (
    <Card>
      <div style={{ ...mono, fontSize: 9, letterSpacing: 2, color: theme.muted, marginBottom: 8 }}>TODAY</div>
      <div style={{ fontSize: 15, color: theme.text, marginBottom: 10 }}>{highlight.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {highlight.items.slice(0, 3).map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: theme.primary, flexShrink: 0, marginTop: 7, opacity: 0.6 }} />
            <span style={{ fontSize: 12, color: theme.muted, lineHeight: 1.5 }}>{item}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
