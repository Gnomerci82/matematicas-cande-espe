/**
 * Textos en castellano con palabras en inglés adentro. `en('cat')` envuelve la palabra
 * en una marca invisible: la voz la lee con voz inglesa y la pantalla la pinta distinto.
 */
const MARK = '\u2063'

export const en = (text: string) => `${MARK}${text}${MARK}`

export interface LangPart {
  text: string
  lang: 'es' | 'en'
}

/** Parte el texto por idioma, en orden y sin perder nada. */
export function splitLanguages(text: string): LangPart[] {
  return text
    .split(MARK)
    .map((t, i): LangPart => ({ text: t, lang: i % 2 ? 'en' : 'es' }))
    .filter((p) => p.text)
}

export const plain = (text: string) => text.replaceAll(MARK, '')

/** Lo que se dice: sin los pedacitos que son solo signos (el punto que queda después de una palabra). */
export function speakableParts(text: string): LangPart[] {
  return splitLanguages(text).filter((p) => /[\p{L}\p{N}]/u.test(p.text))
}
