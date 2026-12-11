import { useState } from 'react'
import { IconWorld, IconSun, IconMoon, IconCopy, IconCheck, IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { useAppStore } from '../store/useAppStore'
import { useTripNow } from '../hooks/useCurrentPhase'
import { useCriticalRef } from '../hooks/useCriticalRef'
import { TRIP } from '../data/trip'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import CurrencyWidget from './CurrencyWidget'
import SyncRow from './SyncRow'

// Little card over the map: which day it is, the one confirmation number she needs now,
// a light/dark switch, and (tapped open) the first stop plus the money converter.
export default function FloatingTodayCard() {
  const theme = useTheme()
  const setThemeMode = useAppStore(s => s.setThemeMode)
  const showWholeTrip = useAppStore(s => s.showWholeTrip)
  const { phase: phaseData, date: todayStr, dayNum } = useTripNow()
  const ref = useCriticalRef()
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const isOnTrip = dayNum !== null
  const todayData = DAILY_LOCATIONS.find(d => d.date === todayStr)
  const dark = theme.mode === 'dark'

  function handleCopy(e) {
    e.stopPropagation()
    navigator.clipboard?.writeText(ref.value).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const chipBtn = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%',
    background: theme.glassBackground, border: `1px solid ${theme.border}`, color: theme.text, cursor: 'pointer',
  }

  return (
    <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top, 0px) + 14px)', left: 12, right: 12, zIndex: 20, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, pointerEvents: 'none' }}>
      <div
        className="glass-panel"
        style={{
          pointerEvents: 'auto', maxWidth: 240,
          background: theme.glassBackground, border: `1px solid ${theme.border}`,
          borderRadius: 16, padding: '9px 13px', cursor: 'pointer',
        }}
        onClick={() => setExpanded(e => !e)}
        aria-expanded={expanded}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14, color: theme.text, fontWeight: 700 }}>
            {isOnTrip ? `Day ${dayNum} of ${TRIP.dayCount}` : TRIP.name}
          </span>
          {phaseData && <span style={{ fontSize: 14 }}>{phaseData.flag}</span>}
          {expanded ? <IconChevronUp size={15} color={theme.muted} aria-hidden="true" /> : <IconChevronDown size={15} color={theme.muted} aria-hidden="true" />}
        </div>

        {ref && (
          <button onClick={handleCopy} aria-label={`Copy ${ref.label} ${ref.value}`} style={{
            display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, maxWidth: '100%',
            fontSize: 12, fontWeight: 600, padding: '3px 9px', borderRadius: 99, border: 'none', cursor: 'copy',
            background: theme.chipBg, color: copied ? theme.primary : theme.chipText,
          }}>
            {copied ? <IconCheck size={13} aria-hidden="true" /> : <IconCopy size={13} aria-hidden="true" />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{copied ? 'Copied' : `${ref.label}: ${ref.value}`}</span>
          </button>
        )}

        {expanded && (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${theme.border}` }} onClick={e => e.stopPropagation()}>
            <SyncRow />
            {todayData?.pins[0] && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 12, color: theme.muted }}>First stop</div>
                <div style={{ fontSize: 14, color: theme.text, fontWeight: 600, lineHeight: 1.3 }}>{todayData.pins[0].name}</div>
                {todayData.pins[0].hours && <div style={{ fontSize: 12, color: theme.muted, marginTop: 2 }}>{todayData.pins[0].hours}</div>}
              </div>
            )}
            <CurrencyWidget />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <button
        onClick={() => setThemeMode(dark ? 'light' : 'dark')}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={dark ? 'Light mode' : 'Dark mode'}
        className="glass-panel"
        style={{ ...chipBtn, pointerEvents: 'auto' }}
      >
        {dark ? <IconSun size={20} stroke={1.8} aria-hidden="true" /> : <IconMoon size={20} stroke={1.8} aria-hidden="true" />}
      </button>
      <button
        onClick={showWholeTrip}
        aria-label="Show the whole trip"
        title="Whole trip"
        className="glass-panel"
        style={{ ...chipBtn, pointerEvents: 'auto' }}
      >
        <IconWorld size={20} stroke={1.8} aria-hidden="true" />
      </button>
      </div>
    </div>
  )
}
