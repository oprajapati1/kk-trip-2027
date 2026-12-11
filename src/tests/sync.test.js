import { describe, it, expect } from 'vitest'
import { mergeState, syncOnce, SYNC_KEYS } from '../sync/engine'
import { handleState, makeMemoryStore } from '../../api/_state'

const t = (id, extra = {}) => ({ id, text: id, completed: false, ...extra })
const state = (over = {}) => ({ todos: [], packing: {}, budget: [], journal: [], bookings: [], deletedSeedIds: [], rainDays: {}, appliedPlanUpdates: [], ...over })

describe('mergeState', () => {
  it('keeps a tick from one device and a new to-do from the other', () => {
    const base = state({ todos: [t('a'), t('b')] })
    const phone = state({ todos: [t('a', { completed: true }), t('b')] })
    const laptop = state({ todos: [t('a'), t('b'), t('c')] })
    const m = mergeState(base, phone, laptop)
    expect(m.todos.find(x => x.id === 'a').completed).toBe(true)
    expect(m.todos.map(x => x.id)).toEqual(['a', 'b', 'c'])
  })
  it('a delete on either side sticks unless the other side edited it', () => {
    const base = state({ todos: [t('a'), t('b')] })
    expect(mergeState(base, state({ todos: [t('b')] }), base).todos.map(x => x.id)).toEqual(['b'])
    expect(mergeState(base, base, state({ todos: [t('a')] })).todos.map(x => x.id)).toEqual(['a'])
    expect(mergeState(base, state({ todos: [t('a', { text: 'edited' }), t('b')] }), state({ todos: [t('b')] })).todos.find(x => x.id === 'a')?.text).toBe('edited')
  })
  it('both sides edited the same item: this device wins', () => {
    const base = state({ todos: [t('a')] })
    expect(mergeState(base, state({ todos: [t('a', { text: 'mine' })] }), state({ todos: [t('a', { text: 'theirs' })] })).todos[0].text).toBe('mine')
  })
  it('merges packing and rain-day maps key by key', () => {
    const base = state({ packing: { p1: true } })
    const m = mergeState(base, state({ packing: { p1: true, p2: true } }), state({ packing: {} }))
    expect(m.packing).toEqual({ p2: true })
  })
  it('ignores createdAt when deciding whether a to-do changed', () => {
    const base = state({ todos: [t('a', { createdAt: '1' })] })
    const m = mergeState(base, state({ todos: [t('a', { createdAt: '2' })] }), state({ todos: [t('a', { createdAt: '3', completed: true })] }))
    expect(m.todos[0].completed).toBe(true)
  })
  it('only touches the synced keys', () => {
    expect(SYNC_KEYS).not.toContain('themeMode')
    expect(Object.keys(mergeState(state(), state(), state())).sort()).toEqual([...SYNC_KEYS].sort())
  })
})

describe('handleState (the /api/state function)', () => {
  const CODE = 'test-code-123456789012'
  const allowed = async c => c === CODE
  const call = (store, method, body, code = CODE) => handleState(
    new Request(`https://x/api/state?code=${code}`, { method, body: body && JSON.stringify(body), headers: { 'content-type': 'application/json' } }),
    { store, isAllowed: allowed },
  )

  it('refuses an unknown code', async () => expect((await call(makeMemoryStore(), 'GET', null, 'nope')).status).toBe(403))
  it('starts empty, saves, and loads back', async () => {
    const store = makeMemoryStore()
    expect(await (await call(store, 'GET')).json()).toEqual({ version: 0, data: null })
    const put = await call(store, 'PUT', { baseVersion: 0, data: state() })
    expect(await put.json()).toEqual({ version: 1 })
    expect(await (await call(store, 'GET')).json()).toEqual({ version: 1, data: state() })
  })
  it('rejects a save based on an old version', async () => {
    const store = makeMemoryStore()
    await call(store, 'PUT', { baseVersion: 0, data: state() })
    const stale = await call(store, 'PUT', { baseVersion: 0, data: state({ packing: { x: true } }) })
    expect(stale.status).toBe(409)
  })
  it('rejects oversized data', async () => {
    const big = state({ journal: [{ id: 'j', text: 'x'.repeat(1_100_000) }] })
    expect((await call(makeMemoryStore(), 'PUT', { baseVersion: 0, data: big })).status).toBe(413)
  })
})

describe('syncOnce', () => {
  const api = store => ({
    get: async () => store.get('c'),
    put: async (baseVersion, data) => store.cas('c', baseVersion, data),
  })
  const device = (local, meta = { base: null, version: 0 }) => ({
    local, meta,
    getLocal() { return this.local }, setLocal(s) { this.local = s },
    getMeta() { return this.meta }, setMeta(m) { this.meta = m },
  })

  it('first device uploads what it has', async () => {
    const store = makeMemoryStore()
    const phone = device(state({ todos: [t('a', { completed: true })] }))
    await syncOnce({ ...phone, ...bind(phone), api: api(store), seed: state({ todos: [t('a')] }) })
    expect((await store.get('c')).data.todos[0].completed).toBe(true)
  })
  it('a new device joining keeps the other device’s changes (not starter data)', async () => {
    const store = makeMemoryStore()
    const seed = state({ todos: [t('a'), t('b')] })
    const phone = device(state({ todos: [t('a', { completed: true }), t('b')] }))
    await syncOnce({ ...bind(phone), api: api(store), seed })
    const laptop = device(seed)
    await syncOnce({ ...bind(laptop), api: api(store), seed })
    expect(laptop.local.todos[0].completed).toBe(true)
  })
  it('two devices editing then syncing both end up with both edits', async () => {
    const store = makeMemoryStore()
    const seed = state({ todos: [t('a'), t('b')] })
    const phone = device(seed); const laptop = device(seed)
    await syncOnce({ ...bind(phone), api: api(store), seed })
    await syncOnce({ ...bind(laptop), api: api(store), seed })
    phone.local = state({ todos: [t('a', { completed: true }), t('b')] })
    laptop.local = state({ todos: [t('a'), t('b', { completed: true })] })
    await syncOnce({ ...bind(phone), api: api(store), seed })
    await syncOnce({ ...bind(laptop), api: api(store), seed })
    await syncOnce({ ...bind(phone), api: api(store), seed })
    for (const d of [phone, laptop]) expect(d.local.todos.map(x => x.completed)).toEqual([true, true])
  })
  it('keeps an edit she made while the sync was in flight', async () => {
    const store = makeMemoryStore()
    const phone = device(state({ todos: [t('a')] }))
    const slow = api(store)
    const realGet = slow.get
    slow.get = async () => { const r = await realGet(); phone.local = state({ todos: [t('a'), t('new')] }); return r }
    await syncOnce({ ...bind(phone), api: slow, seed: state() })
    expect(phone.local.todos.map(x => x.id)).toContain('new')
  })
})

function bind(d) {
  return { getLocal: () => d.getLocal(), setLocal: s => d.setLocal(s), getMeta: () => d.getMeta(), setMeta: m => d.setMeta(m) }
}

describe('parseSyncCode (pasting the link into the app)', async () => {
  const { parseSyncCode } = await import('../sync/startSync')
  it('reads the code from the whole link', () => expect(parseSyncCode('https://kk-trip-2027.vercel.app/#sync=QZLVG1Vfg-BF6ED7Ltrkdw')).toBe('QZLVG1Vfg-BF6ED7Ltrkdw'))
  it('accepts just the code, with spaces around it', () => expect(parseSyncCode('  QZLVG1Vfg-BF6ED7Ltrkdw ')).toBe('QZLVG1Vfg-BF6ED7Ltrkdw'))
  it('rejects junk', () => { expect(parseSyncCode('hello')).toBe(null); expect(parseSyncCode('')).toBe(null) })
})
