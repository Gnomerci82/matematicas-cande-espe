import type { ExerciseBase } from '../../../core/exercise/types'

export type EnglishStageId = 'en-hello' | 'en-colors' | 'en-numbers' | 'en-animals' | 'en-food' | 'en-phrases'

export type Color = 'red' | 'blue' | 'yellow' | 'green' | 'pink' | 'purple' | 'orange' | 'black' | 'white' | 'brown'
export type PetId = 'cat' | 'dog' | 'bird' | 'rabbit'

export type Pic =
  /** `label` va en castellano, para dibujos que solos no alcanzan (saludos). */
  | { kind: 'emoji'; emoji: string; label?: string }
  | { kind: 'color'; color: Color }
  | { kind: 'number'; n: number }
  | { kind: 'pets'; pet: PetId; color: Color; count: number }
  | { kind: 'like'; emoji: string; like: boolean }

export interface Word {
  id: string
  en: string
  es: string
  pic: Pic
}

export interface EnglishStep {
  say: string
  /** Opciones o fichas que se resaltan. */
  hi?: string[]
}

interface Base extends ExerciseBase {
  stageId: EnglishStageId
  variant: string
  /** Lo que se muestra grande arriba: algo para escuchar, un dibujo o los dos. */
  sound?: string
  pic?: Pic
  /** Explicación completa. El último paso muestra la respuesta. */
  steps: EnglishStep[]
  success: string
  solution: string
}

/** Elegir una opción. 'pics': escuchar y tocar el dibujo. 'words': tocar la palabra (se escucha al tocarla). */
export interface PickExercise extends Base {
  kind: 'pick'
  show: 'pics' | 'words'
  options: Word[]
  answerId: string
}

/** Armar una frase tocando las palabras en orden. */
export interface BuildExercise extends Base {
  kind: 'build'
  chips: { id: string; text: string }[]
  order: string[]
  hint: string
}

export type EnglishExercise = PickExercise | BuildExercise
