import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useProfiles } from '../app/profiles'
import { useServices } from '../app/services'
import { useSpeak } from '../app/useSpeak'
import type { ConceptQuestion } from '../core/subjects/types'
import { phrase } from '../services/voice/phrases'
import { AutoAdvanceBar } from './AutoAdvanceBar'
import { Bilingual } from './Bilingual'
import { SpeakButton } from './SpeakButton'

interface Props {
  question: ConceptQuestion
  /** Con ayuda: explica al errar. Sin ayuda (prueba): solo avisa la respuesta. */
  mode: 'mission' | 'test'
  /** Apenas se resuelve, para guardar el intento. */
  onAnswered(independent: boolean): void
  /** Al tocar o esperar para seguir. Solo en modo misión. */
  onNext?(): void
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Pregunta de comprensión: se escucha la pregunta y cada opción, y se responde tocando. */
export function ConceptCard({ question, mode, onAnswered, onNext }: Props) {
  const { speak } = useSpeak()
  const { voice } = useServices()
  const { current } = useProfiles()
  const [options] = useState(() => shuffle(question.options))
  const [reading, setReading] = useState<string | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [state, setState] = useState<'asking' | 'right' | 'explained'>('asking')
  const [message, setMessage] = useState('')
  const [spoken, setSpoken] = useState(false)
  /** Cambia para cortar una lectura en curso. */
  const turn = useRef(0)

  const readAll = async () => {
    const mine = ++turn.current
    const steps: [string | null, string][] = [[null, question.question], ...options.map((o): [string, string] => [o.id, `${o.label}.`])]
    for (const [id, text] of steps) {
      if (turn.current !== mine) return
      setReading(id)
      await speak(text)
    }
    if (turn.current === mine) setReading(null)
  }

  useEffect(() => {
    void readAll()
    return () => {
      turn.current++
      voice.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resolve = async (independent: boolean, opener: string) => {
    const mine = ++turn.current
    setReading(null)
    setState(independent ? 'right' : 'explained')
    const text = `${opener} ${question.why}`
    setMessage(text)
    onAnswered(independent)
    await speak(text)
    if (turn.current === mine) setSpoken(true)
  }

  const pick = (id: string) => {
    if (state !== 'asking' || picked) return
    setPicked(id)
    const correct = id === question.correctOptionId
    if (mode === 'test') {
      turn.current++
      onAnswered(correct)
    } else if (correct) void resolve(true, phrase('great', { name: current?.displayName }))
    else void resolve(false, 'Pensemos juntas.')
  }

  const solved = state !== 'asking'
  const Visual = question.Visual

  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col gap-4 p-6">
        <div className="flex items-center gap-4">
          {solved ? (
            <SpeakButton text={message} />
          ) : (
            <button type="button" aria-label="Escuchar" onClick={() => void readAll()} className="btn-3d flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sun text-3xl active:scale-95">
              🔊
            </button>
          )}
          <p className="text-3xl font-black leading-tight text-ink">
            <Bilingual>{question.question}</Bilingual>
          </p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">{Visual ? <Visual solved={solved} /> : <span className="text-8xl">🤔</span>}</div>
        <div className="grid grid-cols-3 gap-4">
          {options.map((o) => {
            const isRight = solved && o.id === question.correctOptionId
            const dim = solved && !isRight
            return (
              <motion.button
                key={o.id}
                type="button"
                animate={{ scale: reading === o.id || isRight ? 1.04 : 1, opacity: dim ? 0.45 : 1 }}
                onClick={() => pick(o.id)}
                disabled={solved || picked !== null}
                className={`flex min-h-28 items-center justify-center gap-3 rounded-3xl border-4 px-4 py-3 text-2xl font-black leading-tight text-ink ${
                  isRight ? 'border-forest bg-[#e3f0d8]' : reading === o.id ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-paper'
                }`}
              >
                {isRight && <span aria-hidden>✓</span>}
                <span>
                  <Bilingual>{o.label}</Bilingual>
                </span>
              </motion.button>
            )
          })}
        </div>
        {mode === 'mission' && (
          <div className="flex min-h-32 flex-col items-center justify-center gap-3">
            {!solved && (
              <button onClick={() => void resolve(false, 'Pensemos juntas.')} className="card-paper h-16 px-6 text-xl font-extrabold text-ink">
                💡 Ayuda
              </button>
            )}
            {solved && <p className="text-center text-2xl font-extrabold leading-snug text-forest"><Bilingual>{message}</Bilingual></p>}
            {state === 'right' && spoken && (
              <div className="w-full max-w-2xl">
                <AutoAdvanceBar durationMs={current?.preferences.autoAdvanceMs ?? 3500} onAdvance={() => onNext?.()} />
              </div>
            )}
            {state === 'explained' && (
              <button onClick={onNext} className="btn-3d h-16 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
                ¡Entendido! ▶
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
