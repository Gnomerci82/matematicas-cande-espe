/**
 * Hace que la voz del navegador suene menos monótona: parte el texto en frases
 * y le da a cada una su propio tono (festejo, pregunta, conteo, explicación),
 * con una pequeña variación para que dos frases iguales no suenen idénticas.
 */
export interface Phrase {
  text: string
  rate: number
  pitch: number
}

export type Random = () => number

/** Parte en frases conservando los signos (¡...! ¿...? y puntos). */
export function splitPhrases(text: string): string[] {
  const parts = text.match(/[^.!?…]+[.!?…]*/g) ?? [text]
  const out = parts.map((p) => p.trim()).filter(Boolean)
  // Juntar fragmentos muy cortos (p. ej. "Sí.") con el siguiente evita pausas raras.
  const merged: string[] = []
  for (const p of out) {
    const prev = merged[merged.length - 1]
    if (prev !== undefined && prev.replace(/[^\p{L}\p{N}]/gu, '').length <= 2) merged[merged.length - 1] = `${prev} ${p}`
    else merged.push(p)
  }
  return merged.length ? merged : [text]
}

const jitter = (rand: Random, amount: number) => (rand() * 2 - 1) * amount
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export function shapePhrase(text: string, baseRate: number, rand: Random = Math.random): Phrase {
  const t = text.trim()
  const words = t.split(/\s+/).length
  let rate = baseRate
  let pitch = 1.08
  if (/^[\p{N}\p{L}]+[.!]?$/u.test(t) && words === 1) {
    // Contando ("uno", "dos", "30"): claro y parejo, un poco más lento.
    rate = baseRate * 0.95
    pitch = 1.1 + jitter(rand, 0.04)
  } else if (/!$/.test(t) || /^¡/.test(t)) {
    // Festejo: más agudo y con más energía.
    rate = baseRate * 1.06
    pitch = 1.25 + jitter(rand, 0.06)
  } else if (/\?$/.test(t)) {
    // Pregunta: sube un poco el tono.
    rate = baseRate * 1.0
    pitch = 1.18 + jitter(rand, 0.05)
  } else {
    // Explicación: calma, con variación leve para que no suene a robot.
    rate = baseRate * (1 + jitter(rand, 0.04))
    pitch = 1.04 + jitter(rand, 0.06)
  }
  return { text: t, rate: clamp(rate, 0.5, 1.3), pitch: clamp(pitch, 0.8, 1.4) }
}

/** Los signos de las cuentas se dicen con palabras: algunas voces los saltean o leen "equis". */
export function sayable(text: string): string {
  return text
    .replace(/ × /g, ' por ')
    .replace(/ ÷ /g, ' dividido ')
    .replace(/ − /g, ' menos ')
    .replace(/ \+ /g, ' más ')
    .replace(/ = /g, ' es igual a ')
}

/** Palabras y frases en inglés: parejas y más despacio, para poder repetirlas. */
export const shapeEnglish = (text: string, baseRate: number): Phrase => ({ text: text.trim(), rate: clamp(baseRate * 0.85, 0.5, 1), pitch: 1.08 })

export function shapeSpeech(text: string, baseRate: number, rand: Random = Math.random): Phrase[] {
  return splitPhrases(sayable(text)).map((p) => shapePhrase(p, baseRate, rand))
}
