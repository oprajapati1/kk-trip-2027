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

function takeCodeFromLink() {
  const m = location.hash.match(/sync=([\w-]{16,64})/)
  if (!m) return
  const meta = readMeta()
  if (meta.code !== m[1]) writeMeta({ code: m[1], base: null, version: 0 })
  history.replaceState(null, '', location.pathname + location.search)
}

export function startSync() {
  takeCodeFromLink()
  const { code } = readMeta()
  if (!code) return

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
        setMeta: m => writeMeta({ ...readMeta(), ...m }),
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
