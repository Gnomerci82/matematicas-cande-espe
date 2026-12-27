import type { AttemptRecord, SubjectProgress } from '../profile/types'
import type { Island, StageDefinition } from '../subjects/types'
import { initialMission, missionReducer } from './missionReducer'
import type { MissionEvent, MissionState } from './types'

/** Lo practicado antes de que existiera la misión cuenta, pero como mucho 3 de 5. */
const MAX_CREDIT = 3

export function missionOf(progress: SubjectProgress | undefined, stage: StageDefinition): MissionState {
  const saved = progress?.missions[stage.id]
  if (saved) return saved
  const before = progress?.history.filter((h) => h.stageId === stage.id && h.outcome === 'independent-correct').length ?? 0
  return { ...initialMission(stage.id), independentCorrect: Math.min(before, MAX_CREDIT) }
}

export function isCompleted(progress: SubjectProgress | undefined, stageId: string) {
  return progress?.completedStageIds.includes(stageId) ?? false
}

/** Después de 3 ejercicios seguidos con ayuda, números más chicos de la misma habilidad. */
export function needsEasier(m: MissionState) {
  return m.assistedSinceLastIndependent >= 3
}

/**
 * Un nivel está abierto si se completaron los anteriores, si ya se jugó alguna vez
 * o si se completó uno posterior (con la prueba de salto).
 */
export function isUnlocked(progress: SubjectProgress | undefined, island: Island, stage: StageDefinition): boolean {
  if (!stage.available) return false
  if (stage.requires.every((id) => isCompleted(progress, id))) return true
  if (!progress) return false
  return (
    !!progress.lessonsSeen?.includes(stage.id) ||
    progress.history.some((h) => h.stageId === stage.id) ||
    island.levels.some((l) => l.order >= stage.order && isCompleted(progress, l.id))
  )
}

/** El próximo nivel sin completar: primero los que siguen y, si no hay, los que quedaron atrás. */
export function nextStage(progress: SubjectProgress | undefined, island: Island, stage: StageDefinition) {
  const pending = island.levels.filter((l) => l.id !== stage.id && l.available && !isCompleted(progress, l.id))
  return pending.find((l) => l.order > stage.order) ?? pending[0]
}

export function completeStage(p: SubjectProgress, stageId: string, skipped: boolean): SubjectProgress {
  if (isCompleted(p, stageId)) return p
  return {
    ...p,
    completedStageIds: [...p.completedStageIds, stageId],
    skippedStageIds: skipped ? [...p.skippedStageIds, stageId] : p.skippedStageIds,
  }
}

/** Aplica un ejercicio terminado a la misión del nivel (y completa el nivel si llegó a la meta). */
export function applyAttempt(p: SubjectProgress, stage: StageDefinition, a: Omit<AttemptRecord, 'at'>, at: string): SubjectProgress {
  if (isCompleted(p, stage.id)) return p
  const events: MissionEvent[] = [
    { type: 'START' },
    { type: 'EXERCISE_READY', exerciseId: a.exerciseId },
    { type: 'PROMPT_READ' },
    ...(a.outcome === 'independent-correct'
      ? [{ type: 'ANSWER', correct: true, conceptual: a.conceptual } as const, { type: 'ADVANCE', at } as const]
      : [{ type: 'HELP_REQUESTED' } as const, { type: 'SCAFFOLD_DONE', conceptual: a.conceptual } as const]),
  ]
  let m = events.reduce((s, e) => missionReducer(s, e, stage.mission), missionOf(p, stage))
  if (a.conceptual) m = { ...m, conceptsAsked: [...m.conceptsAsked, a.skillId] }
  const next = { ...p, missions: { ...p.missions, [stage.id]: m } }
  return m.phase === 'completed' ? completeStage(next, stage.id, false) : next
}
