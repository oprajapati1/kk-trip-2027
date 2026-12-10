import { useState } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { DAILY_LOCATIONS } from '../../data/dailyLocations'
import { PHASE_TOKENS } from '../../theme/tokens'
import { PHASES, localDateAt, dayBounds } from '../../data/trip'
import RainPlanCard from './RainPlanCard'

const TYPE_ICON = {
  arrival: '✈', departure: '✈', accommodation: '⌂', activity: '◎', food: '◆', cafe: '☕',
  shopping: '🛍', beauty: '✿', temple: '⛩', nature: '▲', party: '✦', transport: '→', rain: '☔',
}
const PHASE_LABEL = Object.fromEntries(PHASES.map(p => [p.key, p.label]))
const BOOKING_TYPE_ICON = { flight: '✈', hotel: '🛏', activity: '◎', contact: '☎', transport: '→', visa: '📘', insurance: '🛡' }

function dateInBookingWindow(day, booking) {
  const [dayStart, dayEnd] = dayBounds(day.date, day.phase)
  const winStart = Date.parse(booking.contextWindow?.start)
  const winEnd = Date.parse(booking.contextWindow?.end)
  if (Number.isNaN(winStart) || Number.isNaN(winEnd)) return false
  return winEnd >= dayStart && winStart <= dayEnd
}

function copyToClipboard(text) {
  navigator.clipboard?.writeText(text).catch(() => {})
}

function BookingMini({ booking, theme }) {
  const [copied, setCopied] = useState(false)
  const mono = { fontFamily: 'Courier New, monospace' }
  const phone = booking.details?.phone
  const ref = booking.reference

  function copy(text) {
    copyToClipboard(text)
    setCopied(text)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{
      background: theme.surface, border: `1px solid ${theme.primary}55`,
      borderRadius: 8, padding: '8px 10px', marginBottom: 6,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: ref || phone ? 6 : 0 }}>
        <span style={{ fontSize: 13 }}>{BOOKING_TYPE_ICON[booking.type] || '◎'}</span>
        <span style={{ fontSize: 13, color: theme.text, fontWeight: 500 }}>{booking.title}</span>
      </div>
      {ref && (
        <button onClick={() => copy(ref)} style={{
          ...mono, fontSize: 10, color: copied === ref ? theme.primary : theme.text,
          background: 'rgba(255,255,255,0.04)', border: `1px solid ${theme.border}`,
          borderRadius: 5, padding: '3px 7px', marginRight: 5, cursor: 'copy',
        }}>{copied === ref ? '✓ copied' : ref}</button>
      )}
      {phone && (
        <a href={`tel:${phone.replace(/\s/g, '')}`} style={{
          ...mono, fontSize: 10, color: theme.primary,
          background: theme.primary + '15', border: `1px solid ${theme.primary}55`,
          borderRadius: 5, padding: '3px 7px', textDecoration: 'none', display: 'inline-block',
        }}>☎ {phone}</a>
      )}
    </div>
  )
}

export default function DayDetail({ date }) {
  const theme = useTheme()
  const { bookings, setSelectedDay } = useAppStore()
  const mono = { fontFamily: 'Courier New, monospace' }

  const day = DAILY_LOCATIONS.find(d => d.date === date)
  if (!day) {
    return (
      <div style={{ padding: 20, color: theme.muted }}>
        <div style={{ ...mono, fontSize: 10, letterSpacing: 2 }}>NO DAY DATA FOR {date}</div>
        <button onClick={() => setSelectedDay(null)} style={{
          marginTop: 12, ...mono, fontSize: 10, color: theme.primary,
          background: 'transparent', border: `1px solid ${theme.border}`,
          padding: '6px 10px', borderRadius: 6, cursor: 'pointer',
        }}>← BACK TO TODAY</button>
      </div>
    )
  }

  const phaseColor = PHASE_TOKENS[day.phase]?.primary || theme.primary
  const todayStr = localDateAt(new Date(), bookings)
  const isToday = date === todayStr

  const dateObj = new Date(date + 'T12:00:00')
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' })
  const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  // Active bookings for this day
  const dayBookings = bookings.filter(b => dateInBookingWindow(day, b)).slice(0, 3)

  // Tomorrow preview
  const idx = DAILY_LOCATIONS.findIndex(d => d.date === date)
  const tomorrow = idx >= 0 ? DAILY_LOCATIONS[idx + 1] : null

  return (
    <div style={{ padding: '12px 16px 80px' }}>
      {!isToday && (
        <button
          onClick={() => setSelectedDay(null)}
          style={{
            ...mono, fontSize: 9, letterSpacing: 1, color: theme.muted,
            background: 'transparent', border: 'none',
            padding: '0 0 10px', cursor: 'pointer', textAlign: 'left',
          }}
        >← BACK TO TODAY</button>
      )}

      {/* Phase stripe + header */}
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 10, marginBottom: 14 }}>
        <div style={{ width: 4, background: phaseColor, borderRadius: 2, flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: phaseColor, marginBottom: 4 }}>
            DAY {day.dayNum} · {(PHASE_LABEL[day.phase] || day.phase).toUpperCase()}
          </div>
          <div style={{ fontSize: 16, color: theme.text, fontWeight: 500, lineHeight: 1.3, marginBottom: 4 }}>
            {day.label}
          </div>
          <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>
            {weekday.toUpperCase()} · {monthDay.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Active bookings for this day */}
      {dayBookings.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 6 }}>BOOKINGS</div>
          {dayBookings.map(b => <BookingMini key={b.id} booking={b} theme={theme} />)}
        </div>
      )}

      <RainPlanCard day={day} rainSoon={false} />

      {/* Time-of-day blocks */}
      {day.blocks && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 8 }}>PLAN</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {['morning', 'afternoon', 'evening'].map(slot => day.blocks[slot] && (
              <div key={slot} style={{ display: 'flex', gap: 10 }}>
                <div style={{
                  ...mono, fontSize: 8, letterSpacing: 2, color: phaseColor,
                  width: 56, flexShrink: 0, paddingTop: 2,
                }}>{slot.toUpperCase()}</div>
                <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.55, flex: 1 }}>
                  {day.blocks[slot]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pin list */}
      {day.pins.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 8 }}>PLACES ({day.pins.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {day.pins.map(pin => (
              <div key={pin.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '8px 10px', background: theme.surface,
                border: `1px solid ${theme.border}`, borderRadius: 8,
              }}>
                <span style={{ fontSize: 13, opacity: 0.85, marginTop: 1, flexShrink: 0 }}>
                  {TYPE_ICON[pin.type] || '◎'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: theme.text, fontWeight: 500, marginBottom: 2 }}>{pin.name}</div>
                  {pin.cost && <div style={{ ...mono, fontSize: 9, color: phaseColor, marginBottom: 2 }}>{pin.cost}</div>}
                  {pin.hours && <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1, marginBottom: 4 }}>{pin.hours}</div>}
                  {pin.note && <div style={{ fontSize: 12, color: theme.text, lineHeight: 1.5, opacity: 0.9 }}>{pin.note}</div>}
                  {pin.practical && <div style={{ fontSize: 11, color: theme.muted, lineHeight: 1.5, marginTop: 4 }}>{pin.practical}</div>}
                  {pin.tips && (
                    <div style={{ fontSize: 11, color: theme.text, lineHeight: 1.5, marginTop: 4, paddingLeft: 8, borderLeft: `2px solid ${phaseColor}55`, opacity: 0.85 }}>
                      💡 {pin.tips}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tomorrow preview */}
      {tomorrow && (
        <div style={{
          marginTop: 20, padding: '10px 12px',
          background: theme.surface, border: `1px dashed ${theme.border}`,
          borderRadius: 8,
        }}>
          <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 4 }}>
            TOMORROW · {new Date(tomorrow.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
          </div>
          <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.4 }}>
            {tomorrow.label}
          </div>
          {tomorrow.blocks?.morning && (
            <div style={{ fontSize: 11, color: theme.muted, marginTop: 4, lineHeight: 1.5 }}>
              <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: phaseColor }}>AM:</span> {tomorrow.blocks.morning}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
