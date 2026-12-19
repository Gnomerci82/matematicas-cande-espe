import type { SpokenText } from '../../core/exercise/types'

export interface VoiceOption {
  uri: string
  name: string
  lang: string
}

export interface SpeakOptions {
  rate?: number
  voiceURI?: string
}

/** Contrato de voz. Hoy Web Speech API; mañana una voz generativa. */
export interface IVoiceService {
  readonly supported: boolean
  listSpanishVoices(): VoiceOption[]
  onVoicesChanged(cb: () => void): () => void
  speak(text: SpokenText | string, opts?: SpeakOptions): Promise<void>
  stop(): void
}
