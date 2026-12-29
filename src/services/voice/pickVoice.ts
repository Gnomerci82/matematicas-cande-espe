import type { VoiceOption } from './types'

/** Prioridad: español rioplatense, luego latinoamericano, luego cualquier español. */
const LANG_PRIORITY = ['es-AR', 'es-UY', 'es-419', 'es-US', 'es-MX', 'es-CL', 'es-CO', 'es-ES']

export function rankSpanishVoices(voices: VoiceOption[]): VoiceOption[] {
  const score = (v: VoiceOption) => {
    const lang = v.lang.replace('_', '-')
    const idx = LANG_PRIORITY.findIndex((l) => lang.toLowerCase() === l.toLowerCase())
    const base = idx === -1 ? LANG_PRIORITY.length : idx
    // Las voces "naturales" o de Google suelen sonar mejor en Android.
    const bonus = /google|natural|neural/i.test(v.name) ? -0.5 : 0
    return base + bonus
  }
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('es'))
    .sort((a, b) => score(a) - score(b))
}

export function pickVoice(voices: VoiceOption[], preferredURI?: string): VoiceOption | undefined {
  const ranked = rankSpanishVoices(voices)
  return ranked.find((v) => v.uri === preferredURI) ?? ranked[0]
}

/** La mejor voz en inglés instalada. Si no hay ninguna, el sistema decide según el idioma pedido. */
export function pickEnglishVoice(voices: VoiceOption[]): VoiceOption | undefined {
  const order = ['en-us', 'en-gb', 'en-au', 'en-ca']
  const score = (v: VoiceOption) => {
    const idx = order.indexOf(v.lang.replace('_', '-').toLowerCase())
    return (idx === -1 ? order.length : idx) + (/google|natural|neural/i.test(v.name) ? -0.5 : 0)
  }
  return voices.filter((v) => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => score(a) - score(b))[0]
}
