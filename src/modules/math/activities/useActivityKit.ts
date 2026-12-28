import { useCallback, useEffect, useRef } from 'react'
import { useProfiles } from '../../../app/profiles'
import { useServices } from '../../../app/services'
import { useSpeak } from '../../../app/useSpeak'
import { missionOf, needsEasier } from '../../../core/mission/progress'
import { recordAttempt } from '../../../core/profile/progress'
import type { AttemptRecord } from '../../../core/profile/types'
import type { StageDefinition } from '../../../core/subjects/types'
import { tierFromIndependent } from '../engine'

export const NUMBER_WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Herramientas comunes de una actividad: voz que se corta al salir, guardado de intentos, semillas. */
export function useActivityKit(stage: StageDefinition) {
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
      if (current) await save(recordAttempt(current, 'math', stage, a))
    },
    [current, save, stage],
  )

  /** Tras varias ayudas seguidas conviene volver a números más chicos. */
  const easier = needsEasier(missionOf(current?.progress.math, stage))
  /** Ejercicios de este nivel resueltos sin ayuda. */
  const solved = current?.progress.math?.history.filter((h) => h.stageId === stage.id && !h.conceptual && h.outcome === 'independent-correct').length ?? 0
  const tier = easier ? 0 : tierFromIndependent(solved)

  return { say, record, alive, solved, tier, easier, age: current?.age ?? 7, name: current?.displayName ?? '', autoAdvanceMs: current?.preferences.autoAdvanceMs ?? 3500 }
}

export const newSeed = () => Math.floor(Math.random() * 1e9)
