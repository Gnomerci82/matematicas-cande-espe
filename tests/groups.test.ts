import { describe, expect, it } from 'vitest'
import { checkShare, generateEqualGroups, generateFairShare, generateFairShareIsomorph, things, tierInMission } from '../src/modules/math/engine'
import { generateSkipExercise, skipAnswer } from '../src/modules/math/skipTest'
import { sayable } from '../src/services/voice/prosody'

const seeds = Array.from({ length: 300 }, (_, i) => i + 1)
const ages = [6, 7, 8]

describe('repartos', () => {
  it('la cuenta siempre cierra y lo que sobra no alcanza para otra vuelta', () => {
    for (const age of ages) for (const tier of [0, 1, 2]) for (const seed of seeds) {
      const ex = generateFairShare(seed, { age }, tier)
      expect(ex.baskets * ex.answer + ex.remainder).toBe(ex.total)
      expect(ex.remainder).toBeLessThan(ex.baskets)
      expect(ex.total).toBeLessThanOrEqual(tier === 0 ? 9 : age <= 6 ? 13 : 18)
      if (tier < 2) expect(ex.remainder).toBe(0)
      expect(ex.asksRemainder).toBe(tier === 2)
    }
  })
  it('en el tercer nivel de dificultad a veces sobra y a veces no', () => {
    const left = seeds.map((s) => generateFairShare(s, { age: 8 }, 2).remainder > 0)
    expect(new Set(left).size).toBe(2)
  })
  it('después de la ayuda viene uno del mismo tipo con otros números', () => {
    for (const tier of [0, 1, 2]) for (const seed of seeds) {
      const a = generateFairShare(seed, { age: 8 }, tier)
      const b = generateFairShareIsomorph(a, seed + 1000, { age: 8 })
      expect(b.isomorphOf).toBe(a.id)
      expect([b.asksRemainder, b.remainder > 0]).toEqual([a.asksRemainder, a.remainder > 0])
      expect([b.total, b.baskets]).not.toEqual([a.total, a.baskets])
    }
  })
  it('revisa el reparto', () => {
    expect(checkShare([2, 2, 2], 0)).toBe('ok')
    expect(checkShare([2, 2, 2], 2)).toBe('ok')
    expect(checkShare([2, 2, 2], 3)).toBe('keep-going')
    expect(checkShare([3, 2, 2], 0)).toBe('uneven')
  })
  it('la prueba de salto pregunta cuántas van y después cuántas sobran', () => {
    for (const seed of seeds) {
      const first = generateSkipExercise('fair-share', seed, 8, 0)
      const second = generateSkipExercise('fair-share', seed, 8, 1)
      expect(skipAnswer(first)).toBe(first.answer)
      expect(skipAnswer(second)).toBeGreaterThan(0)
      expect(second.kind === 'fair-share' && second.remainder).toBe(skipAnswer(second))
    }
  })
})

describe('grupos iguales', () => {
  it('respeta los tamaños de cada dificultad y no repite el anterior', () => {
    for (const age of ages) for (const tier of [0, 1, 2]) for (const seed of seeds) {
      const ex = generateEqualGroups(seed, { age }, tier)
      expect(ex.answer).toBe(ex.groups * ex.size)
      expect(ex.answer).toBeLessThanOrEqual([9, 16, age <= 6 ? 20 : 30][tier])
      const other = generateEqualGroups(seed, { age }, tier, ex)
      expect([other.groups, other.size]).not.toEqual([ex.groups, ex.size])
    }
  })
})

it('con los 4 ejercicios de la misión se ven las tres dificultades', () => {
  expect([0, 1, 2, 3].map(tierInMission)).toEqual([0, 0, 1, 2])
})

it('los textos concuerdan y los signos se leen con palabras', () => {
  expect(things(1, 'manzana')).toBe('1 manzana')
  expect(things(3, 'frutilla')).toBe('3 frutillas')
  expect(sayable('3 × 4 = 12')).toBe('3 por 4 es igual a 12')
  expect(sayable('4 + 4 + 4')).toBe('4 más 4 más 4')
})
