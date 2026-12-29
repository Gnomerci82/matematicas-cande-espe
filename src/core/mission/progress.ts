import type { AttemptRecord, SubjectProgress } from '../profile/types'
import type { Island, StageDefinition } from '../subjects/types'
import { LOCKS_ON } from './locks'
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

/** Nivel de dificultad según aciertos sin ayuda ya logrados en el nivel. */
export function tierFromIndependent(count: number): number {
  return count < 3 ? 0 : count < 6 ? 1 : 2
}

/**
 * Un nivel está abierto si se completaron los anteriores, si ya se jugó alguna vez
 * o si se completó uno posterior (con la prueba de salto).
 */
export function isUnlocked(progress: SubjectProgress | undefined, island: Island, stage: StageDefinition): boolean {
  if (!stage.available) return false
  if (!LOCKS_ON) return true
  if (stage.requires.every((id) => isCompleted(progress, id))) return true
  if (!progress) return false
  return (
    !!progress.lessonsSeen?.includes(stage.id) ||
    progress.history.some((h) => h.stageId === stage.id) ||
    island.levels.some((l) => l.order >= stage.order && isCompleted(progress, l.id))
  )
}

/**
 * El próximo nivel sin completar: primero los que siguen en la isla, después los que
 * quedaron atrás y, con la isla completa, el primero pendiente de las otras islas.
 */
export function nextStage(progress: SubjectProgress | undefined, islands: Island[], island: Island, stage: StageDefinition) {
  const pendingIn = (i: Island) => i.levels.filter((l) => l.id !== stage.id && l.available && !isCompleted(progress, l.id))
  const here = pendingIn(island)
  return here.find((l) => l.order > stage.order) ?? here[0] ?? islands.filter((i) => i.order > island.order).flatMap(pendingIn)[0] ?? islands.flatMap(pendingIn)[0]
}

/** El primer nivel abierto y sin completar, en orden de islas. */
export function firstOpenStage(progress: SubjectProgress | undefined, islands: Island[]) {
  return islands.flatMap((i) => i.levels.filter((l) => isUnlocked(progress, i, l) && !isCompleted(progress, l.id)))[0]
}

/** La isla donde jugó por última vez; si ya la completó, la que sigue. */
export function currentIslandIndex(progress: SubjectProgress | undefined, islands: Island[]) {
  const last = progress?.history.at(-1)?.stageId
  const idx = Math.max(0, islands.findIndex((i) => i.levels.some((l) => l.id === last)))
  const finished = islands[idx].levels.every((l) => !l.available || isCompleted(progress, l.id))
  return finished && idx + 1 < islands.length ? idx + 1 : idx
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
