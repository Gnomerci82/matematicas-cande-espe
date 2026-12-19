import { describe, expect, it } from 'vitest'
import { pickVoice, rankSpanishVoices } from '../src/services/voice/pickVoice'

const v = (name: string, lang: string) => ({ uri: name, name, lang })

describe('pickVoice', () => {
  it('prefiere español rioplatense y descarta otros idiomas', () => {
    const voices = [v('en', 'en-US'), v('es-es', 'es-ES'), v('es-ar', 'es-AR'), v('es-us', 'es-US')]
    expect(rankSpanishVoices(voices).map((x) => x.uri)).toEqual(['es-ar', 'es-us', 'es-es'])
  })
  it('respeta la voz elegida si existe', () => {
    const voices = [v('es-es', 'es-ES'), v('es-ar', 'es-AR')]
    expect(pickVoice(voices, 'es-es')?.uri).toBe('es-es')
    expect(pickVoice(voices, 'no-existe')?.uri).toBe('es-ar')
  })
  it('acepta guion bajo en el idioma (Android)', () => {
    expect(pickVoice([v('x', 'es_US')])?.uri).toBe('x')
  })
})
