/** Texto que se muestra y se lee. `speech` permite una versión distinta para la voz. */
export interface SpokenText {
  text: string
  speech?: string
}

export interface ExerciseBase {
  id: string
  stageId: string
  skillId: string
  seed: number
  prompt: SpokenText
  isomorphOf?: string
}

export type ExerciseInput =
  | { kind: 'number'; value: number; column?: 'units' | 'tens' | 'hundreds' }
  | { kind: 'option'; optionId: string }
  | { kind: 'share'; perBasket: number; remainder: number }

export interface ValidationResult {
  correct: boolean
  errorPattern?:
    | 'forgot-carry'
    | 'subtracted-smaller-from-larger'
    | 'column-misaligned'
    | 'uneven-share'
    | 'off-by-one'
    | 'unknown'
}
