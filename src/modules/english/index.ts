import type { SubjectModule } from '../../core/subjects/types'
import { EnglishActivity, EnglishPracticeExercise, EnglishSkipExercise } from './activities'
import { englishConcepts } from './concepts'
import { englishIslands } from './islands'
import { englishLessons } from './lessons'
import { buildEnglishPractice } from './practiceSet'

export const englishModule: SubjectModule = {
  id: 'english',
  title: 'Inglés',
  emoji: '🗣️',
  color: '#f0a24a',
  status: 'active',
  islands: englishIslands,
  lessons: englishLessons,
  concepts: englishConcepts,
  SkipExercise: EnglishSkipExercise,
  practice: { build: buildEnglishPractice, Exercise: EnglishPracticeExercise },
  activities: Object.fromEntries(englishIslands.flatMap((i) => i.levels.map((l) => [l.id, EnglishActivity]))),
}
