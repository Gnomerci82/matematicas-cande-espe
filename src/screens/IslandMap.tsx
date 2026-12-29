import { motion } from 'framer-motion'
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { getSubject } from '../core/subjects/registry'
import { currentIslandIndex, isCompleted, isUnlocked, missionOf } from '../core/mission/progress'
import { examPassed, isExamOpen, isWorkoutOpen, WORKOUT_SIZE, workoutFinished, workoutOf } from '../core/practice/progress'
import type { Island } from '../core/subjects/types'
import type { SubjectProgress } from '../core/profile/types'
import { StageIcon, Stars } from '../ui/scenery/Icons'
import { PALETTES } from '../ui/scenery/palettes'
import { Tree, TurtleMascot } from '../ui/scenery/IslandScene'
import { StageSheet } from '../ui/StageSheet'
import { TopBar } from '../ui/TopBar'

interface Station {
  id: string
  title: string
  intro: string
  /** Ya programado. */
  available: boolean
  /** Se puede jugar ahora. */
  open: boolean
  stars: number
  to?: string
  /** Las dos paradas que siguen a las estrellas. */
  after?: Extra[]
  /** Ya no queda nada pendiente acá. */
  finished?: boolean
}

interface Extra {
  kind: 'ejercicios' | 'examen'
  label: string
  icon: string
  open: boolean
  done: boolean
  to: string
  /** Qué decir si todavía está cerrada. */
  closed: string
}

const W = 1000
const ROW_H = 330
const COLS = 3
const PAD_X = 170
const PAD_TOP = 120

/** Distancia desde la parada hasta Ejercicios y Prueba. */
const EXTRA_Y = 128
/** En los costados se corren hacia el centro para no tapar la curva del camino. */
const extraX = (x: number) => (x > W * 0.6 ? x - 34 : x < W * 0.4 ? x + 34 : x)

function stationPoints(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / COLS)
    const col = i % COLS
    const c = row % 2 === 0 ? col : COLS - 1 - col
    return { x: PAD_X + (c * (W - 2 * PAD_X)) / (COLS - 1), y: PAD_TOP + row * ROW_H }
  })
}

/** Camino serpenteante que pasa por todas las paradas. */
function roadPath(pts: { x: number; y: number }[]) {
  if (!pts.length) return ''
  let d = `M${pts[0].x - 120} ${pts[0].y}`
  d += ` L${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    if (a.y === b.y) {
      const mx = (a.x + b.x) / 2
      d += ` C${mx} ${a.y - 30} ${mx} ${b.y + 30} ${b.x} ${b.y}`
    } else {
      const out = a.x > W / 2 ? 130 : -130
      d += ` C${a.x + out} ${a.y} ${b.x + out} ${b.y} ${b.x} ${b.y}`
    }
  }
  return d
}

function IslandRoadMap({ island, stations, onStation, onExtra }: { island: Island; stations: Station[]; onStation(s: Station): void; onExtra(e: Extra): void }) {
  const p = PALETTES[island.id] ?? PALETTES[island.subjectId] ?? PALETTES.math
  const pts = stationPoints(stations.length)
  const rows = Math.ceil(stations.length / COLS)
  const H = PAD_TOP + (rows - 1) * ROW_H + 255
  const d = roadPath(pts)
  const firstLevel = stations.findIndex((s) => s.id !== 'taller' && s.open && !s.finished)
  const current = firstLevel >= 0 ? firstLevel : stations.findIndex((s) => s.open && s.stars < 5)
  const trees = [
    [60, 215], [945, 200], [60, 560], [945, 530], [335, 330], [665, 330], [335, 660], [665, 660], [60, 880], [945, 860],
  ].filter(([, y]) => y < H - 40)

  return (
    <div className="relative w-full overflow-hidden rounded-[2.5rem] border-2 border-[#e9e4d4]" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width={W} height={H} fill={p.water} />
        {[...Array(6)].map((_, i) => (
          <path key={i} d={`M${(i * 173) % W} ${(i * 97) % H + 20} q10 -6 20 0`} stroke="#fff" strokeOpacity="0.6" strokeWidth="3" fill="none" />
        ))}
        <rect x="18" y="18" width={W - 36} height={H - 36} rx="90" fill={p.sand} />
        <rect x="32" y="30" width={W - 64} height={H - 64} rx="80" fill={p.hillLight} />
        <ellipse cx={W * 0.4} cy="90" rx="260" ry="40" fill="#fff" opacity="0.25" />
        {trees.map(([x, y], i) => (
          <Tree key={i} x={x} y={y} s={1.6} p={p} kind={i % 3 === 0 ? 'round' : 'pine'} />
        ))}
        {[[400, 210], [640, 300], [360, 520], [640, 560]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l4 -10 l2 6 l4 -9`} stroke={p.treeLight} strokeWidth="2" fill="none" />
        ))}
        <path d={d} stroke="#e3c99a" strokeWidth="46" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#f7e8c6" strokeWidth="38" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#d9bd8c" strokeWidth="3" strokeDasharray="6 12" fill="none" strokeLinecap="round" />
        {pts.map((pt, i) => (
          <ellipse key={i} cx={pt.x} cy={pt.y + 28} rx="80" ry="22" fill={p.hill} opacity="0.35" />
        ))}
        {stations.map((s, i) =>
          s.after ? (
            <path key={s.id} d={`M${pts[i].x} ${pts[i].y + 60} Q${extraX(pts[i].x) - 64} ${pts[i].y + 90} ${extraX(pts[i].x) - 64} ${pts[i].y + EXTRA_Y} H${extraX(pts[i].x) + 64}`} stroke="#f7e8c6" strokeWidth="14" fill="none" strokeLinecap="round" />
          ) : null,
        )}
        {current >= 0 && <TurtleMascot x={pts[current].x - 95} y={pts[current].y + 16} s={1.6} />}
      </svg>

      {stations.map((s, i) => {
        const pt = pts[i]
        const isCurrent = i === current
        return (
          <motion.button
            key={s.id}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.08 * i, type: 'spring', stiffness: 220, damping: 18 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onStation(s)}
            className="absolute flex -translate-x-1/2 -translate-y-[62%] flex-col items-center gap-1"
            style={{ left: `${(pt.x / W) * 100}%`, top: `${(pt.y / H) * 100}%` }}
          >
            <div className={`relative ${isCurrent ? 'rounded-full outline-3 outline-offset-4 outline-dashed outline-peach' : ''}`}>
              <div className={s.open ? '' : 'opacity-50 saturate-50'}>
                <StageIcon id={s.id} size={104} />
              </div>
              <span className={`absolute -left-2 -top-1 flex h-9 w-9 items-center justify-center rounded-full text-lg font-black text-white ${s.open ? 'bg-sea' : 'bg-[#a9ada0]'}`}>
                {i + 1}
              </span>
              {!s.open && <span className="absolute -right-1 top-0 text-2xl">🔒</span>}
              {isCurrent && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-peach px-3 text-sm font-extrabold text-white">
                  Tu parada
                </span>
              )}
            </div>
            <span className={`mt-1 whitespace-nowrap rounded-xl px-3 py-1 text-xl font-extrabold ${isCurrent ? 'bg-[#fff3cf]' : 'bg-paper/85'} text-ink`}>
              {s.title}
            </span>
            <Stars filled={s.stars} />
          </motion.button>
        )
      })}
      {stations.map((s, i) =>
        s.after?.map((e, k) => (
          <button
            key={`${s.id}-${e.kind}`}
            onClick={() => onExtra(e)}
            aria-label={`${e.kind === 'examen' ? 'Prueba' : 'Ejercicios'} de ${s.title}${e.done ? ', listo' : ''}`}
            className="absolute flex w-[124px] -translate-x-1/2 flex-col items-center gap-0.5 active:scale-95"
            style={{ left: `${((extraX(pts[i].x) + (k === 0 ? -64 : 64)) / W) * 100}%`, top: `${((pts[i].y + EXTRA_Y - 32) / H) * 100}%` }}
          >
            <span
              className={`relative flex h-16 w-16 items-center justify-center rounded-full border-4 text-3xl ${e.done ? 'border-[#d9a21f] bg-[#fdeab8]' : 'border-paper bg-[#fff8e8]'} ${e.open ? '' : 'opacity-60 saturate-50'}`}
            >
              {e.icon}
              {e.done && <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-forest text-base font-black text-white">✓</span>}
              {!e.open && <span className="absolute -right-2 -top-2 text-xl">🔒</span>}
            </span>
            <span className="whitespace-nowrap rounded-lg bg-paper/85 px-2 text-base font-extrabold text-ink">{e.label}</span>
          </button>
        )),
      )}
    </div>
  )
}

function extrasOf(progress: SubjectProgress | undefined, base: string, stageId: string): Extra[] {
  const w = workoutOf(progress, stageId)
  const midway = w.done > 0 && w.done < WORKOUT_SIZE
  return [
    {
      kind: 'ejercicios',
      label: midway ? `${w.done} de ${WORKOUT_SIZE}` : 'Ejercicios',
      icon: '✏️',
      open: isWorkoutOpen(progress, stageId),
      done: workoutFinished(progress, stageId),
      to: `${base}/ejercicios`,
      closed: 'Los ejercicios se abren cuando juntes las cinco estrellas.',
    },
    {
      kind: 'examen',
      label: 'Prueba',
      icon: '🏅',
      open: isExamOpen(progress, stageId),
      done: examPassed(progress, stageId),
      to: `${base}/examen`,
      closed: `La prueba se abre cuando termines los ${WORKOUT_SIZE} ejercicios.`,
    },
  ]
}

export function IslandMap() {
  const { subjectId = '' } = useParams()
  const subject = getSubject(subjectId)
  const navigate = useNavigate()
  const { current } = useProfiles()
  const { speak } = useSpeak()
  const [params] = useSearchParams()
  /** Al volver de un nivel se ve su isla; si no, donde jugó por última vez. */
  const [islandIdx, setIslandIdx] = useState(() => {
    const fromLevel = subject?.islands.findIndex((i) => String(i.order) === params.get('isla')) ?? -1
    if (fromLevel >= 0) return fromLevel
    return subject?.islands.length ? currentIslandIndex(current?.progress[subject.id], subject.islands) : 0
  })
  const [selected, setSelected] = useState<Station | null>(null)
  useAutoSpeak(subject ? 'Seguí el camino. Tocá una parada para empezar.' : undefined)

  if (!subject || subject.status !== 'active') return <Navigate to="/materias" replace />
  const island = subject.islands[islandIdx]
  const progress = current?.progress[subject.id]

  const stations: Station[] = [
    ...(subject.id === 'math' && islandIdx === 0
      ? [{ id: 'taller', title: 'Taller de práctica', intro: 'Contamos frutas en la canasta.', available: true, open: true, stars: 0, to: '/practica' }]
      : []),
    ...island.levels.map((l) => ({
      id: l.id,
      title: l.title,
      intro: l.spokenIntro,
      available: l.available,
      open: isUnlocked(progress, island, l),
      stars: isCompleted(progress, l.id) ? 5 : missionOf(progress, l).independentCorrect,
      finished: isCompleted(progress, l.id) && (!subject.practice || examPassed(progress, l.id)),
      after: subject.practice && l.available ? extrasOf(progress, `/materia/${subject.id}/nivel/${l.id}`, l.id) : undefined,
    })),
  ]

  const onExtra = (e: Extra) => {
    if (e.open) navigate(e.to)
    else void speak(e.closed)
  }

  const onStation = (s: Station) => {
    if (s.to) {
      void speak(s.title)
      navigate(s.to)
      return
    }
    if (s.available) {
      setSelected(s)
      return
    }
    void speak(`${s.title}. ${s.intro} Esta parada se abre muy pronto.`)
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar title={subject.title} back="/materias" />
      <nav className="flex gap-3 px-6 pb-3">
        {subject.islands.map((isl, i) => (
          <button
            key={isl.id}
            onClick={() => {
              setIslandIdx(i)
              void speak(isl.title)
            }}
            className={`h-14 rounded-2xl px-5 text-xl font-extrabold ${i === islandIdx ? 'btn-3d bg-forest text-white' : 'card-paper text-ink'}`}
          >
            {isl.theme.emoji} Isla {i + 1} · {isl.title.replace(/^Isla de /, '')}
          </button>
        ))}
      </nav>
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <div className="mx-auto max-w-[1100px]">
          <IslandRoadMap key={island.id} island={island} stations={stations} onStation={onStation} onExtra={onExtra} />
        </div>
      </div>
      {selected && (
        <StageSheet
          id={selected.id}
          title={selected.title}
          intro={selected.intro}
          open={selected.open}
          completed={isCompleted(progress, selected.id)}
          stars={selected.stars}
          onPlay={() => navigate(`/materia/${subject.id}/nivel/${selected.id}`)}
          onSkip={() => navigate(`/materia/${subject.id}/nivel/${selected.id}/prueba`)}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  )
}
