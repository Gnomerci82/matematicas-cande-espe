import type { SubjectModule } from '../../core/subjects/types'
import { MakeTen } from './activities/MakeTen'
import { VerticalAddition } from './activities/VerticalAddition'
import { mathIslands } from './islands'

export const mathModule: SubjectModule = {
  id: 'math',
  title: 'Matemática',
  emoji: '🔢',
  color: '#2bb5a5',
  status: 'active',
  islands: mathIslands,
  activities: {
    'make-ten': MakeTen,
    'add-vertical-no-carry': VerticalAddition,
    'add-vertical-carry': VerticalAddition,
  },
}
