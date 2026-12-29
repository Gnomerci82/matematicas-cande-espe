import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useProfiles } from '../../../app/profiles'
import type { ActivityProps, PracticeExerciseProps, SkipExerciseProps } from '../../../core/subjects/types'
import { phrase } from '../../../services/voice/phrases'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { AnswerDisplay, NumericKeypad } from '../../../ui/NumericKeypad'
import { useSpeak } from '../../../app/useSpeak'
import { newSeed, useActivityKit, wait } from '../activities/useActivityKit'
import { tierInMission } from '../engine'
import { generateMeasure, generateMeasureIsomorph, HALF_DAY, timeName, type MeasureExercise, type MeasureStage } from './engine'
import { ItemPic } from './ItemPic'
import { Clock, MeasurePictureView } from './pictures'

type Kit = ReturnType<typeof useActivityKit>

/* ---------- partes comunes ---------- */

/** Lee la consigna y, si hay para elegir, cada opción mientras la marca. */
function useReader(ex: MeasureExercise, say: (t: string) => Promise<void>) {
  const [reading, setReading] = useState<string | null>(null)
  const turn = useRef(0)
  const stop = () => {
    turn.current++
    setReading(null)
  }
  const read = async (before: (string | null | undefined)[] = [], after?: string) => {
    const mine = ++turn.current
    const options = ex.answer.type === 'option' ? ex.answer.options : []
    const lines: [string | null, string][] = [
      ...before.filter((t): t is string => !!t).map((t): [null, string] => [null, t]),
      [null, ex.prompt.speech ?? ex.prompt.text],
      ...options.map((o): [string, string] => [o.id, `${o.label}.`]),
      ...(after ? [[null, after] as [null, string]] : []),
    ]
    for (const [id, text] of lines) {
      if (turn.current !== mine) return
      setReading(id)
      await say(text)
    }
    if (turn.current === mine) setReading(null)
  }
  useEffect(() => () => void turn.current++, [])
  return { reading, read, stop }
}

function Layout({ message, onListen, aside, children, footer }: { message: string; onListen(): void; aside?: ReactNode; children: ReactNode; footer: ReactNode }) {
  return (
    <div className={`grid h-full gap-5 px-6 pb-5 ${aside ? 'grid-cols-[1fr_auto]' : ''}`}>
      <section className="card-paper flex min-w-0 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Escuchar" onClick={onListen} className="btn-3d flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sun text-3xl active:scale-95">
            🔊
          </button>
          <p className="text-3xl font-black leading-tight text-ink">{message}</p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">{children}</div>
        <div className="flex min-h-20 flex-col items-center justify-center gap-3">{footer}</div>
      </section>
      {aside && <aside className="flex w-[260px] flex-col items-center justify-center gap-5">{aside}</aside>}
    </div>
  )
}

function Options({ ex, reading, wrong, solved, disabled, onPick }: { ex: MeasureExercise; reading: string | null; wrong: string[]; solved: boolean; disabled: boolean; onPick(id: string): void }) {
  if (ex.answer.type !== 'option') return null
  const { options, correct } = ex.answer
  return (
    <div className="grid w-full max-w-[1000px] grid-cols-3 gap-4">
      {options.map((o) => {
        const right = solved && o.id === correct
        const out = wrong.includes(o.id) || (solved && !right)
        return (
          <motion.button
            key={o.id}
            type="button"
            onClick={() => onPick(o.id)}
            disabled={disabled || out}
            animate={{ scale: reading === o.id || right ? 1.04 : 1, opacity: out ? 0.4 : 1 }}
            className={`flex min-h-24 flex-col items-center justify-center gap-3 rounded-3xl border-4 px-4 py-3 text-center text-2xl font-black leading-tight text-ink ${
              right ? 'border-forest bg-[#e3f0d8]' : reading === o.id ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-paper'
            }`}
          >
            {o.pic && <ItemPic pic={o.pic} size={150} />}
            <span>
              {right && '✓ '}
              {o.label}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

/** Botones que mueven las agujas. */
function ClockControls({ ex, time, onTime, onSubmit, disabled }: { ex: MeasureExercise; time: number; onTime(t: number, moved: string): void; onSubmit(): void; disabled: boolean }) {
  if (ex.answer.type !== 'clock') return null
  const { minuteStep } = ex.answer
  const btn = 'btn-3d h-20 w-full rounded-2xl bg-paper px-3 text-2xl font-black text-ink disabled:opacity-40'
  const moveMinutes = () => {
    // Al completar la vuelta, la aguja larga sigue girando y la hora avanza: como en un reloj de verdad.
    const t = time + minuteStep
    onTime(t, timeName(t))
  }
  return (
    <>
      <p className="text-center text-xl font-extrabold text-ink/70">Mové las agujas</p>
      <button type="button" disabled={disabled} onClick={() => onTime(time + 60, timeName(time + 60))} className={`${btn} !text-[#b86f49]`}>
        1 hora más ↻
      </button>
      <button type="button" disabled={disabled} onClick={() => onTime(time - 60, timeName(time - 60 + HALF_DAY * 100))} className={`${btn} !text-[#b86f49]`}>
        1 hora menos ↺
      </button>
      {minuteStep > 0 && (
        <button type="button" disabled={disabled} onClick={moveMinutes} className={`${btn} !text-[#44808d]`}>
          {minuteStep === 30 ? 'Media hora más ↻' : 'Un cuarto más ↻'}
        </button>
      )}
      <button type="button" disabled={disabled} onClick={onSubmit} className="btn-3d mt-2 h-20 w-full rounded-2xl bg-forest text-3xl font-black text-white disabled:opacity-40">
        ✓ Listo
      </button>
    </>
  )
}

const sameTime = (a: number, b: number) => (((a - b) % HALF_DAY) + HALF_DAY) % HALF_DAY === 0

/** Revisa la respuesta, sea un número, una opción o la hora del reloj. */
export function checkMeasure(ex: MeasureExercise, given: string | number): boolean {
  if (ex.answer.type === 'number') return Number(given) === ex.answer.value
  if (ex.answer.type === 'option') return given === ex.answer.correct
  return sameTime(Number(given), ex.answer.target)
}

/* ---------- nivel: se mide tocando ---------- */

export function MeasureActivity({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useActivityKit(stage)
  const id = stage.id as MeasureStage
  const tier = kit.easier ? 0 : tierInMission(kit.solved)
  const [turn, setTurn] = useState(() => (guideFirst ? 0 : Math.floor(Math.random() * 6)))
  const [ex, setEx] = useState(() => generateMeasure(id, newSeed(), { age: kit.age }, tier, turn))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas!' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    setGuided(false)
    if (assisted) {
      setEx(generateMeasureIsomorph(ex, newSeed(), { age: kit.age }, tier))
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
      return
    }
    setIntro(null)
    setTurn(turn + 1)
    let fresh = ex
    for (let i = 0; i < 20 && fresh.solution === ex.solution; i++) fresh = generateMeasure(id, newSeed(), { age: kit.age }, tier, turn + 1)
    setEx(fresh)
  }
  return <MeasureBoard key={ex.id} ex={ex} intro={intro} guided={guided} kit={kit} onNext={next} />
}

interface BoardProps {
  ex: MeasureExercise
  intro: string | null
  guided: boolean
  /** Viene de pedir ayuda: si no hay nada para tocar, se explica directamente. */
  explain?: boolean
  kit: Kit
  onNext(assisted: boolean): void
}

export function MeasureBoard({ ex, intro, guided, explain, kit, onNext }: BoardProps) {
  const { answer, steps } = ex
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState('')
  const [time, setTime] = useState(answer.type === 'clock' ? answer.start : 0)
  const [wrong, setWrong] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(guided)
  const [state, setState] = useState<'asking' | 'showing' | 'done'>('asking')
  const [message, setMessage] = useState<string | null>(null)
  const [cheer, setCheer] = useState('')
  const { reading, read, stop } = useReader(ex, kit.say)
  const asking = state === 'asking'
  /** Con la balanza todavía torcida no hay nada para contestar. */
  const weighing = ex.picture.type === 'balance' && step < ex.picture.kilos

  const howTo = steps ? `Tocá el botón «${steps.button}» y contamos.` : answer.type === 'clock' ? 'Mové las agujas con los botones y después tocá Listo.' : guided ? 'Tocá la respuesta.' : undefined

  const finish = async (wasAssisted: boolean) => {
    stop()
    setState('done')
    void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: wasAssisted ? 'assisted' : 'independent-correct', hintsUsed: wasAssisted ? 1 : 0 })
    const c = wasAssisted ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    setMessage(ex.why)
    await kit.say(`${c} ${ex.why}`)
  }

  const oneStep = () => {
    if (!steps || step >= steps.count) return
    stop()
    const n = step + 1
    setStep(n)
    const last = n === steps.count
    void kit.say(`${steps.say[n - 1]}${last && !/[.!]$/.test(steps.say[n - 1]) ? '.' : ''}${last ? ' Ahora escribí el número.' : ''}`)
  }

  const demonstrate = async () => {
    stop()
    setState('showing')
    setAssisted(true)
    setTyped('')
    if (steps) {
      setStep(0)
      await kit.say('Contemos juntas.')
      for (let i = 1; i <= steps.count; i++) {
        if (!kit.alive.current) return
        setStep(i)
        await kit.say(steps.say[i - 1])
        await wait(200)
      }
    } else {
      setMessage(ex.hint)
      await kit.say(ex.hint)
    }
    if (!kit.alive.current) return
    if (answer.type === 'number') setTyped(String(answer.value))
    if (answer.type === 'clock') {
      setTime(answer.target)
      await wait(700)
    }
    if (kit.alive.current) await finish(true)
  }

  useEffect(() => {
    if (explain && !steps) void demonstrate()
    else void read([intro], howTo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = (given: string | number) => {
    if (!asking) return
    stop()
    if (checkMeasure(ex, given)) return void finish(assisted)
    setTyped('')
    setAssisted(true)
    if (answer.type === 'option') setWrong([...wrong, String(given)])
    if (mistakes >= 1) return void demonstrate()
    setMistakes(mistakes + 1)
    const h = `${phrase('almost')} ${ex.hint}`
    setMessage(h)
    void kit.say(h)
  }

  const canStep = asking && !!steps && step < steps.count
  return (
    <Layout
      message={message ?? ex.prompt.text}
      onListen={() => (message ? void kit.say(message) : void read([], howTo))}
      aside={
        answer.type === 'number' ? (
          <>
            <AnswerDisplay value={typed} />
            <span className="-mt-3 text-2xl font-extrabold text-ink/70">{answer.unit}</span>
            <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => submit(typed)} maxLength={2} disabled={!asking || weighing} />
          </>
        ) : answer.type === 'clock' ? (
          <ClockControls
            ex={ex}
            time={time}
            disabled={!asking}
            onTime={(t, name) => {
              stop()
              setTime(t)
              void kit.say(name)
            }}
            onSubmit={() => submit(time)}
          />
        ) : undefined
      }
      footer={
        state === 'done' ? (
          <>
            <Celebration message={cheer} />
            <div className="w-full max-w-2xl">
              <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
            </div>
          </>
        ) : (
          <button onClick={() => void demonstrate()} disabled={!asking} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
            💡 Ayuda
          </button>
        )
      }
    >
      {answer.type === 'clock' ? <Clock time={time} size={360} /> : <MeasurePictureView picture={ex.picture} step={steps ? step : undefined} />}
      <Options ex={ex} reading={reading} wrong={wrong} solved={state === 'done'} disabled={!asking} onPick={submit} />
      {canStep && (
        <div className="relative">
          <button type="button" onClick={oneStep} className={`btn-3d h-16 rounded-2xl bg-forest px-8 text-2xl font-black text-white ${step === 0 ? 'tap-me' : ''}`}>
            {steps.button}
            {step > 0 && <span className="ml-3 rounded-full bg-white/25 px-3">{steps.say[step - 1]}</span>}
          </button>
          {step === 0 && (
            <span aria-hidden className="tap-finger pointer-events-none absolute -bottom-8 left-1/2 text-4xl">
              👆
            </span>
          )}
        </div>
      )}
    </Layout>
  )
}

/* ---------- cuaderno: Ejercicios, Prueba y "¡Ya sé esto!" ---------- */

interface SheetProps {
  ex: MeasureExercise
  mode: 'workout' | 'exam' | 'skip'
  onAnswered(correct: boolean): void
  onNext?(): void
  /** Ver el ejercicio con los objetos para tocar. */
  onHelp?(): void
  kit: Pick<Kit, 'say' | 'name' | 'autoAdvanceMs'>
}

function MeasureSheet({ ex, mode, onAnswered, onNext, onHelp, kit }: SheetProps) {
  const { answer } = ex
  const [typed, setTyped] = useState('')
  const [time, setTime] = useState(answer.type === 'clock' ? answer.start : 0)
  const [wrong, setWrong] = useState<string[]>([])
  const [hinted, setHinted] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [cheer, setCheer] = useState('')
  const { reading, read, stop } = useReader(ex, kit.say)

  useEffect(() => {
    void read()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = (given: string | number) => {
    if (done) return
    stop()
    const correct = checkMeasure(ex, given)
    if (mode !== 'workout') {
      setDone(true)
      onAnswered(correct)
      return
    }
    if (correct) {
      const c = phrase('great', { name: kit.name })
      setCheer(c)
      setMessage(ex.why)
      setDone(true)
      onAnswered(!hinted)
      void kit.say(`${c} ${ex.why}`)
      return
    }
    if (hinted) return onHelp?.()
    setHinted(true)
    setTyped('')
    if (answer.type === 'option') setWrong([String(given)])
    const h = `${phrase('almost')} ${ex.hint}`
    setMessage(h)
    void kit.say(h)
  }

  return (
    <Layout
      message={message ? (done ? message : `💡 ${message}`) : ex.prompt.text}
      onListen={() => (message ? void kit.say(message) : void read())}
      aside={
        answer.type === 'number' ? (
          <>
            <AnswerDisplay value={typed} />
            <span className="-mt-3 text-2xl font-extrabold text-ink/70">{answer.unit}</span>
            <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => submit(typed)} maxLength={2} disabled={done} />
          </>
        ) : answer.type === 'clock' ? (
          // Sin decir la hora en voz alta: acá hay que mirar las agujas.
          <ClockControls ex={ex} time={time} disabled={done} onTime={setTime} onSubmit={() => submit(time)} />
        ) : undefined
      }
      footer={
        mode === 'skip' ? null : mode === 'exam' ? (
          <button
            onClick={() => {
              stop()
              setDone(true)
              onAnswered(false)
            }}
            disabled={done}
            className="card-paper h-16 px-6 text-xl font-extrabold text-ink"
          >
            🤔 Todavía no lo sé
          </button>
        ) : done ? (
          <>
            <Celebration message={cheer} />
            <div className="w-full max-w-2xl">
              <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext?.()} />
            </div>
          </>
        ) : (
          <button
            onClick={() => {
              stop()
              onHelp?.()
            }}
            className="card-paper h-16 px-6 text-xl font-extrabold text-ink"
          >
            💡 Ayuda
          </button>
        )
      }
    >
      {answer.type === 'clock' ? <Clock time={time} size={360} /> : <MeasurePictureView picture={ex.picture} />}
      <Options ex={ex} reading={reading} wrong={wrong} solved={done && mode === 'workout'} disabled={done} onPick={submit} />
    </Layout>
  )
}

export function MeasurePracticeExercise({ stage, item, mode, onAnswered, onNext }: PracticeExerciseProps) {
  const ex = item.data as MeasureExercise
  const kit = useActivityKit(stage)
  const [help, setHelp] = useState(false)
  if (help)
    return (
      <MeasureBoard
        ex={ex}
        intro="Veámosla juntas, paso a paso."
        guided
        explain
        // Los ejercicios no cambian las estrellas del nivel: se anotan en su propia cuenta.
        kit={{ ...kit, record: async () => {} }}
        onNext={() => {
          onAnswered(false)
          onNext?.()
        }}
      />
    )
  return <MeasureSheet ex={ex} mode={mode} onAnswered={onAnswered} onNext={onNext} onHelp={() => setHelp(true)} kit={kit} />
}

export function MeasureSkipExercise({ stageId, index, onAnswer }: SkipExerciseProps) {
  const { current } = useProfiles()
  const { speak, autoSpeak } = useSpeak()
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])
  const [ex] = useState(() => generateMeasure(stageId as MeasureStage, newSeed(), { age: current?.age ?? 7 }, index + 1, Math.floor(Math.random() * 6)))
  const say = async (t: string) => {
    if (alive.current && autoSpeak) await speak(t)
  }
  return <MeasureSheet ex={ex} mode="skip" onAnswered={onAnswer} kit={{ say, name: '', autoAdvanceMs: 0 }} />
}
