import { useCallback, useEffect, useRef } from 'react'
import { useProfiles } from './profiles'
import { useServices } from './services'
import { useSpeak } from './useSpeak'
import { missionOf, needsEasier, tierFromIndependent } from '../core/mission/progress'
import { recordAttempt } from '../core/profile/progress'
import type { AttemptRecord } from '../core/profile/types'
import type { StageDefinition, SubjectId } from '../core/subjects/types'

/** Herramientas comunes de una actividad, para cualquier materia: voz que se corta al salir, guardado de intentos, semillas. */
export function useSubjectKit(subjectId: SubjectId, stage: StageDefinition) {
  const { speak } = useSpeak()
  const { voice } = useServices()
  const { current, save } = useProfiles()
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      voice.stop()
    }
  }, [voice])

  const say = useCallback(async (t: string) => {
    if (alive.current) await speak(t)
  }, [speak])

  const record = useCallback(
    async (a: Omit<AttemptRecord, 'at'>) => {
      if (current) await save(recordAttempt(current, subjectId, stage, a))
    },
    [current, save, stage, subjectId],
  )

  /** Tras varias ayudas seguidas conviene volver a números más chicos. */
  const easier = needsEasier(missionOf(current?.progress[subjectId], stage))
  /** Ejercicios de este nivel resueltos sin ayuda. */
  const solved = current?.progress[subjectId]?.history.filter((h) => h.stageId === stage.id && !h.conceptual && h.outcome === 'independent-correct').length ?? 0
  const tier = easier ? 0 : tierFromIndependent(solved)

  return { say, record, alive, solved, tier, easier, age: current?.age ?? 7, name: current?.displayName ?? '', autoAdvanceMs: current?.preferences.autoAdvanceMs ?? 3500 }
}
