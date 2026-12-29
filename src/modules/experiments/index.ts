import type { SubjectModule } from '../../core/subjects/types'
import { ExperimentActivity, ExperimentPracticeExercise, ExperimentSkipExercise } from './activities'
import { experimentConcepts } from './concepts'
import { experimentIslands } from './islands'
import { experimentLessons } from './lessons'
import { buildExperimentPractice } from './practiceSet'

export const experimentsModule: SubjectModule = {
  id: 'experiments',
  title: 'Experimentos',
  emoji: '🔬',
  color: '#5aa9e6',
  status: 'active',
  islands: experimentIslands,
  lessons: experimentLessons,
  concepts: experimentConcepts,
  SkipExercise: ExperimentSkipExercise,
  practice: { build: buildExperimentPractice, Exercise: ExperimentPracticeExercise },
  activities: Object.fromEntries(experimentIslands.flatMap((i) => i.levels.map((l) => [l.id, ExperimentActivity]))),
}
