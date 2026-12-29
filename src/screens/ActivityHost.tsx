import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { pickConcept } from '../core/mission/concepts'
import { nextKind } from '../core/mission/missionReducer'
import { isCompleted, isUnlocked, missionOf, nextStage } from '../core/mission/progress'
import { emptySubjectProgress } from '../core/profile/factory'
import { recordAttempt } from '../core/profile/progress'
import { getSubject } from '../core/subjects/registry'
import type { ConceptQuestion, Island, StageDefinition, SubjectModule } from '../core/subjects/types'
import { ConceptCard } from '../ui/ConceptCard'
import { LessonPlayer } from '../ui/LessonPlayer'
import { StageComplete } from '../ui/StageComplete'
import { TopBar } from '../ui/TopBar'
import { TurtleMeter } from '../ui/TurtleMeter'

/** Busca el nivel de la URL. Si no existe o todavía está cerrado, vuelve al mapa. */
export function ActivityHost() {
  const { subjectId = '', stageId = '' } = useParams()
  const { current } = useProfiles()
  const subject = getSubject(subjectId)
  const island = subject?.islands.find((i) => i.levels.some((l) => l.id === stageId))
  const stage = island?.levels.find((l) => l.id === stageId)
  if (!subject || !island || !stage || !subject.activities?.[stage.id] || !isUnlocked(current?.progress[subject.id], island, stage))
    return <Navigate to={`/materia/${subjectId}`} replace />
  return <StageSession key={stage.id} subject={subject} island={island} stage={stage} />
}

type View = { kind: 'exercise' } | { kind: 'concept'; question: ConceptQuestion } | { kind: 'complete' }

/** Una visita a un nivel: explicación, ejercicios, preguntas conceptuales y llegada a la meta. */
function StageSession({ subject, island, stage }: { subject: SubjectModule; island: Island; stage: StageDefinition }) {
  const navigate = useNavigate()
  const { current, save } = useProfiles()
  const progress = current?.progress[subject.id]
  const mission = missionOf(progress, stage)
  const completed = isCompleted(progress, stage.id)
  const Activity = subject.activities![stage.id]
  const lesson = subject.lessons?.[stage.id]
  const bank = subject.concepts?.[stage.id] ?? []
  const seen = !!progress?.lessonsSeen?.includes(stage.id)

  const askConcept = (): View => ({ kind: 'concept', question: pickConcept(bank, mission.conceptsAsked) })
  /** Al entrar a un nivel ya completo no hay misión: es práctica libre. */
  const [practice] = useState(completed)
  const [showLesson, setShowLesson] = useState(!!lesson && !seen)
  const [round, setRound] = useState(0)
  const [guideFirst, setGuideFirst] = useState(true)
  // Al entrar se empieza con un ejercicio, salvo que solo falte la pregunta conceptual.
  const [view, setView] = useState<View>(() =>
    !completed && bank.length > 0 && mission.independentCorrect >= stage.mission.requiredIndependent - 1 && nextKind(mission, stage.mission) === 'conceptual' ? askConcept() : { kind: 'exercise' },
  )

  const back = `/materia/${subject.id}`
  const map = `${back}?isla=${island.order}`
  const next = nextStage(progress, subject.islands, island, stage)

  const finishLesson = async () => {
    setShowLesson(false)
    setRound((r) => r + 1)
    if (current && !seen) {
      const prev = current.progress[subject.id] ?? emptySubjectProgress()
      await save({ ...current, progress: { ...current.progress, [subject.id]: { ...prev, lessonsSeen: [...(prev.lessonsSeen ?? []), stage.id] } } })
    }
  }

  /** Decide la próxima pantalla. Devuelve true si no es otro ejercicio común. */
  const advance = (): boolean => {
    if (practice) return false
    if (completed) {
      setView({ kind: 'complete' })
      return true
    }
    if (bank.length > 0 && nextKind(mission, stage.mission) === 'conceptual') {
      setView(askConcept())
      setRound((r) => r + 1)
      return true
    }
    return false
  }

  const answerConcept = (question: ConceptQuestion, independent: boolean) => {
    if (!current) return
    void save(
      recordAttempt(current, subject.id, stage, {
        exerciseId: `concept-${question.id}`,
        stageId: stage.id,
        skillId: question.id,
        conceptual: true,
        outcome: independent ? 'independent-correct' : 'assisted',
        hintsUsed: independent ? 0 : 1,
      }),
    )
  }

  const afterConcept = () => {
    if (advance()) return
    setGuideFirst(false)
    setView({ kind: 'exercise' })
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={stage.title}
        back={map}
        below={
          practice ? (
            <span className="text-lg font-extrabold text-ink/60">⭐ Nivel completo · práctica libre</span>
          ) : (
            <TurtleMeter value={mission.independentCorrect} total={stage.mission.requiredIndependent} width={250} />
          )
        }
        right={
          lesson && !showLesson && view.kind === 'exercise' ? (
            <button onClick={() => setShowLesson(true)} className="card-paper h-16 px-5 text-xl font-extrabold text-ink">
              📖 Explicación
            </button>
          ) : undefined
        }
      />
      <div className="min-h-0 flex-1">
        {showLesson && lesson ? (
          <LessonPlayer lesson={lesson} onFinish={() => void finishLesson()} />
        ) : view.kind === 'complete' ? (
          <StageComplete
            title={stage.title}
            name={current?.displayName ?? ''}
            total={stage.mission.requiredIndependent}
            next={next?.title}
            onNext={() => next && navigate(`${back}/nivel/${next.id}`)}
            onMap={() => navigate(map)}
            onWorkout={subject.practice ? () => navigate(`${back}/nivel/${stage.id}/ejercicios`) : undefined}
          />
        ) : view.kind === 'concept' ? (
          <ConceptCard key={`${view.question.id}-${round}`} question={view.question} mode="mission" onAnswered={(ok) => answerConcept(view.question, ok)} onNext={afterConcept} />
        ) : (
          <Activity key={round} stage={stage} guideFirst={guideFirst} onAdvance={advance} />
        )}
      </div>
    </main>
  )
}
