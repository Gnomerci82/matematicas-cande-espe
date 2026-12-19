import type { ComponentType } from 'react'

export type SubjectId = 'math' | 'logic' | 'reading' | 'english' | 'experiments'

export interface MissionRules {
  /** Respuestas independientes correctas para completar el nivel (5). */
  requiredIndependent: number
  /** De esas, cuántas deben ser conceptuales (1). */
  requiredConceptual: number
}

export interface SkipTestRules {
  exercises: number
  requiredConceptual: number
  allowHints: false
}

export interface StageDefinition {
  id: string
  islandId: string
  order: number
  title: string
  /** Frase corta para leer en voz alta en el mapa. */
  spokenIntro: string
  skills: string[]
  requires: string[]
  mission: MissionRules
  skipTest: SkipTestRules
  /** Falso mientras el nivel no esté programado. */
  available: boolean
}

export interface Island {
  id: string
  subjectId: SubjectId
  order: number
  title: string
  theme: { sky: string; sand: string; emoji: string }
  levels: StageDefinition[]
}

export interface ActivityProps {
  stage: StageDefinition
  onExit: () => void
}

/** Explicación paso a paso que se muestra antes de practicar un nivel. */
export interface LessonDefinition {
  title: string
  steps: string[]
  Scene: ComponentType<{ step: number }>
}

export interface SubjectModule {
  id: SubjectId
  title: string
  emoji: string
  color: string
  status: 'active' | 'coming-soon'
  islands: Island[]
  activities?: Record<string, ComponentType<ActivityProps>>
  lessons?: Record<string, LessonDefinition>
}

export const DEFAULT_MISSION: MissionRules = { requiredIndependent: 5, requiredConceptual: 1 }
export const DEFAULT_SKIP_TEST: SkipTestRules = { exercises: 3, requiredConceptual: 1, allowHints: false }
