/**
 * Misión Tortuga. Solo los tipos en el Hito 1; el reducer llega en el Hito 3.
 */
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
  seedCursor: number
  completedAt?: string
}

export type MissionEvent =
  | { type: 'START' }
  | { type: 'EXERCISE_READY'; exerciseId: string }
  | { type: 'ANSWER'; correct: boolean; conceptual: boolean }
  | { type: 'HELP_REQUESTED' }
  | { type: 'SCAFFOLD_DONE' }
  | { type: 'WAIT' }
  | { type: 'CONTINUE' }
  | { type: 'ADVANCE' }
