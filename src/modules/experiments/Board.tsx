import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { useSubjectKit } from '../../app/useSubjectKit'
import { phrase } from '../../services/voice/phrases'
import { AutoAdvanceBar } from '../../ui/AutoAdvanceBar'
import { Celebration } from '../../ui/Celebration'
import { SpeakButton } from '../../ui/SpeakButton'
import { isRight } from './engine/generate'
import type { ExpExercise, ExpOption } from './engine/types'
import { BenchPicture } from './pictures'

interface Props {
  ex: ExpExercise
  kit: ReturnType<typeof useSubjectKit>
  /** 'practice': se prueba y se ve qué pasa. 'exam' y 'skip': solo se predice, sin avisar si estuvo bien. */
  mode: 'practice' | 'exam' | 'skip'
  intro?: string | null
  /** Primer experimento, hecho juntas: cuenta como hecho con ayuda. */
  guided?: boolean
  /** Se llama una sola vez, apenas queda resuelto. */
  onAnswered(alone: boolean): void
  onNext?(assisted: boolean): void
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** Lo que tarda en verse el resultado del experimento. */
const WATCH_MS = 2300

/** `inside`: en botones bajos va sobre el mismo botón, para no señalar al de abajo. */
const Finger = ({ inside }: { inside?: boolean }) => (
  <span aria-hidden className={`tap-finger pointer-events-none absolute z-20 text-4xl ${inside ? 'bottom-3 right-1' : '-bottom-7 left-1/2'}`}>
    👆
  </span>
)

/** Predecir, probar y mirar qué pasó. Equivocarse no se castiga: el propio experimento muestra la respuesta. */
export function ExperimentBoard({ ex, kit, mode, intro, guided = false, onAnswered, onNext }: Props) {
  const practice = mode === 'practice'
  const [sel, setSel] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [assisted, setAssisted] = useState(guided)
  const [state, setState] = useState<'asking' | 'testing' | 'done'>('asking')
  const [pointing, setPointing] = useState(false)
  const [right, setRight] = useState(false)
  const [cheer, setCheer] = useState('')
  const [spoken, setSpoken] = useState(false)
  /** Cambia para cortar una explicación en curso. */
  const turn = useRef(0)

  useEffect(() => {
    void (async () => {
      const mine = ++turn.current
      if (intro) await kit.say(intro)
      if (turn.current !== mine) return
      await kit.say(ex.prompt.text)
      if (turn.current !== mine || !guided) return
      setMessage(ex.hint)
      await Promise.all([kit.say(ex.hint), wait(1400)])
      if (turn.current !== mine || !kit.alive.current) return
      setMessage(null)
      setPointing(true)
      void kit.say('Ahora vos. Tocá donde está la manito.')
    })()
    return () => {
      turn.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = (o: ExpOption) => {
    if (state !== 'asking') return
    turn.current++
    setMessage(null)
    if (guided) setPointing(true)
    const on = sel.includes(o.id)
    setSel(ex.pick === 'one' ? [o.id] : on ? sel.filter((x) => x !== o.id) : [...sel, o.id])
    void kit.say(`${o.label}.`)
  }

  const help = () => {
    if (state !== 'asking') return
    turn.current++
    setAssisted(true)
    setMessage(ex.hint)
    void kit.say(ex.hint)
  }

  const submit = async () => {
    if (state !== 'asking' || !sel.length) return
    const mine = ++turn.current
    const ok = isRight(ex, sel)
    if (!practice) {
      setState('done')
      onAnswered(ok)
      return
    }
    const withHelp = assisted || !ok
    setState('testing')
    setPointing(false)
    setAssisted(withHelp)
    setMessage('¡A ver qué pasa!')
    // Se guarda enseguida, por si sale antes de escuchar la explicación.
    onAnswered(!withHelp)
    await Promise.all([kit.say('¡A ver qué pasa!'), wait(WATCH_MS)])
    if (turn.current !== mine || !kit.alive.current) return
    const c = !ok ? '¡Mirá qué sorpresa!' : withHelp ? phrase('together') : phrase('great', { name: kit.name })
    setRight(ok)
    setCheer(c)
    setMessage(ex.why)
    setState('done')
    await kit.say(`${c} ${ex.why}`)
    if (turn.current === mine) setSpoken(true)
  }

  const tested = practice && state !== 'asking'
  const target = !pointing || state !== 'asking' ? undefined : isRight(ex, sel) ? 'ready' : ex.answer.find((a) => !sel.includes(a))

  let footer: ReactNode
  if (practice && state === 'done')
    footer = right ? (
      <>
        <Celebration message={cheer} />
        <div className="h-16 w-full max-w-2xl">{spoken && <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext?.(assisted)} />}</div>
      </>
    ) : (
      <>
        <p className="text-2xl font-black text-ink">🔬 {cheer} Así aprenden los científicos.</p>
        <button onClick={() => onNext?.(true)} className="btn-3d h-16 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
          ¡Entendido! ▶
        </button>
      </>
    )
  else
    footer = (
      <div className="flex items-center gap-5">
        {practice && (
          <button onClick={help} disabled={state !== 'asking'} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
            💡 Ayuda
          </button>
        )}
        {mode === 'exam' && (
          <button
            onClick={() => {
              setState('done')
              onAnswered(false)
            }}
            disabled={state !== 'asking'}
            className="card-paper h-16 px-6 text-xl font-extrabold text-ink"
          >
            🤔 Todavía no lo sé
          </button>
        )}
        <motion.button
          animate={sel.length && state === 'asking' ? { scale: [1, 1.07, 1], transition: { repeat: Infinity, duration: 1.2 } } : { scale: 1 }}
          onClick={() => void submit()}
          disabled={!sel.length || state !== 'asking'}
          className="btn-3d relative h-20 rounded-2xl bg-forest px-12 text-3xl font-black text-white disabled:opacity-35"
        >
          {practice ? '¡Probar! 🔬' : '¡Listo! ✓'}
          {target === 'ready' && <Finger />}
        </motion.button>
      </div>
    )

  const option = (o: ExpOption, size: number, className: string) => {
    const on = sel.includes(o.id)
    const yes = practice && state === 'done' && ex.answer.includes(o.id)
    return (
      <motion.button
        key={o.id}
        type="button"
        aria-pressed={on}
        onClick={() => toggle(o)}
        disabled={state !== 'asking'}
        animate={{ scale: on && state === 'asking' ? 1.03 : 1, opacity: practice && state === 'done' && !yes ? 0.8 : 1 }}
        className={`relative flex items-center justify-center rounded-3xl border-4 text-ink ${yes ? 'border-forest bg-[#e3f0d8]' : on ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${className}`}
      >
        {o.bench ? <BenchPicture bench={o.bench} size={size} tested={tested} /> : <span className="text-4xl leading-none">{o.icon}</span>}
        <span className="text-xl font-black leading-tight">{o.label}</span>
        {on && <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full bg-peach text-2xl font-black text-white">✓</span>}
        {target === o.id && <Finger inside={!!ex.show} />}
      </motion.button>
    )
  }

  const n = ex.options.length
  const pairs = ex.options.some((o) => o.bench?.k === 'pair')
  const size = pairs ? 146 : n > 4 ? 172 : n > 3 ? 204 : 236

  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col gap-3 p-5">
        <div className="flex min-h-16 items-center gap-3">
          <SpeakButton text={message ?? ex.prompt} />
          <p className="text-3xl font-black leading-tight text-ink">{message ?? ex.prompt.text}</p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {ex.show ? (
            <div className="flex items-center gap-12">
              <div className="rounded-[2rem] bg-[#fbf3e0] p-4">
                <BenchPicture bench={ex.show} size={ex.show.k === 'pair' ? 250 : 310} tested={tested} />
              </div>
              {ex.options.some((o) => o.bench) ? (
                <div className="grid grid-cols-2 gap-4">{ex.options.map((o) => option(o, 100, 'w-48 flex-col gap-1 px-4 py-2'))}</div>
              ) : (
                <div className="flex w-80 flex-col gap-4">{ex.options.map((o) => option(o, 0, 'min-h-20 !justify-start gap-4 px-6 py-3'))}</div>
              )}
            </div>
          ) : (
            <div className="flex items-stretch gap-4">{ex.options.map((o) => option(o, size, `flex-col gap-2 p-3 ${o.bench ? '!justify-start' : ''}`))}</div>
          )}
        </div>
        <div className="flex h-36 shrink-0 flex-col items-center justify-center gap-3">{footer}</div>
      </section>
    </div>
  )
}
