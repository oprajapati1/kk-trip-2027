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
  const mono = { fontFamily: 'Courier New, monospace' }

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
            data-active={isSelected}
            data-today={isToday}
            onClick={() => selectDay(isSelected ? null : day.date)}
            style={{
              flexShrink: 0, width: 42, padding: '5px 3px', borderRadius: 8,
              background: isSelected ? `${color}28` : isToday ? `${color}10` : 'rgba(255,255,255,0.04)',
              border: `1px solid ${isSelected ? `${color}88` : isToday ? `${color}44` : 'rgba(255,255,255,0.07)'}`,
              color: isSelected ? color : isToday ? color : theme.muted,
              cursor: 'pointer', textAlign: 'center',
              boxShadow: isToday && !isSelected ? `0 0 0 2px ${color}33` : 'none',
              transform: isSelected ? 'scale(1.06)' : 'scale(1)',
              transition: theme.animations ? 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)' : 'none',
            }}
          >
            <div style={{ ...mono, fontSize: 11, fontWeight: isSelected ? 600 : 400, lineHeight: 1 }}>{day.dayNum}</div>
            <div style={{ ...mono, fontSize: 7, opacity: 0.65, marginTop: 1 }}>
              {new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}
            </div>
          </button>
        )
      })}
    </div>
  )
}
