import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { Avatar } from '../ui/Avatar'
import { VolumeButton } from '../ui/VolumeButton'
import { IslandScene, TurtleMascot } from '../ui/scenery/IslandScene'

export function ProfileSelect() {
  const { ready, profiles, select } = useProfiles()
  const { speak } = useSpeak()
  const navigate = useNavigate()
  useAutoSpeak(ready && profiles.length ? '¿Quién va a jugar hoy?' : undefined)

  if (!ready) return null

  return (
    <main className="relative flex h-full flex-col items-center justify-center gap-10 overflow-hidden p-8">
      <IslandScene paletteId="math" className="absolute inset-0 -z-10 h-full w-full opacity-60">
        <TurtleMascot x={120} y={185} s={1.2} />
      </IslandScene>
      <div className="absolute right-6 top-4">
        <VolumeButton />
      </div>
      <h1 className="rounded-3xl bg-paper/85 px-8 py-3 text-5xl font-black text-ink">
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
              className="card-paper flex w-64 flex-col items-center gap-3 p-6 shadow-xl active:scale-95"
              style={{ borderBottom: `10px solid ${p.avatar.color}` }}
            >
              <Avatar config={p.avatar} size={170} />
              <span className="text-4xl font-black text-ink">{p.displayName}</span>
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
            className="flex w-64 flex-col items-center justify-center gap-3 rounded-[2rem] border-4 border-dashed border-[#cfc8b0] bg-paper/70 p-6 text-ink/70 active:scale-95"
          >
            <span className="text-7xl">＋</span>
            <span className="text-2xl font-bold">Nuevo perfil</span>
          </button>
        )}
      </div>
    </main>
  )
}
