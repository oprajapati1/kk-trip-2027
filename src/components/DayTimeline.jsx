import { useRef, useEffect } from 'react'
import { useTheme } from '../theme/useTheme'
import { useAppStore } from '../store/useAppStore'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import { PHASES } from '../data/trip'
import { useTripNow } from '../hooks/useCurrentPhase'

const PHASE_PRIMARY = Object.fromEntries(PHASES.map(p => [p.key, p.color]))

export default function DayTimeline() {
  const theme = useTheme()
  const { selectedDay, setSelectedDay, setActivePanel } = useAppStore()
  const selectDay = (d) => { setSelectedDay(d); if (d) setActivePanel('today') }
  const scrollRef = useRef(null)
  const { date: today } = useTripNow()

  // Scroll active/today chip into view on mount
  useEffect(() => {
    if (!scrollRef.current) return
    const active = scrollRef.current.querySelector('[data-active="true"]')
      || scrollRef.current.querySelector('[data-today="true"]')
    if (active) active.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [])

  return (
    <div
      ref={scrollRef}
      style={{
        display: 'flex', gap: 4, overflowX: 'auto', padding: '6px 12px 4px',
        scrollbarWidth: 'none', flexShrink: 0, alignItems: 'center',
      }}
    >
      {DAILY_LOCATIONS.map(day => {
        const color = PHASE_PRIMARY[day.phase] || theme.primary
        const isSelected = selectedDay === day.date
        const isToday = today === day.date
        return (
          <button
            key={day.date}
            aria-label={`Day ${day.dayNum}, ${new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
            data-active={isSelected}
            data-today={isToday}
            onClick={() => selectDay(isSelected ? null : day.date)}
            style={{
              flexShrink: 0, width: 46, padding: '6px 3px 5px', borderRadius: 14,
              background: isSelected ? theme.primary : theme.card,
              border: `1.5px solid ${isSelected ? theme.primary : isToday ? theme.primary : theme.border}`,
              color: isSelected ? theme.onPrimary : theme.text,
              cursor: 'pointer', textAlign: 'center',
              transition: theme.animations ? 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)' : 'none',
            }}
          >
            <div style={{ fontSize: 12, color: isSelected ? theme.onPrimary : theme.muted, lineHeight: 1.2 }}>
              {new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>{Number(day.date.slice(8))}</div>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, margin: '3px auto 0' }} />
          </button>
        )
      })}
    </div>
  )
}
