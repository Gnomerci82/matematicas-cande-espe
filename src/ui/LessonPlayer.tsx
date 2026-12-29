import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSpeak } from '../app/useSpeak'
import type { LessonDefinition } from '../core/subjects/types'
import { useServices } from '../app/services'
import { Bilingual } from './Bilingual'
import { TurtleMascot } from './scenery/IslandScene'

export type Lesson = LessonDefinition

/** Explicación paso a paso, hablada y animada, antes de practicar. */
export function LessonPlayer({ lesson, onFinish }: { lesson: Lesson; onFinish(): void }) {
  const [step, setStep] = useState(0)
  const [spoken, setSpoken] = useState(false)
  const { speak } = useSpeak()
  const { voice } = useServices()
  const last = step === lesson.steps.length - 1

  useEffect(() => {
    let alive = true
    setSpoken(false)
    void speak(lesson.steps[step]).then(() => alive && setSpoken(true))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  useEffect(() => () => voice.stop(), [voice])

  const Scene = lesson.Scene
  return (
    <div className="grid h-full grid-rows-[1fr_auto] gap-4 px-6 pb-5">
      <section className="card-paper relative flex items-center justify-center overflow-hidden p-6">
        <span className="absolute left-5 top-4 rounded-full bg-sage px-4 py-1 text-lg font-extrabold uppercase tracking-wider text-ink/70">
          Te explico · {step + 1} de {lesson.steps.length}
        </span>
        <Scene step={step} />
      </section>
      <section className="flex items-center gap-4">
        <svg viewBox="-30 -20 70 45" width="110" height="72" aria-hidden>
          <TurtleMascot x={0} y={0} s={1} />
        </svg>
        <button
          onClick={() => void speak(lesson.steps[step])}
          className="card-paper relative flex min-h-24 flex-1 items-center px-6 py-3 text-left text-2xl font-extrabold leading-snug text-ink"
        >
          <span className="absolute -left-3 top-1/2 h-5 w-5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#e9e4d4] bg-paper" />
          <span>
            <Bilingual>{lesson.steps[step]}</Bilingual> <span className="ml-2 text-xl">🔊</span>
          </span>
        </button>
        <div className="flex flex-col gap-2">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="card-paper h-14 px-5 text-xl font-extrabold text-ink">
              ◀ Atrás
            </button>
          )}
          <motion.button
            key={`${step}-${spoken}`}
            animate={spoken ? { scale: [1, 1.07, 1] } : {}}
            transition={{ repeat: spoken ? Infinity : 0, duration: 1.2 }}
            onClick={() => (last ? onFinish() : setStep(step + 1))}
            className="btn-3d h-16 rounded-2xl bg-forest px-6 text-2xl font-black text-white"
          >
            {last ? '¡Ahora vos! ▶' : 'Siguiente ▶'}
          </motion.button>
        </div>
      </section>
    </div>
  )
}
