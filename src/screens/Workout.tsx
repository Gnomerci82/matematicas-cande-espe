import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak } from '../app/useSpeak'
import { pickConcept } from '../core/mission/concepts'
import { addWorkoutExercise, isWorkoutOpen, withProgress, WORKOUT_CONCEPTS, WORKOUT_SIZE, workoutOf } from '../core/practice/progress'
import type { Island, StageDefinition, SubjectModule } from '../core/subjects/types'
import { Celebration } from '../ui/Celebration'
import { ConceptCard } from '../ui/ConceptCard'
import { StepDots } from '../ui/StepDots'
import { TopBar } from '../ui/TopBar'
import { useStage } from './useStage'

/** Parada "Ejercicios": 20 ejercicios de fácil a difícil. Se puede salir y seguir otro día. */
export function Workout() {
  const { subjectId, found } = useStage()
  const { current } = useProfiles()
  if (!found?.subject.practice || !isWorkoutOpen(current?.progress[found.subject.id], found.stage.id)) return <Navigate to={`/materia/${subjectId}`} replace />
  return <WorkoutSession key={found.stage.id} {...found} />
}

function WorkoutSession({ subject, island, stage }: { subject: SubjectModule; island: Island; stage: StageDefinition }) {
  const navigate = useNavigate()
  const { current, save } = useProfiles()
  const record = workoutOf(current?.progress[subject.id], stage.id)
  const { build, Exercise } = subject.practice!
  const bank = subject.concepts?.[stage.id] ?? []
  const [items] = useState(() => build(stage.id, current?.age ?? 7, 'workout', WORKOUT_SIZE))
  const [index, setIndex] = useState(record.done % WORKOUT_SIZE)
  const [asked, setAsked] = useState<string[]>([])
  const [question, setQuestion] = useState(() => (bank.length ? pickConcept(bank, []) : null))
  const map = `/materia/${subject.id}?isla=${island.order}`
  const finished = index >= WORKOUT_SIZE

  const answered = (alone: boolean) => {
    if (current) void save(withProgress(current, subject.id, (p) => addWorkoutExercise(p, stage.id, alone), alone ? 1 : 0))
  }
  const next = () => {
    if (question && WORKOUT_CONCEPTS.includes(index)) {
      const now = [...asked, question.id]
      setAsked(now)
      setQuestion(pickConcept(bank, now))
    }
    setIndex(index + 1)
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={`Ejercicios · ${stage.title}`}
        back={map}
        below={<StepDots done={index} total={WORKOUT_SIZE} label={finished ? '¡Completos!' : `${index + 1} de ${WORKOUT_SIZE}`} />}
      />
      <div className="min-h-0 flex-1">
        {finished ? (
          <WorkoutDone
            name={current?.displayName ?? ''}
            alone={record.alone}
            onMap={() => navigate(map)}
            onExam={() => navigate(`/materia/${subject.id}/nivel/${stage.id}/examen`)}
          />
        ) : question && WORKOUT_CONCEPTS.includes(index) ? (
          <ConceptCard key={index} question={question} mode="mission" onAnswered={answered} onNext={next} />
        ) : (
          <Exercise key={index} stage={stage} item={items[index]} mode="workout" onAnswered={answered} onNext={next} />
        )}
      </div>
    </main>
  )
}

function WorkoutDone({ name, alone, onMap, onExam }: { name: string; alone: number; onMap(): void; onExam(): void }) {
  const cheer = `¡Hiciste los ${WORKOUT_SIZE}${name ? `, ${name}` : ''}!`
  useAutoSpeak(`${cheer} Ya estás lista para la prueba.`)
  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col items-center justify-center gap-8 p-6">
        <span className="text-8xl" aria-hidden>
          ✏️
        </span>
        <Celebration message={cheer} />
        <div className="text-center">
          {alone > 0 && <p className="text-3xl font-black text-ink">{alone === 1 ? 'Uno te salió' : `${alone} te salieron`} sin ayuda</p>}
          <p className="mt-2 text-2xl font-extrabold text-ink/70">Ya estás lista para la prueba.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={onMap} className="card-paper h-20 px-8 text-2xl font-extrabold text-ink">
            🗺️ Ver el mapa
          </button>
          <button onClick={onExam} className="btn-3d h-20 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
            🏅 Hacer la prueba ▶
          </button>
        </div>
      </section>
    </div>
  )
}
