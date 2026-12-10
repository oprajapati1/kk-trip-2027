import { useState, useEffect } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useWeather } from '../../hooks/useWeather'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { useAppStore } from '../../store/useAppStore'
import { DEPARTURE, TRIP_START, VIPASSANA_START } from '../../data/phases'
import CurrencyWidget from '../../components/CurrencyWidget'
import DayDetail from './DayDetail'

const TYPE_ICON = { flight: '✈', hotel: '🛏', activity: '◎', contact: '☎', transport: '→', visa: '📘', insurance: '🛡' }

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
        out.push({ key: `b-${b.id}`, text: `${b.title} — ${b.status === 'tbd' ? 'not booked' : 'pending'} · in ${days}d` })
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

function copyToClipboard(text) {
  navigator.clipboard?.writeText(text).catch(() => {})
}

function BookingCard({ booking, theme }) {
  const [copied, setCopied] = useState(false)
  const mono = { fontFamily: 'Courier New, monospace' }
  const icon = TYPE_ICON[booking.type] || '◎'
  const phone = booking.details?.phone
  const ref = booking.reference

  const dateStr = typeof booking.date === 'string'
    ? new Date(booking.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : `${new Date(booking.date.start + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${new Date(booking.date.end + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`

  function copy(text) {
    copyToClipboard(text)
    setCopied(text)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{
      background: theme.surface, border: `1px solid ${theme.primary}55`,
      borderRadius: 10, padding: '10px 12px', marginBottom: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <span style={{ fontSize: 14, opacity: 0.85 }}>{icon}</span>
          <span style={{ fontSize: 14, fontWeight: 500, color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {booking.title}
          </span>
        </div>
        <span style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1, flexShrink: 0 }}>{dateStr}</span>
      </div>

      {ref && (
        <button
          onClick={() => copy(ref)}
          style={{
            ...mono, fontSize: 11, color: copied === ref ? theme.primary : theme.text,
            background: 'rgba(255,255,255,0.04)', border: `1px solid ${theme.border}`,
            borderRadius: 6, padding: '4px 8px', marginRight: 6, marginBottom: 4,
            cursor: 'copy',
          }}
        >{copied === ref ? '✓ copied' : ref}</button>
      )}

      {phone && (
        <a href={`tel:${phone.replace(/\s/g, '')}`}
          style={{
            ...mono, fontSize: 11, color: theme.primary,
            background: theme.primary + '15', border: `1px solid ${theme.primary}55`,
            borderRadius: 6, padding: '4px 8px', marginRight: 6, marginBottom: 4,
            display: 'inline-block', textDecoration: 'none',
          }}
        >☎ {phone}</a>
      )}

      {booking.details?.address && (
        <div style={{ fontSize: 11, color: theme.muted, marginTop: 4, lineHeight: 1.5 }}>
          {booking.details.address}
        </div>
      )}

      {booking.details?.notes && (
        <div style={{ fontSize: 12, color: theme.text, marginTop: 6, lineHeight: 1.5 }}>
          {booking.details.notes}
        </div>
      )}
    </div>
  )
}

function Section({ label, children }) {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  )
}

export default function Today() {
  const theme = useTheme()
  const { todos, bookings, selectedDay, setActivePanel, setBookingsDrawerOpen } = useAppStore()
  const weather = useWeather(theme.phase)
  const cd = useCountdown(DEPARTURE)
  const mono = { fontFamily: 'Courier New, monospace' }

  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)
  const dayNum = Math.ceil((now - TRIP_START) / 86400000)
  const isOnTrip = dayNum >= 1 && dayNum <= 21
  const todayData = DAILY_LOCATIONS.find(d => d.date === todayStr)

  // If a non-today day is selected, render that day's detail view instead.
  if (selectedDay && selectedDay !== todayStr) {
    return <DayDetail date={selectedDay} />
  }

  const activeBookingsList = activeBookings(bookings, now).slice(0, 2)
  const reminders = urgentRemindersFor(todos, bookings, now)

  // Vipassana days are handled by the full-screen overlay in App.jsx; the panel stays mounted
  // for the journal nav but Today shouldn't try to render booking/agenda noise.
  const isVipassana = theme.phase === 'vipassana'
  if (isVipassana) {
    const vipDay = Math.min(10, Math.max(1, Math.ceil((now - VIPASSANA_START) / 86400000)))
    return (
      <div style={{ padding: '24px 16px', textAlign: 'center', color: theme.muted }}>
        <div style={{ fontSize: 22, fontWeight: 300, color: theme.text, marginBottom: 6 }}>Day {vipDay} of 10</div>
        <div style={{ ...mono, fontSize: 9, letterSpacing: 3 }}>NOBLE SILENCE</div>
      </div>
    )
  }

  return (
    <div style={{ padding: '16px 16px 80px' }}>

      {/* Pre-trip countdown ─────────────────────────── */}
      {!cd.done && !isOnTrip && (
        <Section label={`DEPARTING ${DEPARTURE.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}`}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ val: cd.days, label: 'days' }, { val: cd.hrs, label: 'hrs' }, { val: cd.mins, label: 'min' }].map((c, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  ...mono, fontSize: 26, fontWeight: 700, color: theme.primary,
                  background: theme.surface, borderRadius: 8, padding: '8px 0',
                  border: `1px solid ${theme.border}`,
                }}>{c.val}</div>
                <div style={{ ...mono, fontSize: 8, color: theme.muted, letterSpacing: 2, marginTop: 3 }}>{c.label.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Today header ──────────────────────────────── */}
      {isOnTrip && todayData && (
        <Section label="TODAY">
          <div style={{ fontSize: 16, color: theme.text, fontWeight: 500, marginBottom: 2 }}>
            {todayData.label}
          </div>
          <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>
            DAY {todayData.dayNum} OF 21 · {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}
          </div>
        </Section>
      )}

      {/* Active bookings ───────────────────────────── */}
      {activeBookingsList.length > 0 && (
        <Section label={activeBookingsList.length === 1 ? 'NOW' : 'ACTIVE BOOKINGS'}>
          {activeBookingsList.map(b => (
            <BookingCard key={b.id} booking={b} theme={theme} />
          ))}
        </Section>
      )}

      {/* Today's plan ──────────────────────────────── */}
      {isOnTrip && todayData?.blocks && (
        <Section label="PLAN">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {['morning', 'afternoon', 'evening'].map(slot => todayData.blocks[slot] && (
              <div key={slot} style={{ display: 'flex', gap: 10 }}>
                <div style={{
                  ...mono, fontSize: 8, letterSpacing: 2, color: theme.primary,
                  width: 56, flexShrink: 0, paddingTop: 2,
                }}>{slot.toUpperCase()}</div>
                <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.55, flex: 1 }}>
                  {todayData.blocks[slot]}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Today's pins (fallback when no blocks) ────── */}
      {isOnTrip && !todayData?.blocks && todayData?.pins.length > 0 && (
        <Section label="AGENDA">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {todayData.pins.slice(0, 5).map(pin => (
              <div key={pin.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: theme.primary, flexShrink: 0, marginTop: 7, opacity: 0.6 }} />
                <div>
                  <div style={{ fontSize: 13, color: theme.text }}>{pin.name}</div>
                  {pin.hours && <div style={{ ...mono, fontSize: 9, color: theme.muted, marginTop: 1 }}>{pin.hours}</div>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Weather (during trip only) ───────────────── */}
      {weather && isOnTrip && (
        <Section label="WEATHER">
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: theme.surface, borderRadius: 10, padding: '10px 14px',
            border: `1px solid ${theme.border}`,
          }}>
            <div style={{ fontSize: 24, fontWeight: 300, color: theme.primary }}>{weather.temp}°C</div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: theme.muted, textTransform: 'capitalize' }}>{weather.desc}</div>
              <div style={{ ...mono, fontSize: 10, color: theme.muted }}>Feels {weather.feels}°</div>
            </div>
          </div>
        </Section>
      )}

      {/* Urgent reminders ─────────────────────────── */}
      {reminders.length > 0 && (
        <Section label="ACTION NEEDED">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {reminders.map(r => (
              <div key={r.key} style={{
                fontSize: 12, color: theme.text, padding: '7px 10px',
                background: theme.surface, borderRadius: 8,
                border: `1px solid ${theme.primary}44`,
                lineHeight: 1.4,
              }}>⚠ {r.text}</div>
            ))}
          </div>
        </Section>
      )}

      {/* Currency ─────────────────────────────────── */}
      <Section label="CURRENCY">
        <CurrencyWidget />
      </Section>

      {/* Quick links ──────────────────────────────── */}
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button
          onClick={() => setBookingsDrawerOpen(true)}
          style={{
            flex: 1, padding: '10px',
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 10, color: theme.text,
            ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
          }}
        >ALL BOOKINGS →</button>
        <button
          onClick={() => setActivePanel('overview')}
          style={{
            flex: 1, padding: '10px',
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 10, color: theme.text,
            ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
          }}
        >TRIP OVERVIEW →</button>
      </div>
    </div>
  )
}
