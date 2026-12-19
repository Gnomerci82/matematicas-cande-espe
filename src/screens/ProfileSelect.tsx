import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { Avatar } from '../ui/Avatar'

export function ProfileSelect() {
  const { ready, profiles, select } = useProfiles()
  const { speak } = useSpeak()
  const navigate = useNavigate()
  useAutoSpeak(ready && profiles.length ? '¿Quién va a jugar hoy?' : undefined)

  if (!ready) return null

  return (
    <main className="flex h-full flex-col items-center justify-center gap-10 p-8">
      <h1 className="text-5xl font-extrabold">
        {profiles.length ? '¿Quién va a jugar hoy?' : '¡Hola! Creemos los perfiles'}
      </h1>
      <div className="flex flex-wrap items-stretch justify-center gap-8">
        {profiles.map((p, i) => (
          <motion.div key={p.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className="relative">
            <button
              onClick={() => {
                select(p.id)
                void speak(`¡Hola, ${p.displayName}!`)
                navigate('/materias')
              }}
              className="flex w-64 flex-col items-center gap-3 rounded-[2rem] bg-white p-6 shadow-xl active:scale-95"
              style={{ borderBottom: `10px solid ${p.avatar.color}` }}
            >
              <Avatar config={p.avatar} size={170} />
              <span className="text-4xl font-extrabold">{p.displayName}</span>
              <span className="text-xl text-slate-500">
                🐚 {p.shells} · 🏅 {p.achievements.length}
              </span>
            </button>
            <button
              aria-label={`Editar perfil de ${p.displayName}`}
              onClick={() => navigate(`/perfil/${p.id}/editar`)}
              className="absolute -right-3 -top-3 flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-md"
            >
              ✏️
            </button>
          </motion.div>
        ))}
        {profiles.length < 4 && (
          <button
            onClick={() => navigate('/perfil/nuevo')}
            className="flex w-64 flex-col items-center justify-center gap-3 rounded-[2rem] border-4 border-dashed border-slate-300 p-6 text-slate-500 active:scale-95"
          >
            <span className="text-7xl">＋</span>
            <span className="text-2xl font-bold">Nuevo perfil</span>
          </button>
        )}
      </div>
    </main>
  )
}
