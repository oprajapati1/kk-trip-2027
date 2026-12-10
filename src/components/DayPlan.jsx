import { IconSun, IconSunHigh, IconMoon, IconMapPin, IconListDetails } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { Section } from './ui'
import StopCard from './StopCard'
import { withDollars } from '../data/prices'
import { useCurrency } from '../hooks/useCurrency'

const SLOTS = [
  { key: 'morning', label: 'Morning', icon: IconSun },
  { key: 'afternoon', label: 'Afternoon', icon: IconSunHigh },
  { key: 'evening', label: 'Evening', icon: IconMoon },
]

// The plan for a day (morning / afternoon / evening, in full) followed by every stop as a card.
export default function DayPlan({ day }) {
  const theme = useTheme()
  const rates = useCurrency()
  return (
    <>
      {day.blocks && (
        <Section icon={IconListDetails} label="The plan">
          <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 16, padding: '4px 14px' }}>
            {SLOTS.filter(s => day.blocks[s.key]).map((s, i, arr) => (
              <div key={s.key} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: i < arr.length - 1 ? `1px solid ${theme.border}` : 'none' }}>
                <s.icon size={18} stroke={1.8} aria-hidden="true" style={{ color: theme.primary, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: theme.text, marginBottom: 2 }}>{s.label}</div>
                  <div style={{ fontSize: 14, color: theme.body, lineHeight: 1.55 }}>{withDollars(day.blocks[s.key], rates)}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      {day.pins.length > 0 && (
        <Section icon={IconMapPin} label={`Places to go (${day.pins.length})`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(() => {
              let n = 0 // numbered like the map: only stops that can be placed on it
              return day.pins.map(pin => (
                <StopCard key={pin.id} pin={pin} phaseKey={day.phase}
                  number={Array.isArray(pin.coords) && pin.coords.length === 2 ? ++n : undefined} />
              ))
            })()}
          </div>
        </Section>
      )}
    </>
  )
}
