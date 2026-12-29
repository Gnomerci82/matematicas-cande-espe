import { isCompleted } from '../mission/progress'
import { LOCKS_ON } from '../mission/locks'
import { emptySubjectProgress } from '../profile/factory'
import type { ChildProfile, ExamRecord, SubjectProgress, WorkoutRecord } from '../profile/types'
import type { SubjectId } from '../subjects/types'

/** Después de las estrellas, cada nivel tiene dos paradas más: Ejercicios y Prueba. */
export const WORKOUT_SIZE = 20
export const EXAM_SIZE = 10
/** Con 8 de 10 (y al menos una de las preguntas de "por qué") se da por entendido. */
export const EXAM_PASS = 8

/** Lugares (desde 0) donde va una pregunta de comprensión en vez de una cuenta. */
export const WORKOUT_CONCEPTS = [6, 13]
export const EXAM_CONCEPTS = [4, 8]

export function workoutOf(p: SubjectProgress | undefined, stageId: string): WorkoutRecord {
  return p?.workouts?.[stageId] ?? { done: 0, alone: 0, rounds: 0 }
}

export function examOf(p: SubjectProgress | undefined, stageId: string): ExamRecord | undefined {
  return p?.exams?.[stageId]
}

export const workoutFinished = (p: SubjectProgress | undefined, stageId: string) => workoutOf(p, stageId).rounds > 0
export const examPassed = (p: SubjectProgress | undefined, stageId: string) => examOf(p, stageId)?.passed ?? false

export const isWorkoutOpen = (p: SubjectProgress | undefined, stageId: string, locks = LOCKS_ON) =>
  !locks || isCompleted(p, stageId) || workoutOf(p, stageId).done > 0 || workoutFinished(p, stageId)

export const isExamOpen = (p: SubjectProgress | undefined, stageId: string, locks = LOCKS_ON) =>
  !locks || workoutFinished(p, stageId) || !!examOf(p, stageId)

/** Suma un ejercicio hecho. Con ayuda también avanza: acá se viene a practicar. */
export function addWorkoutExercise(p: SubjectProgress, stageId: string, alone: boolean): SubjectProgress {
  const w = workoutOf(p, stageId)
  // Si la tanda anterior ya estaba completa, empieza una nueva.
  const base = w.done >= WORKOUT_SIZE ? { ...w, done: 0, alone: 0 } : w
  const done = base.done + 1
  const next = { done, alone: base.alone + (alone ? 1 : 0), rounds: base.rounds + (done === WORKOUT_SIZE ? 1 : 0) }
  return { ...p, workouts: { ...p.workouts, [stageId]: next } }
}

export interface ExamAnswer {
  correct: boolean
  conceptual: boolean
}

export function gradeExam(answers: ExamAnswer[]) {
  const correct = answers.filter((a) => a.correct).length
  const passed = correct >= EXAM_PASS && answers.some((a) => a.conceptual && a.correct)
  return { correct, total: answers.length, passed }
}

/** Guarda una prueba. Una prueba aprobada nunca se pierde. */
export function addExam(p: SubjectProgress, stageId: string, answers: ExamAnswer[], at: string): SubjectProgress {
  const prev = examOf(p, stageId)
  const g = gradeExam(answers)
  const record: ExamRecord = {
    attempts: (prev?.attempts ?? 0) + 1,
    lastCorrect: g.correct,
    total: g.total,
    passed: g.passed || (prev?.passed ?? false),
    at,
  }
  return { ...p, exams: { ...p.exams, [stageId]: record } }
}

/** Actualiza el progreso de una materia y suma caparazones. */
export function withProgress(profile: ChildProfile, subjectId: SubjectId, change: (p: SubjectProgress) => SubjectProgress, shells = 0): ChildProfile {
  const prev = profile.progress[subjectId] ?? emptySubjectProgress()
  return { ...profile, shells: profile.shells + shells, progress: { ...profile.progress, [subjectId]: change(prev) } }
}
