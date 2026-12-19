import { describe, expect, it } from 'vitest'
import { checkColumn, generateAddition, generateAdditionIsomorph, generateMakeTen, generateMakeTenIsomorph, planColumns } from '../src/modules/math/engine'

describe('planColumns', () => {
  it('detecta el canje y el +1 en la columna siguiente', () => {
    const cols = planColumns(47, 38, 2)
    expect(cols[0]).toMatchObject({ place: 'units', total: 15, regroup: 'carry', result: 5, carryIn: 0 })
    expect(cols[1]).toMatchObject({ place: 'tens', total: 8, regroup: 'none', result: 8, carryIn: 1 })
  })
  it('maneja canje de decenas a centenas', () => {
    const cols = planColumns(256, 178, 3)
    expect(cols.map((c) => c.result)).toEqual([4, 3, 4])
    expect(cols.map((c) => c.regroup)).toEqual(['carry', 'carry', 'none'])
  })
})

describe('generateAddition', () => {
  const seeds = Array.from({ length: 300 }, (_, i) => i * 31 + 1)
  it('sin canje: ninguna columna llega a 10', () => {
    for (const s of seeds) {
      for (const age of [6, 8]) {
        const ex = generateAddition(s, { age }, 'none')
        expect(ex.answer).toBe(ex.operands[0] + ex.operands[1])
        expect(ex.columns.every((c) => c.total < 10)).toBe(true)
        expect(ex.answer).toBeLessThan(10 ** ex.digits)
      }
    }
  })
  it('con canje: las unidades siempre llevan y no aparece una columna nueva', () => {
    for (const s of seeds) {
      const ex = generateAddition(s, { age: 8 }, 'carry')
      expect(ex.columns[0].regroup).toBe('carry')
      expect(ex.answer).toBeLessThan(10 ** ex.digits)
    }
  })
  it('a los 6 años: 2 cifras y un solo canje', () => {
    for (const s of seeds) {
      const ex = generateAddition(s, { age: 6 }, 'carry')
      expect(ex.digits).toBe(2)
      expect(ex.columns.filter((c) => c.regroup === 'carry')).toHaveLength(1)
    }
  })
  it('es reproducible con la misma semilla', () => {
    expect(generateAddition(99, { age: 8 }, 'carry')).toEqual(generateAddition(99, { age: 8 }, 'carry'))
  })
})

describe('isomorfos', () => {
  it('mismo patrón de canje y cifras, otros números', () => {
    for (let s = 1; s < 100; s++) {
      const src = generateAddition(s, { age: 8 }, 'carry')
      const iso = generateAdditionIsomorph(src, s + 1000, { age: 8 })
      expect(iso.digits).toBe(src.digits)
      expect(iso.isomorphOf).toBe(src.id)
      expect(iso.operands).not.toEqual(src.operands)
      expect(iso.columns[0].regroup).toBe('carry')
    }
  })
  it('armar el 10: cambia la cantidad inicial', () => {
    for (let s = 1; s < 100; s++) {
      const src = generateMakeTen(s, { age: 6 })
      const iso = generateMakeTenIsomorph(src, s + 5, { age: 6 })
      expect(iso.given).not.toBe(src.given)
      expect(iso.given + iso.answer).toBe(10)
    }
  })
})

describe('checkColumn', () => {
  const [u, t] = planColumns(47, 38, 2)
  it('acepta el dígito correcto', () => expect(checkColumn(u, 5).correct).toBe(true))
  it('detecta cuando escribe el total en vez del dígito', () => expect(checkColumn(u, 15).error).toBe('wrote-total'))
  it('detecta cuando se olvida del +1', () => expect(checkColumn(t, 7).error).toBe('forgot-carry'))
})
