import { useState, type ReactNode } from 'react'
import { useProfiles } from '../../app/profiles'
import { useAutoSpeak } from '../../app/useSpeak'
import type { SkipExerciseProps } from '../../core/subjects/types'
import { AnswerDisplay, NumericKeypad } from '../../ui/NumericKeypad'
import { SpeakButton } from '../../ui/SpeakButton'
import { COLORS } from './activities/columnsUi'
import { newSeed } from './activities/useActivityKit'
import { generateAddition, generateAddSmall, generateEqualGroups, generateFairShare, generateMakeTen, generatePlaceValue, generateSubtraction, PLACE_LABEL, PLACES, things, type MathExercise } from './engine'
import { Cube, Rod } from './manipulatives/Blocks'
import { Basket, Plate, Thing } from './manipulatives/Things'

export function generateSkipExercise(stageId: string, seed: number, age: number, index: number): MathExercise {
  // Se prueba lo más completo del nivel: empieza en dificultad media y sube.
  const tier = index + 1
  const d = { age }
  switch (stageId) {
    case 'add-small':
      return generateAddSmall(seed, d, tier)
    case 'make-ten':
      return generateMakeTen(seed, d)
    case 'place-value':
      return generatePlaceValue(seed, d, tier)
    case 'add-vertical-no-carry':
      return generateAddition(seed, d, 'none', tier)
    case 'add-vertical-carry':
      return generateAddition(seed, d, 'carry', tier)
    case 'sub-borrow':
      return generateSubtraction(seed, d, tier)
    case 'fair-share':
      // El segundo siempre tiene sobrante: se pregunta cuántas sobran.
      return generateFairShare(seed, d, tier, undefined, true)
    case 'equal-groups':
      return generateEqualGroups(seed, d, tier)
    default:
      throw new Error(`Nivel sin prueba: ${stageId}`)
  }
}

export const isColumns = (ex: MathExercise) => ex.kind === 'vertical-addition' || ex.kind === 'vertical-subtraction'

/** Lo que hay que escribir. */
export const skipAnswer = (ex: MathExercise) => (ex.kind === 'fair-share' && ex.asksRemainder ? ex.remainder : ex.answer)

export function promptOf(ex: MathExercise) {
  if (ex.kind === 'fair-share')
    return {
      text: `Repartimos ${things(ex.total, ex.thing)} en ${ex.baskets} canastas, todas con lo mismo. ${ex.asksRemainder ? '¿Cuántas sobran?' : '¿Cuántas van en cada una?'}`,
    }
  if (ex.kind === 'vertical-addition') return { text: '¿Cuánto da esta suma?', speech: `¿Cuánto es ${ex.operands[0]} más ${ex.operands[1]}?` }
  if (ex.kind === 'vertical-subtraction') return { text: '¿Cuánto da esta resta?', speech: `¿Cuánto es ${ex.operands[0]} menos ${ex.operands[1]}?` }
  if (ex.kind === 'add-small') return { text: `¿Cuánto es ${ex.a} + ${ex.b}?`, speech: `¿Cuánto es ${ex.a} más ${ex.b}?` }
  return ex.prompt
}

/** Ejercicio sin pistas. En las cuentas en columnas se escribe de derecha a izquierda, como en el nivel. */
export function MathSkipExercise({ stageId, index, onAnswer }: SkipExerciseProps) {
  const { current } = useProfiles()
  const [ex] = useState(() => generateSkipExercise(stageId, newSeed(), current?.age ?? 7, index))
  const [typed, setTyped] = useState('')
  const columns = isColumns(ex)
  const prompt = promptOf(ex)
  useAutoSpeak(prompt)

  const value = Number(columns ? [...typed].reverse().join('') : typed)

  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-5 px-6 pb-5">
      <section className="card-paper flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <SpeakButton text={prompt} />
          <p className="text-3xl font-black text-ink">{prompt.text}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Picture ex={ex} typed={typed} />
        </div>
      </section>
      <aside className="flex w-[260px] flex-col items-center justify-center gap-5">
        {!columns && <AnswerDisplay value={typed} />}
        <NumericKeypad
          value={typed}
          onChange={setTyped}
          onSubmit={() => {
            if (!columns || typed.length === String(ex.answer).length) onAnswer(value === skipAnswer(ex))
          }}
          maxLength={columns ? String(ex.answer).length : 2}
          keepLeadingZero={columns}
        />
      </aside>
    </div>
  )
}

/** Dibujo del ejercicio. Sin `drawing`, las sumas chicas y el 10 se muestran solo con números. */
export function Picture({ ex, typed, drawing }: { ex: MathExercise; typed: string; drawing?: boolean }): ReactNode {
  switch (ex.kind) {
    case 'add-small':
      if (drawing)
        return (
          <div className="flex items-center gap-6">
            {([ex.a, ex.b] as const).map((n, owner) => (
              <div key={owner} className="flex items-center gap-6">
                {owner === 1 && <span className="text-6xl font-black">+</span>}
                <div className="flex flex-col items-center gap-3">
                  <div className={`flex max-w-[250px] flex-wrap justify-center gap-2 rounded-[2rem] p-5 ${owner === 0 ? 'bg-[#fbe6d8]' : 'bg-[#ddeef1]'}`}>
                    {Array.from({ length: n }, (_, i) => (
                      <Cube key={i} owner={owner as 0 | 1} size={48} />
                    ))}
                  </div>
                  <span className="text-6xl font-black" style={{ color: owner === 0 ? COLORS.a : COLORS.b }}>
                    {n}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      return (
        <div className="flex items-center gap-6 text-7xl font-black">
          <span style={{ color: COLORS.a }}>{ex.a}</span>
          <span>+</span>
          <span style={{ color: COLORS.b }}>{ex.b}</span>
          <span>= ?</span>
        </div>
      )
    case 'make-ten':
      if (drawing === false)
        return (
          <div className="flex items-center gap-6 text-7xl font-black">
            <span style={{ color: COLORS.a }}>{ex.given}</span>
            <span>+</span>
            <span className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-peach bg-paper">{typed || '?'}</span>
            <span>= 10</span>
          </div>
        )
      return (
        <div className="grid grid-cols-5 gap-3 rounded-[2rem] border-4 border-[#e7d3ab] bg-[#fbf3e0] p-5">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-[#e1cfa8] bg-paper">
              {i < ex.given && <Cube owner={0} size={64} />}
            </div>
          ))}
        </div>
      )
    case 'place-value':
      return (
        <div className="flex items-end gap-12">
          <div className="flex gap-3">
            {Array.from({ length: ex.tens }, (_, i) => (
              <Rod key={i} owner={0} height={200} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: ex.units }, (_, i) => (
              <Cube key={i} owner={0} size={44} />
            ))}
          </div>
        </div>
      )
    case 'fair-share':
      return (
        <div className="flex w-full flex-col items-center gap-6">
          <div className="flex max-w-[620px] flex-wrap justify-center gap-2 rounded-3xl bg-sage/70 p-4">
            {Array.from({ length: ex.total }, (_, i) => (
              <Thing key={i} kind={ex.thing} size={50} />
            ))}
          </div>
          <div className="flex justify-center gap-5">
            {Array.from({ length: ex.baskets }, (_, i) => (
              <div key={i} className="w-[180px]">
                <Basket minHeight={110} />
              </div>
            ))}
          </div>
        </div>
      )
    case 'equal-groups':
      return (
        <div className="flex flex-col items-center gap-8">
          <div className="flex gap-3">
            {Array.from({ length: ex.groups }, (_, i) => (
              <Plate key={i} size={146}>
                {Array.from({ length: ex.size }, (_, k) => (
                  <Thing key={k} kind={ex.thing} size={32} />
                ))}
              </Plate>
            ))}
          </div>
          <div className="text-6xl font-black">
            <span style={{ color: COLORS.a }}>{ex.groups}</span> × <span style={{ color: COLORS.b }}>{ex.size}</span> = ?
          </div>
        </div>
      )
    default:
      return <ColumnsAnswer ex={ex} typed={typed} />
  }
}

function ColumnsAnswer({ ex, typed }: { ex: Extract<MathExercise, { operands: [number, number] }>; typed: string }) {
  const [a, b] = ex.operands.map(String)
  const digitAt = (s: string, i: number) => s[s.length - 1 - i] ?? ''
  return (
    <div className="flex gap-2 text-6xl font-black">
      <div className="flex flex-col">
        <div className="h-20" />
        <div className="flex h-20 items-center text-ink">{ex.kind === 'vertical-addition' ? '+' : '−'}</div>
      </div>
      {Array.from({ length: ex.digits }, (_, k) => ex.digits - 1 - k).map((i) => (
        <div key={i} className="flex flex-col items-center px-1">
          <div className="flex h-20 w-20 items-center justify-center" style={{ color: COLORS.a }}>{digitAt(a, i)}</div>
          <div className="flex h-20 w-20 items-center justify-center" style={{ color: COLORS.b }}>{digitAt(b, i)}</div>
          <div className="my-2 h-1 w-20 rounded bg-ink" />
          <div
            className={`flex h-24 w-20 items-center justify-center rounded-2xl border-dashed bg-paper text-ink ${i === typed.length ? 'border-4 border-peach' : 'border-2 border-[#d9cfb6]'}`}
          >
            {typed[i] ?? ''}
          </div>
          <span className="mt-1 text-lg text-ink/50">{PLACE_LABEL[PLACES[i]]}</span>
        </div>
      ))}
    </div>
  )
}
