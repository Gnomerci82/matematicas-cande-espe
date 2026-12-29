import { useState } from 'react'
import { useSubjectKit } from '../../app/useSubjectKit'
import type { ActivityProps, PracticeExerciseProps, SkipExerciseProps, StageDefinition } from '../../core/subjects/types'
import { EnglishBoard } from './Board'
import { generateEnglish } from './engine/generate'
import type { EnglishExercise } from './engine/types'
import { englishIslands } from './islands'

const newSeed = () => Math.floor(Math.random() * 1e9)

/** Los seis niveles usan la misma actividad: cambia el ejercicio, no la forma de responder. */
export function EnglishActivity({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useSubjectKit('english', stage)
  const [ex, setEx] = useState<EnglishExercise>(() => generateEnglish(stage.id, newSeed(), kit.age, kit.tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos la primera juntas!' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    const fresh = generateEnglish(stage.id, newSeed(), kit.age, kit.tier, assisted ? ex : undefined)
    setGuided(false)
    setEx(assisted ? { ...fresh, isomorphOf: ex.id } : fresh)
    setIntro(assisted ? '¡Lo resolvimos juntas! Ahora probá una parecida vos sola.' : null)
  }
  return (
    <EnglishBoard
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

export function EnglishPracticeExercise({ stage, item, mode, onAnswered, onNext }: PracticeExerciseProps) {
  const kit = useSubjectKit('english', stage)
  return <EnglishBoard ex={item.data as EnglishExercise} kit={kit} mode={mode === 'exam' ? 'exam' : 'practice'} onAnswered={onAnswered} onNext={() => onNext?.()} />
}

export function EnglishSkipExercise({ stageId, index, onAnswer }: SkipExerciseProps) {
  const stage = englishIslands.flatMap((i) => i.levels).find((l) => l.id === stageId) as StageDefinition
  const kit = useSubjectKit('english', stage)
  // Se prueba lo más completo del nivel: empieza en dificultad media y sube.
  const [ex] = useState(() => generateEnglish(stageId, newSeed(), kit.age, index + 1))
  return <EnglishBoard ex={ex} kit={kit} mode="skip" onAnswered={onAnswer} />
}
