import { describe, it, expect, vi } from 'vitest'

describe('first time the app opens', () => {
  it('starts with the 22 starter to-dos', async () => {
    localStorage.clear()
    vi.resetModules()
    const { useAppStore, TODO_SEED } = await import('../store/useAppStore')
    await useAppStore.persist.rehydrate()
    expect(useAppStore.getState().todos).toHaveLength(TODO_SEED.length)
    expect(TODO_SEED.length).toBe(22)
  })
})
