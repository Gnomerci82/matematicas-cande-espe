import { describe, expect, it } from 'vitest'
import { checkSubColumn, generateSubtraction, generateSubtractionIsomorph, planSubtraction } from '../src/modules/math/engine'

describe('planSubtraction', () => {
  it('32 − 5: las unidades piden prestado y las decenas quedan en 2', () => {
    const [u, t] = planSubtraction(32, 5, 2)
    expect(u).toMatchObject({ borrow: true, top: 12, result: 7 })
    expect(t).toMatchObject({ lent: 1, top: 2, result: 2 })
  })
})

describe('generateSubtraction', () => {
  const seeds = Array.from({ length: 300 }, (_, i) => i * 37 + 3)
  it('siempre pide prestado en las unidades, un solo canje, resultado correcto', () => {
    for (const s of seeds)
      for (const tier of [0, 1, 2])
        for (const age of [6, 8]) {
          const ex = generateSubtraction(s, { age }, tier)
          expect(ex.answer).toBe(ex.operands[0] - ex.operands[1])
          expect(ex.columns[0].borrow).toBe(true)
          expect(ex.columns.filter((c) => c.borrow)).toHaveLength(1)
          expect(ex.answer).toBeGreaterThanOrEqual(10 ** (ex.digits - 1))
          const fromCols = ex.columns.reduce((n, c, i) => n + c.result * 10 ** i, 0)
          expect(fromCols).toBe(ex.answer)
        }
  })
  it('tier 0 resta una cifra; a los 6 años nunca hay tres cifras', () => {
    for (const s of seeds) {
      expect(generateSubtraction(s, { age: 8 }, 0).operands[1]).toBeLessThan(10)
      expect(generateSubtraction(s, { age: 6 }, 2).digits).toBe(2)
    }
  })
  it('isomorfo: misma forma, otros números', () => {
    for (const s of seeds.slice(0, 50)) {
      const src = generateSubtraction(s, { age: 8 }, 1)
      const iso = generateSubtractionIsomorph(src, s + 99, { age: 8 })
      expect(iso.digits).toBe(src.digits)
      expect(iso.operands[0]).not.toBe(src.operands[0])
    }
  })
})

describe('checkSubColumn', () => {
  const [u, t] = planSubtraction(32, 5, 2)
  it('detecta cuando resta el chico del grande', () => expect(checkSubColumn(u, 3).error).toBe('subtracted-smaller-from-larger'))
  it('detecta cuando se olvida de la decena prestada', () => expect(checkSubColumn(t, 3).error).toBe('forgot-lend'))
  it('acepta lo correcto', () => expect(checkSubColumn(u, 7).correct).toBe(true))
})
