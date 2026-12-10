import { useState } from 'react'
import { IconPlane, IconBed, IconSparkles, IconPhone, IconTrain, IconId, IconShieldCheck, IconCopy, IconCheck, IconMapPin } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { flightSummary } from '../data/bookings'

const BOOKING_ICON = { flight: IconPlane, hotel: IconBed, activity: IconSparkles, contact: IconPhone, transport: IconTrain, visa: IconId, insurance: IconShieldCheck }

function fmt(d) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// A booking with its confirmation number (tap to copy), phone, address and notes.
export default function BookingCard({ booking }) {
  const theme = useTheme()
  const [copied, setCopied] = useState(false)
  const Icon = BOOKING_ICON[booking.type] || IconSparkles
  const phone = booking.details?.phone
  const ref = booking.reference
  const dateStr = !booking.date ? '' : typeof booking.date === 'string' ? fmt(booking.date) : `${fmt(booking.date.start)} – ${fmt(booking.date.end)}`
  const flight = flightSummary(booking)

  function copy() {
    navigator.clipboard?.writeText(ref).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 16, padding: '12px 14px', marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: theme.accentBg, color: theme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={18} stroke={1.8} aria-hidden="true" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, lineHeight: 1.3 }}>{booking.title}</div>
          {dateStr && <div style={{ fontSize: 12, color: theme.muted }}>{dateStr}</div>}
        </div>
      </div>

      {flight && <div style={{ fontSize: 13, color: theme.body, marginTop: 8 }}>{flight}</div>}

      {(ref || phone) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {ref && (
            <button onClick={copy} aria-label={`Copy confirmation number ${ref}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600,
              padding: '6px 11px', borderRadius: 99, cursor: 'copy',
              background: theme.chipBg, color: copied ? theme.primary : theme.chipText, border: 'none',
            }}>
              {copied ? <IconCheck size={14} aria-hidden="true" /> : <IconCopy size={14} aria-hidden="true" />}
              {copied ? 'Copied' : `Confirmation ${ref}`}
            </button>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600,
              padding: '6px 11px', borderRadius: 99, textDecoration: 'none',
              background: theme.accentBg, color: theme.primary,
            }}><IconPhone size={14} aria-hidden="true" />Call {phone}</a>
          )}
        </div>
      )}

      {booking.details?.address && (
        <div style={{ display: 'flex', gap: 6, fontSize: 13, color: theme.body, marginTop: 8, lineHeight: 1.5 }}>
          <IconMapPin size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, color: theme.muted }} />{booking.details.address}
        </div>
      )}
      {booking.details?.notes && <div style={{ fontSize: 13, color: theme.body, marginTop: 6, lineHeight: 1.5 }}>{booking.details.notes}</div>}
    </div>
  )
}
