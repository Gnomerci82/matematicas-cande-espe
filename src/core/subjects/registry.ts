import { englishModule } from '../../modules/english'
import { experimentsModule } from '../../modules/experiments'
import { logicModule } from '../../modules/logic'
import { mathModule } from '../../modules/math'
import { readingModule } from '../../modules/reading'
import type { SubjectId, SubjectModule } from './types'

/** Para sumar una materia: crear su carpeta en /modules y agregarla acá. */
export const subjects: SubjectModule[] = [mathModule, logicModule, readingModule, englishModule, experimentsModule]

export function getSubject(id: string): SubjectModule | undefined {
  return subjects.find((s) => s.id === (id as SubjectId))
}
