import type { ExerciseBase } from '../../../core/exercise/types'

export type Shape = 'circle' | 'square' | 'triangle' | 'star' | 'heart'
export type Color = 'red' | 'blue' | 'yellow' | 'green' | 'violet'
export type Size = 'big' | 'small'

export interface Fig {
  shape: Shape
  color: Color
  size: Size
  /** Cuántas veces se dibuja (secuencias que crecen). */
  count?: number
}

/** Algo que se puede tocar: una figura o un dibujo cotidiano. */
export interface Item {
  id: string
  /** Se dice al tocarlo. */
  name: string
  fig?: Fig
  emoji?: string
}

export interface Critter {
  /** El color alcanza como nombre solo en "En orden con pistas"; por eso hay un id aparte. */
  id: string
  color: Color
  hat?: boolean
  glasses?: boolean
  balloon?: boolean
}

/** Un paso del razonamiento: lo que se dice y lo que se señala. */
export interface LogicStep {
  say: string
  /** Lo que se resalta. */
  hi?: string[]
  /** Lo que queda descartado. */
  out?: string[]
}

export type LogicStageId = 'logic-odd' | 'logic-patterns' | 'logic-grid' | 'logic-groups' | 'logic-order' | 'logic-mystery'

interface LogicBase extends ExerciseBase {
  stageId: LogicStageId
  /** Tipo de razonamiento dentro del nivel; tras una ayuda se repite el mismo. */
  variant: string
  /** Para el repaso de los grandes y para no repetir. */
  solution: string
  hint: string
  success: string
  /** Razonamiento completo; el último paso dice la respuesta. */
  steps: LogicStep[]
}

export interface OddExercise extends LogicBase {
  kind: 'odd'
  items: Item[]
  answerId: string
}

export interface PatternExercise extends LogicBase {
  kind: 'pattern'
  row: Fig[]
  gap: number
  options: Item[]
  answerId: string
}

export interface GridExercise extends LogicBase {
  kind: 'grid'
  rows: Color[]
  cols: Shape[]
  gap: [number, number]
  /** Con títulos en cada fila y columna; sin ellos hay que descubrir la regla. */
  headers: boolean
  options: Item[]
  answerId: string
}

export interface GroupsExercise extends LogicBase {
  kind: 'groups'
  boxes: { id: string; figs: Fig[] }[]
  answerId: string
}

export interface OrderClue {
  text: string
  /** El que va antes en el orden, y el que va después. */
  first: Color
  second: Color
}

export interface OrderExercise extends LogicBase {
  kind: 'order'
  theme: 'height' | 'race'
  /** Como aparecen para elegir. */
  tray: Color[]
  /** El orden correcto. */
  order: Color[]
  clues: OrderClue[]
}

export interface MysteryExercise extends LogicBase {
  kind: 'mystery'
  critters: Critter[]
  /** `out`: los que no cumplen esta pista. */
  clues: { text: string; out: string[] }[]
  answerId: string
}

export type LogicExercise = OddExercise | PatternExercise | GridExercise | GroupsExercise | OrderExercise | MysteryExercise
