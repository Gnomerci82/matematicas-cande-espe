import { motion, useAnimationControls } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface Props {
  durationMs: number
  onAdvance(): void
}

/**
 * Barra suave de avance automático con botón "Esperar".
 * Al tocar "Esperar" se frena y aparece "Seguir".
 */
export function AutoAdvanceBar({ durationMs, onAdvance }: Props) {
  const [paused, setPaused] = useState(false)
  const controls = useAnimationControls()
  const timer = useRef<number | undefined>(undefined)
  const done = useRef(false)
  const onAdvanceRef = useRef(onAdvance)
  onAdvanceRef.current = onAdvance

  const advance = () => {
    if (done.current) return
    done.current = true
    window.clearTimeout(timer.current)
    onAdvanceRef.current()
  }

  useEffect(() => {
    void controls.start({ width: '100%', transition: { duration: durationMs / 1000, ease: 'linear' } })
    timer.current = window.setTimeout(advance, durationMs)
    return () => window.clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs])

  const wait = () => {
    window.clearTimeout(timer.current)
    controls.stop()
    setPaused(true)
  }

  return (
    <div className="flex w-full items-center gap-4">
      <div className="h-4 flex-1 overflow-hidden rounded-full bg-white/70">
        <motion.div className="h-full rounded-full bg-sea" initial={{ width: '0%' }} animate={controls} />
      </div>
      {paused ? (
        <button onClick={advance} className="h-16 min-w-40 rounded-2xl bg-sea px-6 text-2xl font-extrabold text-white shadow-md active:scale-95">
          Seguir ▶
        </button>
      ) : (
        <button onClick={wait} className="h-16 min-w-40 rounded-2xl bg-white px-6 text-2xl font-extrabold text-sea shadow-md active:scale-95">
          ✋ Esperar
        </button>
      )}
    </div>
  )
}
