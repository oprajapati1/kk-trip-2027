// Turns on sync when this device has a sync code (from a link like …/#sync=CODE).
// Syncs on open, a couple of seconds after each change, when the app comes back to the
// foreground or online, and every minute while open.
import { useAppStore, starterState } from '../store/useAppStore'
import { syncOnce, pickSynced } from './engine'

const META_KEY = 'kk-trip-sync'

function readMeta() {
  try { return JSON.parse(localStorage.getItem(META_KEY)) || {} } catch { return {} }
}
function writeMeta(m) { localStorage.setItem(META_KEY, JSON.stringify(m)) }

// The code from a pasted sync link (or the bare code), or null.
export function parseSyncCode(text) {
  const t = String(text || '').trim()
  const m = t.match(/sync=([\w-]{16,64})/) || t.match(/^([\w-]{16,64})$/)
  return m ? m[1] : null
}

function saveCode(code) {
  if (readMeta().code !== code) writeMeta({ code, base: null, version: 0 })
}

function takeCodeFromLink() {
  const code = parseSyncCode(location.hash)
  if (!code) return
  saveCode(code)
  history.replaceState(null, '', location.pathname + location.search)
}

// For the "paste your sync link" box. Returns false if the text has no code in it.
export function connectSync(text) {
  const code = parseSyncCode(text)
  if (!code) return false
  saveCode(code)
  startSync()
  return true
}

export function syncStatus() {
  const { code, syncedAt } = readMeta()
  return { on: !!code, syncedAt: syncedAt || null }
}

let started = false

export function startSync() {
  takeCodeFromLink()
  const { code } = readMeta()
  if (!code || started) return
  started = true

  const url = `/api/state?code=${encodeURIComponent(code)}`
  const api = {
    async get() {
      const r = await fetch(url, { cache: 'no-store' })
      if (!r.ok) throw new Error(`sync get ${r.status}`)
      return r.json()
    },
    async put(baseVersion, data) {
      const r = await fetch(url, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ baseVersion, data }) })
      if (r.status === 409) return { ok: false }
      if (!r.ok) throw new Error(`sync put ${r.status}`)
      return { ok: true, ...(await r.json()) }
    },
  }

  let applying = false
  let running = false
  let again = false
  let timer = null

  async function run() {
    if (running) { again = true; return }
    if (!navigator.onLine) return
    running = true
    try {
      const res = await syncOnce({
        api,
        seed: starterState(),
        getLocal: () => useAppStore.getState(),
        setLocal: s => { applying = true; useAppStore.setState(s); applying = false },
        getMeta: () => readMeta(),
        setMeta: m => writeMeta({ ...readMeta(), ...m, syncedAt: new Date().toISOString() }),
      })
      if (res.pending) again = true
    } catch (e) {
      console.warn('[sync]', e.message)
    } finally {
      running = false
      if (again) { again = false; schedule() }
    }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(run, 2000) }

  const begin = () => {
    run()
    let last = pickSynced(useAppStore.getState())
    useAppStore.subscribe(s => {
      const now = pickSynced(s)
      if (Object.keys(now).every(k => now[k] === last[k])) return
      last = now
      if (!applying) schedule()
    })
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') run() })
    window.addEventListener('online', run)
    setInterval(() => { if (document.visibilityState === 'visible') run() }, 60_000)
  }
  if (useAppStore.persist.hasHydrated()) begin()
  else useAppStore.persist.onFinishHydration(begin)
}
