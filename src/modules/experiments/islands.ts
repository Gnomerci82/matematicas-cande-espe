import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'
import type { ExpStageId } from './engine/types'

const LEVELS: [ExpStageId, string, string][] = [
  ['exp-float', '¿Flota o se hunde?', 'Metemos cosas en el agua y vemos qué pasa.'],
  ['exp-magnet', 'El imán', 'Descubrimos qué cosas se pegan al imán.'],
  ['exp-mix', 'Mezclas', 'Mezclamos colores, y también cosas en el agua.'],
  ['exp-heat', 'Calor y frío', 'Vemos qué se derrite, qué se congela y qué se seca.'],
  ['exp-light', 'Luz y sombra', 'Jugamos con la linterna y con el sol.'],
  ['exp-fair', 'La prueba justa', 'Aprendemos a comparar como los científicos.'],
]

export const experimentIslands: Island[] = [
  {
    id: 'lab',
    subjectId: 'experiments',
    order: 1,
    title: 'Isla de Probar',
    theme: { sky: '#e2eff3', sand: '#ffe3a3', emoji: '🔬' },
    corner: { id: 'en-casa', title: 'Para hacer en casa', intro: 'Experimentos de verdad, para hacer con un grande.', to: '/experimentos-en-casa' },
    levels: LEVELS.map(([id, title, spokenIntro], i): StageDefinition => ({
      id,
      islandId: 'lab',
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
