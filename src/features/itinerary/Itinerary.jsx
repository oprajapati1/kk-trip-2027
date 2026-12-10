import { useState, useEffect } from 'react'
import { PHASES } from '../../data/phases'
import { useTheme } from '../../theme/useTheme'

export default function Itinerary() {
  const theme = useTheme()
  const mono = { fontFamily: 'Courier New, monospace' }

  const activeIndex = PHASES.findIndex((p) => p.themeKey === theme.phase)
  const [selected, setSelected] = useState(activeIndex >= 0 ? activeIndex : 0)

  useEffect(() => {
    if (activeIndex >= 0) setSelected(activeIndex)
  }, [activeIndex])

  const phase = PHASES[selected]

  return (
    <div style={{ padding: '24px 16px' }}>
      {/* Phase selector */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginBottom: 20 }}>
        {PHASES.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setSelected(i)}
            style={{
              flexShrink: 0,
              background: selected === i ? 'rgba(255,255,255,0.12)' : theme.surface,
              border: `1px solid ${selected === i ? theme.primary + '88' : theme.border}`,
              borderRadius: 20, padding: '6px 14px',
              color: selected === i ? '#fff' : theme.muted,
              ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
              textTransform: 'uppercase', whiteSpace: 'nowrap',
              transition: theme.animations ? 'all 0.2s' : 'none',
            }}
          >{p.flag} {p.title}</button>
        ))}
      </div>

      {/* Phase header */}
      <div style={{
        background: theme.surface,
        border: `1px solid ${theme.primary}22`,
        borderRadius: 12, overflow: 'hidden', marginBottom: 16,
      }}>
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: `1px solid ${theme.primary}22`,
          background: `linear-gradient(135deg, ${theme.primary}08, transparent)`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div style={{ ...mono, fontSize: 9, letterSpacing: 3, color: theme.primary, marginBottom: 4 }}>
                PHASE {phase.phase} · {phase.days}
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 300, margin: 0 }}>{phase.flag} {phase.title}</h2>
              <p style={{ color: theme.muted, margin: '4px 0 0', fontSize: 13, fontStyle: 'italic' }}>{phase.vibe}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ ...mono, fontSize: 12, color: theme.muted }}>{phase.dates}</div>
              <div style={{ ...mono, fontSize: 16, color: theme.primary, fontWeight: 700, margin: '4px 0' }}>{phase.budget}</div>
              <div style={{ fontSize: 11, color: theme.muted }}>{phase.accommodation}</div>
            </div>
          </div>
        </div>

        {/* Day details */}
        {phase.highlights.map((h, hi) => (
          <div key={hi} style={{
            padding: '16px 20px',
            borderBottom: hi < phase.highlights.length - 1 ? `1px solid ${theme.border}` : 'none',
          }}>
            <div style={{ ...mono, fontSize: 9, letterSpacing: 3, color: theme.primary, opacity: 0.8 }}>{h.day}</div>
            <h3 style={{ fontSize: 15, fontWeight: 400, margin: '4px 0 10px', color: theme.text }}>{h.title}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {h.items.map((item, ii) => (
                <div key={ii} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: theme.primary, flexShrink: 0, marginTop: 7, opacity: 0.5 }} />
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: theme.muted }}>{item}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Prev / Next */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button
          onClick={() => setSelected(Math.max(0, selected - 1))}
          disabled={selected === 0}
          style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '8px 16px',
            color: selected === 0 ? theme.muted : theme.text,
            ...mono, fontSize: 11, cursor: selected === 0 ? 'default' : 'pointer',
          }}
        >← Prev</button>
        <button
          onClick={() => setSelected(Math.min(PHASES.length - 1, selected + 1))}
          disabled={selected === PHASES.length - 1}
          style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '8px 16px',
            color: selected === PHASES.length - 1 ? theme.muted : theme.text,
            ...mono, fontSize: 11, cursor: selected === PHASES.length - 1 ? 'default' : 'pointer',
          }}
        >Next →</button>
      </div>
    </div>
  )
}
