import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { subjects } from '../core/subjects/registry'
import { Avatar } from '../ui/Avatar'
import { SubjectIcon, Stars } from '../ui/scenery/Icons'
import { IslandScene, TurtleMascot } from '../ui/scenery/IslandScene'
import { TopBar } from '../ui/TopBar'

export function SubjectSelect() {
  const navigate = useNavigate()
  const { current } = useProfiles()
  const { speak } = useSpeak()
  const name = current?.displayName ?? ''
  useAutoSpeak(`¡Hola ${name}! ¿A qué isla vamos hoy?`)

  const completed = (id: string) => current?.progress[id as 'math']?.completedStageIds.length ?? 0
  const levels = (id: string) => subjects.find((s) => s.id === id)?.islands.reduce((n, i) => n + i.levels.length, 0) ?? 0

  return (
    <main className="flex h-full flex-col overflow-y-auto">
      <TopBar title="¿A qué isla vamos hoy?" back="/" />
      <div className="flex flex-1 flex-col gap-5 px-6 pb-6">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-paper relative h-[300px] shrink-0 overflow-hidden"
        >
          <IslandScene paletteId="math" className="absolute inset-0 h-full w-full">
            <TurtleMascot x={205} y={168} s={1.1} />
          </IslandScene>
          <div className="absolute inset-y-0 left-0 w-[46%] bg-gradient-to-r from-[#eef3ea] via-[#eef3ea]/90 to-transparent" />
          <div className="relative flex h-full flex-col justify-center gap-3 pl-10">
            <span className="self-start rounded-full border border-[#d8d2bd] bg-paper/80 px-3 py-1 text-sm font-bold uppercase tracking-wider text-ink/70">
              Las islas del saber
            </span>
            <h2 className="text-5xl font-black text-ink">¡Vamos a jugar{name ? `, ${name}` : ''}!</h2>
            <p className="text-xl font-semibold text-ink/70">Tocá una isla para empezar la aventura</p>
            <div className="mt-2 flex items-center gap-5">
              {current && (
                <button onClick={() => void speak(`¡Hola ${name}! ¿A qué isla vamos hoy?`)} className="relative" aria-label="Escuchar">
                  <Avatar config={current.avatar} size={96} />
                  <span className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-sun text-lg shadow">🔊</span>
                </button>
              )}
              <button
                onClick={() => navigate('/materia/math')}
                aria-label="Jugar Matemática"
                className="btn-3d flex h-24 w-24 items-center justify-center rounded-3xl bg-forest"
              >
                <svg viewBox="0 0 24 24" width="44" height="44">
                  <path d="M8 5 L19 12 L8 19 Z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-5 gap-4">
          {subjects.map((s, i) => {
            const active = s.status === 'active'
            return (
              <motion.button
                key={s.id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => (active ? navigate(`/materia/${s.id}`) : void speak(`La isla de ${s.title} llega pronto.`))}
                className="card-paper flex flex-col overflow-hidden text-left"
              >
                <div className="relative h-32">
                  <IslandScene paletteId={s.id} detail="card" className={`h-full w-full ${active ? '' : 'opacity-70 saturate-50'}`} />
                  <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-0.5 text-xs font-extrabold tracking-widest text-ink">ISLA {i + 1}</span>
                  <span className="absolute bottom-3 left-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-paper shadow">
                    <SubjectIcon id={s.id} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <span className="text-2xl font-black text-ink">{s.title}</span>
                  {active ? (
                    <Stars filled={completed(s.id)} total={levels(s.id)} size={16} />
                  ) : (
                    <span className="self-start rounded-full bg-sage px-3 py-0.5 text-sm font-bold text-ink/70">Próximamente</span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </main>
  )
}
