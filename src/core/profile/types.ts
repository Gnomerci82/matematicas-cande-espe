import type { SubjectId } from '../subjects/types'
import type { MissionState } from '../mission/types'

export type ProfileId = string

/** Personajes propios de la app (originales, no de ninguna marca). */
export type AvatarCharacter = 'nube' | 'miel' | 'tortuga' | 'gatito'

export interface AvatarConfig {
  character: AvatarCharacter
  /** Color principal en hex. */
  color: string
  accessory?: 'ninguno' | 'mono' | 'corona' | 'estrella'
}

export interface VoicePreferences {
  voiceURI?: string
  /** 0.7 a 1.1. Más lento para las más chicas. */
  speechRate: number
  /** Leer en voz alta al iniciar cada paso. */
  autoSpeak: boolean
  /** Duración de la barra de avance automático. */
  autoAdvanceMs: number
}

export interface Achievement {
  id: string
  earnedAt: string
  stageId?: string
}

export interface AttemptRecord {
  exerciseId: string
  stageId: string
  skillId: string
  conceptual: boolean
  outcome: 'independent-correct' | 'assisted' | 'incorrect-then-assisted'
  hintsUsed: number
  /** Solo para el historial. Nunca se mide tiempo de respuesta. */
  at: string
}

/** Parada "Ejercicios" de un nivel. */
export interface WorkoutRecord {
  /** Hechos en la tanda actual (0 a 20). */
  done: number
  /** De esos, cuántos salieron sin ayuda. */
  alone: number
  /** Tandas completas. */
  rounds: number
}

/** Parada "Prueba" de un nivel. */
export interface ExamRecord {
  attempts: number
  lastCorrect: number
  total: number
  /** Alguna vez la aprobó. */
  passed: boolean
  at: string
}

export interface SubjectProgress {
  unlockedStageIds: string[]
  completedStageIds: string[]
  /** Niveles aprobados con la prueba de salto "¡Ya sé esto!". */
  skippedStageIds: string[]
  missions: Record<string, MissionState>
  history: AttemptRecord[]
  /** Niveles cuya explicación ya se vio (se muestra sola la primera vez). */
  lessonsSeen?: string[]
  workouts?: Record<string, WorkoutRecord>
  exams?: Record<string, ExamRecord>
}

export interface ChildProfile {
  id: ProfileId
  displayName: string
  age: number
  avatar: AvatarConfig
  preferences: VoicePreferences
  progress: Partial<Record<SubjectId, SubjectProgress>>
  achievements: Achievement[]
  shells: number
  createdAt: string
}
