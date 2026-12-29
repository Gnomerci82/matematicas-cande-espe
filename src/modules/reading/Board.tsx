import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { useSubjectKit } from '../../app/useSubjectKit'
import { phrase } from '../../services/voice/phrases'
import { AutoAdvanceBar } from '../../ui/AutoAdvanceBar'
import { Celebration } from '../../ui/Celebration'
import { SpeakButton } from '../../ui/SpeakButton'
import { emptySel, hintFor, isReady, isRight, nextTap } from './engine/generate'
import type { ReadingExercise, ReadingStep } from './engine/types'
import { Finger } from './pictures'
import { ReadingScene } from './scenes'

interface Props {
  ex: ReadingExercise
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
/** Marco común de los juegos de Lectura: se marca la respuesta, se puede cambiar, y se confirma con "¡Listo!". */
export function ReadingBoard({ ex, kit, mode, intro, guided = false, onAnswered, onNext }: Props) {
  const practice = mode === 'practice'
  const [sel, setSel] = useState<string[]>(() => emptySel(ex))
  /** Opciones ya probadas que no eran. */
  const [tried, setTried] = useState<string[]>([])
  const [view, setView] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(guided)
  const [state, setState] = useState<'asking' | 'helping' | 'done'>('asking')
  const [pointing, setPointing] = useState(false)
  const [cheer, setCheer] = useState('')
  /** Cambia para cortar una explicación en curso. */
  const turn = useRef(0)

  /** Dice y señala varios pasos seguidos. Devuelve false si se interrumpió. */
  const explain = async (steps: ReadingStep[]) => {
    const mine = ++turn.current
    for (const { say, hi, sel: placed } of steps) {
      setView(hi ?? [])
      if (placed) setSel(placed)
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
      setSel(emptySel(ex))
      setView([])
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
    setView([])
    setMessage(null)
    if (guided) setPointing(true)
    setSel(next)
    if (say) void kit.say(say)
  }

  const finish = (withHelp: boolean, text: string) => {
    setState('done')
    setPointing(false)
    setView([])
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
    if (ex.kind === 'choice') setSel([ex.answerId])
    if (!(await explain(ex.steps.slice(-1)))) return
    finish(true, '')
  }

  const ready = isReady(ex, sel)
  const submit = () => {
    if (state !== 'asking' || !ready) return
    turn.current++
    const correct = isRight(ex, sel)
    if (!practice) {
      setState('done')
      onAnswered(correct)
      return
    }
    if (correct) return finish(assisted, ex.success)
    setAssisted(true)
    setMistakes(mistakes + 1)
    if (mistakes >= 1) return void help()
    const h = hintFor(ex, sel)
    if (ex.kind === 'choice') {
      setSel([])
      setTried(sel)
    }
    void explain([{ ...h, say: `${phrase('almost')} ${h.say}` }])
  }

  /** Escuchar el cuento no es ayuda: lo que se practica acá es entenderlo. */
  const listen = async () => {
    if (state !== 'asking' || ex.stimulus.kind !== 'story') return
    setPointing(false)
    const lines = ex.stimulus.lines.map((say, i) => ({ say, hi: [`line${i}`] }))
    if (!(await explain([...lines, { say: ex.prompt.text }]))) return
    setMessage(null)
    if (guided) setPointing(true)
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
          animate={ready && state === 'asking' ? { scale: [1, 1.07, 1], transition: { repeat: Infinity, duration: 1.2 } } : { scale: 1 }}
          onClick={submit}
          disabled={!ready || state !== 'asking'}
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
          <ReadingScene
            ex={ex}
            sel={sel}
            tried={tried}
            hi={view}
            target={target}
            locked={state !== 'asking'}
            solved={practice && state === 'done'}
            onChange={change}
            onSay={(t) => {
              if (state === 'helping') return
              turn.current++
              void kit.say(t)
            }}
            onListen={() => void listen()}
          />
        </div>
        <div className="flex h-36 shrink-0 flex-col items-center justify-center gap-3">{footer}</div>
      </section>
    </div>
  )
}
