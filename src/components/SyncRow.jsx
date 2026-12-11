import { useState, useEffect } from 'react'
import { IconCloudCheck, IconCloudOff } from '@tabler/icons-react'
import { useTheme } from '../theme/useTheme'
import { connectSync, syncStatus } from '../sync/startSync'

// In the top card: shows that her data is backed up and syncing, or lets her paste Om's sync link.
export default function SyncRow() {
  const theme = useTheme()
  const [status, setStatus] = useState(syncStatus)
  const [text, setText] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!status.on) return
    const id = setInterval(() => setStatus(syncStatus()), 3000)
    return () => clearInterval(id)
  }, [status.on])

  if (status.on) {
    const when = status.syncedAt ? new Date(status.syncedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'starting…'
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: theme.muted, marginBottom: 10 }}>
        <IconCloudCheck size={15} color={theme.primary} aria-hidden="true" />
        <span>Saved to the cloud · {when}</span>
      </div>
    )
  }

  function submit(e) {
    e.preventDefault()
    if (connectSync(text)) { setStatus(syncStatus()); setError(false) } else setError(true)
  }

  return (
    <form onSubmit={submit} style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: theme.muted, marginBottom: 6 }}>
        <IconCloudOff size={15} aria-hidden="true" />
        <span>Only saved on this phone. Paste Om’s sync link:</span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          value={text} onChange={e => setText(e.target.value)} placeholder="Sync link" aria-label="Sync link"
          style={{ flex: 1, minWidth: 0, fontSize: 16, padding: '6px 9px', borderRadius: 10, border: `1px solid ${error ? '#d4537e' : theme.border}`, background: 'transparent', color: theme.text }}
        />
        <button type="submit" style={{ fontSize: 13, fontWeight: 600, padding: '6px 11px', borderRadius: 10, border: 'none', background: theme.primary, color: '#fff', cursor: 'pointer' }}>Save</button>
      </div>
      {error && <div style={{ fontSize: 12, color: '#d4537e', marginTop: 4 }}>That doesn’t look like the link. Copy the whole thing from Om’s message.</div>}
    </form>
  )
}
