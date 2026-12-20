/**
 * Frases con variantes para que la app no repita siempre lo mismo.
 * Nunca repite la misma variante dos veces seguidas.
 */
const POOLS = {
  /** Acierto corto, en medio de un ejercicio. */
  yes: ['¡Sí!', '¡Eso!', '¡Bien ahí!', '¡Exacto!', '¡Perfecto!', '¡Muy bien!'],
  /** Acierto al terminar un ejercicio sola. {name} = nombre. */
  great: ['¡Muy bien, {name}!', '¡Excelente, {name}!', '¡Qué bien lo pensaste, {name}!', '¡Genial, {name}!', '¡Bravo, {name}!', '¡Lo lograste, {name}!'],
  /** Acierto al terminar con ayuda. */
  together: ['¡Lo logramos!', '¡Lo hicimos juntas!', '¡Qué buen equipo!', '¡Listo, lo resolvimos!'],
  /** Comienzo de una pista después de un error. */
  almost: ['Casi.', 'Uy, casi casi.', 'Buen intento.', 'Mmm, revisemos.', 'Estás muy cerca.'],
  /** Después de contar un resultado de columna. */
  writeDown: ['Lo anotamos abajo.', 'Lo escribimos abajo.', 'Va abajo.'],
} as const

export type PhraseKind = keyof typeof POOLS

const last: Partial<Record<PhraseKind, number>> = {}

export function phrase(kind: PhraseKind, vars: { name?: string } = {}, rand: () => number = Math.random): string {
  const pool = POOLS[kind]
  let i = Math.floor(rand() * pool.length)
  if (pool.length > 1 && i === last[kind]) i = (i + 1) % pool.length
  last[kind] = i
  const name = vars.name?.trim()
  const text: string = pool[i]
  return name ? text.replace('{name}', name) : text.replace(/,? ?\{name\}/, '')
}
