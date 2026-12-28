import type { MissionRules } from '../subjects/types'
import type { MissionEvent, MissionState } from './types'

export function initialMission(stageId: string): MissionState {
  return {
    stageId,
    phase: 'idle',
    independentCorrect: 0,
    conceptualCorrect: 0,
    pendingIsomorph: false,
    assistedSinceLastIndependent: 0,
    conceptsAsked: [],
    conceptualRest: false,
  }
}

export function goalMet(s: MissionState, rules: MissionRules) {
  return s.independentCorrect >= rules.requiredIndependent && s.conceptualCorrect >= rules.requiredConceptual
}

/**
 * Suma un acierto sin ayuda. Los lugares que faltan de preguntas conceptuales quedan
 * reservados: con ejercicios comunes solos se llega a 4 de 5.
 */
function addIndependent(s: MissionState, conceptual: boolean, rules: MissionRules): MissionState {
  const conceptualCorrect = s.conceptualCorrect + (conceptual ? 1 : 0)
  const reserved = Math.max(0, rules.requiredConceptual - conceptualCorrect)
  const independentCorrect = Math.max(s.independentCorrect, Math.min(s.independentCorrect + 1, rules.requiredIndependent - reserved))
  return { ...s, phase: 'celebrating', independentCorrect, conceptualCorrect, assistedSinceLastIndependent: 0, conceptualRest: false }
}

/** Máquina de estados pura. Un evento que no corresponde a la fase actual no cambia nada. */
export function missionReducer(s: MissionState, e: MissionEvent, rules: MissionRules): MissionState {
  switch (e.type) {
    case 'START':
      return s.phase === 'completed' ? s : { ...s, phase: 'presenting' }
    case 'EXERCISE_READY':
      if (s.phase !== 'presenting' && s.phase !== 'verifying-isomorph') return s
      return { ...s, phase: 'presenting', currentExerciseId: e.exerciseId, pendingIsomorph: false }
    case 'PROMPT_READ':
      return s.phase === 'presenting' ? { ...s, phase: 'awaiting-answer' } : s
    case 'ANSWER':
      if (s.phase !== 'awaiting-answer') return s
      return e.correct ? addIndependent(s, e.conceptual, rules) : { ...s, phase: 'scaffolding' }
    case 'HELP_REQUESTED':
      return s.phase === 'awaiting-answer' ? { ...s, phase: 'scaffolding' } : s
    case 'SCAFFOLD_DONE':
      if (s.phase !== 'scaffolding') return s
      return {
        ...s,
        phase: 'verifying-isomorph',
        pendingIsomorph: true,
        assistedSinceLastIndependent: s.assistedSinceLastIndependent + 1,
        conceptualRest: e.conceptual,
      }
    case 'WAIT':
      return s.phase === 'celebrating' ? { ...s, phase: 'paused' } : s
    case 'CONTINUE':
      return s.phase === 'paused' ? { ...s, phase: 'celebrating' } : s
    case 'ADVANCE':
      if (s.phase !== 'celebrating') return s
      return goalMet(s, rules) ? { ...s, phase: 'completed', completedAt: e.at } : { ...s, phase: 'presenting' }
  }
}

/**
 * Qué toca ahora: desde el 3.er acierto se intercala una pregunta conceptual.
 * Si la anterior necesitó ayuda, primero va un ejercicio común, salvo que ya solo falte la conceptual.
 */
export function nextKind(s: MissionState, rules: MissionRules): 'exercise' | 'conceptual' {
  const missing = rules.requiredConceptual - s.conceptualCorrect
  if (missing <= 0) return 'exercise'
  if (s.independentCorrect >= rules.requiredIndependent - missing) return 'conceptual'
  // Después de un ejercicio con ayuda siempre va uno parecido, antes de preguntar otra cosa.
  return s.independentCorrect >= 3 && !s.conceptualRest && !s.pendingIsomorph ? 'conceptual' : 'exercise'
}
