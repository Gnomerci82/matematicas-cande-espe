import type { ExerciseBase } from '../../../core/exercise/types'

export type Place = 'units' | 'tens' | 'hundreds'
export const PLACES: Place[] = ['units', 'tens', 'hundreds']
export const PLACE_LABEL: Record<Place, string> = { units: 'U', tens: 'D', hundreds: 'C' }
export const PLACE_NAME: Record<Place, { one: string; many: string; block: string; blocks: string }> = {
  units: { one: 'unidad', many: 'unidades', block: 'cubito', blocks: 'cubitos' },
  tens: { one: 'decena', many: 'decenas', block: 'barra', blocks: 'barras' },
  hundreds: { one: 'centena', many: 'centenas', block: 'placa', blocks: 'placas' },
}

export interface ColumnPlan {
  place: Place
  digits: [number, number]
  /** El +1 que llega desde la columna anterior. */
  carryIn: 0 | 1
  /** Suma de la columna incluyendo el carryIn. */
  total: number
  regroup: 'none' | 'carry'
  /** Dígito que se escribe en el resultado. */
  result: number
}

export interface VerticalAdditionExercise extends ExerciseBase {
  kind: 'vertical-addition'
  operands: [number, number]
  answer: number
  digits: 2 | 3
  digitsB: 1 | 2 | 3
  columns: ColumnPlan[]
}

export interface MakeTenExercise extends ExerciseBase {
  kind: 'make-ten'
  given: number
  target: 10
  answer: number
}

export interface AddSmallExercise extends ExerciseBase {
  kind: 'add-small'
  a: number
  b: number
  answer: number
}

export interface PlaceValueExercise extends ExerciseBase {
  kind: 'place-value'
  tens: number
  units: number
  answer: number
}

export type MathExercise = VerticalAdditionExercise | MakeTenExercise | AddSmallExercise | PlaceValueExercise

export interface Difficulty {
  /** Edad de la niña, para ajustar tamaños de números. */
  age: number
}
