import type { SubjectModule } from '../../core/subjects/types'
import { mathIslands } from './islands'

export const mathModule: SubjectModule = {
  id: 'math',
  title: 'Matemática',
  emoji: '🔢',
  color: '#2bb5a5',
  status: 'active',
  islands: mathIslands,
}
