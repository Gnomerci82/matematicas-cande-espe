import { useState } from 'react'
import { useSubjectKit } from '../../app/useSubjectKit'
import type { ActivityProps, PracticeExerciseProps, SkipExerciseProps, StageDefinition } from '../../core/subjects/types'
import { ReadingBoard } from './Board'
import { generateReading } from './engine/generate'
import type { ReadingExercise } from './engine/types'
import { readingIslands } from './islands'

const newSeed = () => Math.floor(Math.random() * 1e9)

/** Los seis niveles usan la misma actividad: cambia el ejercicio, no la forma de responder. */
export function ReadingActivity({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useSubjectKit('reading', stage)
  const [ex, setEx] = useState<ReadingExercise>(() => generateReading(stage.id, newSeed(), kit.age, kit.tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas!' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    const fresh = generateReading(stage.id, newSeed(), kit.age, kit.tier, assisted ? ex : undefined)
    setGuided(false)
    setEx(assisted ? { ...fresh, isomorphOf: ex.id } : fresh)
    setIntro(assisted ? '¡Lo resolvimos juntas! Ahora probá una parecida vos sola.' : null)
  }
  return (
    <ReadingBoard
      key={ex.id}
      ex={ex}
      kit={kit}
      mode="practice"
      intro={intro}
      guided={guided}
      onAnswered={(alone) =>
        void kit.record({ exerciseId: ex.id, stageId: ex.stageId, skillId: ex.skillId, conceptual: false, outcome: alone ? 'independent-correct' : 'assisted', hintsUsed: alone ? 0 : 1 })
      }
      onNext={next}
    />
  )
}

export function ReadingPracticeExercise({ stage, item, mode, onAnswered, onNext }: PracticeExerciseProps) {
  const kit = useSubjectKit('reading', stage)
  return <ReadingBoard ex={item.data as ReadingExercise} kit={kit} mode={mode === 'exam' ? 'exam' : 'practice'} onAnswered={onAnswered} onNext={() => onNext?.()} />
}

export function ReadingSkipExercise({ stageId, index, onAnswer }: SkipExerciseProps) {
  const stage = readingIslands.flatMap((i) => i.levels).find((l) => l.id === stageId) as StageDefinition
  const kit = useSubjectKit('reading', stage)
  // Se prueba lo más completo del nivel: empieza en dificultad media y sube.
  const [ex] = useState(() => generateReading(stageId, newSeed(), kit.age, index + 1))
  return <ReadingBoard ex={ex} kit={kit} mode="skip" onAnswered={onAnswer} />
}
