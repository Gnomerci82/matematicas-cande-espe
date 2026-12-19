import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { emptySubjectProgress } from '../core/profile/factory'
import { getSubject } from '../core/subjects/registry'
import { LessonPlayer } from '../ui/LessonPlayer'
import { TopBar } from '../ui/TopBar'

export function ActivityHost() {
  const { subjectId = '', stageId = '' } = useParams()
  const navigate = useNavigate()
  const { current, save } = useProfiles()
  const subject = getSubject(subjectId)
  const stage = subject?.islands.flatMap((i) => i.levels).find((l) => l.id === stageId)
  const Activity = stage && subject?.activities?.[stage.id]
  const lesson = stage && subject?.lessons?.[stage.id]
  const seen = !!(current && subject && current.progress[subject.id]?.lessonsSeen?.includes(stageId))
  const [showLesson, setShowLesson] = useState(!!lesson && !seen)
  const [round, setRound] = useState(0)

  if (!subject || !stage || !Activity || !stage.available) return <Navigate to={`/materia/${subjectId}`} replace />
  const back = `/materia/${subjectId}`

  const finishLesson = async () => {
    setShowLesson(false)
    setRound((r) => r + 1)
    if (current && !seen) {
      const prev = current.progress[subject.id] ?? emptySubjectProgress()
      await save({ ...current, progress: { ...current.progress, [subject.id]: { ...prev, lessonsSeen: [...(prev.lessonsSeen ?? []), stage.id] } } })
    }
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={stage.title}
        back={back}
        right={
          lesson && !showLesson ? (
            <button onClick={() => setShowLesson(true)} className="card-paper h-16 px-5 text-xl font-extrabold text-ink">
              📖 Explicación
            </button>
          ) : undefined
        }
      />
      <div className="min-h-0 flex-1">
        {showLesson && lesson ? (
          <LessonPlayer key={`lesson-${stage.id}`} lesson={lesson} onFinish={() => void finishLesson()} />
        ) : (
          <Activity key={`${stage.id}-${round}`} stage={stage} onExit={() => navigate(back)} />
        )}
      </div>
    </main>
  )
}
