/** Misión Tortuga. La lógica está en missionReducer.ts. */
export type MissionPhase =
  | 'idle'
  | 'presenting'
  | 'awaiting-answer'
  | 'scaffolding'
  | 'verifying-isomorph'
  | 'celebrating'
  | 'paused'
  | 'completed'

export interface MissionState {
  stageId: string
  phase: MissionPhase
  /** 0 a 5. Nunca baja. */
  independentCorrect: number
  conceptualCorrect: number
  currentExerciseId?: string
  pendingIsomorph: boolean
  assistedSinceLastIndependent: number
  /** Conceptos ya preguntados, para no repetir enseguida la misma pregunta. */
  conceptsAsked: string[]
  /** La última conceptual necesitó ayuda: antes de otra, va un ejercicio común. */
  conceptualRest: boolean
  completedAt?: string
}

export type MissionEvent =
  | { type: 'START' }
  | { type: 'EXERCISE_READY'; exerciseId: string }
  | { type: 'PROMPT_READ' }
  | { type: 'ANSWER'; correct: boolean; conceptual: boolean }
  | { type: 'HELP_REQUESTED' }
  | { type: 'SCAFFOLD_DONE'; conceptual: boolean }
  | { type: 'WAIT' }
  | { type: 'CONTINUE' }
  | { type: 'ADVANCE'; at: string }
