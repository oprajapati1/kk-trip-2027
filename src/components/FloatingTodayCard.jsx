import { useState } from 'react'
import { useTheme } from '../theme/useTheme'
import { useCurrentPhase } from '../hooks/useCurrentPhase'
import { useCriticalRef } from '../hooks/useCriticalRef'
import { PHASES, TRIP_START, VIPASSANA_START } from '../data/phases'
import { DAILY_LOCATIONS } from '../data/dailyLocations'
import CurrencyWidget from './CurrencyWidget'

function copyToClipboard(text) {
  navigator.clipboard?.writeText(text).catch(() => {})
}

export default function FloatingTodayCard() {
  const theme = useTheme()
  const phase = useCurrentPhase()
  const ref = useCriticalRef()
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const mono = { fontFamily: 'Courier New, monospace' }

  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)
  const dayNum = Math.ceil((now - TRIP_START) / 86400000)
  const isOnTrip = dayNum >= 1 && dayNum <= 21
  const todayData = DAILY_LOCATIONS.find(d => d.date === todayStr)
  const phaseData = PHASES.find(p => p.themeKey === phase)
  const isVipassana = phase === 'vipassana'
  const vipassanaDay = isVipassana
    ? Math.min(10, Math.max(1, Math.ceil((now - VIPASSANA_START) / 86400000)))
    : null

  function handleCopy(e) {
    e.stopPropagation()
    copyToClipboard(ref.value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 20, maxWidth: 224 }}>
      <div
        className="glass-panel"
        style={{
          background: theme.glassBackground,
          border: `1px solid ${theme.border}`,
          borderRadius: 12,
          padding: '10px 12px',
          cursor: isVipassana ? 'default' : 'pointer',
          transition: theme.animations ? 'all 0.25s ease' : 'none',
        }}
        onClick={() => !isVipassana && setExpanded(e => !e)}
      >
        {/* Day / phase line */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: isVipassana ? 4 : 0 }}>
          <span style={{ ...mono, fontSize: 11, color: theme.primary, fontWeight: 600 }}>
            {isVipassana
              ? `Day ${vipassanaDay} of 10`
              : isOnTrip
                ? `Day ${dayNum} of 21`
                : 'SE Asia 2026'}
          </span>
          {phaseData && (
            <span style={{ fontSize: 12 }}>{phaseData.flag}</span>
          )}
        </div>

        {isVipassana ? (
          <div style={{ ...mono, fontSize: 8, color: theme.muted, letterSpacing: 2 }}>NOBLE SILENCE</div>
        ) : (
          /* Critical ref with copy */
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 5 }} onClick={handleCopy}>
            <span style={{ ...mono, fontSize: 8, color: theme.muted, letterSpacing: 1, flexShrink: 0 }}>{ref.label}:</span>
            <span style={{
              ...mono, fontSize: 8, color: copied ? theme.primary : theme.text,
              background: theme.surface, borderRadius: 4, padding: '1px 5px',
              border: `1px solid ${theme.border}`, cursor: 'copy',
              maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{copied ? '✓ copied' : ref.value}</span>
          </div>
        )}

        {/* Expanded: first pin + currency */}
        {expanded && !isVipassana && (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${theme.border}` }}>
            {todayData?.pins[0] && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: theme.text, lineHeight: 1.3 }}>{todayData.pins[0].name}</div>
                {todayData.pins[0].hours && (
                  <div style={{ ...mono, fontSize: 9, color: theme.muted, marginTop: 2 }}>{todayData.pins[0].hours}</div>
                )}
              </div>
            )}
            <CurrencyWidget />
          </div>
        )}
      </div>
    </div>
  )
}
