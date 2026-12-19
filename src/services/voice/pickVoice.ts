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
