/* global process */
// Core of /api/state, kept free of Vercel and Redis so it can be tested.
// store: get(code) -> { version, data } ; cas(code, baseVersion, data) -> { ok, version }

const MAX_BYTES = 1_000_000

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export async function handleState(request, { store, isAllowed }) {
  const code = new URL(request.url).searchParams.get('code') || ''
  if (!(await isAllowed(code))) return json({ error: 'unknown sync code' }, 403)

  if (request.method === 'GET') return json(await store.get(code))

  if (request.method === 'PUT') {
    const text = await request.text()
    if (text.length > MAX_BYTES) return json({ error: 'too big' }, 413)
    let body
    try { body = JSON.parse(text) } catch { return json({ error: 'bad json' }, 400) }
    if (!body || typeof body.data !== 'object' || !Number.isInteger(body.baseVersion)) return json({ error: 'bad body' }, 400)
    const res = await store.cas(code, body.baseVersion, body.data)
    return res.ok ? json({ version: res.version }) : json({ error: 'someone saved first', version: res.version }, 409)
  }

  return json({ error: 'method not allowed' }, 405)
}

export function makeMemoryStore() {
  const m = new Map()
  return {
    async get(code) { return m.get(code) || { version: 0, data: null } },
    async cas(code, baseVersion, data) {
      const cur = m.get(code) || { version: 0 }
      if (cur.version !== baseVersion) return { ok: false, version: cur.version }
      const version = cur.version + 1
      m.set(code, { version, data: structuredClone(data) })
      return { ok: true, version }
    },
  }
}

// Upstash Redis over its REST API (env vars are added by the Vercel integration).
const CAS = `local v = redis.call('GET', KEYS[2]) or '0'
if v ~= ARGV[1] then return 'conflict:' .. v end
local nv = tostring(tonumber(v) + 1)
redis.call('SET', KEYS[1], ARGV[2])
redis.call('SET', KEYS[2], nv)
return 'ok:' .. nv`

export function makeRedisStore(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Redis is not connected (missing KV_REST_API_URL / KV_REST_API_TOKEN)')
  const cmd = async args => {
    const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(args) })
    const out = await r.json()
    if (out.error) throw new Error(out.error)
    return out.result
  }
  const keys = code => [`kk:state:${code}`, `kk:version:${code}`]
  return {
    async get(code) {
      const [d, v] = await cmd(['MGET', ...keys(code)])
      return { version: Number(v || 0), data: d ? JSON.parse(d) : null }
    },
    async cas(code, baseVersion, data) {
      const res = String(await cmd(['EVAL', CAS, '2', ...keys(code), String(baseVersion), JSON.stringify(data)]))
      const [tag, v] = res.split(':')
      return { ok: tag === 'ok', version: Number(v) }
    },
  }
}
