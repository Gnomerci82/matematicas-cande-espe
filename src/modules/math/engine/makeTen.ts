import { createRng } from '../../../core/exercise/rng'
import type { Difficulty, MakeTenExercise } from './types'

export function generateMakeTen(seed: number, _d: Difficulty, avoid?: number): MakeTenExercise {
  const rng = createRng(seed)
  let given = rng.int(1, 9)
  if (avoid !== undefined && given === avoid) given = given === 9 ? 1 : given + 1
  return {
    id: `ten-${seed}`,
    stageId: 'make-ten',
    skillId: 'make-ten',
    seed,
    kind: 'make-ten',
    given,
    target: 10,
    answer: 10 - given,
    prompt: {
      text: `Hay ${given}. ¿Cuántos faltan para llegar a 10?`,
      speech: `Hay ${given} cubitos. ¿Cuántos faltan para llegar a diez?`,
    },
  }
}

export function generateMakeTenIsomorph(source: MakeTenExercise, seed: number, d: Difficulty): MakeTenExercise {
  return { ...generateMakeTen(seed, d, source.given), isomorphOf: source.id }
}
