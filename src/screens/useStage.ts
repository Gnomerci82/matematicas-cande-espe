import { useParams } from 'react-router-dom'
import { getSubject } from '../core/subjects/registry'
import type { Island, StageDefinition, SubjectModule } from '../core/subjects/types'

/** Materia, isla y nivel de la URL. */
export function useStage(): { subjectId: string; found?: { subject: SubjectModule; island: Island; stage: StageDefinition } } {
  const { subjectId = '', stageId = '' } = useParams()
  const subject = getSubject(subjectId)
  const island = subject?.islands.find((i) => i.levels.some((l) => l.id === stageId))
  const stage = island?.levels.find((l) => l.id === stageId)
  return { subjectId, found: subject && island && stage?.available ? { subject, island, stage } : undefined }
}
