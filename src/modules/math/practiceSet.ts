import type { PracticeItem } from '../../core/subjects/types'
import { generateAddition, generateAddSmall, generateEqualGroups, generateFairShare, generateMakeTen, generatePlaceValue, generateSubtraction, things, type MathExercise } from './engine'

export interface MathPracticeData {
  ex: MathExercise
  /** Con dibujo al principio; después, solo con números. */
  drawing: boolean
}

function generate(stageId: string, seed: number, age: number, tier: number, plain: boolean): MathExercise {
  const d = { age }
  switch (stageId) {
    case 'add-small':
      return generateAddSmall(seed, d, tier)
    case 'make-ten':
      return generateMakeTen(seed, d)
    case 'place-value':
      return generatePlaceValue(seed, d, tier)
    case 'add-vertical-no-carry':
      return generateAddition(seed, d, 'none', tier)
    case 'add-vertical-carry':
      return generateAddition(seed, d, plain ? 'none' : 'carry', tier)
    case 'sub-borrow':
      return generateSubtraction(seed, d, tier, undefined, !plain)
    case 'fair-share':
      // Desde la dificultad 2 siempre sobra algo y se pregunta cuánto.
      return generateFairShare(seed, d, tier, undefined, true)
    case 'equal-groups':
      return generateEqualGroups(seed, d, tier)
    default:
      throw new Error(`Nivel sin ejercicios: ${stageId}`)
  }
}

/** Dos ejercicios son "el mismo" si se escriben igual. */
export function solutionOf(ex: MathExercise): string {
  switch (ex.kind) {
    case 'add-small':
      return `${ex.a} + ${ex.b} = ${ex.answer}`
    case 'make-ten':
      return `${ex.given} + ${ex.answer} = 10`
    case 'place-value':
      return `${ex.tens} D y ${ex.units} U = ${ex.answer}`
    case 'vertical-addition':
      return `${ex.operands[0]} + ${ex.operands[1]} = ${ex.answer}`
    case 'vertical-subtraction':
      return `${ex.operands[0]} − ${ex.operands[1]} = ${ex.answer}`
    case 'fair-share':
      return `${things(ex.total, ex.thing)} en ${ex.baskets} canastas: ${ex.answer} en cada una${ex.remainder ? ` y ${ex.remainder === 1 ? 'sobra' : 'sobran'} ${ex.remainder}` : ''}`
    case 'equal-groups':
      return `${ex.groups} × ${ex.size} = ${ex.answer}`
  }
}

/** La cuenta sin los objetos, para no repetir "8 manzanas" y "8 naranjas" en las mismas canastas. */
const keyOf = (ex: MathExercise) => (ex.kind === 'fair-share' ? `${ex.total}/${ex.baskets}` : solutionOf(ex))

/** Cuántos de los últimos ejercicios no se pueden repetir si ya no quedan números nuevos. */
const NO_REPEAT = 3

/**
 * Ejercicios de fácil a difícil. En "Me llevo" y "Pido prestado" se mezclan algunas cuentas
 * que no necesitan canje: así hay que fijarse, y no hacer siempre lo mismo.
 */
export function buildMathPractice(stageId: string, age: number, mode: 'workout' | 'exam', count: number, rand: () => number = Math.random): PracticeItem[] {
  const seen: string[] = []
  return Array.from({ length: count }, (_, i) => {
    const at = i / count
    const tier = mode === 'exam' ? (at < 0.125 ? 0 : at < 0.5 ? 1 : 2) : at < 0.25 ? 0 : at < 0.6 ? 1 : 2
    const plain = i % 4 === 2
    let ex: MathExercise | undefined
    for (let t = 0; t < 80; t++) {
      ex = generate(stageId, Math.floor(rand() * 1e9), age, tier, plain)
      const avoid = t < 40 ? seen : seen.slice(-NO_REPEAT)
      if (!avoid.includes(keyOf(ex))) break
    }
    seen.push(keyOf(ex!))
    const data: MathPracticeData = { ex: ex!, drawing: mode === 'exam' ? i % 2 === 0 : at < 0.5 }
    return { id: `${mode}-${i}-${ex!.id}`, solution: solutionOf(ex!), data }
  })
}

/** Primera casilla mal escrita, de derecha a izquierda. -1 si está todo bien. */
export function firstWrongColumn(answer: number, typed: string): number {
  const right = [...String(answer)].reverse()
  return right.findIndex((d, i) => typed[i] !== d)
}
