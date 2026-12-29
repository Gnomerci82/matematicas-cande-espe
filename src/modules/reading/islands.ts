import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'
import type { ReadingStageId } from './engine/types'

const LEVELS: [ReadingStageId, string, string][] = [
  ['read-sounds', 'Los sonidos', 'Escuchamos cómo empiezan y cómo terminan las palabras.'],
  ['read-syllables', 'Armamos palabras', 'Juntamos pedacitos para armar una palabra.'],
  ['read-words', 'Palabras y dibujos', 'Leemos una palabra y buscamos su dibujo.'],
  ['read-sentences', 'Leo la frase', 'Leemos la frase entera para saber qué cuenta.'],
  ['read-stories', 'Cuentos cortos', 'Leemos un cuento y buscamos dónde dice la respuesta.'],
  ['read-clues', 'Las pistas del cuento', 'Descubrimos lo que el cuento no dice, usando pistas.'],
]

export const readingIslands: Island[] = [
  {
    id: 'tales',
    subjectId: 'reading',
    order: 1,
    title: 'Isla de Cuentos',
    theme: { sky: '#f6e9e4', sand: '#f8dccf', emoji: '📖' },
    levels: LEVELS.map(([id, title, spokenIntro], i): StageDefinition => ({
      id,
      islandId: 'tales',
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
