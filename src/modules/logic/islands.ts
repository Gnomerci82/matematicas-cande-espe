import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'
import type { LogicStageId } from './engine/types'

const LEVELS: [LogicStageId, string, string][] = [
  ['logic-odd', 'El que no va', 'Miramos en qué se parecen y buscamos el diferente.'],
  ['logic-patterns', 'Lo que sigue', 'Descubrimos qué se repite para saber qué viene después.'],
  ['logic-grid', 'Dos pistas juntas', 'Usamos la fila y la columna al mismo tiempo.'],
  ['logic-groups', 'Todos, algunos, ninguno', 'Buscamos la caja donde la frase es verdad.'],
  ['logic-order', 'En orden con pistas', 'Con las pistas, ponemos a los bichitos en orden.'],
  ['logic-mystery', 'El bichito misterioso', 'Descartamos con pistas hasta que queda uno solo.'],
]

export const logicIslands: Island[] = [
  {
    id: 'think',
    subjectId: 'logic',
    order: 1,
    title: 'Isla de Pensar',
    theme: { sky: '#ebe7f4', sand: '#ffe3a3', emoji: '🧩' },
    levels: LEVELS.map(([id, title, spokenIntro], i): StageDefinition => ({
      id,
      islandId: 'think',
      order: i + 1,
      title,
      spokenIntro,
      skills: [id],
      requires: i ? [LEVELS[i - 1][0]] : [],
      mission: DEFAULT_MISSION,
      skipTest: DEFAULT_SKIP_TEST,
      available: true,
    })),
  },
]
