import { useCallback, useEffect } from 'react'
import type { SpokenText } from '../core/exercise/types'
import { useProfiles } from './profiles'
import { useServices } from './services'

/** Habla con la voz y velocidad del perfil activo. */
export function useSpeak() {
  const { voice } = useServices()
  const { current } = useProfiles()
  const rate = current?.preferences.speechRate
  const voiceURI = current?.preferences.voiceURI
  const speak = useCallback((t: SpokenText | string) => voice.speak(t, { rate, voiceURI }), [voice, rate, voiceURI])
  return { speak, stop: () => voice.stop(), autoSpeak: current?.preferences.autoSpeak ?? true }
}

/** Lee el texto al montar la pantalla si el perfil tiene la lectura automática activada. */
export function useAutoSpeak(text: SpokenText | string | undefined) {
  const { speak, autoSpeak } = useSpeak()
  const key = typeof text === 'string' ? text : text?.text
  useEffect(() => {
    if (text && autoSpeak) void speak(text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, autoSpeak])
}
