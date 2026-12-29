import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak } from '../app/useSpeak'
import { pickConcept } from '../core/mission/concepts'
import { nextStage } from '../core/mission/progress'
import { addExam, EXAM_CONCEPTS, EXAM_SIZE, gradeExam, isExamOpen, withProgress, type ExamAnswer } from '../core/practice/progress'
import type { ConceptQuestion, Island, StageDefinition, SubjectModule } from '../core/subjects/types'
import { Bilingual } from '../ui/Bilingual'
import { Celebration } from '../ui/Celebration'
import { ConceptCard } from '../ui/ConceptCard'
import { TurtleMascot } from '../ui/scenery/IslandScene'
import { StepDots } from '../ui/StepDots'
import { TopBar } from '../ui/TopBar'
import { useStage } from './useStage'

/** Parada "Prueba": 10 preguntas sin ayuda, para ver si el tema se entendió. */
export function Exam() {
  const { subjectId, found } = useStage()
  const { current } = useProfiles()
  const [attempt, setAttempt] = useState(0)
  if (!found?.subject.practice || !isExamOpen(current?.progress[found.subject.id], found.stage.id)) return <Navigate to={`/materia/${subjectId}`} replace />
  return <ExamSession key={`${found.stage.id}-${attempt}`} {...found} onRetry={() => setAttempt(attempt + 1)} />
}

interface Answer extends ExamAnswer {
  /** Lo que se muestra en el repaso. */
  solution: string
}

function pickTwo(bank: ConceptQuestion[]) {
  const first = pickConcept(bank, [])
  return [first, pickConcept(bank, [first.id])]
}

function ExamSession({ subject, island, stage, onRetry }: { subject: SubjectModule; island: Island; stage: StageDefinition; onRetry(): void }) {
  const navigate = useNavigate()
  const { current, save } = useProfiles()
  const { build, Exercise } = subject.practice!
  const [items] = useState(() => build(stage.id, current?.age ?? 7, 'exam', EXAM_SIZE - EXAM_CONCEPTS.length))
  const [questions] = useState(() => pickTwo(subject.concepts![stage.id]))
  const [started, setStarted] = useState(false)
  const [answers, setAnswers] = useState<Answer[]>([])
  const back = `/materia/${subject.id}`
  const map = `${back}?isla=${island.order}`
  const index = answers.length
  const finished = index >= EXAM_SIZE
  const conceptIdx = EXAM_CONCEPTS.indexOf(index)
  const item = items[index - EXAM_CONCEPTS.filter((c) => c < index).length]
  const next = nextStage(current?.progress[subject.id], subject.islands, island, stage)

  const answer = (a: Answer) => {
    const all = [...answers, a]
    setAnswers(all)
    // Los caparazones se suman al final, para no ir mostrando cuáles estuvieron bien.
    if (all.length === EXAM_SIZE && current) void save(withProgress(current, subject.id, (p) => addExam(p, stage.id, all, new Date().toISOString()), gradeExam(all).correct))
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={`Prueba · ${stage.title}`}
        back={map}
        below={started ? <StepDots done={index} total={EXAM_SIZE} label={finished ? '¡Terminaste!' : `${index + 1} de ${EXAM_SIZE}`} /> : undefined}
      />
      <div className="min-h-0 flex-1">
        {!started ? (
          <ExamIntro title={stage.title} onStart={() => setStarted(true)} />
        ) : finished ? (
          <ExamResult
            name={current?.displayName ?? ''}
            title={stage.title}
            answers={answers}
            next={next?.title}
            onNext={() => next && navigate(`${back}/nivel/${next.id}`)}
            onMap={() => navigate(map)}
            onPractice={() => navigate(`${back}/nivel/${stage.id}/ejercicios`)}
            onRetry={onRetry}
          />
        ) : conceptIdx >= 0 ? (
          <ConceptCard
            key={index}
            question={questions[conceptIdx]}
            mode="test"
            onAnswered={(correct) => {
              const q = questions[conceptIdx]
              answer({ correct, conceptual: true, solution: `${q.question} ${q.options.find((o) => o.id === q.correctOptionId)?.label}` })
            }}
          />
        ) : (
          <Exercise key={index} stage={stage} item={item} mode="exam" onAnswered={(correct) => answer({ correct, conceptual: false, solution: item.solution })} />
        )}
      </div>
    </main>
  )
}

function Turtle() {
  return (
    <svg viewBox="-30 -20 70 45" width="170" height="110" aria-hidden className="shrink-0">
      <TurtleMascot x={0} y={0} s={1} />
    </svg>
  )
}

function ExamIntro({ title, onStart }: { title: string; onStart(): void }) {
  const text = `Son ${EXAM_SIZE} preguntas para mostrar lo que ya sabés. Las hacés vos sola, sin apuro.`
  useAutoSpeak(`Prueba de ${title}. ${text}`)
  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col items-center justify-center gap-7 p-6">
        <Turtle />
        <p className="text-4xl font-black text-ink">Prueba: {title}</p>
        <p className="max-w-2xl text-center text-2xl font-extrabold leading-snug text-ink/70">{text}</p>
        <button onClick={onStart} className="btn-3d h-20 rounded-2xl bg-forest px-12 text-3xl font-black text-white">
          Empezar ▶
        </button>
      </section>
    </div>
  )
}

interface ResultProps {
  name: string
  title: string
  answers: Answer[]
  next?: string
  onNext(): void
  onMap(): void
  onPractice(): void
  onRetry(): void
}

function ExamResult({ name, title, answers, next, onNext, onMap, onPractice, onRetry }: ResultProps) {
  const { correct, total, passed } = gradeExam(answers)
  const who = name ? `, ${name}` : ''
  const cheer = passed ? `¡Ya lo entendiste${who}!` : `¡Terminaste la prueba${who}!`
  const detail = passed ? `Ganaste la medalla de “${title}”.` : 'Hagamos algunos ejercicios más y la probás de nuevo.'
  useAutoSpeak(`${cheer} ${detail}`)
  const review = answers.filter((a) => !a.correct)
  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col items-center justify-center gap-6 p-6">
        <div className="flex items-center gap-6">
          {passed ? (
            <span className="text-8xl" aria-hidden>
              🏅
            </span>
          ) : (
            <Turtle />
          )}
          {passed ? <Celebration message={cheer} /> : <p className="text-4xl font-black text-ink">{cheer}</p>}
        </div>
        <p className="text-2xl font-extrabold text-ink/70">{detail}</p>
        <div className="w-full max-w-3xl rounded-3xl bg-sage/70 p-5 text-ink">
          <p className="text-xl font-black">
            Para los grandes: {correct} de {total} bien, sin ayuda
          </p>
          {review.length > 0 && (
            <>
              <p className="mt-2 text-lg font-extrabold text-ink/70">Para repasar:</p>
              <ul className="mt-1 max-h-44 columns-1 overflow-y-auto text-lg font-bold">
                {review.map((a, i) => (
                  <li key={i}>• <Bilingual>{a.solution}</Bilingual></li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="flex gap-4">
          <button onClick={onMap} className="card-paper h-20 px-7 text-2xl font-extrabold text-ink">
            🗺️ Ver el mapa
          </button>
          {!passed && (
            <button onClick={onRetry} className="card-paper h-20 px-7 text-2xl font-extrabold text-ink">
              Otra prueba
            </button>
          )}
          {!passed ? (
            <button onClick={onPractice} className="btn-3d h-20 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
              ✏️ Más ejercicios ▶
            </button>
          ) : (
            next && (
              <button onClick={onNext} className="btn-3d h-20 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
                Seguir: {next} ▶
              </button>
            )
          )}
        </div>
      </section>
    </div>
  )
}
