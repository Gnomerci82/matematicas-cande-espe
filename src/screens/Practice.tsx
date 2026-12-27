import { phrase } from '../services/voice/phrases'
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

function TreeBackdrop() {
  return (
    <svg viewBox="0 0 300 260" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <rect x="138" y="150" width="24" height="110" rx="6" fill="#a07a58" />
      <circle cx="150" cy="110" r="90" fill="#b5d39a" />
      <circle cx="95" cy="130" r="55" fill="#a3c788" />
      <circle cx="205" cy="125" r="60" fill="#a3c788" />
      <ellipse cx="150" cy="258" rx="120" ry="10" fill="#8fbb78" />
    </svg>
  )
}

function BasketBackdrop() {
  return (
    <svg viewBox="0 0 300 260" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <path d="M90 120 Q150 30 210 120" stroke="#c49a63" strokeWidth="10" fill="none" />
      <path d="M40 120 H260 L235 250 H65 Z" fill="#e2c08c" />
      <path d="M48 160 H252 M56 200 H244" stroke="#c49a63" strokeWidth="6" />
      <path d="M100 120 L95 250 M150 120 V250 M200 120 L205 250" stroke="#c49a63" strokeWidth="4" opacity="0.6" />
    </svg>
  )
}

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
      void speak(`${phrase('yes')} Hay ${exercise.total}.`)
      if (current) await save({ ...current, shells: current.shells + 1 })
    } else {
      setPhase('helping')
      const h = `${phrase('almost')} Contemos juntas, una por una.`
      setMessage(h)
      await speak(h)
      await countTogether()
    }
  }

  const fruit = (id: string, idx: number) => (
    <motion.span
      layoutId={id}
      className="relative block text-6xl drop-shadow"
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
        <section className="card-paper flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4">
            <SpeakButton text={prompt} />
            <p className="text-3xl font-black text-ink">{prompt.text}</p>
          </div>
          <DragOrTapProvider onMove={onMove}>
            <div className="grid flex-1 grid-cols-2 gap-6">
              <DropZone id="tree" className="relative flex flex-wrap content-start gap-2 overflow-hidden rounded-[2rem] bg-[#e3ecd9] p-4 pt-14">
                <TreeBackdrop />
                <span className="absolute left-4 top-3 rounded-full bg-paper/90 px-3 text-xl font-extrabold text-ink">Árbol</span>
                {outside.map((id) => (
                  <DraggableItem key={id} id={id} disabled={phase !== 'answering'}>
                    {fruit(id, -1)}
                  </DraggableItem>
                ))}
              </DropZone>
              <DropZone id="basket" className="relative flex flex-wrap content-start gap-2 overflow-hidden rounded-[2rem] bg-[#f6ead0] p-4 pt-14">
                <BasketBackdrop />
                <span className="absolute left-4 top-3 rounded-full bg-paper/90 px-3 text-xl font-extrabold text-ink">Canasta</span>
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
                <motion.div key="h" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-paper px-6 py-3 text-3xl font-extrabold text-ink">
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
