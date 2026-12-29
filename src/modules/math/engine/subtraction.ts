import { createRng } from '../../../core/exercise/rng'
import { digitsOf, shapeFor, type AdditionShape } from './addition'
import type { Difficulty, Place, SubColumnPlan, VerticalSubtractionExercise } from './types'
import { PLACES } from './types'

export function planSubtraction(a: number, b: number, digits: number): SubColumnPlan[] {
  const da = digitsOf(a, digits)
  const db = digitsOf(b, digits)
  const cols: SubColumnPlan[] = []
  let lent: 0 | 1 = 0
  for (let i = 0; i < digits; i++) {
    const available: number = da[i] - lent
    const borrow = available < db[i]
    const top = available + (borrow ? 10 : 0)
    cols.push({ place: PLACES[i] as Place, digits: [da[i], db[i]], lent, borrow, top, result: top - db[i] })
    lent = borrow ? 1 : 0
  }
  return cols
}

/**
 * Resta con "pido prestado": las unidades siempre piden prestado, y es el único canje
 * (sin ceros arriba que obliguen a pedir dos veces). El resultado no empieza con 0.
 * Con `borrow` en falso las unidades alcanzan: sirve para ver si se fija antes de pedir.
 */
export function generateSubtraction(seed: number, d: Difficulty, tier = 0, shapeOverride?: AdditionShape, borrow = true): VerticalSubtractionExercise {
  const { digits, digitsB } = shapeOverride ?? shapeFor(tier, d)
  const rng = createRng(seed)
  for (let attempt = 0; attempt < 3000; attempt++) {
    const a = rng.int(10 ** (digits - 1) + 10, 10 ** digits - 1)
    const b = rng.int(digitsB === 1 ? 2 : 10 ** (digitsB - 1), 10 ** digitsB - 1)
    if (b % 10 === 0 || a % 10 === 0) continue
    const ans = a - b
    if (ans < 10 ** (digits - 1)) continue
    const cols = planSubtraction(a, b, digits)
    if (cols[0].borrow !== borrow || cols.slice(1).some((c) => c.borrow)) continue
    return {
      id: `sub-${seed}`,
      stageId: 'sub-borrow',
      skillId: 'sub-borrow-tens',
      seed,
      kind: 'vertical-subtraction',
      operands: [a, b],
      answer: ans,
      digits,
      digitsB,
      columns: cols,
      prompt: { text: `${a} − ${b}`, speech: `Restemos ${a} menos ${b}. Restar es quitar. Empezamos por las unidades.` },
    }
  }
  throw new Error('No se pudo generar la resta')
}

export function generateSubtractionIsomorph(source: VerticalSubtractionExercise, seed: number, d: Difficulty): VerticalSubtractionExercise {
  const shape = { digits: source.digits, digitsB: source.digitsB }
  for (let i = 0; i < 100; i++) {
    const ex = generateSubtraction(seed + i * 7919, d, 0, shape)
    if (ex.operands[0] !== source.operands[0] && ex.answer !== source.answer) return { ...ex, isomorphOf: source.id }
  }
  return { ...generateSubtraction(seed + 1, d, 0, shape), isomorphOf: source.id }
}

export type SubColumnError = 'subtracted-smaller-from-larger' | 'forgot-lend' | 'off-by-one' | 'unknown'

export function checkSubColumn(col: SubColumnPlan, value: number): { correct: boolean; error?: SubColumnError } {
  if (value === col.result) return { correct: true }
  if (col.borrow && value === col.digits[1] - col.digits[0]) return { correct: false, error: 'subtracted-smaller-from-larger' }
  if (col.lent && value === col.result + 1) return { correct: false, error: 'forgot-lend' }
  if (Math.abs(value - col.result) === 1) return { correct: false, error: 'off-by-one' }
  return { correct: false, error: 'unknown' }
}
