import { useEffect, useState } from 'react'
import type { PracticeExerciseProps } from '../../core/subjects/types'
import { phrase } from '../../services/voice/phrases'
import { AutoAdvanceBar } from '../../ui/AutoAdvanceBar'
import { Celebration } from '../../ui/Celebration'
import { AnswerDisplay, NumericKeypad } from '../../ui/NumericKeypad'
import { SpeakButton } from '../../ui/SpeakButton'
import { AddSmallBoard } from './activities/AddSmall'
import { GroupsBoard } from './activities/EqualGroups'
import { ShareBoard } from './activities/FairShare'
import { TenFrameBoard } from './activities/MakeTen'
import { PlaceValueBoard } from './activities/PlaceValue'
import { useActivityKit } from './activities/useActivityKit'
import { AdditionBoard } from './activities/VerticalAddition'
import { SubtractionBoard } from './activities/VerticalSubtraction'
import { PLACE_NAME, PLACES, things, type MathExercise } from './engine'
import { firstWrongColumn, type MathPracticeData } from './practiceSet'
import { isColumns, Picture, promptOf, skipAnswer } from './skipTest'

type Kit = ReturnType<typeof useActivityKit>

/** Pista corta según el ejercicio. En las cuentas en columnas señala la columna a revisar. */
function hintFor(ex: MathExercise, wrongColumn: number): string {
  switch (ex.kind) {
    case 'add-small':
      return `Empezá en ${Math.max(ex.a, ex.b)} y contá ${Math.min(ex.a, ex.b)} más.`
    case 'make-ten':
      return `Empezá en ${ex.given} y contá hasta llegar a 10.`
    case 'place-value':
      return 'Contá las barras de diez en diez y después sumá los cubitos.'
    case 'fair-share':
      return ex.asksRemainder ? 'Repartí hasta que no alcance para otra vuelta. ¿Cuántas quedan afuera?' : 'Poné una en cada canasta, y otra vuelta más, hasta que no quede ninguna.'
    case 'equal-groups':
      return `Contá de ${ex.size} en ${ex.size}, una vez por cada plato.`
    case 'vertical-addition': {
      const c = ex.columns[wrongColumn]
      return `Revisá las ${PLACE_NAME[PLACES[wrongColumn]].many}.${c?.carryIn ? ' ¿Sumaste la que te llevaste?' : ''}`
    }
    case 'vertical-subtraction': {
      const c = ex.columns[wrongColumn]
      const extra = c?.borrow ? ' ¿Alcanzan, o hay que pedir prestado?' : c?.lent ? ' Acordate de que prestaste una.' : ''
      return `Revisá las ${PLACE_NAME[PLACES[wrongColumn]].many}.${extra}`
    }
  }
}

function successFor(ex: MathExercise): string {
  switch (ex.kind) {
    case 'add-small':
      return `${ex.a} más ${ex.b} es ${ex.answer}.`
    case 'make-ten':
      return `${ex.given} más ${ex.answer} es 10.`
    case 'place-value':
      return `${ex.tens} ${ex.tens === 1 ? 'decena' : 'decenas'} y ${ex.units} ${ex.units === 1 ? 'unidad' : 'unidades'} es ${ex.answer}.`
    case 'vertical-addition':
      return `${ex.operands[0]} más ${ex.operands[1]} es ${ex.answer}.`
    case 'vertical-subtraction':
      return `${ex.operands[0]} menos ${ex.operands[1]} es ${ex.answer}.`
    case 'fair-share':
      return ex.asksRemainder ? `${ex.remainder === 1 ? 'Sobra' : 'Sobran'} ${things(ex.remainder, ex.thing)}.` : `Van ${ex.answer} en cada canasta.`
    case 'equal-groups':
      return `${ex.groups} veces ${ex.size} es ${ex.answer}.`
  }
}

/** El mismo ejercicio, con los objetos para tocar del nivel. */
function HelpBoard({ ex, kit, onNext }: { ex: MathExercise; kit: Kit; onNext(): void }) {
  const p = { kit, onNext, intro: 'Veámosla juntas, paso a paso.' }
  switch (ex.kind) {
    case 'add-small':
      return <AddSmallBoard ex={ex} {...p} />
    case 'make-ten':
      return <TenFrameBoard ex={ex} {...p} />
    case 'place-value':
      return <PlaceValueBoard ex={ex} {...p} />
    case 'vertical-addition':
      return <AdditionBoard exercise={ex} guided {...p} />
    case 'vertical-subtraction':
      return <SubtractionBoard ex={ex} guided {...p} />
    case 'fair-share':
      return <ShareBoard ex={ex} guided {...p} />
    case 'equal-groups':
      return <GroupsBoard ex={ex} guided {...p} />
  }
}

/** Ejercicio de cuaderno: se escribe el resultado. Con ayuda, se arma con los objetos del nivel. */
export function MathPracticeExercise({ stage, item, mode, onAnswered, onNext }: PracticeExerciseProps) {
  const { ex, drawing } = item.data as MathPracticeData
  const kit = useActivityKit(stage)
  const columns = isColumns(ex)
  const prompt = promptOf(ex)
  const answer = skipAnswer(ex)
  const [typed, setTyped] = useState('')
  const [hinted, setHinted] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [state, setState] = useState<'asking' | 'done' | 'blocks'>('asking')
  const [cheer, setCheer] = useState('')

  useEffect(() => {
    void kit.say(prompt.speech ?? prompt.text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (state === 'blocks')
    return (
      <HelpBoard
        ex={ex}
        // Los ejercicios no cambian las estrellas del nivel: se anotan en su propia cuenta.
        kit={{ ...kit, record: async () => {} }}
        onNext={() => {
          onAnswered(false)
          onNext?.()
        }}
      />
    )

  const submit = () => {
    if (state !== 'asking' || (columns && typed.length !== String(ex.answer).length)) return
    const wrongColumn = columns ? firstWrongColumn(ex.answer, typed) : -1
    const correct = columns ? wrongColumn < 0 : Number(typed) === answer
    if (mode === 'exam') {
      setState('done')
      onAnswered(correct)
      return
    }
    if (correct) {
      const c = phrase('great', { name: kit.name })
      setCheer(c)
      setState('done')
      onAnswered(!hinted)
      void kit.say(`${c} ${successFor(ex)}`)
      return
    }
    if (hinted) return setState('blocks')
    setHinted(true)
    // En columnas queda escrito lo que ya estaba bien.
    setTyped(columns ? typed.slice(0, wrongColumn) : '')
    const h = `${phrase('almost')} ${hintFor(ex, wrongColumn)}`
    setMessage(h)
    void kit.say(h)
  }

  const done = state === 'done'
  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex min-w-0 flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <SpeakButton text={message ?? prompt} />
          <p className="text-3xl font-black leading-tight text-ink">
            {message && '💡 '}
            {message ?? prompt.text}
          </p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <Picture ex={ex} typed={typed} drawing={drawing} />
        </div>
        <div className="flex min-h-20 flex-col items-center justify-center gap-3">
          {mode === 'exam' ? (
            <button
              onClick={() => {
                setState('done')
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
            <button onClick={() => setState('blocks')} className="card-paper h-16 px-6 text-xl font-extrabold text-ink">
              💡 Ayuda
            </button>
          )}
        </div>
      </section>
      <aside className="flex w-[260px] flex-col items-center justify-center gap-5">
        {!columns && <AnswerDisplay value={typed} />}
        <NumericKeypad value={typed} onChange={setTyped} onSubmit={submit} maxLength={columns ? String(ex.answer).length : 2} keepLeadingZero={columns} disabled={done} />
      </aside>
    </div>
  )
}
