import { motion } from 'framer-motion'
import { useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { generatePlaceValue, tierFromIndependent, type PlaceValueExercise } from '../engine'
import { Cube, Rod } from '../manipulatives/Blocks'
import { SimpleShell } from './SimpleShell'
import { newSeed, useActivityKit } from './useActivityKit'

export function PlaceValue({ stage }: ActivityProps) {
  const kit = useActivityKit()
  const tier = (extra = 0) => tierFromIndependent(kit.independentCount(stage.id) + extra)
  const [ex, setEx] = useState<PlaceValueExercise>(() => generatePlaceValue(newSeed(), { age: kit.age }, tier()))
  const [intro, setIntro] = useState<string | null>(null)
  const next = (assisted: boolean) => {
    if (assisted) {
      setEx({ ...generatePlaceValue(newSeed(), { age: kit.age }, tier(), ex.answer), isomorphOf: ex.id })
      setIntro('¡Lo resolvimos juntas! Ahora probá con otro número vos sola.')
    } else {
      setEx(generatePlaceValue(newSeed(), { age: kit.age }, tier(1), ex.answer))
      setIntro(null)
    }
  }
  return <Board key={ex.id} ex={ex} intro={intro} kit={kit} onNext={next} />
}

function Board({ ex, intro, kit, onNext }: { ex: PlaceValueExercise; intro: string | null; kit: ReturnType<typeof useActivityKit>; onNext(a: boolean): void }) {
  const [lit, setLit] = useState<{ tens: number; units: number }>({ tens: 0, units: 0 })
  const [showDigits, setShowDigits] = useState(false)

  const demonstrate = async () => {
    await kit.say('Cada barra vale diez. Contemos de diez en diez.')
    for (let t = 1; t <= ex.tens; t++) {
      if (!kit.alive.current) return
      setLit({ tens: t, units: 0 })
      await kit.say(String(t * 10))
    }
    if (ex.units) await kit.say('Ahora los cubitos, de a uno.')
    for (let u = 1; u <= ex.units; u++) {
      if (!kit.alive.current) return
      setLit({ tens: ex.tens, units: u })
      await kit.say(String(ex.tens * 10 + u))
    }
    setShowDigits(true)
    await kit.say(`${ex.tens} decenas y ${ex.units} unidades forman el ${ex.answer}.`)
  }

  return (
    <SimpleShell
      ex={ex}
      intro={intro}
      kit={kit}
      extraSpeech="Cada barra es una decena, vale diez. Cada cubito es una unidad, vale uno."
      hint="Casi. Primero contá las barras de diez en diez, y después sumá los cubitos."
      successText={`¡Sí! ${ex.tens} decenas y ${ex.units} unidades son ${ex.answer}.`}
      demonstrate={demonstrate}
      onNext={onNext}
    >
      <div className="grid grid-cols-2 gap-6">
        {(['tens', 'units'] as const).map((p) => (
          <div key={p} className="flex min-w-[300px] flex-col rounded-3xl bg-sage/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-2xl font-black text-ink">{p === 'tens' ? 'Decenas' : 'Unidades'}</span>
              <span className="rounded-full bg-paper px-3 text-xl font-black text-ink">{p === 'tens' ? 'D' : 'U'}</span>
            </div>
            <div className="flex min-h-[220px] flex-wrap content-start gap-2">
              {Array.from({ length: p === 'tens' ? ex.tens : ex.units }, (_, i) => {
                const on = i < (p === 'tens' ? lit.tens : lit.units)
                return (
                  <motion.div key={i} animate={{ scale: on ? 1.15 : 1 }} className="relative">
                    {p === 'tens' ? <Rod owner={0} height={150} /> : <Cube owner={0} size={40} />}
                    {on && (
                      <span className="absolute -right-3 -top-3 rounded-full bg-forest px-1.5 text-xs font-black text-white">
                        {p === 'tens' ? (i + 1) * 10 : ex.tens * 10 + i + 1}
                      </span>
                    )}
                  </motion.div>
                )
              })}
            </div>
            <div className="mt-3 flex h-16 items-center justify-center rounded-2xl border-2 border-dashed border-[#d9cfb6] bg-paper text-5xl font-black text-ink">
              {showDigits ? (p === 'tens' ? ex.tens : ex.units) : ''}
            </div>
          </div>
        ))}
      </div>
    </SimpleShell>
  )
}
