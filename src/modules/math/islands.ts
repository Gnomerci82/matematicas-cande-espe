import { DEFAULT_MISSION, DEFAULT_SKIP_TEST, type Island, type StageDefinition } from '../../core/subjects/types'

/** Niveles ya programados. */
const AVAILABLE = new Set(['add-small', 'make-ten', 'place-value', 'add-vertical-no-carry', 'add-vertical-carry', 'sub-borrow', 'fair-share', 'equal-groups', 'time-feel', 'time-clock', 'weight', 'length', 'capacity'])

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
    corner: { id: 'taller', title: 'Taller de práctica', intro: 'Contamos frutas en la canasta.', to: '/practica' },
    title: 'Isla de Sumar y Restar',
    theme: { sky: '#bfe9ff', sand: '#ffe3a3', emoji: '🏝️' },
    levels: [
      level('add-sub', 1, 'add-small', 'Sumas con dibujos', 'Sumar es juntar. Juntamos dos grupos y contamos.', ['add-small'], []),
      level('add-sub', 2, 'make-ten', 'Armamos el 10', 'Juntamos objetos para formar diez.', ['make-ten'], ['add-small']),
      level('add-sub', 3, 'place-value', 'Decenas y unidades', 'Diez cubitos forman una barra: una decena.', ['place-value'], ['make-ten']),
      level('add-sub', 4, 'add-vertical-no-carry', 'Sumas en columnas', 'Sumamos unidades con unidades y decenas con decenas.', ['add-no-carry'], ['place-value']),
      level('add-sub', 5, 'add-vertical-carry', 'Me llevo una decena', 'Cuando juntamos diez cubitos, armamos una barra.', ['add-carry-units', 'add-carry-tens'], ['add-vertical-no-carry']),
      level('add-sub', 6, 'sub-borrow', 'Pido prestado', 'Abrimos una barra para tener más cubitos.', ['sub-borrow-tens', 'sub-borrow-hundreds'], ['add-vertical-carry']),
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
  {
    id: 'measures',
    subjectId: 'math',
    order: 3,
    title: 'Isla de Medidas',
    theme: { sky: '#fff0cc', sand: '#ffe0b8', emoji: '⏰' },
    corner: { id: 'cuanto-es', title: '¿Cuánto es…?', intro: 'Para saber cuánto es un minuto, un kilo, un metro o un litro.', to: '/cuanto-es' },
    // No hace falta haber terminado las otras islas: son temas de todos los días.
    levels: [
      level('measures', 1, 'time-feel', '¿Cuánto dura?', 'Segundos, minutos y horas: qué es corto y qué es largo.', ['time-minutes', 'time-left', 'time-estimate', 'time-compare', 'time-about'], []),
      level('measures', 2, 'time-clock', 'El reloj', 'Leemos la hora y movemos las agujas.', ['clock-read', 'clock-set', 'clock-elapsed'], ['time-feel']),
      level('measures', 3, 'weight', '¿Cuánto pesa?', 'Usamos la balanza: gramos y kilos.', ['weight-balance', 'weight-halves', 'weight-estimate', 'weight-compare', 'weight-about'], []),
      level('measures', 4, 'length', '¿Cuánto mide?', 'Usamos la regla: centímetros y metros.', ['length-ruler', 'length-diff', 'length-estimate', 'length-compare', 'length-about'], []),
      level('measures', 5, 'capacity', '¿Cuánto entra?', 'Llenamos jarras: vasos y litros.', ['capacity-glasses', 'capacity-left', 'capacity-liters', 'capacity-halves', 'capacity-estimate', 'capacity-compare', 'capacity-about'], []),
    ],
  },
]
