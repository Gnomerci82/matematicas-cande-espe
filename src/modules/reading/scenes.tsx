import { motion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { zoneAt } from '../../ui/DragOrTap'
import type { BuildExercise, ChoiceExercise, ReadingExercise, Stimulus } from './engine/types'
import { Finger, GLOW, Picture, SyllableWord } from './pictures'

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
  /** Leer el cuento en voz alta: no cuenta como ayuda. */
  onListen(): void
}

export function ReadingScene({ ex, ...p }: SceneProps<ReadingExercise>) {
  return ex.kind === 'choice' ? <Choice ex={ex} {...p} /> : <Build ex={ex} {...p} />
}

const sylOn = (hi: string[]) => {
  const at = hi.find((h) => h.startsWith('syl'))
  return at ? Number(at.slice(3)) : undefined
}

function StimulusView({ s, hi, solved, compact = false, onSay }: { s: Stimulus; hi: string[]; solved: boolean; /** Más chico y sin la palabra escrita: abajo se arma. */ compact?: boolean; onSay(t: string): void }) {
  const glow = hi.includes('stim') ? GLOW : ''
  if (s.kind === 'picture') {
    const on = sylOn(hi)
    return (
      <button type="button" aria-label={`Escuchar ${s.name}`} onClick={() => onSay(s.name)} className={`flex min-w-52 flex-col items-center gap-1 rounded-3xl bg-[#fbf3e0] px-6 ${compact ? 'py-1' : 'py-3'} ${glow}`}>
        <Picture pic={s.pic} size={compact ? 92 : 118} />
        {!compact && (solved || on !== undefined) ? <SyllableWord syllables={s.syllables} on={on} size={44} /> : <span className="text-2xl">🔊</span>}
      </button>
    )
  }
  if (s.kind === 'word')
    return (
      <div className={`rounded-3xl bg-[#fbf3e0] px-12 py-7 ${glow}`}>
        <SyllableWord syllables={s.syllables} on={sylOn(hi)} colored={hi.length > 0 || solved} size={96} />
      </div>
    )
  if (s.kind === 'sentence' && s.text) {
    const [before, after] = s.text.split('___')
    return (
      <p className={`rounded-3xl bg-[#fbf3e0] px-10 py-6 text-center text-5xl font-black leading-tight text-ink ${glow}`}>
        {before}
        {after !== undefined && <span className="mx-1 inline-block w-40 border-b-4 border-dashed border-[#cdb27a]">&nbsp;</span>}
        {after}
      </p>
    )
  }
  return null
}

function Choice({ ex, ...p }: SceneProps<ChoiceExercise>) {
  const s = ex.stimulus
  const story = s.kind === 'story'
  const options = ex.options.map((o) => {
    const right = p.solved && o.id === ex.answerId
    const picked = p.sel[0] === o.id
    return (
      <motion.button
        key={o.id}
        type="button"
        aria-label={o.text ?? o.say ?? 'Dibujo'}
        aria-pressed={picked}
        disabled={p.locked || p.tried.includes(o.id)}
        animate={{ scale: picked ? 1.04 : 1, opacity: p.tried.includes(o.id) ? 0.35 : 1 }}
        onClick={() => p.onChange([o.id], o.say)}
        className={`relative flex items-center justify-center rounded-3xl border-4 font-black text-ink ${picked || right ? 'border-forest bg-[#e3f0d8]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${p.hi.includes(o.id) ? GLOW : ''} ${
          story ? 'min-h-20 w-full px-5 py-2 text-3xl leading-tight' : o.pic ? 'min-w-44 px-5 py-3' : 'min-h-24 min-w-32 px-8 py-4 text-5xl'
        }`}
      >
        {o.pic ? <Picture pic={o.pic} size={ex.options.length > 3 ? 126 : 140} /> : o.text}
        {p.target === o.id && <Finger />}
      </motion.button>
    )
  })
  if (s.kind === 'story')
    return (
      <div className="grid h-full w-full grid-cols-[1.5fr_1fr] items-center gap-7">
        <div className={`relative flex flex-col gap-1.5 rounded-3xl bg-[#fbf3e0] px-5 ${s.lines.length > 4 ? 'py-3' : 'py-5'} ${p.hi.includes('stim') ? GLOW : ''}`}>
          <div className="mb-1 flex items-center gap-3">
            <span aria-hidden className="text-5xl">
              {s.emoji}
            </span>
            <span className="flex-1 text-3xl font-black text-sea">{s.title}</span>
            <button type="button" onClick={p.onListen} disabled={p.locked} className="card-paper h-14 shrink-0 px-4 text-lg font-extrabold text-ink disabled:opacity-40">
              👂 Escuchar
            </button>
          </div>
          {s.lines.map((l, i) => (
            <p key={i} className={`rounded-xl px-2 py-0.5 font-bold leading-snug text-ink transition-colors ${s.lines.length > 4 ? 'text-[1.5rem]' : 'text-3xl'} ${p.hi.includes(`line${i}`) ? 'bg-sun' : ''}`}>
              {l}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-5">{options}</div>
      </div>
    )
  return (
    <div className="flex flex-col items-center gap-8">
      <StimulusView s={s} hi={p.hi} solved={p.solved} onSay={p.onSay} />
      <div className="flex justify-center gap-5">{options}</div>
    </div>
  )
}

/** Pieza que se toca o se arrastra. */
function Piece({ text, disabled, finger, glow, big, onPick }: { text: string; disabled: boolean; finger?: boolean; glow?: boolean; big: boolean; onPick(zone?: string): void }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <motion.button
      ref={ref}
      type="button"
      disabled={disabled}
      drag={!disabled}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.12, zIndex: 50 }}
      onTap={() => !disabled && onPick()}
      onDragEnd={(e) => {
        const at = 'changedTouches' in e && e.changedTouches.length ? e.changedTouches[0] : (e as PointerEvent)
        const zone = zoneAt(at.clientX, at.clientY, ref.current)
        if (zone) onPick(zone)
      }}
      className={`relative flex touch-none items-center justify-center rounded-2xl border-4 border-[#e0c48f] bg-[#fff3d6] font-black text-ink ${big ? 'h-24 min-w-28 px-6 text-5xl' : 'h-20 min-w-20 px-5 text-4xl'} ${glow ? GLOW : ''}`}
    >
      {text}
      {finger && <Finger />}
    </motion.button>
  )
}

function Slot({ id, big, children }: { id: string; big: boolean; children?: ReactNode }) {
  return (
    <div data-dropzone={id} className={`flex items-center justify-center rounded-2xl ${children ? '' : 'border-4 border-dashed border-[#cdb27a] bg-paper'} ${big ? 'h-24 min-w-28' : 'h-20 min-w-24'}`}>
      {children}
    </div>
  )
}

function Build({ ex, ...p }: SceneProps<BuildExercise>) {
  const words = ex.stimulus.kind === 'sentence'
  const put = (tile: string, zone?: string) => {
    const at = zone?.startsWith('slot') ? Number(zone.slice(4)) : p.sel.indexOf('')
    // Al soltarla fuera de un lugar no pasa nada.
    if (zone === 'tray' || at < 0) return
    p.onChange(p.sel.map((id, i) => (i === at ? tile : id === tile ? '' : id)), words ? undefined : ex.tiles.find((t) => t.id === tile)?.text.toLowerCase())
  }
  const takeOut = (i: number) => p.onChange(p.sel.map((id, k) => (k === i ? '' : id)))
  return (
    <div className="flex flex-col items-center gap-4">
      <StimulusView s={ex.stimulus} hi={p.hi} solved={p.solved} compact onSay={p.onSay} />
      <div className={`flex ${words ? 'gap-3' : 'gap-2'}`}>
        {p.sel.map((id, i) => {
          const tile = ex.tiles.find((t) => t.id === id)
          return (
            <Slot key={i} id={`slot${i}`} big={!words}>
              {tile && <Piece key={tile.id} text={tile.text} big={!words} disabled={p.locked} onPick={(zone) => (!zone || zone === 'tray' ? takeOut(i) : put(tile.id, zone))} />}
            </Slot>
          )
        })}
      </div>
      <div data-dropzone="tray" className="flex min-h-28 items-center gap-4 rounded-3xl bg-sage/60 px-6 py-2">
        {ex.tiles.map((t) =>
          p.sel.includes(t.id) ? (
            <span key={t.id} className="h-16 w-16 rounded-2xl bg-paper/50" />
          ) : (
            <Piece key={t.id} text={t.text} big={!words} disabled={p.locked} finger={p.target === t.id} onPick={(zone) => put(t.id, zone)} />
          ),
        )}
      </div>
    </div>
  )
}
