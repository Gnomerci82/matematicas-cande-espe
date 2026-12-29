import { LayoutGroup, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { phrase } from '../../../services/voice/phrases'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { DraggableItem, DragOrTapProvider, DropZone } from '../../../ui/DragOrTap'
import { AnswerDisplay, NumericKeypad } from '../../../ui/NumericKeypad'
import { SpeakButton } from '../../../ui/SpeakButton'
import { checkShare, generateFairShare, generateFairShareIsomorph, things, tierInMission, type FairShareExercise } from '../engine'
import { Basket, CountBadge, Thing } from '../manipulatives/Things'
import { COLORS, StepTracker } from './columnsUi'
import { NUMBER_WORDS, newSeed, useActivityKit, wait } from './useActivityKit'

export function FairShare({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useActivityKit(stage)
  const tier = kit.easier ? 0 : tierInMission(kit.solved)
  const [ex, setEx] = useState<FairShareExercise>(() => generateFairShare(newSeed(), { age: kit.age }, tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas! Te voy diciendo cada paso.' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    setGuided(false)
    if (assisted) {
      setEx(kit.easier ? generateFairShare(newSeed(), { age: kit.age }, 0, ex) : generateFairShareIsomorph(ex, newSeed(), { age: kit.age }))
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
    } else {
      setEx(generateFairShare(newSeed(), { age: kit.age }, tier, ex))
      setIntro(null)
    }
  }
  return <ShareBoard key={ex.id} ex={ex} intro={intro} guided={guided} kit={kit} onNext={next} />
}

type Phase = 'share' | 'each' | 'left' | 'done'
interface Placement {
  pile: string[]
  baskets: string[][]
}

interface BoardProps {
  ex: FairShareExercise
  intro: string | null
  guided: boolean
  kit: ReturnType<typeof useActivityKit>
  onNext(assisted: boolean): void
}

const PILE = 'pile'

export function ShareBoard({ ex, intro, guided, kit, onNext }: BoardProps) {
  const many = `${ex.thing}s`
  const start = (): Placement => ({ pile: Array.from({ length: ex.total }, (_, i) => `${ex.id}-${i}`), baskets: Array.from({ length: ex.baskets }, () => []) })
  const [placed, setPlaced] = useState<Placement>(start)
  const [phase, setPhase] = useState<Phase>('share')
  const [typed, setTyped] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(guided)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(ex.prompt.text)
  const [cheer, setCheer] = useState('')
  const [counted, setCounted] = useState(0)
  const introDone = useRef(false)

  const { pile, baskets } = placed
  const counts = baskets.map((b) => b.length)
  const lowest = Math.min(...counts)
  const even = counts.every((c) => c === lowest)
  const noMoreRounds = even && pile.length < ex.baskets
  const sharing = phase === 'share' && !busy
  /** Con guía se señala a qué canasta le toca. */
  const turn = guided && sharing && !noMoreRounds ? counts.indexOf(lowest) : -1

  const tell = (text: string) => {
    setMessage(text)
    return kit.say(text)
  }

  const guideText = !guided || phase !== 'share' || !even
    ? null
    : noMoreRounds
      ? pile.length === 0
        ? '¡No queda ninguna! Todas tienen lo mismo. Tocá: Ya repartí.'
        : `${pile.length === 1 ? 'Queda 1' : `Quedan ${pile.length}`} y no alcanza para darle a todas. Tocá: Ya repartí.`
      : lowest === 0
        ? `Primera vuelta: una ${ex.thing} para cada canasta. Tocá las canastas de a una.`
        : 'Otra vuelta: una más para cada canasta.'

  useEffect(() => {
    void (async () => {
      if (!introDone.current) {
        introDone.current = true
        if (intro) await kit.say(intro)
        await kit.say(ex.prompt.speech ?? ex.prompt.text)
        if (!guided) return kit.say('Arrastralas, o tocá una canasta para darle una.')
      }
      if (guideText && !busy) await tell(guideText)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideText])

  const move = (itemId: string, zoneId: string) => {
    if (!sharing) return
    const from = pile.includes(itemId) ? PILE : String(baskets.findIndex((b) => b.includes(itemId)))
    if (from === zoneId) return
    const target = zoneId === PILE ? -1 : Number(zoneId)
    setPlaced({
      pile: [...pile.filter((x) => x !== itemId), ...(target < 0 ? [itemId] : [])],
      baskets: baskets.map((b, i) => (i === target ? [...b, itemId] : b.filter((x) => x !== itemId))),
    })
    // Con guía, al cerrar la vuelta habla la guía.
    if (target >= 0 && !(guided && counts.every((c, i) => c + (i === target ? 1 : 0) === lowest + 1))) void kit.say(NUMBER_WORDS[counts[target] + 1])
  }

  const giveOne = (i: number) => pile.length > 0 && move(pile[0], String(i))
  const takeOne = (i: number) => baskets[i].length > 0 && move(baskets[i].at(-1)!, PILE)

  const goTo = (p: Phase) => {
    setPhase(p)
    setTyped('')
    setMistakes(0)
    setCounted(0)
  }

  const askEach = async (opener: string) => {
    goTo('each')
    const q = `¿Cuántas ${many} hay en cada canasta?`
    await tell(guided ? `${opener} Contá las de una canasta: son ${ex.answer}. Escribí ${ex.answer}.` : `${opener} ${q}`.trim())
  }

  const askLeft = async (opener: string) => {
    goTo('left')
    const guide =
      ex.remainder === 0
        ? 'Afuera no quedó ninguna. Escribí 0.'
        : ex.remainder === 1
          ? 'Afuera quedó 1: es la que sobra. Escribí 1.'
          : `Afuera quedaron ${ex.remainder}: son las que sobran. Escribí ${ex.remainder}.`
    await tell(`${opener} ${guided ? guide : '¿Cuántas sobraron afuera?'}`)
  }

  /** Reparte de nuevo, vuelta por vuelta. */
  const dealTogether = async () => {
    setBusy(true)
    setAssisted(true)
    const all = start()
    setPlaced(all)
    await tell('Repartamos juntas, de a una para cada canasta.')
    for (let round = 0; round < ex.answer; round++) {
      const said = kit.say(round === 0 ? 'Una para cada una.' : 'Otra para cada una.')
      for (let b = 0; b < ex.baskets; b++) {
        if (!kit.alive.current) return
        const dealt = round * ex.baskets + b + 1
        setPlaced({ pile: all.pile.slice(dealt), baskets: all.baskets.map((_, i) => all.pile.slice(0, dealt).filter((__, k) => k % ex.baskets === i)) })
        await wait(380)
      }
      await said
    }
    if (!kit.alive.current) return
    setBusy(false)
    await askEach(ex.remainder > 0 ? 'Ya no alcanza para otra vuelta.' : '¡Listo, no queda ninguna!')
  }

  const checkSharing = async () => {
    const result = checkShare(counts, pile.length)
    if (result === 'ok') return askEach(phrase('yes'))
    if (result === 'keep-going') return tell(`Todavía quedan ${pile.length}. Alcanza para darle una más a cada canasta.`)
    const m = mistakes + 1
    setMistakes(m)
    setAssisted(true)
    if (m >= 2) return dealTogether()
    await tell(`${phrase('almost')} Mirá bien: algunas canastas tienen más que otras. Si no alcanza para todas, lo que sobra queda afuera.`)
  }

  const finish = async (withHelp: boolean) => {
    goTo('done')
    const left = ex.remainder > 0 ? ` y ${ex.remainder === 1 ? 'sobra' : 'sobran'} ${ex.remainder}` : ex.asksRemainder ? ' y no sobra ninguna' : ''
    setMessage(`${things(ex.total, ex.thing)} en ${ex.baskets} canastas: ${ex.answer} en cada una${left}.`)
    void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: withHelp ? 'assisted' : 'independent-correct', hintsUsed: withHelp ? 1 : 0 })
    const c = withHelp ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(guided ? '¡Primera hecha juntas!' : c)
    await kit.say(`${c} ${things(ex.total, ex.thing)} en ${ex.baskets} canastas: ${ex.answer} en cada una${left}.`)
  }

  const afterEach = (opener: string, withHelp: boolean) => (ex.asksRemainder ? askLeft(opener) : finish(withHelp))

  /** Cuenta en voz alta lo que se pregunta y sigue. */
  const countTogether = async () => {
    setBusy(true)
    setAssisted(true)
    const total = phase === 'each' ? ex.answer : ex.remainder
    await tell(phase === 'each' ? 'Contemos juntas las de una canasta.' : total ? 'Contemos juntas las que quedaron afuera.' : 'Miremos afuera: no quedó ninguna. Sobran cero.')
    for (let i = 1; i <= total; i++) {
      if (!kit.alive.current) return
      setCounted(i)
      await kit.say(NUMBER_WORDS[i])
      await wait(150)
    }
    if (!kit.alive.current) return
    setBusy(false)
    if (phase === 'each') await afterEach(`Hay ${ex.answer} en cada canasta.`, true)
    else await finish(true)
  }

  const submit = async () => {
    const value = Number(typed)
    const expected = phase === 'each' ? ex.answer : ex.remainder
    if (value === expected) return phase === 'each' ? afterEach(phrase('yes'), assisted) : finish(assisted)
    setTyped('')
    const m = mistakes + 1
    setMistakes(m)
    setAssisted(true)
    if (m >= 2) return countTogether()
    const hint =
      phase === 'left'
        ? 'Contá solo las que quedaron afuera de las canastas.'
        : value === ex.baskets
          ? `Esas son las canastas. Contá las ${many} que hay adentro de una.`
          : `Contá las ${many} de una sola canasta.`
    await tell(`${phrase('almost')} ${hint}`)
  }

  const help = () => (phase === 'share' ? dealTogether() : countTogether())

  const steps = [{ label: 'Repartir' }, { label: 'Contar una canasta' }, ...(ex.asksRemainder ? [{ label: 'Ver si sobra' }] : [])]
  const stepIndex = phase === 'share' ? 0 : phase === 'each' ? 1 : 2
  const eachKnown = phase === 'left' || phase === 'done'

  const item = (id: string, size: number, inBasket: boolean, badge?: number) => (
    <DraggableItem key={id} id={id} disabled={!sharing} tapThrough={inBasket}>
      <motion.span layoutId={id} className="relative block" transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
        <Thing kind={ex.thing} size={size} />
        {badge !== undefined && <CountBadge n={badge} />}
      </motion.span>
    </DraggableItem>
  )

  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex min-w-0 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <SpeakButton text={message} />
          <p className="flex-1 text-2xl font-black leading-tight text-ink">{message}</p>
        </div>
        {phase !== 'done' && <StepTracker steps={steps} current={stepIndex} />}
        <DragOrTapProvider onMove={move}>
          <LayoutGroup id={ex.id}>
            <DropZone id={PILE} className={`flex min-h-[72px] flex-wrap items-center justify-center rounded-3xl p-1.5 ${phase === 'left' ? 'bg-[#fff3e6]' : 'bg-sage/70'}`}>
              {pile.map((id, i) => item(id, ex.total > 12 ? 44 : 50, false, phase === 'left' && i < counted ? i + 1 : undefined))}
              {pile.length === 0 && <span className="text-xl font-extrabold text-ink/45">No queda ninguna afuera</span>}
            </DropZone>
            <div className="grid flex-1 items-center gap-4" style={{ gridTemplateColumns: `repeat(${ex.baskets}, minmax(0, 1fr))` }}>
              {baskets.map((b, i) => (
                <div key={i} className="mx-auto w-full max-w-[250px]">
                  <DropZone id={String(i)} onTap={() => sharing && giveOne(i)} className="relative cursor-pointer rounded-[2.75rem]">
                    <motion.div animate={i === turn ? { y: [0, -6, 0] } : { y: 0 }} transition={i === turn ? { repeat: Infinity, duration: 1.1 } : { duration: 0.2 }}>
                      <Basket highlight={i === turn || (phase === 'each' && i === 0)} minHeight={170}>
                        {b.map((id, k) => item(id, 40, true, phase === 'each' && i === 0 && k < counted ? k + 1 : undefined))}
                      </Basket>
                    </motion.div>
                  </DropZone>
                  <div className="mt-1 flex h-14 items-center justify-center">
                    {phase === 'share' ? (
                      <button
                        type="button"
                        aria-label={`Sacar una de la canasta ${i + 1}`}
                        onClick={() => takeOne(i)}
                        disabled={!sharing || b.length === 0}
                        className="card-paper h-14 px-4 text-lg font-extrabold text-ink disabled:opacity-0"
                      >
                        ↩ Sacar una
                      </button>
                    ) : (
                      eachKnown && <span className="rounded-full bg-[#e3f0d8] px-5 py-1 text-3xl font-black text-forest">{b.length}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </LayoutGroup>
        </DragOrTapProvider>
        {phase === 'done' ? (
          <div className="flex w-full flex-col items-center gap-2">
            <Celebration message={cheer} />
            <div className="w-full max-w-2xl">
              <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
            </div>
          </div>
        ) : (
          <div className="flex min-h-16 items-center justify-center gap-5">
            <button onClick={() => void help()} disabled={busy} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
              💡 Ayuda
            </button>
            {phase === 'share' && (
              <motion.button
                animate={noMoreRounds && !busy ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                transition={noMoreRounds && !busy ? { repeat: Infinity, duration: 1.2 } : { duration: 0.2 }}
                onClick={() => void checkSharing()}
                disabled={busy || pile.length === ex.total}
                className="btn-3d h-16 rounded-2xl bg-forest px-8 text-2xl font-black text-white disabled:opacity-40"
              >
                ✓ ¡Ya repartí!
              </motion.button>
            )}
          </div>
        )}
      </section>
      <aside className="flex w-[260px] flex-col items-center justify-center gap-4">
        <div className="flex w-full flex-col items-center rounded-2xl bg-[#fff8e8] px-3 py-2 text-4xl font-black text-ink">
          <div>
            <span style={{ color: COLORS.a }}>{ex.total}</span> ÷ <span style={{ color: COLORS.b }}>{ex.baskets}</span> = {eachKnown ? ex.answer : '?'}
          </div>
          {ex.asksRemainder && eachKnown && (
            <div className="text-2xl">
              {phase === 'left' ? 'y sobran ?' : ex.remainder === 0 ? 'y no sobra ninguna' : `y ${ex.remainder === 1 ? 'sobra' : 'sobran'} ${ex.remainder}`}
            </div>
          )}
        </div>
        <AnswerDisplay value={typed} />
        <NumericKeypad value={typed} onChange={setTyped} onSubmit={() => void submit()} maxLength={2} disabled={busy || (phase !== 'each' && phase !== 'left')} />
      </aside>
    </div>
  )
}
