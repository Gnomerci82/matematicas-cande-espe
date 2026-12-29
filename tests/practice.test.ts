import { describe, expect, it } from 'vitest'
import { completeStage } from '../src/core/mission/progress'
import { addExam, addWorkoutExercise, EXAM_CONCEPTS, EXAM_SIZE, examPassed, gradeExam, isExamOpen, isWorkoutOpen, WORKOUT_SIZE, workoutOf, type ExamAnswer } from '../src/core/practice/progress'
import { emptySubjectProgress } from '../src/core/profile/factory'
import { mathIslands } from '../src/modules/math/islands'
import { buildMathPractice, firstWrongColumn, type MathPracticeData } from '../src/modules/math/practiceSet'
import { createRng } from '../src/core/exercise/rng'

const id = 'add-small'
/** La isla de Medidas tiene sus propios ejercicios: ver measures.test.ts. */
const levels = mathIslands.filter((i) => i.id !== 'measures').flatMap((i) => i.levels.map((l) => l.id))
const exam = (right: number, conceptRight = true): ExamAnswer[] =>
  Array.from({ length: EXAM_SIZE }, (_, i) => ({ correct: i < right, conceptual: conceptRight ? i < 2 : i >= right }))

describe('tanda de ejercicios', () => {
  it('avanza también con ayuda y al completar 20 empieza otra sin perder la anterior', () => {
    let p = emptySubjectProgress()
    for (let i = 0; i < WORKOUT_SIZE; i++) p = addWorkoutExercise(p, id, i % 2 === 0)
    expect(workoutOf(p, id)).toEqual({ done: 20, alone: 10, rounds: 1 })
    p = addWorkoutExercise(p, id, true)
    expect(workoutOf(p, id)).toEqual({ done: 1, alone: 1, rounds: 1 })
  })

  it('con candados: estrellas, después ejercicios, después prueba', () => {
    let p = emptySubjectProgress()
    expect(isWorkoutOpen(p, id, true)).toBe(false)
    p = completeStage(p, id, false)
    expect(isWorkoutOpen(p, id, true)).toBe(true)
    expect(isExamOpen(p, id, true)).toBe(false)
    for (let i = 0; i < WORKOUT_SIZE; i++) p = addWorkoutExercise(p, id, false)
    expect(isExamOpen(p, id, true)).toBe(true)
  })
})

describe('prueba', () => {
  it('se aprueba con 8 de 10 y al menos una pregunta de comprensión', () => {
    expect(gradeExam(exam(8)).passed).toBe(true)
    expect(gradeExam(exam(7)).passed).toBe(false)
    expect(gradeExam(exam(8, false)).passed).toBe(false)
  })

  it('una prueba aprobada no se pierde', () => {
    let p = addExam(emptySubjectProgress(), id, exam(9), 'x')
    p = addExam(p, id, exam(3), 'y')
    expect(examPassed(p, id)).toBe(true)
    expect(p.exams![id]).toMatchObject({ attempts: 2, lastCorrect: 3 })
  })
})

describe('ejercicios generados', () => {
  const rand = createRng(7).next

  it.each(levels)('%s: 20 ejercicios y 8 de prueba, sin repetir seguido, a los 6 y a los 8', (stageId) => {
    for (const age of [6, 8])
      for (let n = 0; n < 15; n++)
        for (const [mode, count] of [['workout', WORKOUT_SIZE], ['exam', EXAM_SIZE - EXAM_CONCEPTS.length]] as const) {
          const set = buildMathPractice(stageId, age, mode, count, rand)
          expect(set).toHaveLength(count)
          expect(new Set(set.map((s) => s.id)).size).toBe(count)
          set.forEach((s, i) => i && expect(s.solution).not.toBe(set[i - 1].solution))
        }
  })

  it.each(['add-vertical-carry', 'sub-borrow'])('%s mezcla cuentas con y sin canje', (stageId) => {
    const kinds = buildMathPractice(stageId, 8, 'exam', 8, rand).map(({ data }) => {
      const { ex } = data as MathPracticeData
      if (ex.kind === 'vertical-addition') return ex.columns[0].regroup === 'carry'
      return ex.kind === 'vertical-subtraction' && ex.columns[0].borrow
    })
    expect(kinds.filter((k) => !k)).toHaveLength(2)
  })

  it('señala la primera columna equivocada', () => {
    expect(firstWrongColumn(42, '24')).toBe(-1)
    expect(firstWrongColumn(42, '23')).toBe(1)
    expect(firstWrongColumn(42, '34')).toBe(0)
  })
})
