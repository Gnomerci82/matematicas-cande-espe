import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'

/** Niveles ya programados. */
const AVAILABLE = new Set(['make-ten', 'add-vertical-no-carry', 'add-vertical-carry'])

function level(
  islandId: string,
  order: number,
  id: string,
  title: string,
  spokenIntro: string,
  skills: string[],
  requires: string[],
): StageDefinition {
  return {
    id,
    islandId,
    order,
    title,
    spokenIntro,
    skills,
    requires,
    mission: DEFAULT_MISSION,
    skipTest: DEFAULT_SKIP_TEST,
    available: AVAILABLE.has(id),
  }
}

export const mathIslands: Island[] = [
  {
    id: 'add-sub',
    subjectId: 'math',
    order: 1,
    title: 'Isla de Sumar y Restar',
    theme: { sky: '#bfe9ff', sand: '#ffe3a3', emoji: '🏝️' },
    levels: [
      level('add-sub', 1, 'make-ten', 'Armamos el 10', 'Juntamos objetos para formar diez.', ['make-ten'], []),
      level('add-sub', 2, 'add-vertical-no-carry', 'Sumas en columnas', 'Sumamos unidades con unidades y decenas con decenas.', ['add-no-carry'], ['make-ten']),
      level('add-sub', 3, 'add-vertical-carry', 'Me llevo una decena', 'Cuando juntamos diez cubitos, armamos una barra.', ['add-carry-units', 'add-carry-tens'], ['add-vertical-no-carry']),
      level('add-sub', 4, 'sub-borrow', 'Pido prestado', 'Abrimos una barra para tener más cubitos.', ['sub-borrow-tens', 'sub-borrow-hundreds'], ['add-vertical-carry']),
    ],
  },
  {
    id: 'mult-share',
    subjectId: 'math',
    order: 2,
    title: 'Isla de Multiplicar y Repartir',
    theme: { sky: '#d9d2ff', sand: '#ffd6e5', emoji: '🌋' },
    levels: [
      level('mult-share', 1, 'fair-share', 'Repartimos en canastas', 'Repartimos de a uno para que todas tengan lo mismo.', ['share-exact', 'share-remainder'], ['sub-borrow']),
      level('mult-share', 2, 'equal-groups', 'Grupos iguales', 'Contamos grupos que tienen la misma cantidad.', ['equal-groups'], ['fair-share']),
    ],
  },
]
