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

import { shapeSpeech, splitPhrases } from '../src/services/voice/prosody'
import { phrase } from '../src/services/voice/phrases'

describe('prosodia', () => {
  it('parte en frases y junta las muy cortas', () => {
    expect(splitPhrases('¡Muy bien, Espe! 3 más 2 es 5.')).toEqual(['¡Muy bien, Espe!', '3 más 2 es 5.'])
    expect(splitPhrases('¡Sí! 12.')).toEqual(['¡Sí! 12.'])
  })
  it('festejo más agudo que explicación, pregunta sube', () => {
    const mid = () => 0.5
    const [cheer, explain, ask] = shapeSpeech('¡Genial! Contamos las barras. ¿Cuántas hay?', 0.9, mid)
    expect(cheer.pitch).toBeGreaterThan(explain.pitch)
    expect(ask.pitch).toBeGreaterThan(explain.pitch)
  })
})

describe('frases variadas', () => {
  it('no repite la misma dos veces seguidas', () => {
    const fixed = () => 0
    expect(phrase('yes', {}, fixed)).not.toBe(phrase('yes', {}, fixed))
  })
  it('pone el nombre o lo saca prolijo', () => {
    expect(phrase('great', { name: 'Cande' }, () => 0)).toContain('Cande')
    expect(phrase('great', {}, () => 0.99)).not.toContain('{name}')
  })
})
