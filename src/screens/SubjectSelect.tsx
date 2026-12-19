import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { subjects } from '../core/subjects/registry'
import { TopBar } from '../ui/TopBar'

export function SubjectSelect() {
  const navigate = useNavigate()
  const { speak } = useSpeak()
  useAutoSpeak('¿Qué querés aprender hoy?')

  return (
    <main className="flex h-full flex-col">
      <TopBar title="¿Qué querés aprender hoy?" back="/" />
      <div className="grid flex-1 grid-cols-5 items-center gap-6 px-8 pb-8">
        {subjects.map((s, i) => {
          const active = s.status === 'active'
          return (
            <motion.button
              key={s.id}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.07 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (active) navigate(`/materia/${s.id}`)
                else void speak(`${s.title} llega pronto.`)
              }}
              className={`relative flex aspect-[3/4] flex-col items-center justify-center gap-4 rounded-[2rem] p-4 shadow-xl ${active ? '' : 'opacity-60 grayscale-[40%]'}`}
              style={{ background: s.color }}
            >
              <span className="text-7xl">{s.emoji}</span>
              <span className="text-2xl font-extrabold text-white drop-shadow">{s.title}</span>
              {!active && <span className="absolute top-4 rounded-full bg-white px-3 py-1 text-base font-bold text-slate-600">Próximamente</span>}
            </motion.button>
          )
        })}
      </div>
    </main>
  )
}
