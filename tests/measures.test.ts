import { describe, expect, it } from 'vitest'
import { mathModule } from '../src/modules/math'
import { mathIslands } from '../src/modules/math/islands'
import { generateMeasure, generateMeasureIsomorph, MEASURE_STAGES, timeName, type MeasureExercise } from '../src/modules/math/measures/engine'
import { GUIDE } from '../src/modules/math/measures/guide'
import { hasDrawing } from '../src/modules/math/measures/ItemPic'
import { checkMeasure } from '../src/modules/math/measures/MeasureExercises'

const all: MeasureExercise[] = MEASURE_STAGES.flatMap((id) =>
  [6, 7, 8].flatMap((age) => [0, 1, 2].flatMap((tier) => Array.from({ length: 160 }, (_, seed) => generateMeasure(id, seed + 1, { age }, tier, seed)))),
)

describe('ejercicios de medidas', () => {
  it('las opciones son tres, distintas, y la respuesta correcta es una sola', () => {
    for (const ex of all) {
      if (ex.answer.type !== 'option') continue
      expect(new Set(ex.answer.options.map((o) => o.label)).size, ex.solution).toBe(3)
      expect(ex.answer.options.filter((o) => checkMeasure(ex, o.id))).toHaveLength(1)
    }
  })

  it('los números entran en el teclado y contar de a pasos llega a la respuesta', () => {
    for (const ex of all) {
      if (ex.answer.type !== 'number') continue
      expect(ex.answer.value).toBeGreaterThan(0)
      expect(ex.answer.value).toBeLessThan(100)
      expect(ex.steps!.say).toHaveLength(ex.steps!.count)
      expect(parseInt(ex.steps!.say.at(-1)!), ex.solution).toBe(ex.answer.value)
    }
  })

  it('el dibujo coincide con la respuesta', () => {
    for (const { picture: p, answer: a, solution } of all) {
      if (a.type !== 'number') continue
      const shown =
        p.type === 'timebar' ? (p.ask === 'past' ? p.past : p.total - p.past)
        : p.type === 'elapsed' ? p.minutes
        : p.type === 'balance' ? p.kilos
        : p.type === 'packs' ? p.units * 2
        : p.type === 'ruler' ? (p.ask === 'diff' ? p.bars[0].length - p.bars[1].length : p.bars[0].length)
        : p.type === 'jug' ? p.glasses - p.used
        : p.type === 'liters' ? p.liters * 4
        : NaN
      expect(shown, solution).toBe(a.value)
      if (p.type === 'ruler') for (const b of p.bars) expect(b.start + b.length).toBeLessThanOrEqual(13)
      if (p.type === 'timebar') expect(p.total).toBeLessThanOrEqual(60)
    }
  })

  it('el reloj se puede poner en la hora con los botones que hay, y no empieza ya resuelto', () => {
    for (const ex of all) {
      if (ex.answer.type !== 'clock') continue
      const { start, target, minuteStep } = ex.answer
      expect(checkMeasure(ex, start)).toBe(false)
      expect(checkMeasure(ex, target + 720)).toBe(true)
      expect(checkMeasure(ex, target - 720)).toBe(true)
      expect(minuteStep ? (target % 60) % minuteStep : target % 60).toBe(0)
    }
  })

  it('después de la ayuda viene uno del mismo tipo', () => {
    for (const ex of all.filter((_, i) => i % 7 === 0)) {
      const tier = 2
      const src = generateMeasure(ex.stageId as (typeof MEASURE_STAGES)[number], ex.seed, { age: 8 }, tier, ex.seed)
      const next = generateMeasureIsomorph(src, ex.seed + 5000, { age: 8 }, tier)
      expect(next.skillId).toBe(src.skillId)
      expect(next.solution).not.toBe(src.solution)
    }
  })

  it('dice la hora como en Argentina', () => {
    expect([60, 90, 195, 225, 765, 730].map(timeName)).toEqual(['la 1 en punto', 'la 1 y media', 'las 3 y cuarto', 'las 4 menos cuarto', 'la 1 menos cuarto', 'las 12 y 10'])
  })
})

describe('contenido de la isla de Medidas', () => {
  const levels = mathIslands.find((i) => i.id === 'measures')!.levels

  it('cada nivel tiene explicación, preguntas de comprensión y habilidades declaradas', () => {
    expect(levels.map((l) => l.id)).toEqual([...MEASURE_STAGES])
    for (const l of levels) {
      expect(mathModule.lessons![l.id].steps.length).toBeGreaterThanOrEqual(5)
      const bank = mathModule.concepts![l.id]
      expect(bank.length).toBeGreaterThanOrEqual(3)
      for (const q of bank) expect(new Set(q.options.map((o) => o.label)).size).toBe(3)
      for (const ex of all) if (ex.stageId === l.id) expect(l.skills).toContain(ex.skillId)
    }
  })

  it.each([...MEASURE_STAGES])('%s: 20 ejercicios y 8 de prueba sin repetir seguido', (id) => {
    for (const age of [6, 8])
      for (let n = 0; n < 15; n++)
        for (const [mode, count] of [['workout', 20], ['exam', 8]] as const) {
          const set = mathModule.practice!.build(id, age, mode, count)
          expect(set).toHaveLength(count)
          set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
        }
  })

  it('todos los dibujos existen: emoji o dibujo propio', () => {
    const pics = [
      ...GUIDE.flatMap((g) => g.amounts.flatMap((a) => a.examples.map((e) => e.pic))),
      ...all.flatMap((ex) => [...(ex.answer.type === 'option' ? ex.answer.options.flatMap((o) => (o.pic ? [o.pic] : [])) : []), ...('pic' in ex.picture ? [ex.picture.pic] : [])]),
    ]
    for (const p of new Set(pics)) expect(hasDrawing(p) || !/^[a-z]+$/i.test(p), p).toBe(true)
  })
})
