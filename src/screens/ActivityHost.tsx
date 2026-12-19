import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { getSubject } from '../core/subjects/registry'
import { TopBar } from '../ui/TopBar'

export function ActivityHost() {
  const { subjectId = '', stageId = '' } = useParams()
  const navigate = useNavigate()
  const subject = getSubject(subjectId)
  const stage = subject?.islands.flatMap((i) => i.levels).find((l) => l.id === stageId)
  const Activity = stage && subject?.activities?.[stage.id]
  if (!subject || !stage || !Activity || !stage.available) return <Navigate to={`/materia/${subjectId}`} replace />
  const back = `/materia/${subjectId}`
  return (
    <main className="flex h-full flex-col">
      <TopBar title={stage.title} back={back} />
      <div className="min-h-0 flex-1">
        <Activity key={stage.id} stage={stage} onExit={() => navigate(back)} />
      </div>
    </main>
  )
}
