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
  /** Primera parada del mapa, siempre abierta y sin estrellas (taller, rincón de consulta). */
  corner?: { id: string; title: string; intro: string; to: string }
  levels: StageDefinition[]
}

export interface ActivityProps {
  stage: StageDefinition
  /** Resolver juntas el primer ejercicio (al entrar al nivel). */
  guideFirst: boolean
  /**
   * Se llama al pasar al ejercicio siguiente. Si devuelve true, la misión sigue
   * con otra pantalla (pregunta conceptual o llegada) y la actividad no genera otro.
   */
  onAdvance(assisted: boolean): boolean
}

/** Pregunta de comprensión que se responde tocando una opción. */
export interface ConceptQuestion {
  id: string
  question: string
  options: { id: string; label: string }[]
  correctOptionId: string
  /** Por qué es así. Se dice al acertar y también al explicar. */
  why: string
  /** Dibujo que acompaña. Con `solved` puede mostrar la respuesta. */
  Visual?: ComponentType<{ solved: boolean }>
}

/** Un ejercicio de la prueba "¡Ya sé esto!": sin pistas; avisa si estuvo bien. */
export interface SkipExerciseProps {
  stageId: string
  /** 0, 1, 2... Sube la dificultad. */
  index: number
  onAnswer(correct: boolean): void
}

/** Un ejercicio ya generado para "Ejercicios" o "Prueba". `data` solo lo entiende la materia. */
export interface PracticeItem {
  id: string
  /** Cuenta resuelta, para el repaso del final: "27 + 15 = 42". */
  solution: string
  data: unknown
}

export interface PracticeExerciseProps {
  stage: StageDefinition
  item: PracticeItem
  /** 'workout': con pistas y festejo. 'exam': sin ayuda y sin avisar si estuvo bien. */
  mode: 'workout' | 'exam'
  /** Se llama una sola vez, apenas queda resuelto. */
  onAnswered(alone: boolean): void
  /** Pasar al siguiente (solo en modo 'workout'). */
  onNext?(): void
}

export interface PracticeSet {
  /** Genera ejercicios variados, de fáciles a difíciles, sin repetir seguido. */
  build(stageId: string, age: number, mode: 'workout' | 'exam', count: number): PracticeItem[]
  Exercise: ComponentType<PracticeExerciseProps>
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
  concepts?: Record<string, ConceptQuestion[]>
  SkipExercise?: ComponentType<SkipExerciseProps>
  practice?: PracticeSet
}

export const DEFAULT_MISSION: MissionRules = { requiredIndependent: 5, requiredConceptual: 1 }
export const DEFAULT_SKIP_TEST: SkipTestRules = { exercises: 3, requiredConceptual: 1, allowHints: false }
