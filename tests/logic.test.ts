import { describe, expect, it } from 'vitest'
import { createRng } from '../src/core/exercise/rng'
import { EXAM_CONCEPTS, EXAM_SIZE, WORKOUT_SIZE } from '../src/core/practice/progress'
import { logicConcepts } from '../src/modules/logic/concepts'
import { answerOf, generateLogic, hintFor, valueOf } from '../src/modules/logic/engine/generate'
import type { GridExercise, GroupsExercise, LogicExercise, MysteryExercise, OddExercise, OrderExercise, PatternExercise } from '../src/modules/logic/engine/types'
import { logicIslands } from '../src/modules/logic/islands'
import { logicLessons } from '../src/modules/logic/lessons'
import { buildLogicPractice } from '../src/modules/logic/practiceSet'

const levels = logicIslands.flatMap((i) => i.levels.map((l) => l.id))

/** Muchos ejercicios de un nivel, a los 6 y a los 8, en todas las dificultades. */
function many<E extends LogicExercise>(id: string): E[] {
  const out: LogicExercise[] = []
  for (const age of [6, 8]) for (const tier of [0, 1, 2]) for (let seed = 1; seed <= 250; seed++) out.push(generateLogic(id, seed * 31, age, tier))
  return out as E[]
}
const counts = (xs: unknown[]) => xs.map((x) => xs.filter((y) => y === x).length)

describe('cada ejercicio tiene una sola respuesta', () => {
  it('el que no va: un solo atributo deja a uno solo afuera', () => {
    for (const ex of many<OddExercise>('logic-odd')) {
      if (ex.variant === 'tipo') continue
      const figs = ex.items.map((i) => i.fig!)
      const alone = (['shape', 'color', 'size'] as const).flatMap((k) => {
        const c = counts(figs.map((f) => f[k]))
        // Si son todos distintos, ese atributo no señala a ninguno.
        return c.every((n) => n === 1) ? [] : c.flatMap((n, i) => (n === 1 ? [ex.items[i].id] : []))
      })
      expect(alone, ex.solution).toEqual([ex.answerId])
    }
  })

  it('lo que sigue: opciones distintas y la respuesta completa la fila', () => {
    for (const ex of many<PatternExercise>('logic-patterns')) {
      const looks = ex.options.map((o) => JSON.stringify(o.fig))
      expect(new Set(looks).size, ex.solution).toBe(3)
      expect(ex.options.find((o) => o.id === ex.answerId)!.fig).toEqual(ex.row[ex.gap])
      expect(ex.row.length).toBeLessThanOrEqual(10)
      ex.row.forEach((f) => expect(f.count ?? 1).toBeGreaterThan(0))
    }
  })

  it('dos pistas: cuatro opciones distintas y una cumple fila y columna', () => {
    for (const ex of many<GridExercise>('logic-grid')) {
      const ok = ex.options.filter((o) => o.fig!.color === ex.rows[ex.gap[0]] && o.fig!.shape === ex.cols[ex.gap[1]])
      expect(ok.map((o) => o.id)).toEqual([ex.answerId])
      expect(new Set(ex.options.map((o) => o.name)).size).toBe(4)
    }
  })

  it('todos, algunos, ninguno: la frase es verdad en una sola caja', () => {
    const word = { circle: 'círculo', square: 'cuadrado', triangle: 'triángulo', star: 'estrella', heart: 'coraz' }
    const color = { red: 'roj', blue: 'azul', yellow: 'amarill', green: 'verde', violet: 'violeta' }
    for (const ex of many<GroupsExercise>('logic-groups')) {
      const text = ex.prompt.text
      const shapes = Object.entries(word)
        .filter(([, w]) => text.includes(w))
        .sort((a, b) => text.indexOf(a[1]) - text.indexOf(b[1]))
        .map(([s]) => s)
      const c = Object.entries(color).find(([, w]) => text.includes(w))?.[0]
      const truth = ex.boxes.filter(({ figs }) => {
        const mine = figs.filter((f) => f.shape === shapes[0])
        const yes = mine.filter((f) => f.color === c).length
        if (ex.variant === 'y-no') return mine.length > 0 && !figs.some((f) => f.shape === shapes[1])
        return ex.variant === 'todos' ? yes === mine.length : ex.variant === 'algunos' ? yes > 0 : yes === 0
      })
      expect(truth.map((b) => b.id), text).toEqual([ex.answerId])
    }
  })

  it('en orden: las pistas permiten un solo orden', () => {
    const perms = (xs: string[]): string[][] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])))
    for (const ex of many<OrderExercise>('logic-order')) {
      const ok = perms(ex.tray).filter((p) => ex.clues.every((c) => p.indexOf(c.first) < p.indexOf(c.second)))
      expect(ok).toEqual([ex.order])
      const wrong = [...ex.order].reverse().join('>')
      expect(hintFor(ex, wrong).hi).toHaveLength(1)
    }
  })

  it('bichito misterioso: con todas las pistas queda uno, y ninguna sobra', () => {
    for (const ex of many<MysteryExercise>('logic-mystery')) {
      const left = (clues: MysteryExercise['clues']) => ex.critters.filter((c) => !clues.some((k) => k.out.includes(c.id))).map((c) => c.id)
      expect(left(ex.clues)).toEqual([ex.answerId])
      ex.clues.forEach((k) => expect(left(ex.clues.filter((o) => o !== k)).length).toBeGreaterThan(1))
    }
  })
})

describe('respuestas', () => {
  it('ordenar y descartar solo cuentan cuando están completos', () => {
    const o = generateLogic('logic-order', 5, 8, 2) as OrderExercise
    expect(valueOf(o, [o.order[0], '', '', ''])).toBe('')
    expect(valueOf(o, o.order)).toBe(answerOf(o))
    const m = generateLogic('logic-mystery', 5, 8, 2) as MysteryExercise
    expect(valueOf(m, [])).toBe('')
    expect(valueOf(m, m.critters.map((c) => c.id).filter((id) => id !== m.answerId))).toBe(answerOf(m))
  })

  it.each(levels)('%s: después de una ayuda sale otro del mismo tipo', (id) => {
    for (let seed = 1; seed < 60; seed++) {
      const ex = generateLogic(id, seed, 8, 1)
      const again = generateLogic(id, seed + 500, 8, 1, ex)
      expect(again.variant).toBe(ex.variant)
      expect(again.solution).not.toBe(ex.solution)
    }
  })
})

describe('contenido de Lógica', () => {
  const rand = createRng(7).next

  it.each(levels)('%s: explicación, preguntas, 20 ejercicios y prueba sin repetir seguido', (id) => {
    expect(logicLessons[id].steps.length).toBeGreaterThanOrEqual(4)
    const bank = logicConcepts[id]
    expect(bank.length).toBeGreaterThanOrEqual(3)
    for (const q of bank) expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
    for (const age of [6, 8])
      for (const [mode, count] of [['workout', WORKOUT_SIZE], ['exam', EXAM_SIZE - EXAM_CONCEPTS.length]] as const) {
        const set = buildLogicPractice(id, age, mode, count, rand)
        expect(new Set(set.map((s) => s.id)).size).toBe(count)
        set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
      }
  })

  it('los identificadores de preguntas no se repiten', () => {
    const ids = Object.values(logicConcepts).flat().map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
