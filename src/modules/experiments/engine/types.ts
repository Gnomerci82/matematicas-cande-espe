import type { ExerciseBase } from '../../../core/exercise/types'

export type ExpStageId = 'exp-float' | 'exp-magnet' | 'exp-mix' | 'exp-heat' | 'exp-light' | 'exp-fair'

export type Place = 'sun' | 'shade' | 'fridge' | 'freezer'
/** 'slow': se derrite, pero despacio. */
export type Change = 'melt' | 'slow' | 'freeze' | 'dry' | 'same'
export type Side = 'left' | 'right' | 'top'
/** 1: poco, 2: mediano, 3: mucho. */
export type Level = 1 | 2 | 3
export type Floor = 'smooth' | 'carpet' | 'sand'

/** Una mesa de prueba. Se dibuja antes de probar y, con `tested`, muestra lo que pasa. */
export type Bench =
  | { k: 'water'; thing: string; floats: boolean }
  | { k: 'magnet'; thing: string; sticks: boolean }
  /** Dos imanes frente a frente: qué color mira al otro. */
  | { k: 'poles'; a: 'red' | 'blue'; b: 'red' | 'blue' }
  | { k: 'paint'; a: string; b: string; result: string; ask: 'b' | 'result' }
  | { k: 'jar'; stuff: string; dissolves: boolean }
  | { k: 'heat'; thing: string; place: Place; change: Change }
  /** Linterna, objeto y pared. `near`: 3 es bien cerca de la linterna. */
  | { k: 'wall'; thing: string; near: Level; clear?: boolean }
  | { k: 'floor'; thing: string; lamp: Side }
  | { k: 'sunny'; thing: string; sun: Level }
  | { k: 'pot'; light: boolean; water: boolean; big: boolean }
  | { k: 'ramp'; height: Level; floor: Floor; car: 'red' | 'blue' }
  | { k: 'swatch'; color: string }
  | { k: 'silhouette'; thing: string }
  | { k: 'pair'; items: [Bench, Bench] }

export interface ExpOption {
  id: string
  /** Se muestra y se dice al tocarla. */
  label: string
  bench?: Bench
  icon?: string
}

/**
 * Un experimento: se predice, se prueba y se mira qué pasó.
 * `show` es la mesa que se mira; si no está, las opciones son las mesas.
 */
export interface ExpExercise extends ExerciseBase {
  stageId: ExpStageId
  /** Tipo de experimento dentro del nivel; tras una ayuda se repite el mismo. */
  variant: string
  /** 'many': hay que marcar todas las que cumplen. */
  pick: 'one' | 'many'
  show?: Bench
  options: ExpOption[]
  answer: string[]
  /** En qué fijarse antes de predecir. No dice la respuesta. */
  hint: string
  /** Qué pasó y por qué. */
  why: string
  /** Para el repaso de los grandes y para no repetir. */
  solution: string
}
