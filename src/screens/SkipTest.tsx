import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak } from '../app/useSpeak'
import { pickConcept } from '../core/mission/concepts'
import { completeStage, isCompleted, isUnlocked } from '../core/mission/progress'
import { emptySubjectProgress } from '../core/profile/factory'
import { getSubject } from '../core/subjects/registry'
import type { Island, StageDefinition, SubjectModule } from '../core/subjects/types'
import { ConceptCard } from '../ui/ConceptCard'
import { TurtleMascot } from '../ui/scenery/IslandScene'
import { StageComplete } from '../ui/StageComplete'
import { TopBar } from '../ui/TopBar'

/** Prueba "¡Ya sé esto!": 3 ejercicios sin ayuda, uno conceptual. Si no salen, no se pierde nada. */
export function SkipTest() {
  const { subjectId = '', stageId = '' } = useParams()
  const subject = getSubject(subjectId)
  const island = subject?.islands.find((i) => i.levels.some((l) => l.id === stageId))
  const stage = island?.levels.find((l) => l.id === stageId)
  if (!subject?.SkipExercise || !island || !stage?.available || !subject.concepts?.[stage.id]) return <Navigate to={`/materia/${subjectId}`} replace />
  return <TestSession key={stage.id} subject={subject} island={island} stage={stage} />
}

function TestSession({ subject, island, stage }: { subject: SubjectModule; island: Island; stage: StageDefinition }) {
  const navigate = useNavigate()
  const { current, save } = useProfiles()
  const progress = current?.progress[subject.id]
  const [index, setIndex] = useState(0)
  const [allRight, setAllRight] = useState(true)
  const [question] = useState(() => pickConcept(subject.concepts![stage.id], []))
  const { exercises, requiredConceptual } = stage.skipTest
  const back = `/materia/${subject.id}`
  const SkipExercise = subject.SkipExercise!
  const done = index >= exercises
  const next = island.levels.find((l) => l.order > stage.order && l.available && !isCompleted(progress, l.id))
  // Si el nivel estaba cerrado, se sigue por el primero abierto sin completar.
  const practiceAt = isUnlocked(progress, island, stage) ? stage : (island.levels.find((l) => isUnlocked(progress, island, l) && !isCompleted(progress, l.id)) ?? stage)

  const answer = (correct: boolean) => {
    const ok = allRight && correct
    setAllRight(ok)
    setIndex(index + 1)
    if (index + 1 === exercises && ok && current) {
      const prev = current.progress[subject.id] ?? emptySubjectProgress()
      void save({ ...current, progress: { ...current.progress, [subject.id]: completeStage(prev, stage.id, true) } })
    }
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={stage.title}
        back={back}
        below={
          <span className="text-lg font-extrabold text-ink/60">
            ¡Ya sé esto!{done ? '' : ` · ${index + 1} de ${exercises}`}
          </span>
        }
      />
      <div className="min-h-0 flex-1">
        {done && allRight ? (
          <StageComplete
            title={stage.title}
            name={current?.displayName ?? ''}
            total={stage.mission.requiredIndependent}
            next={next?.title}
            onNext={() => next && navigate(`${back}/nivel/${next.id}`)}
            onMap={() => navigate(back)}
          />
        ) : done ? (
          <PracticeTogether title={practiceAt.title} onStart={() => navigate(`${back}/nivel/${practiceAt.id}`, { replace: true })} />
        ) : index >= exercises - requiredConceptual ? (
          <ConceptCard question={question} mode="test" onAnswered={answer} />
        ) : (
          <SkipExercise key={index} stageId={stage.id} index={index} onAnswer={answer} />
        )}
      </div>
    </main>
  )
}

function PracticeTogether({ title, onStart }: { title: string; onStart(): void }) {
  useAutoSpeak(`¡Qué bueno que probaste! Practiquemos juntas. Vamos a ${title}.`)
  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col items-center justify-center gap-8 p-6">
        <svg viewBox="-30 -20 70 45" width="220" height="142" aria-hidden>
          <TurtleMascot x={0} y={0} s={1} />
        </svg>
        <p className="text-4xl font-black text-ink">¡Qué bueno que probaste!</p>
        <p className="text-2xl font-extrabold text-ink/70">Practiquemos juntas: {title}</p>
        <button onClick={onStart} className="btn-3d h-20 rounded-2xl bg-forest px-10 text-2xl font-black text-white">
          ¡Vamos! ▶
        </button>
      </section>
    </div>
  )
}
