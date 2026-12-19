import { emptySubjectProgress } from './factory'
import type { AttemptRecord, ChildProfile } from './types'
import type { SubjectId } from '../subjects/types'

const HISTORY_LIMIT = 300

/** Registra un intento. Solo los aciertos sin ayuda suman caparazones. */
export function recordAttempt(profile: ChildProfile, subjectId: SubjectId, attempt: Omit<AttemptRecord, 'at'>): ChildProfile {
  const prev = profile.progress[subjectId] ?? emptySubjectProgress()
  const history = [...prev.history, { ...attempt, at: new Date().toISOString() }].slice(-HISTORY_LIMIT)
  return {
    ...profile,
    shells: profile.shells + (attempt.outcome === 'independent-correct' ? 1 : 0),
    progress: { ...profile.progress, [subjectId]: { ...prev, history } },
  }
}
