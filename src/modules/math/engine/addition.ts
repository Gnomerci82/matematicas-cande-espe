import { createRng } from '../../../core/exercise/rng'
import type { ColumnPlan, Difficulty, Place, VerticalAdditionExercise } from './types'
import { PLACES } from './types'

export type CarryMode = 'none' | 'carry'

export function digitsOf(n: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => Math.floor(n / 10 ** i) % 10) // unidades primero
}

/** Plan columna por columna, de unidades a centenas. */
export function planColumns(a: number, b: number, digits: number): ColumnPlan[] {
  const da = digitsOf(a, digits)
  const db = digitsOf(b, digits)
  const cols: ColumnPlan[] = []
  let carry: 0 | 1 = 0
  for (let i = 0; i < digits; i++) {
    const total: number = da[i] + db[i] + carry
    cols.push({
      place: PLACES[i] as Place,
      digits: [da[i], db[i]],
      carryIn: carry,
      total,
      regroup: total >= 10 ? 'carry' : 'none',
      result: total % 10,
    })
    carry = total >= 10 ? 1 : 0
  }
  return cols
}

export function hasCarry(a: number, b: number, digits: number) {
  return planColumns(a, b, digits).some((c) => c.regroup === 'carry')
}

export interface AdditionShape {
  /** Cifras del primer número (y columnas de la cuenta). */
  digits: 2 | 3
  /** Cifras del segundo número. */
  digitsB: 1 | 2 | 3
}

/**
 * Dificultad gradual dentro del nivel:
 * - tier 0: dos cifras + una cifra (23 + 4, 27 + 5)
 * - tier 1: dos cifras + dos cifras
 * - tier 2: tres cifras (solo desde los 7 años)
 */
export function shapeFor(tier: number, d: Difficulty): AdditionShape {
  if (tier <= 0) return { digits: 2, digitsB: 1 }
  if (tier === 1 || d.age <= 6) return { digits: 2, digitsB: 2 }
  return { digits: 3, digitsB: 3 }
}

/**
 * Genera una suma vertical.
 * - mode 'none': ninguna columna llega a 10.
 * - mode 'carry': las unidades llegan a 10 o más, sin columna nueva.
 */
export function generateAddition(seed: number, d: Difficulty, mode: CarryMode, tier = 1, shapeOverride?: AdditionShape): VerticalAdditionExercise {
  const shape = shapeOverride ?? shapeFor(tier, d)
  const { digits, digitsB } = shape
  const rng = createRng(seed)
  const max = 10 ** digits
  for (let attempt = 0; attempt < 2000; attempt++) {
    const a = rng.int(10 ** (digits - 1) + 1, max - 1)
    const b = rng.int(digitsB === 1 ? 1 : 10 ** (digitsB - 1), 10 ** digitsB - 1)
    if (a + b >= max) continue
    const cols = planColumns(a, b, digits)
    const carries = cols.filter((c) => c.regroup === 'carry')
    if (mode === 'none' && carries.length > 0) continue
    if (mode === 'carry') {
      if (cols[0].regroup !== 'carry') continue
      if ((d.age <= 6 || digits === 2) && carries.length > 1) continue
    }
    if (b % 10 === 0) continue
    return {
      id: `add-${seed}`,
      stageId: mode === 'carry' ? 'add-vertical-carry' : 'add-vertical-no-carry',
      skillId: mode === 'carry' ? 'add-carry-units' : 'add-no-carry',
      seed,
      kind: 'vertical-addition',
      operands: [a, b],
      answer: a + b,
      digits,
      digitsB,
      columns: cols,
      prompt: {
        text: `${a} + ${b}`,
        speech: `Sumemos ${a} más ${b}. Empezamos por las unidades.`,
      },
    }
  }
  throw new Error('No se pudo generar la suma')
}

/** Ejercicio parecido: misma forma, mismos canjes, otros números. */
export function generateAdditionIsomorph(source: VerticalAdditionExercise, seed: number, d: Difficulty): VerticalAdditionExercise {
  const mode: CarryMode = source.columns.some((c) => c.regroup === 'carry') ? 'carry' : 'none'
  const shape = { digits: source.digits, digitsB: source.digitsB }
  const pattern = source.columns.map((c) => c.regroup).join()
  let fallback: VerticalAdditionExercise | undefined
  for (let i = 0; i < 200; i++) {
    const ex = generateAddition(seed + i * 7919, d, mode, 0, shape)
    if (ex.answer === source.answer || ex.operands[0] === source.operands[0]) continue
    fallback ??= ex
    if (ex.columns.map((c) => c.regroup).join() === pattern) return { ...ex, isomorphOf: source.id }
  }
  return { ...fallback!, isomorphOf: source.id }
}

export type ColumnError = 'forgot-carry' | 'wrote-total' | 'off-by-one' | 'unknown'

export function checkColumn(col: ColumnPlan, value: number): { correct: boolean; error?: ColumnError } {
  if (value === col.result) return { correct: true }
  if (col.carryIn && value === (col.total - 1) % 10) return { correct: false, error: 'forgot-carry' }
  if (col.total >= 10 && value === col.total) return { correct: false, error: 'wrote-total' }
  if (Math.abs(value - col.result) === 1) return { correct: false, error: 'off-by-one' }
  return { correct: false, error: 'unknown' }
}
