import type { ConceptQuestion } from '../subjects/types'

/** Elige una pregunta todavía no hecha; si ya salieron todas, evita repetir la última. */
export function pickConcept(bank: ConceptQuestion[], asked: string[], rand: () => number = Math.random): ConceptQuestion {
  const fresh = bank.filter((q) => !asked.includes(q.id))
  const pool = fresh.length ? fresh : bank.length > 1 ? bank.filter((q) => q.id !== asked.at(-1)) : bank
  return pool[Math.floor(rand() * pool.length)]
}
