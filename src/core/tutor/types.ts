import type { ExerciseBase, ExerciseInput, SpokenText, ValidationResult } from '../exercise/types'

export interface TutorContext {
  child: { id: string; age: number; name: string }
  exercise: ExerciseBase
  /** Estado serializado de los manipulativos (bloques, canastas...). */
  manipulatives?: unknown
  lastInput?: ExerciseInput
  validation?: ValidationResult
  /** 0 = pregunta socrática; sube hasta la demostración completa. */
  hintLevel: number
}

export interface ScaffoldStep {
  say: SpokenText
  highlight?: string[]
  demo?: { action: string; payload?: unknown }
  awaitInput?: ExerciseInput['kind']
}

export interface TutorResponse {
  tone: 'encourage' | 'hint' | 'explain' | 'celebrate'
  steps: ScaffoldStep[]
}

/**
 * Contrato del tutor. Hoy lo implementa LocalRuleTutor (reglas).
 * Mañana puede implementarlo un tutor con Gemini sin tocar la UI.
 */
export interface ITutorService {
  onStart(ctx: TutorContext): Promise<TutorResponse>
  onMistake(ctx: TutorContext): Promise<TutorResponse>
  onHelpRequest(ctx: TutorContext): Promise<TutorResponse>
  onSuccess(ctx: TutorContext): Promise<TutorResponse>
  explainConcept(conceptId: string, ctx: TutorContext): Promise<TutorResponse>
}
