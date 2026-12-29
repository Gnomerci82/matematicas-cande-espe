import type { SubjectModule } from '../../core/subjects/types'
import { LogicActivity, LogicPracticeExercise, LogicSkipExercise } from './activities'
import { logicConcepts } from './concepts'
import { logicIslands } from './islands'
import { logicLessons } from './lessons'
import { buildLogicPractice } from './practiceSet'

export const logicModule: SubjectModule = {
  id: 'logic',
  title: 'Lógica',
  emoji: '🧩',
  color: '#8e7cf0',
  status: 'active',
  islands: logicIslands,
  lessons: logicLessons,
  concepts: logicConcepts,
  SkipExercise: LogicSkipExercise,
  practice: { build: buildLogicPractice, Exercise: LogicPracticeExercise },
  activities: Object.fromEntries(logicIslands.flatMap((i) => i.levels.map((l) => [l.id, LogicActivity]))),
}
