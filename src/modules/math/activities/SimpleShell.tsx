import { useEffect, useState, type ReactNode } from 'react'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { AnswerDisplay, NumericKeypad } from '../../../ui/NumericKeypad'
import { SpeakButton } from '../../../ui/SpeakButton'
import { phrase } from '../../../services/voice/phrases'
import type { MathExercise } from '../engine'
import type { useActivityKit } from './useActivityKit'

interface Props {
  ex: MathExercise & { answer: number }
  intro: string | null
  kit: ReturnType<typeof useActivityKit>
  /** Primer ejercicio, resuelto juntas: cuenta como hecho con ayuda. */
  guided?: boolean
  /** Frase extra después de la consigna. */
  extraSpeech?: string
  /** Pista tras un error (sin "Casi.": la app agrega un comienzo variado). */
  hint: string
  /** Lo que se dice al acertar (sin "¡Sí!": la app agrega un festejo variado). */
  successText: string
  /** Animación de ayuda propia de la actividad. Debe dejar a la vista la respuesta. */
  demonstrate(): Promise<void>
  onNext(assisted: boolean): void
  /** Al resolverse, para mostrar el resultado en el dibujo. */
  onSolved?(): void
  children: ReactNode
}

/** Marco común de las actividades de respuesta única: consigna, visual, teclado, ayuda y festejo. */
export function SimpleShell({ ex, intro, kit, guided = false, extraSpeech, hint, successText, demonstrate, onNext, onSolved, children }: Props) {
  const [typed, setTyped] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(guided)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(ex.prompt.text)
  const [cheer, setCheer] = useState('')

  useEffect(() => {
    void (async () => {
      if (intro) await kit.say(intro)
      await kit.say(ex.prompt.speech ?? ex.prompt.text)
      if (extraSpeech) await kit.say(extraSpeech)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finish = async (wasAssisted: boolean) => {
    setDone(true)
    onSolved?.()
    void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: wasAssisted ? 'assisted' : 'independent-correct', hintsUsed: wasAssisted ? 1 : 0 })
    const c = wasAssisted ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    await kit.say(`${c} ${successText}`)
  }

  const help = async () => {
    setBusy(true)
    setAssisted(true)
    setTyped('')
    await demonstrate()
    if (!kit.alive.current) return
    setTyped(String(ex.answer))
    setMessage(successText)
    setBusy(false)
    await finish(true)
  }

  const submit = async () => {
    if (Number(typed) === ex.answer) return finish(assisted)
    setTyped('')
    const m = mistakes + 1
    setMistakes(m)
    setAssisted(true)
    if (m >= 2) return help()
    const h = `${phrase('almost')} ${hint}`
    setMessage(h)
    await kit.say(h)
  }

  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <SpeakButton text={message} />
          <p className="text-3xl font-black text-ink">{message}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">{children}</div>
        <div className="flex min-h-24 flex-col items-center justify-center gap-3">
          {done ? (
            <>
              <Celebration message={cheer} />
              <div className="w-full max-w-2xl">
                <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
              </div>
            </>
          ) : (
            <button onClick={() => void help()} disabled={busy} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
              💡 Ayuda
            </button>
          )}
        </div>
      </section>
      <aside className="flex w-[260px] flex-col items-center justify-center gap-5">
        <AnswerDisplay value={typed} />
        <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => void submit()} maxLength={2} disabled={done || busy} />
      </aside>
    </div>
  )
}
