import { applyAttempt } from '../mission/progress'
import type { StageDefinition, SubjectId } from '../subjects/types'
import { emptySubjectProgress } from './factory'
import type { AttemptRecord, ChildProfile } from './types'

const HISTORY_LIMIT = 300

/** Registra un intento y avanza la misión del nivel. Solo los aciertos sin ayuda suman caparazones. */
export function recordAttempt(profile: ChildProfile, subjectId: SubjectId, stage: StageDefinition, attempt: Omit<AttemptRecord, 'at'>): ChildProfile {
  const at = new Date().toISOString()
  // La misión se calcula antes de sumar el intento al historial, para no contarlo dos veces.
  const prev = applyAttempt(profile.progress[subjectId] ?? emptySubjectProgress(), stage, attempt, at)
  const history = [...prev.history, { ...attempt, at }].slice(-HISTORY_LIMIT)
  return {
    ...profile,
    shells: profile.shells + (attempt.outcome === 'independent-correct' ? 1 : 0),
    progress: { ...profile.progress, [subjectId]: { ...prev, history } },
  }
}
