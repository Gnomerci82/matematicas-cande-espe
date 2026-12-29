import { describe, expect, it } from 'vitest'
import { createRng } from '../src/core/exercise/rng'
import { EXAM_CONCEPTS, EXAM_SIZE, WORKOUT_SIZE } from '../src/core/practice/progress'
import { englishConcepts } from '../src/modules/english/concepts'
import { answerOf, generateEnglish, hintFor, valueOf } from '../src/modules/english/engine/generate'
import type { EnglishExercise } from '../src/modules/english/engine/types'
import { GREETINGS } from '../src/modules/english/engine/words'
import { englishIslands } from '../src/modules/english/islands'
import { englishLessons } from '../src/modules/english/lessons'
import { buildEnglishPractice } from '../src/modules/english/practiceSet'
import { en, plain, speakableParts, splitLanguages } from '../src/services/voice/language'
import { pickEnglishVoice } from '../src/services/voice/pickVoice'

const levels = englishIslands.flatMap((i) => i.levels.map((l) => l.id))

/** Muchos ejercicios de un nivel, a los 6 y a los 8, en todas las dificultades. */
function many(id: string): EnglishExercise[] {
  const out: EnglishExercise[] = []
  for (const age of [6, 8]) for (const tier of [0, 1, 2]) for (let seed = 1; seed <= 250; seed++) out.push(generateEnglish(id, seed * 31, age, tier))
  return out
}

describe('textos en dos idiomas', () => {
  it('separa el inglés del castellano y no lee signos sueltos', () => {
    const t = `Gato se dice ${en('cat')}.`
    expect(splitLanguages(t).map((p) => p.lang)).toEqual(['es', 'en', 'es'])
    expect(speakableParts(t)).toEqual([{ text: 'Gato se dice ', lang: 'es' }, { text: 'cat', lang: 'en' }])
    expect(plain(t)).toBe('Gato se dice cat.')
    expect(splitLanguages(en('cat'))).toEqual([{ text: 'cat', lang: 'en' }])
  })
  it('elige voz inglesa y nunca una en castellano', () => {
    const v = (uri: string, lang: string) => ({ uri, name: uri, lang })
    expect(pickEnglishVoice([v('ar', 'es-AR'), v('gb', 'en-GB'), v('us', 'en_US')])?.uri).toBe('us')
    expect(pickEnglishVoice([v('ar', 'es-AR')])).toBeUndefined()
  })
})

describe.each(levels)('%s', (id) => {
  it('opciones distintas y una sola respuesta', () => {
    for (const ex of many(id)) {
      if (ex.kind === 'pick') {
        expect(ex.options.length).toBeGreaterThanOrEqual(3)
        for (const key of ['id', 'en', 'es'] as const) expect(new Set(ex.options.map((o) => o[key])).size, ex.solution).toBe(ex.options.length)
        expect(ex.options.filter((o) => o.id === ex.answerId)).toHaveLength(1)
        for (const o of ex.options) if (o.id !== ex.answerId) expect(plain(hintFor(ex, o.id).say)).toContain(o.es)
      } else {
        expect(new Set(ex.chips.map((c) => c.text)).size).toBe(ex.order.length)
        expect(ex.chips.map((c) => c.id)).not.toEqual(ex.order)
        expect(valueOf(ex, ex.order.slice(1))).toBe('')
        expect(valueOf(ex, ex.order)).toBe(answerOf(ex))
        expect(hintFor(ex, [...ex.order].reverse().join('>')).hi!.length).toBeGreaterThan(0)
      }
      // Sin marcas sin cerrar ni signos dobles.
      for (const t of [ex.prompt.text, ex.prompt.speech ?? '', ex.success, ex.solution, ...ex.steps.map((s) => s.say)]) {
        expect(t.split('\u2063').length % 2, plain(t)).toBe(1)
        expect(plain(t)).not.toMatch(/[!?…]\.|\.\./)
      }
    }
  })

  it('después de una ayuda sale otro del mismo tipo', () => {
    for (let seed = 1; seed < 120; seed++) {
      const ex = generateEnglish(id, seed, 8, 2)
      const again = generateEnglish(id, seed + 500, 8, 2, ex)
      expect(again.variant).toBe(ex.variant)
      expect(again.solution).not.toBe(ex.solution)
    }
  })

  it('explicación, preguntas, 20 ejercicios y prueba sin repetir seguido', () => {
    expect(englishLessons[id].steps.length).toBeGreaterThanOrEqual(4)
    expect(englishConcepts[id].length).toBeGreaterThanOrEqual(3)
    for (const q of englishConcepts[id]) expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
    const rand = createRng(7).next
    for (const age of [6, 8])
      for (const [mode, count] of [['workout', WORKOUT_SIZE], ['exam', EXAM_SIZE - EXAM_CONCEPTS.length]] as const) {
        const set = buildEnglishPractice(id, age, mode, count, rand)
        expect(new Set(set.map((s) => s.id)).size).toBe(count)
        set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
      }
  })
})

describe('saludos', () => {
  it('nunca hay dos saludos que sirvan para la misma situación', () => {
    for (const ex of many('en-hello')) {
      if (ex.kind !== 'pick' || ex.variant !== 'say') continue
      const clash = GREETINGS.find((g) => g.id === ex.answerId)!.clash ?? []
      expect(ex.options.some((o) => clash.includes(o.id)), plain(ex.solution)).toBe(false)
    }
  })
})
