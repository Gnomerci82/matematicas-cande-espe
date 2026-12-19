import { motion } from 'framer-motion'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { getSubject } from '../core/subjects/registry'
import { TopBar } from '../ui/TopBar'

export function IslandMap() {
  const { subjectId = '' } = useParams()
  const subject = getSubject(subjectId)
  const navigate = useNavigate()
  const { speak } = useSpeak()
  useAutoSpeak(subject ? 'Elegí una isla para explorar.' : undefined)

  if (!subject || subject.status !== 'active') return <Navigate to="/materias" replace />

  return (
    <main className="flex h-full flex-col">
      <TopBar
        title={subject.title}
        back="/materias"
        right={
          <button onClick={() => navigate('/practica')} className="h-16 rounded-2xl bg-sun px-6 text-xl font-extrabold shadow-md active:scale-95">
            🧺 Taller de práctica
          </button>
        }
      />
      <div className="flex flex-1 gap-8 overflow-x-auto px-8 pb-8">
        {subject.islands.map((island, i) => (
          <motion.section
            key={island.id}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="relative flex min-w-[520px] flex-col rounded-[2.5rem] p-6 shadow-xl"
            style={{ background: `linear-gradient(${island.theme.sky} 55%, ${island.theme.sand} 55%)` }}
          >
            <button onClick={() => void speak(island.title)} className="flex items-center gap-3 self-start rounded-full bg-white/80 px-4 py-2">
              <span className="text-4xl">{island.theme.emoji}</span>
              <span className="text-2xl font-extrabold">{island.title}</span>
            </button>
            <ol className="mt-6 flex flex-1 flex-col justify-around">
              {island.levels.map((lvl, j) => (
                <li key={lvl.id} className="flex items-center gap-4" style={{ marginLeft: j % 2 ? 120 : 20 }}>
                  <button
                    onClick={() => void speak(`${lvl.title}. ${lvl.spokenIntro}${lvl.available ? '' : ' Este nivel llega pronto.'}`)}
                    className={`flex h-20 w-20 items-center justify-center rounded-full text-3xl font-extrabold shadow-lg ${lvl.available ? 'bg-sea text-white' : 'bg-white text-slate-400'}`}
                  >
                    {lvl.available ? lvl.order : '🔒'}
                  </button>
                  <span className="rounded-xl bg-white/80 px-3 py-1 text-xl font-bold">{lvl.title}</span>
                </li>
              ))}
            </ol>
          </motion.section>
        ))}
      </div>
    </main>
  )
}
