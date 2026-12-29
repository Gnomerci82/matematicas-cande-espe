import { useSubjectKit } from '../../../app/useSubjectKit'
import type { StageDefinition } from '../../../core/subjects/types'

export const NUMBER_WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const useActivityKit = (stage: StageDefinition) => useSubjectKit('math', stage)

export const newSeed = () => Math.floor(Math.random() * 1e9)
