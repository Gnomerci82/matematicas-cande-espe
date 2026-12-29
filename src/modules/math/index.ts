import type { SubjectModule } from '../../core/subjects/types'
import { AddSmall } from './activities/AddSmall'
import { EqualGroups } from './activities/EqualGroups'
import { FairShare } from './activities/FairShare'
import { MakeTen } from './activities/MakeTen'
import { PlaceValue } from './activities/PlaceValue'
import { VerticalAddition } from './activities/VerticalAddition'
import { VerticalSubtraction } from './activities/VerticalSubtraction'
import { mathConcepts } from './concepts'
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
  lessons: mathLessons,
  concepts: mathConcepts,
  SkipExercise: MathSkipExercise,
  practice: { build: buildMathPractice, Exercise: MathPracticeExercise },
  activities: {
    'add-small': AddSmall,
    'make-ten': MakeTen,
    'place-value': PlaceValue,
    'add-vertical-no-carry': VerticalAddition,
    'add-vertical-carry': VerticalAddition,
    'sub-borrow': VerticalSubtraction,
    'fair-share': FairShare,
    'equal-groups': EqualGroups,
  },
}
