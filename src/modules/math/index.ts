import { createElement } from 'react'
import type { SubjectModule } from '../../core/subjects/types'
import { AddSmall } from './activities/AddSmall'
import { EqualGroups } from './activities/EqualGroups'
import { FairShare } from './activities/FairShare'
import { MakeTen } from './activities/MakeTen'
import { PlaceValue } from './activities/PlaceValue'
import { VerticalAddition } from './activities/VerticalAddition'
import { VerticalSubtraction } from './activities/VerticalSubtraction'
import { isMeasureStage } from './measures/engine'
import { MeasureActivity, MeasurePracticeExercise, MeasureSkipExercise } from './measures/MeasureExercises'
import { measureLessons } from './measures/lessons'
import { buildMeasurePractice } from './measures/practiceSet'
import { mathConcepts } from './concepts'
import { measureConcepts } from './measures/concepts'
import { mathIslands } from './islands'
import { mathLessons } from './lessons'
import { MathPracticeExercise } from './practice'
import { buildMathPractice } from './practiceSet'
import { MathSkipExercise } from './skipTest'

export const mathModule: SubjectModule = {
  id: 'math',
  title: 'Matemática',
  emoji: '🔢',
  color: '#2bb5a5',
  status: 'active',
  islands: mathIslands,
  lessons: { ...mathLessons, ...measureLessons },
  concepts: { ...mathConcepts, ...measureConcepts },
  SkipExercise: (p) => createElement(isMeasureStage(p.stageId) ? MeasureSkipExercise : MathSkipExercise, p),
  practice: {
    build: (stageId, ...rest) => (isMeasureStage(stageId) ? buildMeasurePractice(stageId, ...rest) : buildMathPractice(stageId, ...rest)),
    Exercise: (p) => createElement(isMeasureStage(p.stage.id) ? MeasurePracticeExercise : MathPracticeExercise, p),
  },
  activities: {
    'add-small': AddSmall,
    'make-ten': MakeTen,
    'place-value': PlaceValue,
    'add-vertical-no-carry': VerticalAddition,
    'add-vertical-carry': VerticalAddition,
    'sub-borrow': VerticalSubtraction,
    'fair-share': FairShare,
    'equal-groups': EqualGroups,
    'time-feel': MeasureActivity,
    'time-clock': MeasureActivity,
    weight: MeasureActivity,
    length: MeasureActivity,
    capacity: MeasureActivity,
  },
}
