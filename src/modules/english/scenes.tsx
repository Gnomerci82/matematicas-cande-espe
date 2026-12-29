import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { en } from '../../services/voice/language'
import type { BuildExercise, EnglishExercise, PickExercise } from './engine/types'
import { Picture } from './pictures'

interface SceneProps<E> {
  ex: E
  sel: string[]
  /** Opciones ya probadas que no eran. */
  tried: string[]
  hi: string[]
  /** Dónde va la manito. */
  target?: string
  locked: boolean
  solved: boolean
  onChange(next: string[], say?: string): void
  onSay(text: string): void
}

const GLOW = 'outline-6 outline-solid outline-peach'

/** Manito que muestra dónde tocar. */
export function Finger() {
  return (
    <span aria-hidden className="tap-finger pointer-events-none absolute -bottom-7 left-1/2 z-20 text-4xl">
      👆
    </span>
  )
}

function Card({ id, p, onPick, selected, className, children }: { id: string; p: Omit<SceneProps<unknown>, 'ex'>; onPick(): void; selected: boolean; className: string; children: ReactNode }) {
  const gone = p.tried.includes(id)
  return (
    <motion.button
      type="button"
      data-opt={id}
      aria-pressed={selected}
      disabled={p.locked || gone}
      animate={{ scale: selected ? 1.05 : 1, opacity: gone ? 0.35 : 1 }}
      onClick={onPick}
      className={`relative flex items-center justify-center rounded-3xl border-4 ${selected ? 'border-forest bg-[#e3f0d8]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${p.hi.includes(id) ? GLOW : ''} ${className}`}
    >
      {children}
      {p.target === id && <Finger />}
    </motion.button>
  )
}

/** Tarjeta que habla en inglés cada vez que se toca. */
const SoundCard = ({ text, onSay }: { text: string; onSay(t: string): void }) => (
  <button type="button" data-sound lang="en" onClick={() => onSay(en(text))} className="btn-3d flex min-h-24 items-center gap-4 rounded-3xl bg-sun px-8 py-3 text-4xl font-black text-ink active:scale-95">
    <span aria-hidden>🔊</span>
    {text}
  </button>
)

export function EnglishScene({ ex, ...p }: SceneProps<EnglishExercise>) {
  return ex.kind === 'pick' ? <PickScene ex={ex} {...p} /> : <BuildScene ex={ex} {...p} />
}

function PickScene({ ex, ...p }: SceneProps<PickExercise>) {
  const words = ex.show === 'words'
  // "¿Cuántos hay?" se responde contando: el número escrito no se muestra.
  const digit = p.solved || ex.pic?.kind !== 'number'
  return (
    <div className="flex w-full flex-col items-center gap-8">
      {(ex.pic || ex.sound) && (
        <div className="flex items-center gap-6">
          {ex.pic && <Picture pic={ex.pic} size={words ? 170 : 130} digit={digit} />}
          {ex.sound && <SoundCard text={ex.sound} onSay={p.onSay} />}
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-5">
        {ex.options.map((o) => (
          <Card
            key={o.id}
            id={o.id}
            p={p}
            selected={p.sel[0] === o.id}
            // Al tocar un dibujo no se dice la palabra: sería la respuesta.
            onPick={() => p.onChange([o.id], words ? en(o.en) : undefined)}
            className={words ? 'min-h-24 min-w-44 gap-3 px-6 py-3 text-3xl font-black text-ink' : 'min-h-48 min-w-48 p-4'}
          >
            {words ? (
              <>
                <span aria-hidden className="text-2xl">🔊</span>
                <span lang="en">{o.en}</span>
              </>
            ) : (
              <Picture pic={o.pic} size={150} />
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}

function BuildScene({ ex, ...p }: SceneProps<BuildExercise>) {
  const text = (id: string) => ex.chips.find((c) => c.id === id)!.text
  const chip = 'min-h-20 min-w-24 px-6 text-3xl font-black text-ink'
  return (
    <div className="flex w-full flex-col items-center gap-7">
      <Picture pic={ex.pic!} size={150} />
      <div className="flex min-h-24 items-center gap-3 rounded-3xl bg-[#fbf3e0] px-5 py-2" data-slots>
        {ex.order.map((_, i) =>
          p.sel[i] ? (
            <Card key={i} id={p.sel[i]} p={{ ...p, target: undefined }} selected={p.solved} onPick={() => p.onChange(p.sel.filter((x) => x !== p.sel[i]))} className={chip}>
              <span lang="en">{text(p.sel[i])}</span>
            </Card>
          ) : (
            <span key={i} className="flex h-20 min-w-24 items-center justify-center rounded-3xl border-4 border-dashed border-[#cdb27a] bg-paper text-3xl font-black text-[#cdb27a]">
              {i + 1}
            </span>
          ),
        )}
      </div>
      <div className="flex min-h-24 items-center gap-4">
        {ex.chips
          .filter((c) => !p.sel.includes(c.id))
          .map((c) => (
            <Card key={c.id} id={c.id} p={p} selected={false} onPick={() => p.onChange([...p.sel, c.id], en(c.text))} className={chip}>
              <span lang="en">{c.text}</span>
            </Card>
          ))}
      </div>
    </div>
  )
}
