import { useState } from 'react'
import { localDateAt } from '../../data/trip'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { BOOKING_TYPES, airportIso, isoToLocalInput, flightSummary, resolveWindowValue } from '../../data/bookings'

const TYPE_ICON = { flight: '✈', hotel: '🛏', activity: '◎', contact: '☎', transport: '→', visa: '📘', insurance: '🛡' }
const STATUS_COLOR = { confirmed: '#22C55E', pending: '#E8A838', tbd: '#94A3B8' }

function bookingDateStr(b) {
  if (!b.date) return ''
  if (typeof b.date === 'string') {
    return new Date(b.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  const a = new Date(b.date.start + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const c = new Date(b.date.end + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${a} – ${c}`
}

function sortKey(b) {
  if (!b.date) return '9999'
  return typeof b.date === 'string' ? b.date : b.date.start
}

function BookingForm({ initial, onSubmit, onCancel, theme }) {
  const isRange = initial && typeof initial.date === 'object' && initial.date !== null
  const [type, setType] = useState(initial?.type || 'flight')
  const [title, setTitle] = useState(initial?.title || '')
  const [dateMode, setDateMode] = useState(isRange ? 'range' : 'single')
  const [dateSingle, setDateSingle] = useState(typeof initial?.date === 'string' ? initial.date : '')
  const [dateStart, setDateStart] = useState(isRange ? initial.date.start : '')
  const [dateEnd, setDateEnd] = useState(isRange ? initial.date.end : '')
  const [reference, setReference] = useState(initial?.reference || '')
  const [phone, setPhone] = useState(initial?.details?.phone || '')
  const [address, setAddress] = useState(initial?.details?.address || '')
  const [notes, setNotes] = useState(initial?.details?.notes || '')
  const [status, setStatus] = useState(initial?.status || 'tbd')
  const [windowStart, setWindowStart] = useState(isoToLocalInput(initial?.contextWindow?.start))
  const [windowEnd, setWindowEnd] = useState(isoToLocalInput(initial?.contextWindow?.end))
  const [from, setFrom] = useState(initial?.from || '')
  const [to, setTo] = useState(initial?.to || '')
  const [departs, setDeparts] = useState(isoToLocalInput(initial?.departs))
  const [arrives, setArrives] = useState(isoToLocalInput(initial?.arrives))
  const mono = { fontFamily: 'Courier New, monospace' }

  const inputStyle = {
    background: 'rgba(0,0,0,0.25)', color: theme.text,
    border: `1px solid ${theme.border}`, borderRadius: 6,
    padding: '7px 9px', fontSize: 12, outline: 'none',
    fontFamily: 'inherit', width: '100%',
  }
  const labelStyle = {
    ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted,
    marginBottom: 4, display: 'block',
  }

  function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    const date = dateMode === 'range'
      ? (dateStart && dateEnd ? { start: dateStart, end: dateEnd } : null)
      : (dateSingle || null)
    onSubmit({
      type, title: title.trim(),
      date,
      reference: reference.trim() || null,
      details: {
        ...(initial?.details || {}),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      status,
      ...(type === 'flight' ? {
        from: from.trim().toUpperCase(), to: to.trim().toUpperCase(),
        departs: airportIso(departs, from), arrives: airportIso(arrives, to),
      } : {}),
      contextWindow: {
        start: resolveWindowValue(windowStart || (typeof date === 'string' ? `${date}T00:00` : date?.start ? `${date.start}T00:00` : `${localDateAt(new Date())}T00:00`), initial?.contextWindow?.start),
        end: resolveWindowValue(windowEnd || (typeof date === 'string' ? `${date}T23:59` : date?.end ? `${date.end}T23:59` : `${localDateAt(new Date())}T23:59`), initial?.contextWindow?.end),
      },
    })
  }

  return (
    <form onSubmit={submit} style={{
      background: theme.surface, border: `1px solid ${theme.primary}44`,
      borderRadius: 10, padding: 12, marginBottom: 8,
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>TYPE</label>
          <select value={type} onChange={e => setType(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }}>
            {BOOKING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>STATUS</label>
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }}>
            {['confirmed', 'pending', 'tbd'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label style={labelStyle}>TITLE</label>
        <input type="text" value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} autoFocus />
      </div>

      <div>
        <label style={labelStyle}>DATE</label>
        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          {['single', 'range'].map(m => (
            <button key={m} type="button" onClick={() => setDateMode(m)} style={{
              ...mono, fontSize: 9, letterSpacing: 1, padding: '4px 10px', borderRadius: 5,
              background: dateMode === m ? theme.primary + '20' : 'transparent',
              border: `1px solid ${dateMode === m ? theme.primary + '55' : theme.border}`,
              color: dateMode === m ? theme.primary : theme.muted, cursor: 'pointer',
            }}>{m.toUpperCase()}</button>
          ))}
        </div>
        {dateMode === 'single' ? (
          <input type="date" value={dateSingle} onChange={e => setDateSingle(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} />
        ) : (
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="date" value={dateStart} onChange={e => setDateStart(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} />
            <input type="date" value={dateEnd} onChange={e => setDateEnd(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} />
          </div>
        )}
      </div>

      {type === 'flight' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>FROM (AIRPORT CODE)</label>
              <input type="text" value={from} onChange={e => setFrom(e.target.value)} maxLength={3} placeholder="BOS" style={{ ...inputStyle, ...mono, fontSize: 11, textTransform: 'uppercase' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>TO</label>
              <input type="text" value={to} onChange={e => setTo(e.target.value)} maxLength={3} placeholder="HND" style={{ ...inputStyle, ...mono, fontSize: 11, textTransform: 'uppercase' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>DEPARTS (LOCAL TIME)</label>
              <input type="datetime-local" value={departs} onChange={e => setDeparts(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 10 }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>ARRIVES (LOCAL TIME)</label>
              <input type="datetime-local" value={arrives} onChange={e => setArrives(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 10 }} />
            </div>
          </div>
        </div>
      )}

      <div>
        <label style={labelStyle}>REFERENCE</label>
        <input type="text" value={reference} onChange={e => setReference(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} placeholder="confirmation # / ticket #" />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>PHONE</label>
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} placeholder="+81 … / +82 …" />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>ADDRESS / URL</label>
          <input type="text" value={address} onChange={e => setAddress(e.target.value)} style={{ ...inputStyle, ...mono, fontSize: 11 }} />
        </div>
      </div>

      <div>
        <label style={labelStyle}>NOTES</label>
        <textarea
          value={notes} onChange={e => setNotes(e.target.value)} rows={2}
          style={{ ...inputStyle, fontSize: 12, resize: 'vertical', fontFamily: 'inherit' }}
        />
      </div>

      <details style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>
        <summary style={{ cursor: 'pointer', padding: '4px 0' }}>SURFACE WINDOW (advanced)</summary>
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          <input type="datetime-local" value={windowStart} onChange={e => setWindowStart(e.target.value)} style={{ ...inputStyle, fontSize: 10 }} />
          <input type="datetime-local" value={windowEnd} onChange={e => setWindowEnd(e.target.value)} style={{ ...inputStyle, fontSize: 10 }} />
        </div>
      </details>

      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        <button type="submit" style={{
          flex: 1, padding: '8px', background: theme.primary + '20', border: `1px solid ${theme.primary}88`,
          color: theme.primary, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
        }}>{initial ? 'SAVE' : 'ADD'}</button>
        <button type="button" onClick={onCancel} style={{
          padding: '8px 14px', background: 'transparent', border: `1px solid ${theme.border}`,
          color: theme.muted, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
        }}>CANCEL</button>
      </div>
    </form>
  )
}

function BookingRow({ booking, onEdit, theme }) {
  const mono = { fontFamily: 'Courier New, monospace' }
  const statusColor = STATUS_COLOR[booking.status] || theme.muted
  return (
    <button
      onClick={() => onEdit(booking.id)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        background: theme.surface, border: `1px solid ${theme.border}`,
        borderRadius: 8, padding: '10px 12px',
        cursor: 'pointer', textAlign: 'left', width: '100%',
      }}
    >
      <span style={{ fontSize: 14, opacity: 0.85, marginTop: 1 }}>{TYPE_ICON[booking.type] || '◎'}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {booking.title}
          </span>
          <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: statusColor, flexShrink: 0 }}>
            ● {booking.status?.toUpperCase()}
          </span>
        </div>
        <div style={{ ...mono, fontSize: 9, color: theme.muted, letterSpacing: 1 }}>
          {bookingDateStr(booking).toUpperCase()}
          {booking.reference && <> · {booking.reference}</>}
        </div>
        {flightSummary(booking) && (
          <div style={{ ...mono, fontSize: 9, color: theme.text, marginTop: 3 }}>{flightSummary(booking)}</div>
        )}
        {booking.details?.phone && (
          <div style={{ ...mono, fontSize: 10, color: theme.primary, marginTop: 3 }}>
            ☎ {booking.details.phone}
          </div>
        )}
      </div>
    </button>
  )
}

export default function BookingsDrawer() {
  const theme = useTheme()
  const { bookings, addBooking, updateBooking, deleteBooking, bookingsDrawerOpen, setBookingsDrawerOpen } = useAppStore()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const mono = { fontFamily: 'Courier New, monospace' }

  if (!bookingsDrawerOpen) return null

  const sorted = [...bookings].sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
  const editingBooking = editingId ? bookings.find(b => b.id === editingId) : null

  function close() {
    setBookingsDrawerOpen(false)
    setAdding(false)
    setEditingId(null)
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 250, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'flex-end' }}
      onClick={close}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="glass-panel"
        style={{
          width: '100%', maxWidth: 640, margin: '0 auto', maxHeight: '90dvh',
          background: theme.glassBackground, color: theme.text,
          borderRadius: '20px 20px 0 0',
          borderTop: `1px solid ${theme.border}`,
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Handle + header */}
        <div style={{ flexShrink: 0, padding: '12px 16px 8px', borderBottom: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            <div style={{ width: 32, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 16, color: theme.text, fontWeight: 500 }}>Bookings</div>
              <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginTop: 2 }}>
                {bookings.length} TOTAL
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {!adding && !editingId && (
                <button
                  onClick={() => setAdding(true)}
                  style={{
                    padding: '7px 12px', background: theme.primary + '20', border: `1px solid ${theme.primary}88`,
                    color: theme.primary, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
                  }}
                >+ ADD</button>
              )}
              <button
                onClick={close}
                style={{
                  padding: '7px 12px', background: theme.surface, border: `1px solid ${theme.border}`,
                  color: theme.muted, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
                }}
              >CLOSE</button>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px calc(20px + env(safe-area-inset-bottom))' }}>
          {adding && (
            <BookingForm
              theme={theme}
              onSubmit={(b) => { addBooking(b); setAdding(false) }}
              onCancel={() => setAdding(false)}
            />
          )}

          {editingBooking && (
            <div>
              <BookingForm
                theme={theme}
                initial={editingBooking}
                onSubmit={(patch) => { updateBooking(editingId, patch); setEditingId(null) }}
                onCancel={() => setEditingId(null)}
              />
              <button
                onClick={() => { if (confirm('Delete this booking?')) { deleteBooking(editingId); setEditingId(null) } }}
                style={{
                  width: '100%', padding: '8px', marginBottom: 12,
                  background: 'transparent', border: `1px solid ${theme.border}`,
                  color: '#EF4444', borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
                }}
              >🗑 DELETE BOOKING</button>
            </div>
          )}

          {!adding && !editingId && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sorted.map(b => (
                <BookingRow key={b.id} booking={b} onEdit={setEditingId} theme={theme} />
              ))}
              {sorted.length === 0 && (
                <div style={{ ...mono, fontSize: 10, color: theme.muted, textAlign: 'center', padding: 32, letterSpacing: 1 }}>
                  NO BOOKINGS YET. TAP + ADD.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
