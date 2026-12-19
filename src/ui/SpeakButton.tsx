import type { SpokenText } from '../core/exercise/types'
import { useSpeak } from '../app/useSpeak'

/** Parlante grande para volver a escuchar la consigna. */
export function SpeakButton({ text, className = '' }: { text: SpokenText | string; className?: string }) {
  const { speak } = useSpeak()
  return (
    <button
      type="button"
      aria-label="Escuchar"
      onClick={() => void speak(text)}
      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-3xl shadow-md active:scale-95 ${className}`}
    >
      🔊
    </button>
  )
}
