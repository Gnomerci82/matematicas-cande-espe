import { createRng } from '../../../core/exercise/rng'
import type { AddSmallExercise, Difficulty, PlaceValueExercise } from './types'

/** Sumas chicas con objetos. tier 0: total hasta 5; tier 1: hasta 10; tier 2: hasta 10 (Espe: hasta 15). */
export function generateAddSmall(seed: number, d: Difficulty, tier = 0, avoid?: [number, number]): AddSmallExercise {
  const rng = createRng(seed)
  const maxTotal = tier <= 0 ? 5 : tier === 1 || d.age <= 6 ? 10 : 15
  for (let i = 0; i < 200; i++) {
    const a = rng.int(1, Math.min(9, maxTotal - 1))
    const b = rng.int(1, Math.min(9, maxTotal - a))
    if (avoid && a === avoid[0] && b === avoid[1]) continue
    if (a + b < 2) continue
    return {
      id: `small-${seed}`,
      stageId: 'add-small',
      skillId: 'add-small',
      seed,
      kind: 'add-small',
      a,
      b,
      answer: a + b,
      prompt: { text: `${a} + ${b}`, speech: `Tenemos ${a} y ${b}. Juntemos los dos grupos. ¿Cuántos hay en total?` },
    }
  }
  throw new Error('No se pudo generar')
}

/** Decenas y unidades. tier 0: hasta 59; luego hasta 99. */
export function generatePlaceValue(seed: number, _d: Difficulty, tier = 0, avoid?: number): PlaceValueExercise {
  const rng = createRng(seed)
  for (let i = 0; i < 200; i++) {
    const tens = rng.int(1, tier <= 0 ? 5 : 9)
    const units = rng.int(0, 9)
    const answer = tens * 10 + units
    if (answer === avoid) continue
    return {
      id: `pv-${seed}`,
      stageId: 'place-value',
      skillId: 'place-value',
      seed,
      kind: 'place-value',
      tens,
      units,
      answer,
      prompt: {
        text: `¿Qué número formamos con ${tens} ${tens === 1 ? 'barra' : 'barras'} y ${units} ${units === 1 ? 'cubito' : 'cubitos'}?`,
        speech: `Mirá las barras y los cubitos. ¿Qué número formamos?`,
      },
    }
  }
  throw new Error('No se pudo generar')
}

/** Nivel de dificultad según aciertos sin ayuda ya logrados en el nivel. */
export function tierFromIndependent(count: number): number {
  return count < 3 ? 0 : count < 6 ? 1 : 2
}
