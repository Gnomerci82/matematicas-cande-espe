import { describe, expect, it, vi } from 'vitest'
import { pickConcept } from '../src/core/mission/concepts'
import { goalMet, initialMission, missionReducer, nextKind } from '../src/core/mission/missionReducer'
import { completeStage, currentIslandIndex, firstOpenStage, isCompleted, isUnlocked, missionOf, needsEasier, nextStage } from '../src/core/mission/progress'
import type { MissionEvent, MissionState } from '../src/core/mission/types'
import { createProfile, emptySubjectProgress } from '../src/core/profile/factory'
import { recordAttempt } from '../src/core/profile/progress'
import type { AttemptRecord, ChildProfile } from '../src/core/profile/types'
import { DEFAULT_MISSION } from '../src/core/subjects/types'
import { mathConcepts } from '../src/modules/math/concepts'
import { mathIslands } from '../src/modules/math/islands'
import { generateSkipExercise } from '../src/modules/math/skipTest'

// Las reglas de los candados se prueban siempre, aunque la versión publicada los tenga abiertos.
vi.mock('../src/core/mission/locks', () => ({ LOCKS_ON: true }))

const rules = DEFAULT_MISSION
const at = '2026-01-01T00:00:00.000Z'
const run = (s: MissionState, ...events: MissionEvent[]) => events.reduce((acc, e) => missionReducer(acc, e, rules), s)
const in_ = (phase: MissionState['phase'], extra: Partial<MissionState> = {}): MissionState => ({ ...initialMission('x'), phase, ...extra })

const island = mathIslands[0]
const [first, second] = island.levels
const attempt = (outcome: AttemptRecord['outcome'], conceptual = false, stageId = first.id): Omit<AttemptRecord, 'at'> => ({
  exerciseId: 'e',
  stageId,
  skillId: conceptual ? 'c1' : 's',
  conceptual,
  outcome,
  hintsUsed: 0,
})
const newProfile = () => createProfile({ displayName: 'A', age: 8, avatar: { character: 'nube', color: '#fff' } })
const play = (p: ChildProfile, ...as: Omit<AttemptRecord, 'at'>[]) => as.reduce((acc, a) => recordAttempt(acc, 'math', first, a), p)
const mission = (p: ChildProfile) => missionOf(p.progress.math, first)

describe('missionReducer', () => {
  it('recorre las transiciones de un acierto sin ayuda', () => {
    let s = run(initialMission('x'), { type: 'START' })
    expect(s.phase).toBe('presenting')
    s = run(s, { type: 'EXERCISE_READY', exerciseId: 'e1' }, { type: 'PROMPT_READ' })
    expect(s.phase).toBe('awaiting-answer')
    s = run(s, { type: 'ANSWER', correct: true, conceptual: false })
    expect(s).toMatchObject({ phase: 'celebrating', independentCorrect: 1, conceptualCorrect: 0 })
    expect(run(s, { type: 'ADVANCE', at }).phase).toBe('presenting')
  })

  it('esperar y seguir no cambian el contador', () => {
    const s = in_('celebrating', { independentCorrect: 2 })
    const paused = run(s, { type: 'WAIT' })
    expect(paused.phase).toBe('paused')
    expect(run(paused, { type: 'CONTINUE' })).toEqual(s)
  })

  it.each<[string, MissionEvent]>([
    ['un error', { type: 'ANSWER', correct: false, conceptual: false }],
    ['pedir ayuda', { type: 'HELP_REQUESTED' }],
  ])('%s lleva a la ayuda, no suma ni resta, y pide uno parecido', (_n, e) => {
    const s = run(in_('awaiting-answer', { independentCorrect: 2 }), e)
    expect(s.phase).toBe('scaffolding')
    const v = run(s, { type: 'SCAFFOLD_DONE', conceptual: false })
    expect(v).toMatchObject({ phase: 'verifying-isomorph', pendingIsomorph: true, independentCorrect: 2 })
    expect(run(v, { type: 'EXERCISE_READY', exerciseId: 'e2' })).toMatchObject({ phase: 'presenting', pendingIsomorph: false })
  })

  it('ignora eventos fuera de lugar', () => {
    const s = in_('presenting')
    expect(run(s, { type: 'ANSWER', correct: true, conceptual: false }, { type: 'SCAFFOLD_DONE', conceptual: false }, { type: 'WAIT' })).toEqual(s)
  })

  it('completa al avanzar con 5 y 1 conceptual', () => {
    const s = run(in_('celebrating', { independentCorrect: 5, conceptualCorrect: 1 }), { type: 'ADVANCE', at })
    expect(s).toMatchObject({ phase: 'completed', completedAt: at })
    expect(run(s, { type: 'START' })).toEqual(s)
  })

  it('sin conceptual no pasa de 4', () => {
    const s = run(in_('awaiting-answer', { independentCorrect: 4 }), { type: 'ANSWER', correct: true, conceptual: false })
    expect(s.independentCorrect).toBe(4)
    expect(goalMet(s, rules)).toBe(false)
  })
})

describe('nextKind', () => {
  it('intercala la conceptual desde el tercer acierto', () => {
    expect(nextKind(in_('presenting', { independentCorrect: 2 }), rules)).toBe('exercise')
    expect(nextKind(in_('presenting', { independentCorrect: 3 }), rules)).toBe('conceptual')
    expect(nextKind(in_('presenting', { independentCorrect: 4, conceptualCorrect: 1 }), rules)).toBe('exercise')
  })
  it('después de un ejercicio con ayuda va uno parecido antes que la conceptual', () => {
    expect(nextKind(in_('verifying-isomorph', { independentCorrect: 3, pendingIsomorph: true }), rules)).toBe('exercise')
  })
  it('después de una conceptual con ayuda va un ejercicio común, salvo que solo falte ella', () => {
    expect(nextKind(in_('presenting', { independentCorrect: 3, conceptualRest: true }), rules)).toBe('exercise')
    expect(nextKind(in_('presenting', { independentCorrect: 4, conceptualRest: true }), rules)).toBe('conceptual')
  })
})

describe('progreso de la misión', () => {
  const ok = attempt('independent-correct')
  const concept = attempt('independent-correct', true)
  const helped = attempt('assisted')

  it('5 independientes con 1 conceptual completan y abren el nivel siguiente', () => {
    const almost = play(newProfile(), ok, ok, ok, concept)
    expect(isCompleted(almost.progress.math, first.id)).toBe(false)
    expect(isUnlocked(almost.progress.math, island, second)).toBe(false)
    const done = play(almost, ok)
    expect(isCompleted(done.progress.math, first.id)).toBe(true)
    expect(isUnlocked(done.progress.math, island, second)).toBe(true)
  })

  it('la ayuda nunca suma', () => {
    const p = play(newProfile(), ...Array.from({ length: 12 }, () => helped), attempt('assisted', true))
    expect(mission(p).independentCorrect).toBe(0)
    expect(mission(p).conceptualCorrect).toBe(0)
    expect(p.shells).toBe(0)
  })

  it('ofrece números más chicos tras 3 ayudas seguidas y vuelve a lo normal con un acierto', () => {
    const p = play(newProfile(), helped, helped, helped)
    expect(needsEasier(mission(p))).toBe(true)
    expect(needsEasier(mission(play(p, ok)))).toBe(false)
  })

  it('reconoce lo practicado antes de la misión, hasta 3', () => {
    const p = newProfile()
    const history = Array.from({ length: 9 }, () => ({ ...ok, at }))
    p.progress.math = { ...emptySubjectProgress(), history }
    expect(mission(p).independentCorrect).toBe(3)
    expect(mission(play(p, ok)).independentCorrect).toBe(4)
  })

  it('no cierra niveles que ya se jugaron', () => {
    const progress = { ...emptySubjectProgress(), lessonsSeen: ['sub-borrow'] }
    const level = island.levels.find((l) => l.id === 'sub-borrow')!
    expect(isUnlocked(progress, island, level)).toBe(true)
    expect(isUnlocked(progress, island, second)).toBe(false)
  })

  it('saltar un nivel abre el siguiente y deja abiertos los anteriores', () => {
    const p = completeStage(emptySubjectProgress(), 'place-value', true)
    expect(p.skippedStageIds).toEqual(['place-value'])
    const open = island.levels.filter((l) => isUnlocked(p, island, l)).map((l) => l.id)
    expect(open).toEqual(['add-small', 'make-ten', 'place-value', 'add-vertical-no-carry'])
  })

  it('propone el nivel que sigue y, al final, los que quedaron atrás', () => {
    const p = completeStage(completeStage(emptySubjectProgress(), 'add-small', false), 'sub-borrow', true)
    expect(nextStage(p, mathIslands, island, first)?.id).toBe('make-ten')
    expect(nextStage(p, mathIslands, island, island.levels.at(-1)!)?.id).toBe('make-ten')
  })

  it('todos los niveles se pueden abrir completando los anteriores', () => {
    let p = emptySubjectProgress()
    for (const isl of mathIslands)
      for (const l of isl.levels) {
        expect(isUnlocked(p, isl, l), l.id).toBe(true)
        p = completeStage(p, l.id, false)
      }
  })

  it('con la Isla 1 completa sigue en la Isla 2', () => {
    const [one, two] = mathIslands
    const p = one.levels.reduce((acc, l) => completeStage(acc, l.id, false), emptySubjectProgress())
    expect(nextStage(p, mathIslands, one, one.levels.at(-1)!)?.id).toBe('fair-share')
    expect(isUnlocked(p, two, two.levels[0])).toBe(true)
    const last = { ...attempt('independent-correct', false, 'sub-borrow'), at }
    expect(currentIslandIndex({ ...p, history: [last] }, mathIslands)).toBe(1)
  })

  it('el mapa abre en la isla donde jugó y manda a practicar al primer nivel abierto', () => {
    expect(currentIslandIndex(undefined, mathIslands)).toBe(0)
    expect(firstOpenStage(emptySubjectProgress(), mathIslands)?.id).toBe('add-small')
    const skipped = completeStage(emptySubjectProgress(), 'fair-share', true)
    const played = { ...skipped, history: [{ ...attempt('assisted', false, 'equal-groups'), at }] }
    expect(currentIslandIndex(played, mathIslands)).toBe(1)
  })
})

describe('contenido de cada nivel', () => {
  const levels = mathIslands.filter((i) => i.id !== 'measures').flatMap((i) => i.levels.map((l) => l.id))

  it.each(levels)('%s tiene al menos 3 preguntas con una opción correcta', (id) => {
    const bank = mathConcepts[id]
    expect(bank.length).toBeGreaterThanOrEqual(3)
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length)
    for (const q of bank) {
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true)
      expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
    }
  })

  it.each(levels)('%s genera ejercicios para la prueba de salto a los 6 y a los 8', (id) => {
    for (const age of [6, 8]) for (const index of [0, 1]) for (let seed = 1; seed < 40; seed++) expect(generateSkipExercise(id, seed, age, index).stageId).toBe(id)
  })

  it('no repite la pregunta conceptual anterior', () => {
    const bank = mathConcepts['add-small']
    for (let i = 0; i < 30; i++) {
      expect(pickConcept(bank, [bank[0].id]).id).not.toBe(bank[0].id)
      expect(pickConcept(bank, bank.map((q) => q.id)).id).not.toBe(bank.at(-1)!.id)
    }
  })
})
