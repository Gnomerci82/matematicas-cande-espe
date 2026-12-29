import type { SpokenText } from '../../core/exercise/types'
import { speakableParts } from './language'
import { pickEnglishVoice, pickVoice, rankSpanishVoices } from './pickVoice'
import { shapeEnglish, shapeSpeech } from './prosody'
import type { IVoiceService, SpeakOptions, VoiceOption } from './types'

const VOLUME_KEY = 'isla.volume'

export class WebSpeechVoiceService implements IVoiceService {
  readonly supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  private _volume: number
  private volumeListeners = new Set<(v: number) => void>()
  /** Cada llamada a speak invalida las anteriores (para cortar colas de frases). */
  private generation = 0

  private store: Pick<Storage, 'getItem' | 'setItem'> | undefined

  constructor(store: Pick<Storage, 'getItem' | 'setItem'> | undefined = typeof window !== 'undefined' ? window.localStorage : undefined) {
    this.store = store
    const saved = Number(this.store?.getItem(VOLUME_KEY))
    this._volume = this.store?.getItem(VOLUME_KEY) != null && Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 1
  }

  get volume() {
    return this._volume
  }

  setVolume(v: number) {
    this._volume = Math.min(1, Math.max(0, v))
    this.store?.setItem(VOLUME_KEY, String(this._volume))
    if (this._volume === 0) this.stop()
    this.volumeListeners.forEach((cb) => cb(this._volume))
  }

  onVolumeChanged(cb: (v: number) => void) {
    this.volumeListeners.add(cb)
    return () => {
      this.volumeListeners.delete(cb)
    }
  }

  private raw(): SpeechSynthesisVoice[] {
    return this.supported ? window.speechSynthesis.getVoices() : []
  }

  listSpanishVoices(): VoiceOption[] {
    return rankSpanishVoices(this.options())
  }

  get hasEnglish() {
    return !!pickEnglishVoice(this.options())
  }

  private options(): VoiceOption[] {
    return this.raw().map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang }))
  }

  onVoicesChanged(cb: () => void) {
    if (!this.supported) return () => {}
    window.speechSynthesis.addEventListener('voiceschanged', cb)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', cb)
  }

  speak(text: SpokenText | string, opts: SpeakOptions = {}): Promise<void> {
    if (!this.supported) return Promise.resolve()
    const content = typeof text === 'string' ? text : (text.speech ?? text.text)
    const synth = window.speechSynthesis
    synth.cancel()
    const gen = ++this.generation
    const baseRate = opts.rate ?? 0.9
    // En silencio no se habla, pero se respeta una pausa para que el ritmo de la actividad siga igual.
    if (this._volume === 0) return new Promise((r) => window.setTimeout(r, Math.min(2500, content.length * 40)))

    const choice = pickVoice(this.listSpanishVoices(), opts.voiceURI)
    const spanish = this.raw().find((v) => v.voiceURI === choice?.uri)
    const englishURI = pickEnglishVoice(this.options())?.uri
    const english = this.raw().find((v) => v.voiceURI === englishURI)
    const phrases = speakableParts(content).flatMap((part) =>
      part.lang === 'en'
        ? [{ ...shapeEnglish(part.text, baseRate), voice: english, lang: english?.lang ?? 'en-US' }]
        : shapeSpeech(part.text, baseRate).map((p) => ({ ...p, voice: spanish, lang: spanish?.lang ?? 'es-AR' })),
    )
    if (!phrases.length) return Promise.resolve()

    return new Promise((resolve) => {
      // Chrome en Android a veces no dispara onend: tope de seguridad según el largo.
      const safety = window.setTimeout(resolve, Math.max(1500, (content.length * 110) / baseRate + phrases.length * 400))
      const done = () => {
        window.clearTimeout(safety)
        resolve()
      }
      phrases.forEach((p, i) => {
        const u = new SpeechSynthesisUtterance(p.text)
        if (p.voice) u.voice = p.voice
        u.lang = p.lang
        u.rate = p.rate
        u.pitch = p.pitch
        u.volume = this._volume
        if (i === phrases.length - 1) {
          u.onend = done
          u.onerror = done
        } else {
          // Si se cortó la cola (cancel), terminamos igual.
          u.onerror = () => {
            if (gen !== this.generation) done()
          }
        }
        synth.speak(u)
      })
    })
  }

  stop() {
    this.generation++
    if (this.supported) window.speechSynthesis.cancel()
  }
}
