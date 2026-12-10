import { IconChevronLeft, IconTicket, IconCalendarEvent } from '@tabler/icons-react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { PHASES, localDateAt, dayBounds } from '../../data/trip'
import RainPlanCard from './RainPlanCard'
import DayPlan from '../../components/DayPlan'
import BookingCard from '../../components/BookingCard'
import { Section, SoftButton } from '../../components/ui'

const PHASE = Object.fromEntries(PHASES.map(p => [p.key, p]))

function dateInBookingWindow(day, booking) {
  const [dayStart, dayEnd] = dayBounds(day.date, day.phase)
  const winStart = Date.parse(booking.contextWindow?.start)
  const winEnd = Date.parse(booking.contextWindow?.end)
  if (Number.isNaN(winStart) || Number.isNaN(winEnd)) return false
  return winEnd >= dayStart && winStart <= dayEnd
}

function longDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

// Day header: city pill, title and date. Shared with Today.
export function DayHeader({ day, dayCount }) {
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

export { dateInBookingWindow }

export default function DayDetail({ date }) {
  const theme = useTheme()
  const { bookings, setSelectedDay } = useAppStore()

  const day = DAILY_LOCATIONS.find(d => d.date === date)
  if (!day) {
    return (
      <div style={{ padding: 20, color: theme.muted, fontSize: 14 }}>
        <div>There's no plan for {date}.</div>
        <SoftButton onClick={() => setSelectedDay(null)} style={{ marginTop: 12 }}>
          <IconChevronLeft size={16} aria-hidden="true" />Back to today
        </SoftButton>
      </div>
    )
  }

  const isToday = date === localDateAt(new Date(), bookings)
  const dayBookings = bookings.filter(b => dateInBookingWindow(day, b)).slice(0, 3)
  const idx = DAILY_LOCATIONS.findIndex(d => d.date === date)
  const tomorrow = idx >= 0 ? DAILY_LOCATIONS[idx + 1] : null

  return (
    <div style={{ padding: '14px 16px 90px' }}>
      {!isToday && (
        <button onClick={() => setSelectedDay(null)} style={{
          display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 600,
          color: theme.primary, background: 'transparent', border: 'none', padding: '0 0 12px', cursor: 'pointer',
        }}><IconChevronLeft size={16} aria-hidden="true" />Back to today</button>
      )}

      <DayHeader day={day} />

      {dayBookings.length > 0 && (
        <Section icon={IconTicket} label="Your bookings">
          {dayBookings.map(b => <BookingCard key={b.id} booking={b} />)}
        </Section>
      )}

      <RainPlanCard day={day} rainSoon={false} />
      <DayPlan day={day} />

      {tomorrow && (
        <Section icon={IconCalendarEvent} label={`Tomorrow · ${new Date(tomorrow.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`}>
          <button onClick={() => setSelectedDay(tomorrow.date)} style={{
            width: '100%', textAlign: 'left', cursor: 'pointer',
            background: theme.card, border: `1px dashed ${theme.border}`, borderRadius: 16, padding: '12px 14px',
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 4 }}>{tomorrow.label}</div>
            {tomorrow.blocks?.morning && <div style={{ fontSize: 13, color: theme.body, lineHeight: 1.5 }}>Morning: {tomorrow.blocks.morning}</div>}
          </button>
        </Section>
      )}
    </div>
  )
}
