import type { SubjectModule } from '../../core/subjects/types'
import { ReadingActivity, ReadingPracticeExercise, ReadingSkipExercise } from './activities'
import { readingConcepts } from './concepts'
import { readingIslands } from './islands'
import { readingLessons } from './lessons'
import { buildReadingPractice } from './practiceSet'

export const readingModule: SubjectModule = {
  id: 'reading',
  title: 'Lectura',
  emoji: '📖',
  color: '#f08aa9',
  status: 'active',
  islands: readingIslands,
  lessons: readingLessons,
  concepts: readingConcepts,
  SkipExercise: ReadingSkipExercise,
  practice: { build: buildReadingPractice, Exercise: ReadingPracticeExercise },
  activities: Object.fromEntries(readingIslands.flatMap((i) => i.levels.map((l) => [l.id, ReadingActivity]))),
}
