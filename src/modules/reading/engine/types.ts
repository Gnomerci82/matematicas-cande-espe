import type { ExerciseBase } from '../../../core/exercise/types'

export type ReadingStageId = 'read-sounds' | 'read-syllables' | 'read-words' | 'read-sentences' | 'read-stories' | 'read-clues'

export type Place = 'arriba' | 'abajo' | 'al-lado' | 'adentro'

/** Un dibujo: una cosa sola, alguien con algo, o alguien y una caja. */
export type Pic = { kind: 'one'; emoji: string } | { kind: 'has'; who: string; thing: string } | { kind: 'box'; who: string; place: Place }

export interface Option {
  id: string
  pic?: Pic
  text?: string
  /** Se dice al tocarla. Sin esto, la opción es para leer y la voz no la dice. */
  say?: string
  /** Qué tiene de distinto. Se dice como pista al elegirla por error. */
  why?: string
}

export interface Tile {
  id: string
  text: string
}

/** Lo que se mira, se escucha o se lee antes de responder. */
export type Stimulus =
  | { kind: 'picture'; pic: Pic; name: string; syllables: string[] }
  | { kind: 'word'; syllables: string[] }
  | { kind: 'sentence'; text: string }
  | { kind: 'story'; title: string; emoji: string; lines: string[] }

/** Un paso de la ayuda: lo que se dice, lo que se señala y lo que ya queda puesto. */
export interface ReadingStep {
  say: string
  /** Id de una opción, `syl0`, `line2` o `stim`. */
  hi?: string[]
  sel?: string[]
}

interface ReadingBase extends ExerciseBase {
  stageId: ReadingStageId
  /** Tipo de ejercicio dentro del nivel; tras una ayuda se repite el mismo. */
  variant: string
  /** Para el repaso de los grandes y para no repetir. */
  solution: string
  hint: string
  hintAt?: string[]
  success: string
  /** Razonamiento completo; el último paso da la respuesta. */
  steps: ReadingStep[]
  stimulus: Stimulus
}

export interface ChoiceExercise extends ReadingBase {
  kind: 'choice'
  options: Option[]
  answerId: string
}

export interface BuildExercise extends ReadingBase {
  kind: 'build'
  tiles: Tile[]
  /** Los textos en orden. */
  answer: string[]
}

export type ReadingExercise = ChoiceExercise | BuildExercise
