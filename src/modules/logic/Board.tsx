import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { useSubjectKit } from '../../app/useSubjectKit'
import { phrase } from '../../services/voice/phrases'
import { AutoAdvanceBar } from '../../ui/AutoAdvanceBar'
import { Celebration } from '../../ui/Celebration'
import { SpeakButton } from '../../ui/SpeakButton'
import { answerOf, hintFor, valueOf } from './engine/generate'
import type { LogicExercise, LogicStep } from './engine/types'
import { Finger } from './figures'
import { LogicScene } from './scenes'

interface Props {
  ex: LogicExercise
  kit: ReturnType<typeof useSubjectKit>
  /** 'practice': con pistas, ayuda y festejo. 'exam' y 'skip': sin ayuda y sin avisar si estuvo bien. */
  mode: 'practice' | 'exam' | 'skip'
  intro?: string | null
  /** Primer ejercicio, razonado juntas: cuenta como hecho con ayuda. */
  guided?: boolean
  /** Se llama una sola vez, apenas queda resuelto. */
  onAnswered(alone: boolean): void
  onNext?(assisted: boolean): void
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const emptySel = (ex: LogicExercise): string[] => (ex.kind === 'order' ? ex.order.map(() => '') : [])

/** Lo que queda marcado en pantalla cuando está bien resuelto. */
const solvedSel = (ex: LogicExercise): string[] =>
  ex.kind === 'order' ? ex.order : ex.kind === 'mystery' ? ex.critters.filter((c) => c.id !== ex.answerId).map((c) => c.id) : [ex.answerId]

/** Qué tocar ahora, para la manito del ejercicio guiado. */
function nextTap(ex: LogicExercise, sel: string[]): string | undefined {
  if (valueOf(ex, sel)) return valueOf(ex, sel) === answerOf(ex) ? 'ready' : undefined
  if (ex.kind === 'order') return ex.order[sel.indexOf('')]
  if (ex.kind === 'mystery') return ex.critters.find((c) => c.id !== ex.answerId && !sel.includes(c.id))?.id
  return ex.answerId
}

/** Marco común de los juegos de Lógica: se marca la respuesta, se puede cambiar, y se confirma con "¡Listo!". */
export function LogicBoard({ ex, kit, mode, intro, guided = false, onAnswered, onNext }: Props) {
  const practice = mode === 'practice'
  const [sel, setSel] = useState<string[]>(() => emptySel(ex))
  /** Opciones ya probadas que no eran. */
  const [tried, setTried] = useState<string[]>([])
  const [view, setView] = useState<Omit<LogicStep, 'say'>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(guided)
  const [state, setState] = useState<'asking' | 'helping' | 'done'>('asking')
  const [pointing, setPointing] = useState(false)
  const [cheer, setCheer] = useState('')
  /** Cambia para cortar una explicación en curso. */
  const turn = useRef(0)

  /** Dice y señala varios pasos seguidos. Devuelve false si se interrumpió. */
  const explain = async (steps: LogicStep[]) => {
    const mine = ++turn.current
    for (const { say, ...marks } of steps) {
      setView(marks)
      setMessage(say)
      // Sin voz, igual queda tiempo para mirar.
      await Promise.all([kit.say(say), wait(1400)])
      if (turn.current !== mine || !kit.alive.current) return false
    }
    return true
  }

  useEffect(() => {
    void (async () => {
      const mine = ++turn.current
      if (intro) await kit.say(intro)
      if (turn.current !== mine) return
      await kit.say(ex.prompt.speech ?? ex.prompt.text)
      if (turn.current !== mine) return
      if (!guided) return
      await wait(300)
      if (turn.current !== mine || !(await explain(ex.steps.slice(0, -1)))) return
      setView({})
      setMessage(null)
      setPointing(true)
      void kit.say('Ahora vos. Tocá donde está la manito.')
    })()
    return () => {
      turn.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const change = (next: string[], say?: string) => {
    if (state !== 'asking') return
    turn.current++
    setView({})
    setMessage(null)
    if (guided) setPointing(true)
    setSel(next)
    if (say) void kit.say(say)
  }

  const finish = (withHelp: boolean, text: string) => {
    setState('done')
    setPointing(false)
    setView({})
    const c = withHelp ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    setMessage(ex.success)
    onAnswered(!withHelp)
    void kit.say(`${c} ${text}`)
  }

  const help = async () => {
    setState('helping')
    setAssisted(true)
    setPointing(false)
    setTried([])
    setSel(emptySel(ex))
    if (!(await explain(ex.steps.slice(0, -1)))) return
    setSel(solvedSel(ex))
    if (!(await explain(ex.steps.slice(-1)))) return
    finish(true, '')
  }

  const value = valueOf(ex, sel)
  const submit = () => {
    if (state !== 'asking' || !value) return
    turn.current++
    const correct = value === answerOf(ex)
    if (!practice) {
      setState('done')
      onAnswered(correct)
      return
    }
    if (correct) return finish(assisted, ex.success)
    setAssisted(true)
    setMistakes(mistakes + 1)
    if (mistakes >= 1) return void help()
    const h = hintFor(ex, value)
    if (ex.kind !== 'order') setSel([])
    if (ex.kind !== 'order' && ex.kind !== 'mystery') setTried([value])
    void explain([{ ...h, say: `${phrase('almost')} ${h.say}` }])
  }

  const target = pointing ? nextTap(ex, sel) : undefined
  let footer: ReactNode
  if (practice && state === 'done')
    footer = (
      <>
        <Celebration message={cheer} />
        <div className="w-full max-w-2xl">
          <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext?.(assisted)} />
        </div>
      </>
    )
  else
    footer = (
      <div className="flex items-center gap-5">
        {practice && (
          <button onClick={() => void help()} disabled={state !== 'asking'} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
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
          animate={value && state === 'asking' ? { scale: [1, 1.07, 1], transition: { repeat: Infinity, duration: 1.2 } } : { scale: 1 }}
          onClick={submit}
          disabled={!value || state !== 'asking'}
          className="btn-3d relative h-20 rounded-2xl bg-forest px-12 text-3xl font-black text-white disabled:opacity-35"
        >
          ¡Listo! ✓{target === 'ready' && <Finger />}
        </motion.button>
      </div>
    )

  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col gap-3 p-5">
        <div className="flex min-h-16 items-center gap-3">
          <SpeakButton text={message ?? ex.prompt} />
          <p className="text-3xl font-black leading-tight text-ink">{message ?? ex.prompt.text}</p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <LogicScene
            ex={ex}
            sel={sel}
            tried={tried}
            hi={view.hi ?? []}
            out={view.out ?? []}
            target={target}
            locked={state !== 'asking'}
            solved={practice && state === 'done'}
            onChange={change}
            onSay={(t) => {
              if (state === 'helping') return
              turn.current++
              void kit.say(t)
            }}
          />
        </div>
        <div className="flex h-36 shrink-0 flex-col items-center justify-center gap-3">{footer}</div>
      </section>
    </div>
  )
}
