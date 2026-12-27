import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { NumericKeypad } from '../../../ui/NumericKeypad'
import { SpeakButton } from '../../../ui/SpeakButton'
import { phrase } from '../../../services/voice/phrases'
import {
  checkColumn,
  generateAddition,
  generateAdditionIsomorph,
  PLACE_LABEL,
  PLACE_NAME,
  PLACES,
  type Place,
  tierFromIndependent,
  type VerticalAdditionExercise,
} from '../engine'
import { AnimatedBlock, type Owner } from '../manipulatives/Blocks'
import { COLORS, MiniEquation, StepTracker } from './columnsUi'
import { NUMBER_WORDS, newSeed, useActivityKit, wait } from './useActivityKit'

interface BlockState {
  id: string
  /** Bandeja (columna) donde está dibujado. */
  tray: Place
  /** Forma del bloque: cubito, barra o placa. */
  shape: Place
  owner: Owner
  leaving?: boolean
}

type Phase = 'group' | 'enter' | 'busy' | 'done'

const PLACE_TITLE: Record<Place, string> = { units: 'Unidades', tens: 'Decenas', hundreds: 'Centenas' }
const NEXT_ONE: Record<Place, string> = { units: 'una barra', tens: 'una placa', hundreds: '' }

function initialBlocks(ex: VerticalAdditionExercise): BlockState[] {
  const blocks: BlockState[] = []
  ex.columns.forEach((col) => {
    col.digits.forEach((n, owner) => {
      for (let i = 0; i < n; i++) blocks.push({ id: `${ex.id}-${col.place}-${owner}-${i}`, tray: col.place, shape: col.place, owner: owner as Owner })
    })
  })
  return blocks
}

export function VerticalAddition({ stage }: ActivityProps) {
  const mode = stage.id === 'add-vertical-carry' ? 'carry' : 'none'
  const kit = useActivityKit()
  const tier = () => tierFromIndependent(kit.independentCount(stage.id))
  const [exercise, setExercise] = useState<VerticalAdditionExercise>(() => generateAddition(newSeed(), { age: kit.age }, mode, tier()))
  const [intro, setIntro] = useState<string | null>('¡Hagamos la primera juntas! Te voy diciendo cada paso.')
  const [guided, setGuided] = useState(true)

  const next = (assisted: boolean) => {
    setGuided(false)
    if (assisted) {
      setExercise(generateAdditionIsomorph(exercise, newSeed(), { age: kit.age }))
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
    } else {
      // +1 porque el acierto recién guardado todavía no se ve en el perfil de este render.
      setExercise(generateAddition(newSeed(), { age: kit.age }, mode, tierFromIndependent(kit.independentCount(stage.id) + 1)))
      setIntro(null)
    }
  }

  return <AdditionBoard key={exercise.id} exercise={exercise} intro={intro} guided={guided} onNext={next} kit={kit} />
}

function AdditionBoard({
  exercise: ex,
  intro,
  guided,
  onNext,
  kit,
}: {
  exercise: VerticalAdditionExercise
  intro: string | null
  guided: boolean
  onNext(assisted: boolean): void
  kit: ReturnType<typeof useActivityKit>
}) {
  const [blocks, setBlocks] = useState<BlockState[]>(() => initialBlocks(ex))
  const [colIdx, setColIdx] = useState(0)
  const [grouped, setGrouped] = useState<boolean[]>(() => ex.columns.map(() => false))
  const [carried, setCarried] = useState<boolean[]>(() => ex.columns.map(() => false))
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => ex.columns.map(() => undefined))
  const [typed, setTyped] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [cheer, setCheer] = useState('')
  const [assisted, setAssisted] = useState(guided)
  const [message, setMessage] = useState<string>('')
  const [counting, setCounting] = useState<{ ids: string[]; upTo: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const introDone = useRef(false)

  const col = ex.columns[colIdx]
  const needsGroup = col && col.regroup === 'carry' && !grouped[colIdx]
  const phase: Phase = colIdx >= ex.columns.length ? 'done' : busy ? 'busy' : needsGroup ? 'group' : 'enter'
  const names = col ? PLACE_NAME[col.place] : PLACE_NAME.units
  const inTray = (p: Place) => blocks.filter((b) => b.tray === p)

  const columnPrompt = useMemo(() => {
    if (!col) return ''
    const count = inTray(col.place).filter((b) => !b.leaving).length
    const [d0, d1] = col.digits
    const sum = col.carryIn ? `${d0} + ${d1} + 1` : `${d0} + ${d1}`
    if (guided) {
      if (col.regroup === 'carry' && !grouped[colIdx])
        return `En las ${names.many} hay ${sum} = ${col.total} ${names.blocks}. ¡Son más de 9! Con 10 armamos ${NEXT_ONE[col.place]}. Tocá “Juntar 10”.`
      if (col.regroup === 'carry') return `Juntamos 10 y quedaron ${col.result} ${col.result === 1 ? names.block : names.blocks}. Escribí ${col.result} en las ${names.many}.`
      const extra = col.carryIn ? `, más 1 que nos llevamos,` : ''
      return `En las ${names.many}: ${d0} + ${d1}${extra} son ${col.total}. Escribí ${col.total}.`
    }
    if (col.regroup === 'carry' && !grouped[colIdx])
      return `¡Hay ${count} ${names.blocks}! Con 10 ${names.blocks} armamos ${NEXT_ONE[col.place]}. Tocá “Juntar 10”.`
    const extra = col.carryIn ? ' ¡Contá también la que llevamos!' : ''
    return `¿Cuántas ${names.many} hay${col.regroup === 'carry' ? ' ahora' : ''}?${extra}`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colIdx, grouped, blocks.length])

  const trackerSteps = ex.columns.flatMap((c) => [
    ...(c.regroup === 'carry' ? [{ label: `Juntar 10 ${PLACE_NAME[c.place].blocks}` }] : []),
    { label: PLACE_TITLE[c.place] },
  ])
  const trackerCurrent =
    phase === 'done'
      ? trackerSteps.length
      : ex.columns.slice(0, colIdx).reduce((n, c) => n + (c.regroup === 'carry' ? 2 : 1), 0) + (col && col.regroup === 'carry' && grouped[colIdx] ? 1 : 0)

  const equation = col && phase !== 'done' && (
    <MiniEquation
      title={PLACE_TITLE[col.place]}
      parts={[
        { text: col.digits[0], color: COLORS.a },
        { text: '+' },
        { text: col.digits[1], color: COLORS.b },
        ...(col.carryIn ? [{ text: '+' }, { text: 1, color: COLORS.carry }] : []),
        { text: '=' },
        { text: guided || grouped[colIdx] ? col.total : '?' },
      ]}
      note={
        col.regroup === 'carry' && (guided || grouped[colIdx]) ? (
          <>
            → 1 {PLACE_NAME[PLACES[colIdx + 1]].one} y {guided || answers[colIdx] !== undefined ? col.result : '?'} {names.many}
          </>
        ) : undefined
      }
    />
  )

  // Lee la consigna de cada paso.
  useEffect(() => {
    if (phase === 'done' || busy) return
    setMessage(columnPrompt)
    void (async () => {
      if (!introDone.current) {
        introDone.current = true
        if (intro) await kit.say(intro)
        await kit.say(ex.prompt.speech ?? ex.prompt.text)
      }
      await kit.say(columnPrompt)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnPrompt])

  const groupTen = async () => {
    if (phase !== 'group') return
    setBusy(true)
    const p = col.place
    const nextPlace = PLACES[colIdx + 1]
    const ten = inTray(p).slice(0, 10).map((b) => b.id)
    const carryId = `${ex.id}-carry-${p}`
    // 1. Los 10 se marcan y se cuentan rápido.
    setCounting({ ids: ten, upTo: 10 })
    await wait(500)
    // 2. Se funden en una barra (o placa) en la misma columna.
    setBlocks((bs) => bs.map((b) => (ten.includes(b.id) ? { ...b, leaving: true } : b)))
    await wait(450)
    setCounting(null)
    setBlocks((bs) => [...bs.filter((b) => !ten.includes(b.id)), { id: carryId, tray: p, shape: nextPlace, owner: 'carry' }])
    await kit.say(p === 'units' ? '¡Diez cubitos forman una barra: una decena!' : '¡Diez barras forman una placa: una centena!')
    // 3. Viaja a la columna siguiente y aparece el +1 arriba.
    setBlocks((bs) => bs.map((b) => (b.id === carryId ? { ...b, tray: nextPlace } : b)))
    await wait(500)
    setCarried((c) => c.map((v, i) => (i === colIdx + 1 ? true : v)))
    await kit.say(`La llevamos a las ${PLACE_NAME[nextPlace].many}. Por eso anotamos un 1 arriba.`)
    setGrouped((g) => g.map((v, i) => (i === colIdx ? true : v)))
    setBusy(false)
  }

  const countAloud = async () => {
    const ids = inTray(col.place).map((b) => b.id)
    for (let i = 0; i < ids.length; i++) {
      if (!kit.alive.current) return
      setCounting({ ids, upTo: i + 1 })
      await kit.say(NUMBER_WORDS[i + 1] ?? String(i + 1))
    }
    await wait(300)
  }

  const finishColumn = (value: number) => {
    setAnswers((a) => a.map((v, i) => (i === colIdx ? value : v)))
    setTyped('')
    setMistakes(0)
    setCounting(null)
    setColIdx((i) => i + 1)
  }

  const demonstrate = async () => {
    setBusy(true)
    setAssisted(true)
    setMessage(`Contemos juntas las ${names.many}.`)
    await kit.say(`Contemos juntas las ${names.many}.`)
    await countAloud()
    await kit.say(`Son ${col.result}. ${phrase('writeDown')}`)
    setBusy(false)
    finishColumn(col.result)
  }

  const onHint = async () => {
    if (phase === 'group') {
      setAssisted(true)
      await groupTen()
    } else if (phase === 'enter') await demonstrate()
  }

  const submit = async () => {
    if (phase !== 'enter') return
    const value = Number(typed)
    const res = checkColumn(col, value)
    if (res.correct) {
      void kit.say(`${phrase('yes')} ${value}.`)
      finishColumn(value)
      return
    }
    setTyped('')
    const m = mistakes + 1
    setMistakes(m)
    if (m >= 2) {
      await demonstrate()
      return
    }
    const hint =
      res.error === 'forgot-carry'
        ? `${phrase('almost')} Mirá arriba: llevamos 1. Contalo también.`
        : res.error === 'wrote-total'
          ? `En cada columna va un solo número. Contá las ${names.many} que quedaron.`
          : `${phrase('almost')} Mirá los ${names.blocks} y contalos con calma.`
    setMessage(hint)
    await kit.say(hint)
  }

  // Al terminar: festejo y registro.
  useEffect(() => {
    if (phase !== 'done') return
    const c = assisted ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    void kit.say(`${c} ${ex.operands[0]} más ${ex.operands[1]} es ${ex.answer}.`)
    void kit.record({
      exerciseId: ex.id,
      stageId: ex.stageId,
      skillId: ex.skillId,
      conceptual: false,
      outcome: assisted ? 'assisted' : 'independent-correct',
      hintsUsed: assisted ? 1 : 0,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const visiblePlaces = [...ex.columns].reverse().map((c) => c.place)
  const currentPlace = col?.place

  return (
    <div className="grid h-full grid-cols-[1fr_auto_auto] gap-5 px-6 pb-5">
      {/* Mesa de bloques */}
      <section className="card-paper flex min-w-0 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <SpeakButton text={message || ex.prompt.text} />
          <p className="flex-1 text-2xl font-black leading-tight text-ink">{phase === 'done' ? '¡Terminamos la suma!' : message}</p>
        </div>
        <StepTracker steps={trackerSteps} current={trackerCurrent} />
        <LayoutGroup id={ex.id}>
          <div className="grid flex-1 gap-3" style={{ gridTemplateColumns: `repeat(${visiblePlaces.length}, minmax(0, 1fr))` }}>
            {visiblePlaces.map((p) => {
              const active = p === currentPlace && phase !== 'done'
              const list = inTray(p)
              return (
                <div
                  key={p}
                  onClick={() => active && phase === 'group' && void groupTen()}
                  className={`flex flex-col rounded-3xl border-4 p-3 transition-colors ${active ? 'border-peach bg-[#fff3e6]' : 'border-transparent bg-sage/70'}`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xl font-black text-ink">{PLACE_TITLE[p]}</span>
                    <span className="rounded-full bg-paper px-3 text-lg font-black text-ink">{PLACE_LABEL[p]}</span>
                  </div>
                  <div className={`mt-1 flex flex-1 flex-wrap content-start ${p === 'units' ? 'gap-1.5' : 'gap-2'}`}>
                    <AnimatePresence>
                      {list.map((b) => {
                        const ci = counting?.ids.indexOf(b.id) ?? -1
                        const shown = ci >= 0 && ci < (counting?.upTo ?? 0)
                        return <AnimatedBlock key={b.id} id={b.id} place={b.shape} owner={b.owner} leaving={b.leaving} highlight={shown} label={shown ? ci + 1 : undefined} big={ex.digits === 2} />
                      })}
                    </AnimatePresence>
                  </div>
                  {active && phase === 'group' && (
                    <motion.button
                      animate={{ scale: [1, 1.06, 1] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        void groupTen()
                      }}
                      className="btn-3d mt-2 h-16 rounded-2xl bg-forest text-xl font-black text-white"
                    >
                      Juntar 10 ✨
                    </motion.button>
                  )}
                </div>
              )
            })}
          </div>
        </LayoutGroup>
        {equation}
        <div className="flex min-h-20 items-center justify-center gap-4">
          {phase === 'done' ? (
            <div className="flex w-full flex-col items-center gap-3">
              <Celebration message={guided ? '¡Primera hecha juntas!' : cheer} />
              <div className="w-full max-w-2xl">
                <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
              </div>
            </div>
          ) : (
            <button
              onClick={() => void onHint()}
              disabled={busy}
              className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40"
            >
              💡 Ayuda
            </button>
          )}
        </div>
      </section>

      {/* Cuenta en columnas */}
      <section className="card-paper flex flex-col items-center justify-center gap-2 px-6 py-4">
        <div className="flex gap-2">
          <div className="flex flex-col items-center">
            <div className="h-12" />
            <Cell />
            <Cell big>+</Cell>
          </div>
          {visiblePlaces.map((p) => {
            const i = ex.columns.findIndex((c) => c.place === p)
            const c = ex.columns[i]
            const active = i === colIdx && phase !== 'done'
            return (
              <div key={p} className={`flex flex-col items-center rounded-2xl px-1 ${active ? 'bg-[#fff3e6]' : ''}`}>
                <div className="flex h-12 w-14 items-center justify-center">
                  {i > 0 && (
                    <div className={`flex h-10 w-12 items-center justify-center rounded-xl border-2 border-dashed ${carried[i] ? 'border-transparent' : 'border-[#d9cfb6]'}`}>
                      <AnimatePresence>
                        {carried[i] && (
                          <motion.span initial={{ y: 40, scale: 2, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} className="text-2xl font-black text-[#6ea458]">
                            +1
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
                <Cell big color="#d08a64">{i < String(ex.operands[0]).length ? c.digits[0] : ''}</Cell>
                <Cell big color="#5f9ba8">{i < String(ex.operands[1]).length ? c.digits[1] : ''}</Cell>
                <div className="my-1 h-1 w-14 rounded bg-ink" />
                <div
                  className={`flex h-20 w-16 items-center justify-center rounded-2xl text-5xl font-black ${
                    answers[i] !== undefined ? 'bg-[#e3f0d8] text-forest' : active ? 'border-4 border-dashed border-peach bg-paper text-ink' : 'border-2 border-dashed border-[#d9cfb6]'
                  }`}
                >
                  {answers[i] ?? (active ? typed : '')}
                </div>
                <span className="mt-1 text-lg font-black text-ink/50">{PLACE_LABEL[p]}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Teclado */}
      <aside className="flex flex-col items-center justify-center">
        <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => void submit()} maxLength={2} disabled={phase !== 'enter'} />
      </aside>
    </div>
  )
}

function Cell({ children, big, color }: { children?: React.ReactNode; big?: boolean; color?: string }) {
  return (
    <div className={`flex h-16 w-14 items-center justify-center font-black ${big ? 'text-5xl' : 'text-2xl'}`} style={{ color: color ?? '#2f5d46' }}>
      {children}
    </div>
  )
}
