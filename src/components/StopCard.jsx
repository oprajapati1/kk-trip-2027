import { IconClock, IconTicket, IconTrain, IconBulb, IconNavigation, IconMap } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { TypeIcon } from './icons'
import { mapsLinks } from '../data/mapsLinks'
import { withDollars } from '../data/prices'
import { useCurrency } from '../hooks/useCurrency'

function Chip({ icon, children, theme }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 99, padding: '3px 9px',
      fontSize: 12, background: theme.chipBg, color: theme.chipText, lineHeight: 1.4,
    }}>
      {icon}{children}
    </span>
  )
}

// A stop with all its detail: icon, name, description, hours/price chips, how to get there,
// tip, and buttons that open it in Google Maps (and Naver Map in Korea).
export default function StopCard({ pin, phaseKey, when, number }) {
  const theme = useTheme()
  const rates = useCurrency()
  const $ = t => withDollars(t, rates)
  const tone = theme.typeColor(pin.type)
  const links = mapsLinks(pin, phaseKey)
  const chips = [pin.hours && { icon: <IconClock size={13} stroke={1.8} aria-hidden="true" />, text: pin.hours }, pin.cost && { icon: <IconTicket size={13} stroke={1.8} aria-hidden="true" />, text: $(pin.cost) }].filter(Boolean)

  return (
    <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 16, padding: '12px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: pin.note ? 8 : 0 }}>
        <div style={{
          position: 'relative', width: 34, height: 34, borderRadius: '50%', flexShrink: 0, background: tone.bg, color: tone.fg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <TypeIcon type={pin.type} size={18} stroke={1.8} aria-hidden="true" />
          {number != null && (
            <span aria-label={`Stop ${number}`} style={{
              position: 'absolute', top: -5, left: -5, minWidth: 18, height: 18, borderRadius: 99, padding: '0 4px',
              background: theme.primary, color: theme.onPrimary, fontSize: 12, fontWeight: 700, lineHeight: '18px', textAlign: 'center',
            }}>{number}</span>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, lineHeight: 1.3 }}>{pin.name}</div>
          {when && <div style={{ fontSize: 12, color: theme.muted }}>{when}</div>}
        </div>
      </div>

      {pin.note && <p style={{ fontSize: 14, color: theme.body, lineHeight: 1.55, margin: '0 0 8px' }}>{$(pin.note)}</p>}

      {chips.length > 0 && (
        <div data-testid="stop-chips" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {chips.map(c => <Chip key={c.text} icon={c.icon} theme={theme}>{c.text}</Chip>)}
        </div>
      )}

      {pin.practical && (
        <div style={{ display: 'flex', gap: 7, fontSize: 13, color: theme.body, lineHeight: 1.5, marginBottom: 8 }}>
          <IconTrain size={15} stroke={1.8} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, color: theme.muted }} />
          <span>{$(pin.practical)}</span>
        </div>
      )}

      {pin.tips && (
        <div data-testid="stop-tip" style={{
          display: 'flex', gap: 7, fontSize: 13, lineHeight: 1.5, borderRadius: 10, padding: '8px 10px',
          background: theme.tipBg, color: theme.tipText, marginBottom: links.length ? 10 : 0,
        }}>
          <IconBulb size={15} stroke={1.8} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{$(pin.tips)}</span>
        </div>
      )}

      {links.length > 0 && (
        <div style={{ display: 'flex', gap: 8 }}>
          {links.map((l, i) => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600,
              padding: '7px 12px', borderRadius: 99, textDecoration: 'none',
              background: i === 0 ? theme.accentBg : 'transparent', color: theme.primary,
              border: `1px solid ${i === 0 ? 'transparent' : theme.border}`,
            }}>
              {i === 0 ? <IconNavigation size={14} stroke={2} aria-hidden="true" /> : <IconMap size={14} stroke={2} aria-hidden="true" />}
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
