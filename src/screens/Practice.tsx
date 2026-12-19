import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { createRng } from '../core/exercise/rng'
import { AutoAdvanceBar } from '../ui/AutoAdvanceBar'
import { Celebration } from '../ui/Celebration'
import { DragOrTapProvider, DraggableItem, DropZone } from '../ui/DragOrTap'
import { AnswerDisplay, NumericKeypad } from '../ui/NumericKeypad'
import { SpeakButton } from '../ui/SpeakButton'
import { TopBar } from '../ui/TopBar'

const NUMBER_WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce']
const FRUITS = ['🍎', '🍐', '🍊', '🍓', '🍋']

type Phase = 'answering' | 'helping' | 'celebrating'

/**
 * Taller de práctica del Hito 1: prueba el teclado, la voz, arrastrar o tocar
 * y la barra Esperar/Seguir con un ejercicio simple de contar.
 */
export function Practice() {
  const { current, save } = useProfiles()
  const { speak } = useSpeak()
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9))
  const max = (current?.age ?? 6) <= 6 ? 8 : 12

  const exercise = useMemo(() => {
    const rng = createRng(seed)
    const total = rng.int(3, max)
    return { total, fruit: rng.pick(FRUITS) }
  }, [seed, max])

  const [inBasket, setInBasket] = useState<Set<string>>(new Set())
  const [answer, setAnswer] = useState('')
  const [phase, setPhase] = useState<Phase>('answering')
  const [counting, setCounting] = useState<number>(-1)
  const [message, setMessage] = useState<string | null>(null)

  const prompt = {
    text: `Pasá todas las frutas a la canasta. ¿Cuántas hay?`,
    speech: `Pasá todas las frutas a la canasta. Después contá: ¿cuántas hay?`,
  }
  useAutoSpeak({ ...prompt, text: `${prompt.text} #${seed}`, speech: prompt.speech })

  const ids = Array.from({ length: exercise.total }, (_, i) => `f${i}`)
  const outside = ids.filter((id) => !inBasket.has(id))
  const inside = ids.filter((id) => inBasket.has(id))

  const next = () => {
    setSeed((s) => s + 7919)
    setInBasket(new Set())
    setAnswer('')
    setPhase('answering')
    setCounting(-1)
    setMessage(null)
  }

  const onMove = (itemId: string, zoneId: string) => {
    setInBasket((prev) => {
      const s = new Set(prev)
      if (zoneId === 'basket') s.add(itemId)
      else s.delete(itemId)
      return s
    })
  }

  const countTogether = async () => {
    setInBasket(new Set(ids))
    for (let i = 0; i < exercise.total; i++) {
      setCounting(i)
      await speak(NUMBER_WORDS[i + 1] ?? String(i + 1))
    }
    setMessage(`¡Son ${exercise.total}! Ahora probá con otra.`)
    await speak(`Son ${NUMBER_WORDS[exercise.total] ?? exercise.total}. Ahora probá con otra vos sola.`)
  }

  const submit = async () => {
    if (Number(answer) === exercise.total) {
      setPhase('celebrating')
      setMessage(`¡Muy bien, ${current?.displayName ?? ''}!`)
      void speak(`¡Muy bien! Hay ${exercise.total}.`)
      if (current) await save({ ...current, shells: current.shells + 1 })
    } else {
      setPhase('helping')
      setMessage('Casi. Contemos juntas, una por una.')
      await speak('Casi. Contemos juntas, una por una.')
      await countTogether()
    }
  }

  const fruit = (id: string, idx: number) => (
    <motion.span
      layoutId={id}
      className="block text-6xl"
      animate={counting === idx ? { scale: 1.4, rotate: [0, -10, 10, 0] } : { scale: 1 }}
    >
      {exercise.fruit}
      {counting >= idx && phase === 'helping' && (
        <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-sea text-lg font-extrabold text-white">{idx + 1}</span>
      )}
    </motion.span>
  )

  return (
    <main className="flex h-full flex-col">
      <TopBar title="Taller de práctica" back="/materia/math" />
      <div className="grid flex-1 grid-cols-[1fr_auto] gap-6 px-6 pb-6">
        <section className="flex flex-col gap-4 rounded-[2rem] bg-white/60 p-5">
          <div className="flex items-center gap-4">
            <SpeakButton text={prompt} />
            <p className="text-3xl font-extrabold">{prompt.text}</p>
          </div>
          <DragOrTapProvider onMove={onMove}>
            <div className="grid flex-1 grid-cols-2 gap-6">
              <DropZone id="tree" className="flex flex-wrap content-start gap-2 rounded-[2rem] bg-green-100 p-4">
                <span className="w-full text-xl font-bold text-green-800">🌳 Árbol</span>
                {outside.map((id) => (
                  <DraggableItem key={id} id={id} disabled={phase !== 'answering'}>
                    {fruit(id, -1)}
                  </DraggableItem>
                ))}
              </DropZone>
              <DropZone id="basket" className="flex flex-wrap content-start gap-2 rounded-[2rem] bg-amber-100 p-4">
                <span className="w-full text-xl font-bold text-amber-800">🧺 Canasta</span>
                {inside.map((id, idx) => (
                  <DraggableItem key={id} id={id} disabled={phase !== 'answering'}>
                    {fruit(id, idx)}
                  </DraggableItem>
                ))}
              </DropZone>
            </div>
          </DragOrTapProvider>
          <div className="flex min-h-24 items-center justify-center">
            <AnimatePresence mode="wait">
              {phase === 'celebrating' && message && <Celebration key="c" message={message} />}
              {phase === 'helping' && message && (
                <motion.div key="h" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl bg-white px-6 py-3 text-3xl font-bold text-ink shadow">
                  💡 {message}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {phase === 'celebrating' && (
            <div className="mx-auto w-full max-w-2xl">
              <AutoAdvanceBar durationMs={current?.preferences.autoAdvanceMs ?? 3500} onAdvance={next} />
            </div>
          )}
        </section>

        <aside className="flex w-[280px] flex-col items-center justify-center gap-5">
          <AnswerDisplay value={answer} />
          <NumericKeypad value={answer} onChange={setAnswer} onSubmit={() => void submit()} maxLength={2} disabled={phase !== 'answering'} />
          {phase === 'helping' && message?.startsWith('¡Son') && (
            <button onClick={next} className="h-16 w-full rounded-2xl bg-sea text-2xl font-extrabold text-white shadow-md">
              Otra ▶
            </button>
          )}
        </aside>
      </div>
    </main>
  )
}
