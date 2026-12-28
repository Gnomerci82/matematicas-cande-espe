import { createRng } from '../../../core/exercise/rng'
import type { Difficulty, EqualGroupsExercise, FairShareExercise, Thing } from './types'

export const THINGS: Thing[] = ['manzana', 'naranja', 'frutilla', 'estrella']

/** "1 manzana", "3 manzanas". Todos los objetos son femeninos para que las frases concuerden. */
export const things = (n: number, thing: Thing) => `${n} ${thing}${n === 1 ? '' : 's'}`

/**
 * Dificultad dentro de la misión: con 4 ejercicios comunes se llega a ver todo
 * (dos fáciles, uno medio y uno completo).
 */
export function tierInMission(solved: number): number {
  return solved < 2 ? 0 : solved < 3 ? 1 : 2
}

/**
 * Repartos. tier 0: pocas y exacto; tier 1: más canastas, exacto;
 * tier 2: puede sobrar y también se pregunta cuántas sobraron.
 */
export function generateFairShare(seed: number, d: Difficulty, tier = 0, avoid?: { total: number; baskets: number }, withLeftover?: boolean): FairShareExercise {
  const rng = createRng(seed)
  const small = d.age <= 6
  const thing = rng.pick(THINGS)
  for (let i = 0; i < 400; i++) {
    const baskets = rng.int(2, tier <= 0 ? 3 : 4)
    const answer = rng.int(2, tier <= 0 ? 3 : 5)
    // De vez en cuando no sobra ninguna, para que haya que fijarse.
    const leftover = tier >= 2 && (withLeftover ?? rng.next() < 0.8)
    const remainder = leftover ? rng.int(1, baskets - 1) : 0
    const total = baskets * answer + remainder
    if (total > (tier <= 0 ? 9 : small ? 13 : 18)) continue
    if (tier === 1 && total < 8) continue
    if (avoid && total === avoid.total && baskets === avoid.baskets) continue
    return {
      id: `share-${seed}`,
      stageId: 'fair-share',
      skillId: tier >= 2 ? 'share-remainder' : 'share-exact',
      seed,
      kind: 'fair-share',
      thing,
      total,
      baskets,
      answer,
      remainder,
      asksRemainder: tier >= 2,
      prompt: {
        text: `Repartí ${things(total, thing)} en ${baskets} canastas, todas con la misma cantidad.`,
        speech: `Tenemos ${things(total, thing)} y ${baskets} canastas. Repartilas para que todas tengan la misma cantidad.`,
      },
    }
  }
  throw new Error('No se pudo generar')
}

/** Mismo tipo de reparto, con otros números. */
export function generateFairShareIsomorph(source: FairShareExercise, seed: number, d: Difficulty): FairShareExercise {
  const tier = source.asksRemainder ? 2 : source.total > 9 || source.baskets > 3 ? 1 : 0
  return { ...generateFairShare(seed, d, tier, source, source.remainder > 0), isomorphOf: source.id }
}

export type ShareCheck = 'ok' | 'keep-going' | 'uneven'

/** Revisa un reparto: si alcanza para otra vuelta, falta; si no, tienen que quedar todas iguales. */
export function checkShare(counts: number[], left: number): ShareCheck {
  if (left >= counts.length) return 'keep-going'
  return counts.every((c) => c === counts[0]) ? 'ok' : 'uneven'
}

/** Grupos iguales. tier 0: total hasta 9; tier 1: hasta 16; tier 2: hasta 20 (desde los 7, hasta 30). */
export function generateEqualGroups(seed: number, d: Difficulty, tier = 0, avoid?: { groups: number; size: number }): EqualGroupsExercise {
  const rng = createRng(seed)
  const max = tier <= 0 ? 9 : tier === 1 ? 16 : d.age <= 6 ? 20 : 30
  const min = tier <= 0 ? 4 : tier === 1 ? 8 : 12
  const thing = rng.pick(THINGS)
  for (let i = 0; i < 400; i++) {
    const groups = rng.int(2, tier <= 0 ? 3 : tier === 1 ? 4 : 5)
    const size = rng.int(2, tier <= 0 ? 4 : tier === 1 ? 5 : 6)
    const answer = groups * size
    if (answer > max || answer < min) continue
    if (avoid && groups === avoid.groups && size === avoid.size) continue
    return {
      id: `groups-${seed}`,
      stageId: 'equal-groups',
      skillId: 'equal-groups',
      seed,
      kind: 'equal-groups',
      thing,
      groups,
      size,
      answer,
      prompt: {
        text: `Hay ${groups} platos con ${things(size, thing)} en cada uno. ¿Cuántas hay en total?`,
      },
    }
  }
  throw new Error('No se pudo generar')
}
