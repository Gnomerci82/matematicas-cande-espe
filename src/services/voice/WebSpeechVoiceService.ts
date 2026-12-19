import type { SpokenText } from '../../core/exercise/types'
import { pickVoice, rankSpanishVoices } from './pickVoice'
import type { IVoiceService, SpeakOptions, VoiceOption } from './types'

export class WebSpeechVoiceService implements IVoiceService {
  readonly supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  private raw(): SpeechSynthesisVoice[] {
    return this.supported ? window.speechSynthesis.getVoices() : []
  }

  listSpanishVoices(): VoiceOption[] {
    return rankSpanishVoices(this.raw().map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang })))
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
    return new Promise((resolve) => {
      // Chrome en Android a veces no dispara onend: tope de seguridad según el largo.
      const rate = opts.rate ?? 0.9
      const safety = window.setTimeout(resolve, Math.max(1500, (content.length * 110) / rate))
      const done = () => {
        window.clearTimeout(safety)
        resolve()
      }
      const u = new SpeechSynthesisUtterance(content)
      const choice = pickVoice(this.listSpanishVoices(), opts.voiceURI)
      const voice = this.raw().find((v) => v.voiceURI === choice?.uri)
      if (voice) u.voice = voice
      u.lang = voice?.lang ?? 'es-AR'
      u.rate = rate
      u.pitch = 1.05
      u.onend = done
      u.onerror = done
      synth.speak(u)
    })
  }

  stop() {
    if (this.supported) window.speechSynthesis.cancel()
  }
}
