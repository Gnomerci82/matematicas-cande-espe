import { motion } from 'framer-motion'
import { useAutoSpeak } from '../app/useSpeak'
import { StageIcon } from './scenery/Icons'
import { TurtleMeter } from './TurtleMeter'

interface Props {
  id: string
  title: string
  intro: string
  open: boolean
  completed: boolean
  stars: number
  onPlay(): void
  onSkip(): void
  onClose(): void
}

/** Tarjeta de una parada del mapa: jugar o mostrar que ya se sabe. */
export function StageSheet({ id, title, intro, open, completed, stars, onPlay, onSkip, onClose }: Props) {
  const note = completed ? '¡Ya la completaste! Podés jugar de nuevo.' : open ? intro : 'Se abre cuando completes la parada anterior. Si ya sabés esto, tocá: ¡Ya sé esto!'
  useAutoSpeak(`${title}. ${note}`)
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/30 p-6" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-label={title}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="card-paper relative flex w-full max-w-2xl flex-col items-center gap-5 p-8"
      >
        <button aria-label="Cerrar" onClick={onClose} className="absolute right-4 top-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage text-2xl font-black text-ink">
          ✕
        </button>
        <StageIcon id={id} size={120} />
        <h2 className="text-4xl font-black text-ink">{title}</h2>
        <p className="text-center text-2xl font-bold text-ink/70">{note}</p>
        {open && <TurtleMeter value={stars} total={5} width={380} />}
        <div className="flex flex-wrap justify-center gap-4">
          {!completed && (
            <button onClick={onSkip} className="btn-3d h-20 rounded-2xl bg-sun px-7 text-2xl font-black text-ink">
              💪 ¡Ya sé esto!
            </button>
          )}
          {open && (
            <button onClick={onPlay} className="btn-3d h-20 rounded-2xl bg-forest px-12 text-3xl font-black text-white">
              Jugar ▶
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}
