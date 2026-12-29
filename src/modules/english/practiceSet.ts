import type { PracticeItem } from '../../core/subjects/types'
import { generateEnglish } from './engine/generate'
import type { EnglishExercise } from './engine/types'

/** Cuántos de los últimos ejercicios no se pueden repetir si ya no quedan nuevos. */
const NO_REPEAT = 3

/** Ejercicios de fácil a difícil, sin repetir. */
export function buildEnglishPractice(stageId: string, age: number, mode: 'workout' | 'exam', count: number, rand: () => number = Math.random): PracticeItem[] {
  const seen: string[] = []
  return Array.from({ length: count }, (_, i) => {
    const at = i / count
    const tier = mode === 'exam' ? (at < 0.125 ? 0 : at < 0.5 ? 1 : 2) : at < 0.25 ? 0 : at < 0.6 ? 1 : 2
    let ex: EnglishExercise | undefined
    for (let t = 0; t < 80; t++) {
      ex = generateEnglish(stageId, Math.floor(rand() * 1e9), age, tier)
      if (!(t < 40 ? seen : seen.slice(-NO_REPEAT)).includes(ex.solution)) break
    }
    seen.push(ex!.solution)
    return { id: `${mode}-${i}-${ex!.id}`, solution: ex!.solution, data: ex }
  })
}
