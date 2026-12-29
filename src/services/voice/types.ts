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
  /** Si la tablet tiene alguna voz en inglés instalada. */
  readonly hasEnglish: boolean
  onVoicesChanged(cb: () => void): () => void
  speak(text: SpokenText | string, opts?: SpeakOptions): Promise<void>
  stop(): void
  /** Volumen general de la app, de 0 (silencio) a 1. Se guarda en la tablet. */
  readonly volume: number
  setVolume(v: number): void
  onVolumeChanged(cb: (v: number) => void): () => void
}
