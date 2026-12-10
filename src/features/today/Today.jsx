import { useState, useEffect } from 'react'
import { IconPlaneDeparture, IconTicket, IconCloud, IconBell, IconCoin, IconChevronRight } from '@tabler/icons-react'
import { useTheme } from '../../theme/useTheme'
import { useWeather } from '../../hooks/useWeather'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { useAppStore } from '../../store/useAppStore'
import { TRIP } from '../../data/trip'
import { useTripNow } from '../../hooks/useCurrentPhase'
import RainPlanCard from './RainPlanCard'
import CurrencyWidget from '../../components/CurrencyWidget'
import DayDetail from './DayDetail'
import DayHeader from '../../components/DayHeader'
import DayPlan from '../../components/DayPlan'
import BookingCard from '../../components/BookingCard'
import { Section, SoftButton } from '../../components/ui'

const DEPARTURE = new Date(TRIP.departure)
const DEPARTURE_LABEL = DEPARTURE.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: TRIP.homeTz })

function useCountdown(target) {
  const [cd, setCd] = useState({ days: 0, hrs: 0, mins: 0, done: false })
  useEffect(() => {
    const tick = () => {
      const diff = target - new Date()
      if (diff <= 0) { setCd({ days: 0, hrs: 0, mins: 0, done: true }); return }
      setCd({
        days: Math.floor(diff / 86400000),
        hrs: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        done: false,
      })
    }
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [target])
  return cd
}

function activeBookings(bookings, now) {
  return bookings
    .filter(b => {
      const start = new Date(b.contextWindow.start)
      const end = new Date(b.contextWindow.end)
      return now >= start && now <= end
    })
    .sort((a, b) => new Date(a.contextWindow.start) - new Date(b.contextWindow.start))
}

function urgentRemindersFor(todos, bookings, now) {
  const out = []
  const sevenDays = 7 * 86400000

  // Pending bookings with looming context windows
  for (const b of bookings) {
    if (b.status === 'pending' || b.status === 'tbd') {
      const start = new Date(b.contextWindow.start)
      const dist = start - now
      if (dist > 0 && dist < sevenDays) {
        const days = Math.ceil(dist / 86400000)
        out.push({ key: `b-${b.id}`, text: `${b.title}: ${b.status === 'tbd' ? 'not booked yet' : 'waiting to confirm'}, starts in ${days} day${days === 1 ? '' : 's'}` })
      }
    }
  }

  // Urgent uncompleted todos
  for (const t of todos) {
    if (t.urgent && !t.completed) {
      out.push({ key: `t-${t.id}`, text: t.text })
    }
  }

  return out.slice(0, 6)
}


export default function Today() {
  const theme = useTheme()
  const { todos, bookings, selectedDay, setActivePanel, setBookingsDrawerOpen } = useAppStore()
  const cd = useCountdown(DEPARTURE)

  const { now, phase, date: todayStr, dayNum } = useTripNow()
  const weather = useWeather(phase)
  const isOnTrip = dayNum !== null
  const todayData = DAILY_LOCATIONS.find(d => d.date === todayStr)

  // If a non-today day is selected, render that day's detail view instead.
  if (selectedDay && selectedDay !== todayStr) {
    return <DayDetail date={selectedDay} />
  }

  const activeBookingsList = activeBookings(bookings, now).slice(0, 2)
  const reminders = urgentRemindersFor(todos, bookings, now)

  return (
    <div style={{ padding: '16px 16px 90px' }}>

      {!cd.done && !isOnTrip && (
        <Section icon={IconPlaneDeparture} label={`You leave ${DEPARTURE_LABEL}`}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ val: cd.days, label: 'days' }, { val: cd.hrs, label: 'hours' }, { val: cd.mins, label: 'minutes' }].map(c => (
              <div key={c.label} style={{
                flex: 1, textAlign: 'center', background: theme.card, border: `1px solid ${theme.border}`,
                borderRadius: 16, padding: '12px 0 10px',
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: theme.primary, lineHeight: 1.1 }}>{c.val}</div>
                <div style={{ fontSize: 13, color: theme.muted, marginTop: 2 }}>{c.label}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {isOnTrip && todayData && <DayHeader day={todayData} dayCount={TRIP.dayCount} />}

      {weather && isOnTrip && (
        <Section icon={IconCloud} label="Weather">
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: theme.card, borderRadius: 16, padding: '12px 14px', border: `1px solid ${theme.border}`,
          }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: theme.primary }}>{weather.temp}°C</div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, color: theme.body, textTransform: 'capitalize' }}>{weather.desc}</div>
              <div style={{ fontSize: 13, color: theme.muted }}>Feels like {weather.feels}°</div>
            </div>
          </div>
        </Section>
      )}

      {activeBookingsList.length > 0 && (
        <Section icon={IconTicket} label={activeBookingsList.length === 1 ? 'Booking for now' : 'Bookings for now'}>
          {activeBookingsList.map(b => <BookingCard key={b.id} booking={b} />)}
        </Section>
      )}

      {isOnTrip && todayData && <RainPlanCard day={todayData} rainSoon={!!weather?.rainSoon} />}
      {isOnTrip && todayData && <DayPlan day={todayData} />}

      {reminders.length > 0 && (
        <Section icon={IconBell} label="Don't forget">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {reminders.map(r => (
              <div key={r.key} style={{
                fontSize: 14, color: theme.tipText, padding: '9px 12px', background: theme.tipBg,
                borderRadius: 12, lineHeight: 1.45,
              }}>{r.text}</div>
            ))}
          </div>
        </Section>
      )}

      <Section icon={IconCoin} label="Money converter">
        <CurrencyWidget />
      </Section>

      <div style={{ display: 'flex', gap: 8 }}>
        <SoftButton onClick={() => setBookingsDrawerOpen(true)} style={{ flex: 1 }}>All bookings<IconChevronRight size={16} aria-hidden="true" /></SoftButton>
        <SoftButton onClick={() => setActivePanel('overview')} style={{ flex: 1 }}>Whole trip<IconChevronRight size={16} aria-hidden="true" /></SoftButton>
      </div>
    </div>
  )
}
