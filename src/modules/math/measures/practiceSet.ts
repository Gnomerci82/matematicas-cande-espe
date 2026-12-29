import type { PracticeItem } from '../../../core/subjects/types'
import { generateMeasure, type MeasureExercise, type MeasureStage } from './engine'

const NO_REPEAT = 4

/** De fácil a difícil, alternando medir, comparar y calcular "más o menos". */
export function buildMeasurePractice(stageId: MeasureStage, age: number, mode: 'workout' | 'exam', count: number, rand: () => number = Math.random): PracticeItem[] {
  const seen: string[] = []
  const first = Math.floor(rand() * 6)
  return Array.from({ length: count }, (_, i) => {
    const at = i / count
    const tier = mode === 'exam' ? (at < 0.125 ? 0 : at < 0.5 ? 1 : 2) : at < 0.25 ? 0 : at < 0.6 ? 1 : 2
    let ex: MeasureExercise
    let tries = 0
    do {
      ex = generateMeasure(stageId, Math.floor(rand() * 1e9), { age }, tier, first + i)
      tries++
    } while (tries < 80 && (tries < 40 ? seen : seen.slice(-NO_REPEAT)).includes(ex.solution))
    seen.push(ex.solution)
    return { id: `${mode}-${i}-${ex.id}`, solution: ex.solution, data: ex }
  })
}
