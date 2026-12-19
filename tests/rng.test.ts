import { describe, expect, it } from 'vitest'
import { createRng } from '../src/core/exercise/rng'

describe('createRng', () => {
  it('es reproducible con la misma semilla', () => {
    const a = createRng(42)
    const b = createRng(42)
    expect([a.int(1, 100), a.int(1, 100)]).toEqual([b.int(1, 100), b.int(1, 100)])
  })
  it('respeta los límites', () => {
    const r = createRng(7)
    for (let i = 0; i < 500; i++) {
      const n = r.int(3, 8)
      expect(n).toBeGreaterThanOrEqual(3)
      expect(n).toBeLessThanOrEqual(8)
    }
  })
})
