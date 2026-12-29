import { useState } from 'react'
import { useSubjectKit } from '../../app/useSubjectKit'
import type { ActivityProps, PracticeExerciseProps, SkipExerciseProps, StageDefinition } from '../../core/subjects/types'
import { ExperimentBoard } from './Board'
import { generateExperiment } from './engine/generate'
import type { ExpExercise } from './engine/types'
import { experimentIslands } from './islands'

const newSeed = () => Math.floor(Math.random() * 1e9)

/** Los seis niveles usan la misma actividad: cambia el experimento, no la forma de responder. */
export function ExperimentActivity({ stage, guideFirst, onAdvance }: ActivityProps) {
  const kit = useSubjectKit('experiments', stage)
  const [ex, setEx] = useState<ExpExercise>(() => generateExperiment(stage.id, newSeed(), kit.age, kit.tier))
  const [intro, setIntro] = useState<string | null>(guideFirst ? '¡Hagamos el primero juntas!' : null)
  const [guided, setGuided] = useState(guideFirst)
  const next = (assisted: boolean) => {
    if (onAdvance(assisted)) return
    const fresh = generateExperiment(stage.id, newSeed(), kit.age, kit.tier, assisted ? ex : undefined)
    setGuided(false)
    setEx(assisted ? { ...fresh, isomorphOf: ex.id } : fresh)
    setIntro(assisted ? 'Ahora probá uno parecido vos sola.' : null)
  }
  return (
    <ExperimentBoard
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

export function ExperimentPracticeExercise({ stage, item, mode, onAnswered, onNext }: PracticeExerciseProps) {
  const kit = useSubjectKit('experiments', stage)
  return <ExperimentBoard ex={item.data as ExpExercise} kit={kit} mode={mode === 'exam' ? 'exam' : 'practice'} onAnswered={onAnswered} onNext={() => onNext?.()} />
}

export function ExperimentSkipExercise({ stageId, index, onAnswer }: SkipExerciseProps) {
  const stage = experimentIslands.flatMap((i) => i.levels).find((l) => l.id === stageId) as StageDefinition
  const kit = useSubjectKit('experiments', stage)
  // Se prueba lo más completo del nivel: empieza en dificultad media y sube.
  const [ex] = useState(() => generateExperiment(stageId, newSeed(), kit.age, index + 1))
  return <ExperimentBoard ex={ex} kit={kit} mode="skip" onAnswered={onAnswer} />
}
