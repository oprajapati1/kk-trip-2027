import { useState } from 'react'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'

const EMOJIS = ['🌊', '🏯', '🌴', '🍜', '🛵', '⛵', '🌅', '🎉', '😴', '🧘', '💚', '✈️']

export default function Journal() {
  const theme = useTheme()
  const { journal, addJournal } = useAppStore()
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('')
  const isVipassana = theme.phase === 'vipassana'
  const mono = { fontFamily: 'Courier New, monospace' }

  function handleAdd() {
    if (!text.trim()) return
    addJournal({ emoji, text: text.trim() })
    setText('')
    setEmoji('')
  }

  const sorted = [...journal].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div style={{ padding: '12px 14px 24px' }}>
      {/* Entry form */}
      <div style={{
        background: theme.surface, border: `1px solid ${theme.border}`,
        borderRadius: 12, padding: 14, marginBottom: 16,
      }}>
        {!isVipassana && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => setEmoji(emoji === e ? '' : e)} style={{
                fontSize: 17, background: emoji === e ? theme.primary + '22' : 'transparent',
                border: `1px solid ${emoji === e ? theme.primary : theme.border}`,
                borderRadius: 5, padding: '3px 5px', cursor: 'pointer',
              }}>{e}</button>
            ))}
          </div>
        )}
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={isVipassana ? 'What arose today?' : 'What happened today?'}
          rows={isVipassana ? 5 : 3}
          style={{
            width: '100%', background: 'transparent', border: 'none',
            color: theme.text,
            fontSize: isVipassana ? 15 : 13,
            fontFamily: 'Georgia, serif',
            lineHeight: 1.7, resize: 'none', outline: 'none',
            letterSpacing: isVipassana ? '0.02em' : 'normal',
          }}
        />
        <button
          onClick={handleAdd}
          disabled={!text.trim()}
          style={{
            marginTop: 8, padding: '6px 16px', borderRadius: 7,
            background: text.trim() ? theme.primary : theme.surface,
            border: `1px solid ${text.trim() ? theme.primary : theme.border}`,
            color: text.trim() ? '#000' : theme.muted,
            fontFamily: 'Courier New, monospace', fontSize: 9,
            cursor: text.trim() ? 'pointer' : 'default',
          }}
        >Save</button>
      </div>

      {/* Previous entries */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {sorted.map(entry => (
          <div key={entry.id} style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: 10, padding: 12,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
              <span style={{ ...mono, fontSize: 8, color: theme.muted, letterSpacing: 1 }}>
                {new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
              </span>
              {entry.emoji && <span style={{ fontSize: 17 }}>{entry.emoji}</span>}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: theme.text, lineHeight: 1.65, fontFamily: 'Georgia, serif' }}>{entry.text}</p>
          </div>
        ))}
        {sorted.length === 0 && (
          <div style={{ textAlign: 'center', color: theme.muted, fontSize: 13, paddingTop: 24 }}>No entries yet.</div>
        )}
      </div>
    </div>
  )
}
