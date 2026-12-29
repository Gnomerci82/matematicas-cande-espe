import { motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { generateEqualGroups, tierInMission, type EqualGroupsExercise } from '../engine'
import { Plate, Thing } from '../manipulatives/Things'
import { COLORS } from './columnsUi'
import { SimpleShell } from './SimpleShell'
import { newSeed, useActivityKit, wait } from './useActivityKit'

export function EqualGroups({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useActivityKit(stage)
  const tier = kit.easier ? 0 : tierInMission(kit.solved)
  const [ex, setEx] = useState<EqualGroupsExercise>(() => generateEqualGroups(newSeed(), { age: kit.age }, tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas!' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    setGuided(false)
    const fresh = generateEqualGroups(newSeed(), { age: kit.age }, tier, ex)
    setEx(assisted ? { ...fresh, isomorphOf: ex.id } : fresh)
    setIntro(assisted ? '¡Lo resolvimos juntas! Ahora probá una parecida vos sola.' : null)
  }
  return <GroupsBoard key={ex.id} ex={ex} intro={intro} guided={guided} kit={kit} onNext={next} />
}

interface BoardProps {
  ex: EqualGroupsExercise
  intro: string | null
  guided: boolean
  kit: ReturnType<typeof useActivityKit>
  onNext(assisted: boolean): void
}

export function GroupsBoard({ ex, intro, guided, kit, onNext }: BoardProps) {
  /** Platos ya sumados: cada uno agrega un término a la cuenta. */
  const [added, setAdded] = useState<number[]>([])
  const [totals, setTotals] = useState(guided)
  const [solved, setSolved] = useState(false)
  const plate = ex.groups <= 3 ? 210 : ex.groups === 4 ? 176 : 146
  const fruit = Math.floor((plate * 0.74 - 8) / (ex.size <= 4 ? 2 : 3)) - 2

  const tapPlate = (i: number) => {
    if (added.includes(i)) return
    const n = added.length + 1
    setAdded([...added, i])
    if (!guided) return void kit.say(n === 1 ? `${ex.size}` : `Más ${ex.size}.`)
    void kit.say(n < ex.groups ? `${n * ex.size}` : `${ex.answer}. Contamos ${ex.groups} veces ${ex.size}. Escribí ${ex.answer}.`)
  }

  const demonstrate = async () => {
    setAdded([])
    setTotals(true)
    await kit.say(`Contemos de ${ex.size} en ${ex.size}.`)
    for (let i = 0; i < ex.groups; i++) {
      if (!kit.alive.current) return
      setAdded((a) => [...a, i])
      await kit.say(String((i + 1) * ex.size))
      await wait(250)
    }
  }

  return (
    <SimpleShell
      ex={ex}
      intro={intro}
      kit={kit}
      guided={guided}
      extraSpeech={guided ? `Tocá los platos de a uno y contamos de ${ex.size} en ${ex.size}.` : 'Podés tocar cada plato para sumarlo.'}
      hint={`Todos los platos tienen ${ex.size}. Sumá ${ex.size} por cada plato.`}
      successText={`${ex.groups} veces ${ex.size} es ${ex.answer}.`}
      demonstrate={demonstrate}
      onNext={onNext}
      onSolved={() => setSolved(true)}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="flex justify-center gap-3">
          {Array.from({ length: ex.groups }, (_, i) => {
            const order = added.indexOf(i)
            return (
              <button key={i} type="button" aria-label={`Plato ${i + 1}`} onClick={() => tapPlate(i)} className="relative">
                <motion.div animate={{ scale: order >= 0 ? 1.03 : 1 }}>
                  <Plate size={plate} highlight={order >= 0}>
                    {Array.from({ length: ex.size }, (_, k) => (
                      <Thing key={k} kind={ex.thing} size={Math.min(fruit, 60)} />
                    ))}
                  </Plate>
                </motion.div>
                {order >= 0 && totals && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 right-1 flex h-11 min-w-11 items-center justify-center rounded-full bg-forest px-2 text-2xl font-black text-white">
                    {(order + 1) * ex.size}
                  </motion.span>
                )}
              </button>
            )
          })}
        </div>
        <div className="flex h-14 items-center text-5xl font-black" style={{ color: COLORS.b }}>
          {Array.from({ length: ex.groups }, (_, i) => (
            <span key={i} className="flex items-center">
              {i > 0 && <span className="mx-3 text-ink">+</span>}
              {i < added.length ? (
                <motion.span initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                  {ex.size}
                </motion.span>
              ) : (
                <span className="h-12 w-11 rounded-xl border-2 border-dashed border-[#d9cfb6]" />
              )}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-4 rounded-2xl bg-[#fff8e8] px-6 py-2 text-ink">
          <span className="text-xl font-extrabold text-ink/70">
            {ex.groups} veces {ex.size}:
          </span>
          <span className="text-4xl font-black">
            <span style={{ color: COLORS.a }}>{ex.groups}</span> × <span style={{ color: COLORS.b }}>{ex.size}</span> = {solved ? ex.answer : '?'}
          </span>
        </div>
      </div>
    </SimpleShell>
  )
}
