import { LayoutGroup, motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { generateAddSmall, tierFromIndependent, type AddSmallExercise } from '../engine'
import { Cube } from '../manipulatives/Blocks'
import { SimpleShell } from './SimpleShell'
import { NUMBER_WORDS, newSeed, useActivityKit, wait } from './useActivityKit'

export function AddSmall({ stage }: ActivityProps) {
  const kit = useActivityKit()
  const tier = (extra = 0) => tierFromIndependent(kit.independentCount(stage.id) + extra)
  const [ex, setEx] = useState<AddSmallExercise>(() => generateAddSmall(newSeed(), { age: kit.age }, tier()))
  const [intro, setIntro] = useState<string | null>(null)
  const next = (assisted: boolean) => {
    if (assisted) {
      setEx({ ...generateAddSmall(newSeed(), { age: kit.age }, tier(), [ex.a, ex.b]), isomorphOf: ex.id })
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
    } else {
      setEx(generateAddSmall(newSeed(), { age: kit.age }, tier(1), [ex.a, ex.b]))
      setIntro(null)
    }
  }
  return <Board key={ex.id} ex={ex} intro={intro} kit={kit} onNext={next} />
}

function Board({ ex, intro, kit, onNext }: { ex: AddSmallExercise; intro: string | null; kit: ReturnType<typeof useActivityKit>; onNext(a: boolean): void }) {
  const [joined, setJoined] = useState(false)
  const [count, setCount] = useState(0)
  const items = [...Array.from({ length: ex.a }, (_, i) => ({ id: `a${i}`, owner: 0 as const })), ...Array.from({ length: ex.b }, (_, i) => ({ id: `b${i}`, owner: 1 as const }))]

  const join = async () => {
    setJoined(true)
    await kit.say('¡Los juntamos!')
  }

  const demonstrate = async () => {
    if (!joined) {
      setJoined(true)
      await kit.say('Juntamos los dos grupos y contamos todo.')
      await wait(400)
    }
    for (let i = 1; i <= ex.answer; i++) {
      if (!kit.alive.current) return
      setCount(i)
      await kit.say(NUMBER_WORDS[i])
    }
  }

  const cube = (it: { id: string; owner: 0 | 1 }, idx: number) => (
    <motion.div key={it.id} layoutId={`${ex.id}-${it.id}`} className="relative" transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
      <Cube owner={it.owner} size={56} />
      {joined && idx < count && (
        <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-forest text-sm font-black text-white">{idx + 1}</span>
      )}
    </motion.div>
  )

  return (
    <SimpleShell
      ex={ex}
      intro={intro}
      kit={kit}
      extraSpeech="Podés tocar Juntar para unirlos."
      hint="Casi. Juntá los grupos y contá todos, uno por uno."
      successText={`¡Sí! ${ex.a} más ${ex.b} es ${ex.answer}.`}
      demonstrate={demonstrate}
      onNext={onNext}
    >
      <LayoutGroup id={ex.id}>
        <div className="flex flex-col items-center gap-6">
          <div className="text-6xl font-black text-ink">
            <span className="text-[#d08a64]">{ex.a}</span> + <span className="text-[#5f9ba8]">{ex.b}</span> = ?
          </div>
          {joined ? (
            <div className="flex max-w-[620px] flex-wrap justify-center gap-3 rounded-[2rem] border-4 border-[#e7d3ab] bg-[#fbf3e0] p-6">{items.map(cube)}</div>
          ) : (
            <div className="flex items-center gap-6">
              <div className="flex max-w-[280px] flex-wrap justify-center gap-3 rounded-[2rem] bg-[#fbe6d8] p-5">{items.filter((i) => i.owner === 0).map(cube)}</div>
              <span className="text-5xl font-black text-ink">+</span>
              <div className="flex max-w-[280px] flex-wrap justify-center gap-3 rounded-[2rem] bg-[#ddeef1] p-5">{items.filter((i) => i.owner === 1).map((it, k) => cube(it, ex.a + k))}</div>
            </div>
          )}
          {!joined && (
            <button onClick={() => void join()} className="btn-3d h-16 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
              Juntar 🤝
            </button>
          )}
        </div>
      </LayoutGroup>
    </SimpleShell>
  )
}
