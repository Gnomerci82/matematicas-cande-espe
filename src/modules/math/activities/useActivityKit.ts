import { useCallback, useEffect, useRef } from 'react'
import { useProfiles } from '../../../app/profiles'
import { useServices } from '../../../app/services'
import { useSpeak } from '../../../app/useSpeak'
import { recordAttempt } from '../../../core/profile/progress'
import type { AttemptRecord } from '../../../core/profile/types'

export const NUMBER_WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Herramientas comunes de una actividad: voz que se corta al salir, guardado de intentos, semillas. */
export function useActivityKit() {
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
      if (current) await save(recordAttempt(current, 'math', a))
    },
    [current, save],
  )

  const independentCount = useCallback(
    (stageId: string) => current?.progress.math?.history.filter((h) => h.stageId === stageId && h.outcome === 'independent-correct').length ?? 0,
    [current],
  )

  return { say, record, alive, independentCount, age: current?.age ?? 7, name: current?.displayName ?? '', autoAdvanceMs: current?.preferences.autoAdvanceMs ?? 3500 }
}

export const newSeed = () => Math.floor(Math.random() * 1e9)
