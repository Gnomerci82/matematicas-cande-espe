import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { NumericKeypad } from '../../../ui/NumericKeypad'
import { SpeakButton } from '../../../ui/SpeakButton'
import { phrase } from '../../../services/voice/phrases'
import {
  checkSubColumn,
  generateSubtraction,
  generateSubtractionIsomorph,
  PLACE_LABEL,
  PLACE_NAME,
  PLACES,
  type Place,
  type VerticalSubtractionExercise,
} from '../engine'
import { Block, type Owner } from '../manipulatives/Blocks'
import { COLORS, MiniEquation, StepTracker } from './columnsUi'
import { NUMBER_WORDS, newSeed, useActivityKit, wait } from './useActivityKit'

interface BlockState {
  id: string
  tray: Place
  shape: Place
  owner: Owner
  removed?: boolean
  /** La barra que se está abriendo. */
  opening?: boolean
}

type Phase = 'borrow' | 'remove' | 'enter' | 'busy' | 'done'
const PLACE_TITLE: Record<Place, string> = { units: 'Unidades', tens: 'Decenas', hundreds: 'Centenas' }

function initialBlocks(ex: VerticalSubtractionExercise): BlockState[] {
  return ex.columns.flatMap((c) => Array.from({ length: c.digits[0] }, (_, i) => ({ id: `${ex.id}-${c.place}-${i}`, tray: c.place, shape: c.place, owner: 0 as Owner })))
}

export function VerticalSubtraction({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useActivityKit(stage)
  const [ex, setEx] = useState<VerticalSubtractionExercise>(() => generateSubtraction(newSeed(), { age: kit.age }, kit.tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas! Te voy diciendo cada paso.' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    setGuided(false)
    if (assisted) {
      setEx(kit.easier ? generateSubtraction(newSeed(), { age: kit.age }, 0) : generateSubtractionIsomorph(ex, newSeed(), { age: kit.age }))
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
    } else {
      setEx(generateSubtraction(newSeed(), { age: kit.age }, kit.tier))
      setIntro(null)
    }
  }
  return <SubtractionBoard key={ex.id} ex={ex} intro={intro} guided={guided} kit={kit} onNext={next} />
}

export function SubtractionBoard({
  ex,
  intro,
  guided,
  kit,
  onNext,
}: {
  ex: VerticalSubtractionExercise
  intro: string | null
  guided: boolean
  kit: ReturnType<typeof useActivityKit>
  onNext(assisted: boolean): void
}) {
  const [blocks, setBlocks] = useState<BlockState[]>(() => initialBlocks(ex))
  const [colIdx, setColIdx] = useState(0)
  const [borrowed, setBorrowed] = useState<boolean[]>(() => ex.columns.map(() => false))
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => ex.columns.map(() => undefined))
  const [typed, setTyped] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [cheer, setCheer] = useState('')
  const [assisted, setAssisted] = useState(guided)
  const [message, setMessage] = useState('')
  const [counting, setCounting] = useState<{ ids: string[]; upTo: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [nudged, setNudged] = useState(false)
  const introDone = useRef(false)
  const speechTurn = useRef(0)

  const col = ex.columns[colIdx]
  const names = col ? PLACE_NAME[col.place] : PLACE_NAME.units
  const inTray = (p: Place) => blocks.filter((b) => b.tray === p)
  const present = (p: Place) => inTray(p).filter((b) => !b.removed && !b.opening)
  const removedHere = col ? inTray(col.place).filter((b) => b.removed).length : 0
  const toRemove = col ? col.digits[1] : 0
  const needsBorrow = col && col.borrow && !borrowed[colIdx]
  const needsRemove = col && !needsBorrow && removedHere < toRemove
  const phase: Phase = colIdx >= ex.columns.length ? 'done' : busy ? 'busy' : needsBorrow ? 'borrow' : needsRemove ? 'remove' : 'enter'
  const nextPlace = PLACES[colIdx + 1]

  const oneBlock = `${col?.place === 'units' ? 'un' : 'una'} ${names.block}`
  const quitarlo = col?.place === 'units' ? 'quitarlo' : 'quitarla'

  const prompt = useMemo(() => {
    if (!col) return ''
    const have = present(col.place).length
    if (col.borrow && !borrowed[colIdx]) {
      const base = `Arriba hay ${col.digits[0]} ${col.digits[0] === 1 ? names.block : names.blocks} y tenemos que quitar ${toRemove}. ¡No alcanzan!`
      return `${base} Pedí prestada una ${PLACE_NAME[nextPlace].one}: tocá una ${PLACE_NAME[nextPlace].block}.`
    }
    if (removedHere < toRemove) {
      const start = col.borrow ? '¡Ahora sí alcanzan!' : `Arriba hay ${have} ${have === 1 ? names.block : names.blocks}.`
      return toRemove === 1
        ? `${start} Tocá ${oneBlock} para ${quitarlo}.`
        : `${start} Hay que quitar ${toRemove}. Tocá ${col.place === 'units' ? 'los' : 'las'} ${names.blocks}, de a ${col.place === 'units' ? 'uno' : 'una'}.`
    }
    if (guided) return `Quedaron ${have}. ${col.top} − ${toRemove} = ${col.result}. Escribí ${col.result} en las ${names.many}.`
    return `¿Cuántas ${names.many} quedaron?`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colIdx, borrowed, removedHere >= toRemove])

  // Depende también de `busy`: la consigna cambia durante la animación y hay que decirla al terminar.
  useEffect(() => {
    const turn = ++speechTurn.current
    if (phase === 'done' || busy) return
    setMessage(prompt)
    void (async () => {
      const lines = introDone.current ? [prompt] : [intro, ex.prompt.speech ?? ex.prompt.text, prompt]
      introDone.current = true
      for (const line of lines) {
        // Si la nena ya siguió con otro paso, no se retoma lo anterior.
        if (speechTurn.current !== turn) return
        if (line) await kit.say(line)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt, busy])

  // Si pasa un rato sin tocar, vuelve la manito y se repite qué hacer.
  useEffect(() => {
    setNudged(false)
    if (phase !== 'remove') return
    const t = window.setTimeout(() => {
      setNudged(true)
      void kit.say(`Tocá ${oneBlock} para ${quitarlo}.`)
    }, 10000)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, colIdx, removedHere])

  const borrow = async () => {
    if (phase !== 'borrow') return
    setBusy(true)
    const rod = present(nextPlace)[0]
    // 1. La barra viaja a la columna que pide.
    setBlocks((bs) => bs.map((b) => (b.id === rod.id ? { ...b, tray: col.place, opening: true, owner: 'carry' } : b)))
    await kit.say(`Pedimos prestada una ${PLACE_NAME[nextPlace].one}.`)
    await wait(300)
    // 2. Se abre en 10.
    const ten = Array.from({ length: 10 }, (_, i) => ({ id: `${rod.id}-open-${i}`, tray: col.place, shape: col.place, owner: 'carry' as Owner }))
    setBlocks((bs) => [...bs.filter((b) => b.id !== rod.id), ...ten])
    setBorrowed((v) => v.map((x, i) => (i === colIdx ? true : x)))
    await kit.say(`¡La abrimos y son 10 ${names.blocks}! Ahora hay ${col.top}. En las ${PLACE_NAME[nextPlace].many} queda una menos.`)
    setBusy(false)
  }

  const leftMessage = (n: number) => (n < toRemove ? `Quitaste ${n}. Todavía ${toRemove - n === 1 ? 'falta' : 'faltan'} ${toRemove - n}.` : `¡Listo! Quitaste ${n}.`)

  const removeOne = async (id: string) => {
    if (phase !== 'remove') return
    speechTurn.current++
    const n = removedHere + 1
    const last = n === toRemove
    // En el último esperamos a que termine de contar antes de la pregunta siguiente.
    if (last) setBusy(true)
    setBlocks((bs) => bs.map((b) => (b.id === id ? { ...b, removed: true } : b)))
    setMessage(leftMessage(n))
    await kit.say(NUMBER_WORDS[n])
    if (last) setBusy(false)
  }

  const removeAll = async () => {
    setBusy(true)
    let n = removedHere
    for (const b of present(col.place).slice(0, toRemove - removedHere)) {
      if (!kit.alive.current) return
      n += 1
      setBlocks((bs) => bs.map((x) => (x.id === b.id ? { ...x, removed: true } : x)))
      setMessage(leftMessage(n))
      await kit.say(NUMBER_WORDS[n])
    }
    setBusy(false)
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
    const ids = present(col.place).map((b) => b.id)
    await kit.say(`Contemos juntas los ${names.blocks} que quedaron.`)
    for (let i = 0; i < ids.length; i++) {
      if (!kit.alive.current) return
      setCounting({ ids, upTo: i + 1 })
      await kit.say(NUMBER_WORDS[i + 1] ?? String(i + 1))
    }
    await kit.say(`Son ${col.result}. ${phrase('writeDown')}`)
    setBusy(false)
    finishColumn(col.result)
  }

  const onHint = async () => {
    setAssisted(true)
    if (phase === 'borrow') await borrow()
    else if (phase === 'remove') await removeAll()
    else if (phase === 'enter') await demonstrate()
  }

  const submit = async () => {
    if (phase !== 'enter') return
    const value = Number(typed)
    const res = checkSubColumn(col, value)
    if (res.correct) {
      void kit.say(`${phrase('yes')} ${value}.`)
      finishColumn(value)
      return
    }
    setTyped('')
    const m = mistakes + 1
    setMistakes(m)
    setAssisted(true)
    if (m >= 2) return demonstrate()
    const hint =
      res.error === 'subtracted-smaller-from-larger'
        ? `¡Ojo! Arriba hay ${col.top} porque pedimos prestado. Contá los ${names.blocks} que quedaron.`
        : res.error === 'forgot-lend'
          ? `${phrase('almost')} Acordate que prestamos una ${names.one}: ahora hay una menos.`
          : `${phrase('almost')} Contá con calma los ${names.blocks} que no tachamos.`
    setMessage(hint)
    await kit.say(hint)
  }

  useEffect(() => {
    if (phase !== 'done') return
    const c = assisted ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    void kit.say(`${c} ${ex.operands[0]} menos ${ex.operands[1]} es ${ex.answer}.`)
    void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: assisted ? 'assisted' : 'independent-correct', hintsUsed: assisted ? 1 : 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const firstPresent = col && phase === 'remove' ? present(col.place)[0]?.id : undefined
  const pointAt = removedHere === 0 || nudged ? firstPresent : undefined
  const compact = ex.digits === 3
  const helpButton = (
    <button onClick={() => void onHint()} disabled={busy} className={`card-paper h-16 text-xl font-extrabold text-ink disabled:opacity-40 ${compact ? 'px-4' : 'px-6'}`}>
      💡 Ayuda
    </button>
  )

  const visible = [...ex.columns].reverse().map((c) => c.place)
  const trackerSteps = ex.columns.flatMap((c) => [
    ...(c.borrow ? [{ label: 'Pedir prestado' }] : []),
    ...(c.digits[1] > 0 ? [{ label: `Quitar ${c.digits[1]}` }] : []),
    { label: PLACE_TITLE[c.place] },
  ])
  const stepsBefore = ex.columns.slice(0, colIdx).reduce((n, c) => n + (c.borrow ? 1 : 0) + (c.digits[1] > 0 ? 1 : 0) + 1, 0)
  const trackerCurrent =
    phase === 'done' ? trackerSteps.length : stepsBefore + (col && col.borrow && borrowed[colIdx] ? 1 : 0) + (col && !needsBorrow && toRemove > 0 && removedHere >= toRemove ? 1 : 0)

  return (
    <div className="grid h-full grid-cols-[1fr_auto_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex min-w-0 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <SpeakButton text={message || ex.prompt.text} />
          <p className={`flex-1 font-black leading-tight text-ink ${compact ? 'text-xl' : 'text-2xl'}`}>{phase === 'done' ? '¡Terminamos la resta!' : message}</p>
        </div>
        <StepTracker steps={trackerSteps} current={trackerCurrent} compact={compact} />
        <LayoutGroup id={ex.id}>
          <div className="grid flex-1 gap-3" style={{ gridTemplateColumns: `repeat(${visible.length}, minmax(0, 1fr))` }}>
            {visible.map((p) => {
              const active = p === col?.place && phase !== 'done'
              const lender = phase === 'borrow' && p === nextPlace
              return (
                <div key={p} className={`flex flex-col rounded-3xl border-4 p-3 ${active ? 'border-peach bg-[#fff3e6]' : lender ? 'border-dashed border-forest bg-[#eef6e8]' : 'border-transparent bg-sage/70'}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xl font-black text-ink">{PLACE_TITLE[p]}</span>
                    <span className="rounded-full bg-paper px-3 text-lg font-black text-ink">{PLACE_LABEL[p]}</span>
                  </div>
                  <div className="mt-1 flex flex-1 flex-wrap content-start gap-1.5">
                    <AnimatePresence>
                      {inTray(p).map((b) => {
                        const ci = counting?.ids.indexOf(b.id) ?? -1
                        const shown = ci >= 0 && ci < (counting?.upTo ?? 0)
                        const tappable = (lender && b.shape === nextPlace && !b.removed) || (active && phase === 'remove' && !b.removed)
                        return (
                          <motion.button
                            key={b.id}
                            layout
                            layoutId={b.id}
                            type="button"
                            initial={{ scale: 0.3, opacity: 0 }}
                            animate={{ scale: shown ? 1.18 : b.removed ? 0.85 : 1, opacity: b.removed ? 0.35 : 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                            onClick={() => (lender ? void borrow() : tappable ? void removeOne(b.id) : undefined)}
                            className={`relative ${tappable ? 'cursor-pointer' : 'cursor-default'}`}
                          >
                            <span className={`block ${active && phase === 'remove' && !b.removed ? 'tap-me' : ''}`}>
                              <Block place={b.shape} owner={b.owner} big={ex.digits === 2} />
                            </span>
                            {b.id === pointAt && (
                              <span aria-hidden className="tap-finger pointer-events-none absolute left-1/2 top-1/2 z-10 text-5xl">
                                👆
                              </span>
                            )}
                            {b.removed && <span className="absolute inset-0 flex items-center justify-center text-3xl font-black text-[#c0504d]">✕</span>}
                            {shown && (
                              <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-forest px-1 text-sm font-black text-white">{ci + 1}</span>
                            )}
                          </motion.button>
                        )
                      })}
                    </AnimatePresence>
                  </div>
                  {lender && (
                    <motion.button
                      animate={{ scale: [1, 1.06, 1] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                      onClick={() => void borrow()}
                      className="btn-3d mt-2 h-16 rounded-2xl bg-forest text-xl font-black text-white"
                    >
                      Pedir prestado 🤲
                    </motion.button>
                  )}
                  {active && toRemove > 0 && !needsBorrow && answers[colIdx] === undefined && (phase === 'remove' || (busy && removedHere > 0)) && (
                    <motion.button
                      animate={phase === 'remove' ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                      transition={phase === 'remove' ? { repeat: Infinity, duration: 1.2 } : undefined}
                      onClick={() => firstPresent && void removeOne(firstPresent)}
                      className="btn-3d mt-2 flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-forest px-1 py-2 text-xl font-black leading-tight text-white"
                    >
                      {p === 'units' ? 'Quitar uno' : 'Quitar una'}
                      <span className="flex flex-wrap justify-center gap-1" aria-label={`${removedHere} de ${toRemove}`}>
                        {Array.from({ length: toRemove }, (_, i) => (
                          <span
                            key={i}
                            className={`flex items-center justify-center rounded-full border-2 border-white font-black leading-none ${compact ? 'h-4 w-4 text-[10px]' : 'h-5 w-5 text-xs'} ${i < removedHere ? 'bg-white text-[#c0504d]' : ''}`}
                          >
                            {i < removedHere ? '✕' : ''}
                          </span>
                        ))}
                      </span>
                    </motion.button>
                  )}
                </div>
              )
            })}
          </div>
        </LayoutGroup>
        {col && phase !== 'done' && (
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <MiniEquation
                title={PLACE_TITLE[col.place]}
                parts={[
                  { text: col.borrow && borrowed[colIdx] ? col.top : col.digits[0] - col.lent, color: COLORS.a },
                  { text: '−' },
                  { text: col.digits[1], color: COLORS.b },
                  { text: '=' },
                  { text: guided && !(col.borrow && !borrowed[colIdx]) ? col.result : '?' },
                ]}
                note={col.borrow && !borrowed[colIdx] ? `¡${col.digits[0]} es menos que ${col.digits[1]}!` : undefined}
              />
            </div>
            {compact && helpButton}
          </div>
        )}
        <div className={`flex items-center justify-center ${compact && phase !== 'done' ? 'hidden' : 'min-h-20'}`}>
          {phase === 'done' ? (
            <div className="flex w-full flex-col items-center gap-3">
              <Celebration message={guided ? '¡Primera hecha juntas!' : cheer} />
              <div className="w-full max-w-2xl">
                <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
              </div>
            </div>
          ) : (
            !compact && helpButton
          )}
        </div>
      </section>

      <section className="card-paper flex flex-col items-center justify-center gap-2 px-6 py-4">
        <div className="flex gap-2">
          <div className="flex flex-col items-center">
            <div className="h-10" />
            <div className="h-16" />
            <div className="flex h-16 items-center text-5xl font-black text-ink">−</div>
          </div>
          {visible.map((p) => {
            const i = ex.columns.findIndex((c) => c.place === p)
            const c = ex.columns[i]
            const active = i === colIdx && phase !== 'done'
            const lentShown = c.lent === 1 && borrowed[i - 1]
            const borrowShown = c.borrow && borrowed[i]
            return (
              <div key={p} className={`flex flex-col items-center rounded-2xl px-1 ${active ? 'bg-[#fff3e6]' : ''}`}>
                <div className="flex h-10 items-end justify-center">
                  <AnimatePresence>
                    {lentShown && (
                      <motion.span initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-3xl font-black" style={{ color: COLORS.carry }}>
                        {c.digits[0] - 1}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative flex h-16 w-16 items-center justify-center text-5xl font-black" style={{ color: COLORS.a }}>
                  {borrowShown && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="mr-0.5 self-start text-2xl" style={{ color: COLORS.carry }}>
                      1
                    </motion.span>
                  )}
                  <span className={lentShown ? 'opacity-40' : ''}>{c.digits[0]}</span>
                  {lentShown && <span className="absolute h-1 w-10 -rotate-[25deg] rounded bg-[#c0504d]" />}
                </div>
                <div className="flex h-16 w-16 items-center justify-center text-5xl font-black" style={{ color: COLORS.b }}>
                  {i < String(ex.operands[1]).length ? c.digits[1] : ''}
                </div>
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

      <aside className="flex flex-col items-center justify-center">
        <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => void submit()} maxLength={2} disabled={phase !== 'enter'} />
      </aside>
    </div>
  )
}
