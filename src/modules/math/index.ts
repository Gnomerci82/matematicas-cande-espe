import type { SubjectModule } from '../../core/subjects/types'
import { AddSmall } from './activities/AddSmall'
import { MakeTen } from './activities/MakeTen'
import { PlaceValue } from './activities/PlaceValue'
import { VerticalAddition } from './activities/VerticalAddition'
import { VerticalSubtraction } from './activities/VerticalSubtraction'
import { mathIslands } from './islands'
import { mathLessons } from './lessons'

export const mathModule: SubjectModule = {
  id: 'math',
  title: 'Matemática',
  emoji: '🔢',
  color: '#2bb5a5',
  status: 'active',
  islands: mathIslands,
  lessons: mathLessons,
  activities: {
    'add-small': AddSmall,
    'make-ten': MakeTen,
    'place-value': PlaceValue,
    'add-vertical-no-carry': VerticalAddition,
    'add-vertical-carry': VerticalAddition,
    'sub-borrow': VerticalSubtraction,
  },
}
