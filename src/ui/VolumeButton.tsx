import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useServices } from '../app/services'
import { useSpeak } from '../app/useSpeak'

const LEVELS = [
  { value: 0, icon: '🔇', label: 'Sin voz' },
  { value: 0.35, icon: '🔈', label: 'Bajito' },
  { value: 0.7, icon: '🔉', label: 'Medio' },
  { value: 1, icon: '🔊', label: 'Fuerte' },
]

export function useVolume() {
  const { voice } = useServices()
  const [volume, setVolume] = useState(voice.volume)
  useEffect(() => voice.onVolumeChanged(setVolume), [voice])
  return [volume, (v: number) => voice.setVolume(v)] as const
}

const iconFor = (v: number) => (v === 0 ? '🔇' : v < 0.5 ? '🔈' : v < 0.85 ? '🔉' : '🔊')

/** Botón de volumen de la app: abre cuatro niveles grandes y hace sonar una muestra. */
export function VolumeButton() {
  const [volume, setVolume] = useVolume()
  const [open, setOpen] = useState(false)
  const { speak } = useSpeak()

  const choose = (v: number) => {
    setVolume(v)
    if (v > 0) void speak('¡Así se escucha!')
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Volumen"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="card-paper flex h-16 w-16 items-center justify-center !rounded-full text-3xl active:translate-y-1"
      >
        {iconFor(volume)}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="card-paper absolute right-0 top-20 z-50 flex gap-2 p-3"
              role="radiogroup"
              aria-label="Volumen"
            >
              {LEVELS.map((l) => {
                const active = Math.abs(volume - l.value) < 0.01
                return (
                  <button
                    key={l.value}
                    role="radio"
                    aria-checked={active}
                    onClick={() => choose(l.value)}
                    className={`flex h-24 w-24 flex-col items-center justify-center rounded-2xl text-4xl ${active ? 'bg-sea text-white' : 'bg-white shadow'}`}
                  >
                    {l.icon}
                    <span className="mt-1 text-base font-bold">{l.label}</span>
                  </button>
                )
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
