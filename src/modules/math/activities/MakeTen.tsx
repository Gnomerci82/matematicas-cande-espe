import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { ActivityProps } from '../../../core/subjects/types'
import { AutoAdvanceBar } from '../../../ui/AutoAdvanceBar'
import { Celebration } from '../../../ui/Celebration'
import { AnswerDisplay, NumericKeypad } from '../../../ui/NumericKeypad'
import { SpeakButton } from '../../../ui/SpeakButton'
import { phrase } from '../../../services/voice/phrases'
import { generateMakeTen, generateMakeTenIsomorph, type MakeTenExercise } from '../engine'
import { Cube } from '../manipulatives/Blocks'
import { NUMBER_WORDS, newSeed, useActivityKit, wait } from './useActivityKit'

export function MakeTen({ stage, onAdvance }: ActivityProps) {
  const kit = useActivityKit(stage)
  const [ex, setEx] = useState<MakeTenExercise>(() => generateMakeTen(newSeed(), { age: kit.age }))
  const [intro, setIntro] = useState<string | null>(null)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    if (assisted) {
      setEx(generateMakeTenIsomorph(ex, newSeed(), { age: kit.age }))
      setIntro('¡Lo resolvimos juntas! Ahora probá una parecida vos sola.')
    } else {
      setEx(generateMakeTen(newSeed(), { age: kit.age }, ex.given))
      setIntro(null)
    }
  }
  return <TenFrameBoard key={ex.id} ex={ex} intro={intro} onNext={next} kit={kit} />
}

export function TenFrameBoard({ ex, intro, onNext, kit }: { ex: MakeTenExercise; intro: string | null; onNext(a: boolean): void; kit: ReturnType<typeof useActivityKit> }) {
  const [added, setAdded] = useState(0)
  const [typed, setTyped] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [assisted, setAssisted] = useState(false)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(ex.prompt.text)
  const [cheer, setCheer] = useState('')

  useEffect(() => {
    void (async () => {
      if (intro) await kit.say(intro)
      await kit.say(ex.prompt.speech ?? ex.prompt.text)
      await kit.say('Podés tocar los lugares vacíos para llenarlos.')
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tapSlot = (i: number) => {
    if (done || busy) return
    if (i >= ex.given + added) {
      const n = added + 1
      setAdded(n)
      void kit.say(NUMBER_WORDS[n])
    } else if (i >= ex.given && i === ex.given + added - 1) {
      setAdded(added - 1)
    }
  }

  const finish = async (wasAssisted: boolean) => {
    setDone(true)
    void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: wasAssisted ? 'assisted' : 'independent-correct', hintsUsed: wasAssisted ? 1 : 0 })
    const c = wasAssisted ? phrase('together') : phrase('great', { name: kit.name })
    setCheer(c)
    await kit.say(`${c} ${ex.given} y ${ex.answer} forman 10.`)
  }

  const demonstrate = async () => {
    setBusy(true)
    setAssisted(true)
    setAdded(0)
    setMessage('Llenemos juntas los lugares vacíos.')
    await kit.say('Llenemos juntas los lugares vacíos y contamos.')
    for (let i = 1; i <= ex.answer; i++) {
      if (!kit.alive.current) return
      setAdded(i)
      await kit.say(NUMBER_WORDS[i])
      await wait(150)
    }
    setTyped(String(ex.answer))
    setMessage(`Faltaban ${ex.answer}.`)
    setBusy(false)
    await finish(true)
  }

  const submit = async () => {
    if (Number(typed) === ex.answer) {
      await finish(assisted)
      return
    }
    setTyped('')
    const m = mistakes + 1
    setMistakes(m)
    setAssisted(true)
    if (m >= 2) return demonstrate()
    const hint = `${phrase('almost')} Contá los lugares vacíos: ¿cuántos hay?`
    setMessage(hint)
    await kit.say(hint)
  }

  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <SpeakButton text={message} />
          <p className="text-3xl font-black text-ink">{message}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="grid grid-cols-5 gap-3 rounded-[2rem] border-4 border-[#e7d3ab] bg-[#fbf3e0] p-5">
            {Array.from({ length: 10 }, (_, i) => {
              const filledGiven = i < ex.given
              const filledAdded = !filledGiven && i < ex.given + added
              return (
                <button
                  key={i}
                  onClick={() => tapSlot(i)}
                  className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-[#e1cfa8] bg-paper"
                  aria-label={filledGiven || filledAdded ? 'lleno' : 'vacío'}
                >
                  {(filledGiven || filledAdded) && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }}>
                      <Cube owner={filledGiven ? 0 : 'helper'} size={64} />
                    </motion.div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex min-h-24 flex-col items-center justify-center gap-3">
          {done ? (
            <>
              <Celebration message={cheer} />
              <div className="w-full max-w-2xl">
                <AutoAdvanceBar durationMs={kit.autoAdvanceMs} onAdvance={() => onNext(assisted)} />
              </div>
            </>
          ) : (
            <button onClick={() => void demonstrate()} disabled={busy} className="card-paper h-16 px-6 text-xl font-extrabold text-ink disabled:opacity-40">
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
