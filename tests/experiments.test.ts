import { describe, expect, it } from 'vitest'
import { createRng } from '../src/core/exercise/rng'
import { EXAM_CONCEPTS, EXAM_SIZE, WORKOUT_SIZE } from '../src/core/practice/progress'
import { experimentConcepts } from '../src/modules/experiments/concepts'
import { generateExperiment, isRight } from '../src/modules/experiments/engine/generate'
import { ALL_THINGS, FLOATS, NO_STICK, SINKS, STICKS } from '../src/modules/experiments/engine/things'
import type { Bench, ExpExercise } from '../src/modules/experiments/engine/types'
import { HOME } from '../src/modules/experiments/home'
import { experimentIslands } from '../src/modules/experiments/islands'
import { experimentLessons } from '../src/modules/experiments/lessons'
import { hasPicture } from '../src/modules/experiments/pictures'
import { buildExperimentPractice } from '../src/modules/experiments/practiceSet'

const levels = experimentIslands.flatMap((i) => i.levels.map((l) => l.id))

function many(id: string): ExpExercise[] {
  const out: ExpExercise[] = []
  for (const age of [6, 8]) for (const tier of [0, 1, 2]) for (let seed = 1; seed <= 250; seed++) out.push(generateExperiment(id, seed * 31, age, tier))
  return out
}

/** Lo que muestra la mesa al probar, en palabras de la pregunta: así se compara el dibujo con la respuesta. */
function outcome(b: Bench): string {
  switch (b.k) {
    case 'water':
      return b.floats ? 'yes' : 'no'
    case 'magnet':
      return b.sticks ? 'yes' : 'no'
    case 'jar':
      return b.dissolves ? 'yes' : 'no'
    case 'heat':
      return b.change
    case 'poles':
      return b.a === b.b ? 'push' : 'pull'
    case 'paint':
      return b.ask === 'b' ? b.b : b.result
    case 'floor':
      return { left: 'right', right: 'left', top: 'under' }[b.lamp]
    case 'wall':
      return b.thing
    default:
      return ''
  }
}

describe('cada experimento muestra lo mismo que dice la respuesta', () => {
  it.each(levels)('%s', (id) => {
    for (const ex of many(id)) {
      const ids = ex.options.map((o) => o.id)
      expect(new Set(ids).size, ex.solution).toBe(ids.length)
      expect(new Set(ex.options.map((o) => o.label)).size, ex.solution).toBe(ids.length)
      expect(ex.answer.length).toBeGreaterThan(0)
      ex.answer.forEach((a) => expect(ids).toContain(a))
      if (ex.pick === 'one') expect(ex.answer).toHaveLength(1)
      else expect(ex.answer.length).toBeLessThan(ids.length)
      if (ex.show && ex.show.k !== 'pair') expect(outcome(ex.show), ex.solution).toBe(ex.answer[0])
      expect(ex.why).not.toMatch(/undefined|\.\./)
      expect(ex.prompt.text).not.toMatch(/undefined|de el | a el /)
    }
  })

  it('con varias mesas, solo las correctas dan el resultado buscado', () => {
    for (const ex of ['exp-float', 'exp-magnet', 'exp-mix', 'exp-heat'].flatMap(many)) {
      const benches = ex.options.filter((o) => o.bench && o.bench.k !== 'swatch')
      if (ex.show || !benches.length) continue
      const want = outcome(benches.find((o) => ex.answer.includes(o.id))!.bench!)
      expect(benches.filter((o) => outcome(o.bench!) === want).map((o) => o.id).sort(), ex.solution).toEqual([...ex.answer].sort())
    }
  })

  it('la prueba justa cambia una sola cosa, y es la que se pregunta', () => {
    const word: Record<string, RegExp> = { light: /luz/, water: /agua/, big: /maceta/, height: /rampa/, floor: /piso/, car: /autito/ }
    for (const ex of many('exp-fair').filter((e) => e.variant === 'justa')) {
      const good = ex.options.filter(({ bench }) => {
        const [a, b] = (bench as Extract<Bench, { k: 'pair' }>).items as unknown as Record<string, unknown>[]
        const changed = Object.keys(a).filter((k) => a[k] !== b[k])
        return changed.length === 1 && word[changed[0]].test(ex.prompt.text)
      })
      expect(good.map((o) => o.id), ex.prompt.text).toEqual(ex.answer)
    }
  })
})

describe('respuestas', () => {
  it('marcar todas: ni de más ni de menos', () => {
    const ex = many('exp-float').find((e) => e.pick === 'many' && e.answer.length > 1)!
    expect(isRight(ex, [...ex.answer].reverse())).toBe(true)
    expect(isRight(ex, ex.answer.slice(1))).toBe(false)
    expect(isRight(ex, ex.options.map((o) => o.id))).toBe(false)
  })

  it.each(levels)('%s: después de una ayuda sale otro del mismo tipo', (id) => {
    for (let seed = 1; seed < 90; seed++) {
      const ex = generateExperiment(id, seed, 8, seed % 3)
      const again = generateExperiment(id, seed + 500, 8, seed % 3, ex)
      expect(again.variant).toBe(ex.variant)
      expect(again.solution).not.toBe(ex.solution)
    }
  })
})

describe('contenido de Experimentos', () => {
  const rand = createRng(7).next

  it('ninguna cosa está en los dos grupos y todas tienen dibujo', () => {
    expect(FLOATS.filter((x) => SINKS.includes(x))).toEqual([])
    expect(STICKS.filter((x) => x in NO_STICK)).toEqual([])
    expect(ALL_THINGS.filter((x) => !hasPicture(x.id)).map((x) => x.id)).toEqual([])
  })

  it.each(levels)('%s: explicación, preguntas, 20 ejercicios y prueba sin repetir seguido', (id) => {
    expect(experimentLessons[id].steps.length).toBeGreaterThanOrEqual(4)
    const bank = experimentConcepts[id]
    expect(bank.length).toBeGreaterThanOrEqual(3)
    for (const q of bank) expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
    for (const age of [6, 8])
      for (const [mode, count] of [['workout', WORKOUT_SIZE], ['exam', EXAM_SIZE - EXAM_CONCEPTS.length]] as const) {
        const set = buildExperimentPractice(id, age, mode, count, rand)
        expect(new Set(set.map((s) => s.id)).size).toBe(count)
        set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
      }
  })

  it('los experimentos para casa tienen cuidados y explicación', () => {
    expect(new Set(HOME.map((h) => h.id)).size).toBe(HOME.length)
    for (const h of HOME) {
      expect(h.care && h.why && h.guess).toBeTruthy()
      expect(h.steps.length).toBeGreaterThanOrEqual(3)
    }
  })
})
