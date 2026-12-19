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

function pickDigits(seed: number, d: Difficulty, mode: CarryMode): 2 | 3 {
  if (d.age <= 6) return 2
  // Las más grandes alternan 2 y 3 cifras; con canje, más 3 cifras.
  const rng = createRng(seed ^ 0x9e3779b9)
  return rng.next() < (mode === 'carry' ? 0.6 : 0.5) ? 3 : 2
}

/**
 * Genera una suma vertical.
 * - mode 'none': ninguna columna llega a 10.
 * - mode 'carry': al menos las unidades llegan a 10, y el resultado no pasa
 *   de la cantidad de cifras (sin columna nueva).
 */
export function generateAddition(seed: number, d: Difficulty, mode: CarryMode, forceDigits?: 2 | 3): VerticalAdditionExercise {
  const digits = forceDigits ?? pickDigits(seed, d, mode)
  const rng = createRng(seed)
  const max = 10 ** digits
  for (let attempt = 0; attempt < 500; attempt++) {
    const lo = 10 ** (digits - 1)
    const a = rng.int(lo + 1, max - 1)
    const b = rng.int(lo, max - 1)
    if (a + b >= max) continue
    const cols = planColumns(a, b, digits)
    const carries = cols.filter((c) => c.regroup === 'carry')
    if (mode === 'none' && carries.length > 0) continue
    if (mode === 'carry') {
      if (cols[0].regroup !== 'carry') continue
      // Con chicos de 6, un solo canje por cuenta.
      if (d.age <= 6 && carries.length > 1) continue
    }
    // Evitar ceros en unidades del segundo número (poco interesante).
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
      columns: cols,
      prompt: {
        text: `${a} + ${b}`,
        speech: `Sumemos ${a} más ${b}. Empezamos por las unidades.`,
      },
    }
  }
  throw new Error('No se pudo generar la suma')
}

/** Ejercicio parecido: misma habilidad, misma cantidad de cifras, mismos canjes, otros números. */
export function generateAdditionIsomorph(source: VerticalAdditionExercise, seed: number, d: Difficulty): VerticalAdditionExercise {
  const mode: CarryMode = source.columns.some((c) => c.regroup === 'carry') ? 'carry' : 'none'
  const pattern = source.columns.map((c) => c.regroup).join()
  let fallback: VerticalAdditionExercise | undefined
  for (let i = 0; i < 200; i++) {
    const ex = generateAddition(seed + i * 7919, d, mode, source.digits)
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
