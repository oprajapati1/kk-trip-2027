// Syncs KK's data between devices through /api/state. Each device keeps the last state it synced
// ("base"); a sync merges what changed here and what changed elsewhere since then, item by item.

export const SYNC_KEYS = ['todos', 'packing', 'budget', 'journal', 'bookings', 'deletedSeedIds', 'rainDays', 'appliedPlanUpdates']
const BY_ID = new Set(['todos', 'budget', 'journal', 'bookings'])
const SETS = new Set(['deletedSeedIds', 'appliedPlanUpdates'])

// createdAt differs between devices for the same starter to-do, so it never counts as a change.
const norm = v => (v && typeof v === 'object' && !Array.isArray(v) && 'createdAt' in v ? { ...v, createdAt: undefined } : v)
const same = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b))

// This device's version wins when it changed since base; otherwise the other side's.
const pick = (b, l, r) => (same(l, b) ? r : l)

function mergeById(base = [], local = [], remote = []) {
  const toMap = arr => new Map((Array.isArray(arr) ? arr : []).filter(Boolean).map(x => [x.id, x]))
  const b = toMap(base), l = toMap(local), r = toMap(remote)
  const ids = [...r.keys(), ...[...l.keys()].filter(id => !r.has(id))]
  return ids.map(id => pick(b.get(id), l.get(id), r.get(id))).filter(Boolean)
}

function mergeMap(base = {}, local = {}, remote = {}) {
  const out = {}
  for (const k of new Set([...Object.keys(remote || {}), ...Object.keys(local || {})])) {
    const v = pick(base?.[k], local?.[k], remote?.[k])
    if (v !== undefined) out[k] = v
  }
  return out
}

export function mergeState(base, local, remote) {
  const out = {}
  for (const k of SYNC_KEYS) {
    if (BY_ID.has(k)) out[k] = mergeById(base?.[k], local?.[k], remote?.[k])
    else if (SETS.has(k)) out[k] = [...new Set([...(remote?.[k] || []), ...(local?.[k] || [])])]
    else out[k] = mergeMap(base?.[k], local?.[k], remote?.[k])
  }
  return out
}

export const pickSynced = s => Object.fromEntries(SYNC_KEYS.map(k => [k, s?.[k]]))

// One round: fetch, merge, save (retrying if another device saved first), then update this device.
// meta = { base, version }: the last state this device synced. With no base yet, the starter data
// (`seed`) stands in, so a new device never overwrites another device's changes with starter data.
export async function syncOnce({ getLocal, setLocal, getMeta, setMeta, api, seed }) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const sent = pickSynced(getLocal())
    const remote = await api.get()
    const base = getMeta().base || seed
    const merged = remote.data ? mergeState(base, sent, remote.data) : sent
    let version = remote.version
    if (!remote.data || !same(merged, remote.data)) {
      const res = await api.put(remote.version, merged)
      if (!res.ok) continue
      version = res.version
    }
    // She may have changed something while we were waiting; keep it on top.
    const now = pickSynced(getLocal())
    const final = same(now, sent) ? merged : mergeState(sent, now, merged)
    if (!same(final, now)) setLocal(final)
    setMeta({ base: merged, version })
    return { ok: true, version, pending: !same(final, merged) }
  }
  return { ok: false }
}
