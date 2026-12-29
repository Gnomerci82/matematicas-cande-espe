import { describe, expect, it } from 'vitest'
import { createRng } from '../src/core/exercise/rng'
import { EXAM_CONCEPTS, EXAM_SIZE, WORKOUT_SIZE } from '../src/core/practice/progress'
import { readingConcepts } from '../src/modules/reading/concepts'
import { emptySel, generateReading, hintFor, isReady, isRight, nextTap } from '../src/modules/reading/engine/generate'
import { CLUES, GAPS, STORIES } from '../src/modules/reading/engine/texts'
import type { BuildExercise, ChoiceExercise, ReadingExercise } from '../src/modules/reading/engine/types'
import { firstSound, RHYMES, startOf, WORDS, wordOf } from '../src/modules/reading/engine/words'
import { readingIslands } from '../src/modules/reading/islands'
import { readingLessons } from '../src/modules/reading/lessons'
import { buildReadingPractice } from '../src/modules/reading/practiceSet'

const levels = readingIslands.flatMap((i) => i.levels.map((l) => l.id))

function many(id: string): ReadingExercise[] {
  const out: ReadingExercise[] = []
  for (const age of [6, 8]) for (const tier of [0, 1, 2]) for (let seed = 1; seed <= 250; seed++) out.push(generateReading(id, seed * 31, age, tier))
  return out
}

describe('palabras', () => {
  it('las rimas existen, no se repiten las palabras y se distingue el comienzo', () => {
    for (const [end, family] of Object.entries(RHYMES)) for (const w of family) expect(wordOf(w).text.endsWith(end), w).toBe(true)
    expect(new Set(WORDS.map((w) => w.text)).size).toBe(WORDS.length)
    expect(new Set(WORDS.map((w) => w.emoji)).size).toBe(WORDS.length)
    expect([startOf('queso'), startOf('guitarra'), startOf('casa'), startOf('estrella')]).toEqual(['que', 'gui', 'ca', 'e'])
    expect(firstSound('queso')).toBe(firstSound('casa'))
    expect(firstSound('vaca')).toBe(firstSound('bota'))
  })
})

describe('ejercicios de Lectura', () => {
  it.each(levels)('%s: se puede resolver y tiene una sola respuesta', (id) => {
    for (const ex of many(id)) {
      expect(ex.steps.length).toBeGreaterThanOrEqual(2)
      if (ex.kind === 'choice') {
        const looks = ex.options.map((o) => o.text ?? JSON.stringify(o.pic))
        expect(new Set(looks).size, ex.solution).toBe(ex.options.length)
        expect(ex.options.length).toBeGreaterThanOrEqual(3)
        expect(ex.options.filter((o) => o.id === ex.answerId)).toHaveLength(1)
        expect(isRight(ex, [ex.answerId])).toBe(true)
        expect(ex.steps.at(-1)!.hi).toEqual([ex.answerId])
      } else {
        // La manito lleva hasta la respuesta.
        let sel = emptySel(ex)
        for (let i = 0; i < ex.answer.length; i++) {
          const tap = nextTap(ex, sel)!
          sel = sel.map((s, k) => (k === i ? tap : s))
        }
        expect(isReady(ex, sel) && isRight(ex, sel), ex.solution).toBe(true)
        expect(nextTap(ex, sel)).toBe('ready')
        expect(isRight(ex, ex.steps.at(-1)!.sel!)).toBe(true)
        expect(ex.tiles.map((t) => t.text).join('|').startsWith(ex.answer.join('|')), ex.solution).toBe(false)
      }
    }
  })

  it('sonidos: solo una opción cumple', () => {
    for (const ex of many('read-sounds') as ChoiceExercise[]) {
      if (ex.stimulus.kind !== 'picture') continue
      const name = ex.stimulus.name
      if (ex.variant === 'inicio') expect(ex.options.filter((o) => firstSound(o.id) === firstSound(name) && startOf(o.id) === startOf(name)).map((o) => o.id)).toEqual([ex.answerId])
      if (ex.variant === 'letra') expect(ex.options).toHaveLength(4)
      if (ex.variant === 'rima') {
        const family = Object.values(RHYMES).find((f) => f.includes(name))!
        expect(ex.options.filter((o) => family.includes(o.id)).map((o) => o.id)).toEqual([ex.answerId])
      }
    }
  })

  it('la voz no lee por ellas lo que hay que leer', () => {
    for (const id of ['read-words', 'read-sentences'])
      for (const ex of many(id)) {
        const said = `${ex.prompt.text} ${ex.prompt.speech ?? ''}`
        if (ex.stimulus.kind === 'word') expect(said).not.toContain((ex as ChoiceExercise).answerId)
        if (ex.stimulus.kind === 'sentence') expect(said).not.toContain(ex.solution)
        if (ex.kind === 'choice') for (const o of ex.options) if (o.text) expect(o.say).toBeUndefined()
      }
  })

  it('al armar mal, queda puesto lo que está bien al principio', () => {
    const ex = many('read-syllables').find((e) => e.kind === 'build' && e.answer.length === 3 && new Set(e.answer).size === 3) as BuildExercise
    const id = (t: string) => ex.tiles.find((x) => x.text === t)!.id
    const [a, b, c] = ex.answer.map(id)
    expect(hintFor(ex, [a, c, b]).sel).toEqual([a, '', ''])
  })

  it.each(levels)('%s: después de una ayuda sale otro del mismo tipo', (id) => {
    for (const tier of [0, 1, 2])
      for (let seed = 1; seed < 60; seed++) {
        const ex = generateReading(id, seed, 8, tier)
        const again = generateReading(id, seed + 500, 8, tier, ex)
        expect(again.variant).toBe(ex.variant)
        expect(again.solution).not.toBe(ex.solution)
      }
  })
})

describe('contenido de Lectura', () => {
  const rand = createRng(7).next

  it('cada pregunta señala un renglón que existe y tiene tres opciones distintas', () => {
    for (const { lines, q } of [...STORIES.flatMap((s) => s.questions.map((q) => ({ lines: s.lines, q }))), ...CLUES.map((k) => ({ lines: k.lines, q: k }))]) {
      expect(lines[q.line], q.q).toBeTruthy()
      expect(new Set(q.options).size).toBe(3)
    }
    for (const [text, opts] of GAPS) {
      expect(text.split('___')).toHaveLength(2)
      expect(new Set(opts).size).toBe(3)
    }
  })

  it.each(levels)('%s: explicación, preguntas, 20 ejercicios y prueba sin repetir seguido', (id) => {
    expect(readingLessons[id].steps.length).toBeGreaterThanOrEqual(4)
    const bank = readingConcepts[id]
    expect(bank.length).toBeGreaterThanOrEqual(3)
    for (const q of bank) expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
    for (const age of [6, 8])
      for (const [mode, count] of [['workout', WORKOUT_SIZE], ['exam', EXAM_SIZE - EXAM_CONCEPTS.length]] as const) {
        const set = buildReadingPractice(id, age, mode, count, rand)
        expect(new Set(set.map((s) => s.id)).size).toBe(count)
        set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
      }
  })

  it('los identificadores de preguntas no se repiten', () => {
    const ids = Object.values(readingConcepts).flat().map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
