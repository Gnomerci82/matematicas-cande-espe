import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'
import type { EnglishStageId } from './engine/types'

const LEVELS: [EnglishStageId, string, string][] = [
  ['en-hello', 'Hola y chau', 'Aprendemos a saludar, pedir y dar las gracias en inglés.'],
  ['en-colors', 'Los colores', 'Aprendemos los nombres de los colores en inglés.'],
  ['en-numbers', 'Del 1 al 10', 'Contamos en inglés, del uno al diez.'],
  ['en-animals', 'Los animales', 'Aprendemos cómo se llaman los animales en inglés.'],
  ['en-food', 'Me gusta', 'Nombramos comidas y decimos cuáles nos gustan.'],
  ['en-phrases', 'Mis primeras frases', 'Juntamos números, colores y animales para armar frases.'],
]

export const englishIslands: Island[] = [
  {
    id: 'english-words',
    subjectId: 'english',
    order: 1,
    title: 'Isla de Hablar',
    theme: { sky: '#f7efd9', sand: '#ffe3a3', emoji: '💬' },
    levels: LEVELS.map(([id, title, spokenIntro], i): StageDefinition => ({
      id,
      islandId: 'english-words',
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
