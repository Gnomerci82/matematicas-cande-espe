import { motion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { zoneAt } from '../../ui/DragOrTap'
import type { Color, GridExercise, GroupsExercise, Item, LogicExercise, MysteryExercise, OddExercise, OrderExercise, PatternExercise } from './engine/types'
import { COLORS, colorOne } from './engine/words'
import { CritterPicture, FILL, Figure, Finger, ItemPicture } from './figures'

interface SceneProps<E> {
  ex: E
  sel: string[]
  tried: string[]
  hi: string[]
  out: string[]
  /** Dónde va la manito. */
  target?: string
  locked: boolean
  solved: boolean
  onChange(next: string[], say?: string): void
  onSay(text: string): void
}

export function LogicScene({ ex, ...p }: SceneProps<LogicExercise>) {
  switch (ex.kind) {
    case 'odd':
      return <OddScene ex={ex} {...p} />
    case 'pattern':
      return <PatternScene ex={ex} {...p} />
    case 'grid':
      return <GridScene ex={ex} {...p} />
    case 'groups':
      return <GroupsScene ex={ex} {...p} />
    case 'order':
      return <OrderScene ex={ex} {...p} />
    case 'mystery':
      return <MysteryScene ex={ex} {...p} />
  }
}

const GLOW = 'outline-6 outline-solid outline-peach'

/** Se toca para elegir. Con `zone`, también se puede arrastrar hasta ese lugar. */
function Piece({ label, selected, dim, glow, finger, disabled, zone, onPick, className = '', children }: { label: string; selected?: boolean; dim?: boolean; glow?: boolean; finger?: boolean; disabled?: boolean; zone?: string; onPick(droppedOn?: string): void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      drag={!!zone && !disabled}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.15, zIndex: 50 }}
      animate={{ scale: selected ? 1.05 : 1, opacity: dim ? 0.35 : 1 }}
      onTap={() => !disabled && onPick()}
      onDragEnd={(e) => {
        const p = 'changedTouches' in e && e.changedTouches.length ? e.changedTouches[0] : (e as PointerEvent)
        const at = zoneAt(p.clientX, p.clientY, ref.current)
        if (zone && at?.startsWith(zone)) onPick(at)
      }}
      className={`relative flex items-center justify-center rounded-3xl border-4 ${zone ? 'touch-none' : ''} ${selected ? 'border-forest bg-[#e3f0d8]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${glow ? GLOW : ''} ${className}`}
    >
      {children}
      {finger && <Finger />}
    </motion.button>
  )
}

/** Lugar vacío donde va la respuesta. */
function Gap({ size, item, glow, zone = 'gap' }: { size: number; item?: Item; glow?: boolean; zone?: string }) {
  return (
    <div data-dropzone={zone} className={`flex items-center justify-center rounded-2xl border-4 border-dashed border-[#cdb27a] bg-paper ${glow ? GLOW : ''}`} style={{ width: size, height: size }}>
      {item ? (
        <motion.div initial={{ scale: 0.4 }} animate={{ scale: 1 }}>
          <ItemPicture item={item} size={size * 0.76} />
        </motion.div>
      ) : (
        <span className="text-4xl font-black text-[#cdb27a]">?</span>
      )}
    </div>
  )
}

function Options({ items, size, p }: { items: Item[]; size: number; p: Omit<SceneProps<unknown>, 'ex'> }) {
  return items.map((o) => (
    <Piece
      key={o.id}
      label={o.name}
      zone="gap"
      selected={p.sel[0] === o.id}
      dim={p.tried.includes(o.id)}
      glow={p.hi.includes(o.id)}
      finger={p.target === o.id}
      disabled={p.locked || p.tried.includes(o.id)}
      onPick={() => p.onChange([o.id], `${o.name}.`)}
      className="p-3"
    >
      <ItemPicture item={o} size={size} />
    </Piece>
  ))
}

function OddScene({ ex, ...p }: SceneProps<OddExercise>) {
  const size = ex.items.length > 4 ? 136 : 168
  return (
    <div className="flex justify-center gap-5">
      {ex.items.map((it) => (
        <Piece
          key={it.id}
          label={it.name}
          selected={p.sel[0] === it.id}
          dim={p.tried.includes(it.id)}
          glow={p.hi.includes(it.id)}
          finger={p.target === it.id}
          disabled={p.locked || p.tried.includes(it.id)}
          onPick={() => p.onChange([it.id], `${it.name}.`)}
          className="p-5"
        >
          <ItemPicture item={it} size={size} />
        </Piece>
      ))}
    </div>
  )
}

function PatternScene({ ex, ...p }: SceneProps<PatternExercise>) {
  const size = ex.row.length > 9 ? 88 : ex.row.length > 7 ? 98 : 116
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-2 rounded-[2rem] bg-[#fbf3e0] p-4">
        {ex.row.map((fig, i) =>
          i === ex.gap ? (
            <Gap key={i} size={size} item={ex.options.find((o) => o.id === p.sel[0])} glow={p.hi.includes(`p${i}`)} />
          ) : (
            <div key={i} className={`flex items-center justify-center rounded-2xl bg-paper ${p.hi.includes(`p${i}`) ? GLOW : ''}`} style={{ width: size, height: size }}>
              <Figure fig={fig} size={size * 0.78} />
            </div>
          ),
        )}
      </div>
      <div className="flex gap-6">
        <Options items={ex.options} size={88} p={p} />
      </div>
    </div>
  )
}

function GridScene({ ex, ...p }: SceneProps<GridExercise>) {
  const size = ex.rows.length > 2 ? 104 : 116
  const head = 'flex items-center justify-center rounded-2xl bg-[#ece6f6]'
  return (
    <div className="flex items-center gap-12">
      <div className="grid gap-2 rounded-[2rem] bg-[#fbf3e0] p-4" style={{ gridTemplateColumns: `${ex.headers ? '64px ' : ''}repeat(${ex.cols.length}, auto)` }}>
        {ex.headers && <span />}
        {ex.headers &&
          ex.cols.map((s, c) => (
            <div key={s} className={`${head} h-16 ${p.hi.includes(`c${c}`) ? GLOW : ''}`}>
              {/* Sin color: el título solo habla de la forma. */}
              <div style={{ filter: 'grayscale(1)' }}>
                <Figure fig={{ shape: s, color: 'violet', size: 'big' }} size={44} />
              </div>
            </div>
          ))}
        {ex.rows.map((color, r) => [
          ex.headers && (
            <div key={`h${r}`} className={`${head} ${p.hi.includes(`r${r}`) ? GLOW : ''}`}>
              <svg viewBox="0 0 40 40" width="42" height="42" aria-hidden>
                <path d="M20 4 C30 6 37 14 35 24 C33 34 22 38 13 34 C4 30 2 19 7 11 C10 6 15 3 20 4 Z" fill={FILL[color]} />
              </svg>
            </div>
          ),
          ...ex.cols.map((shape, c) =>
            r === ex.gap[0] && c === ex.gap[1] ? (
              <Gap key={c} size={size} item={ex.options.find((o) => o.id === p.sel[0])} glow={p.hi.includes(`${r}-${c}`)} />
            ) : (
              <div key={c} className={`flex items-center justify-center rounded-2xl bg-paper ${p.hi.includes(`${r}-${c}`) ? GLOW : ''}`} style={{ width: size, height: size }}>
                <Figure fig={{ shape, color, size: 'big' }} size={size * 0.74} />
              </div>
            ),
          ),
        ])}
      </div>
      <div className="grid grid-cols-2 gap-5">
        <Options items={ex.options} size={96} p={p} />
      </div>
    </div>
  )
}

function GroupsScene({ ex, ...p }: SceneProps<GroupsExercise>) {
  return (
    <div className="flex justify-center gap-6">
      {ex.boxes.map((b, i) => (
        <Piece
          key={b.id}
          label={`Caja ${i + 1}`}
          selected={p.sel[0] === b.id}
          dim={p.tried.includes(b.id) || p.out.includes(b.id)}
          glow={p.hi.includes(b.id)}
          finger={p.target === b.id}
          disabled={p.locked || p.tried.includes(b.id)}
          onPick={() => p.onChange([b.id])}
          className="w-[320px] flex-wrap content-center gap-3 p-4 !min-h-[250px]"
        >
          {b.figs.map((f, k) => (
            <Figure key={k} fig={f} size={86} />
          ))}
        </Piece>
      ))}
    </div>
  )
}

function Clue({ id, icon, text, glow, onSay }: { id: string; icon: ReactNode; text: string; glow: boolean; onSay(t: string): void }) {
  return (
    <button key={id} type="button" onClick={() => onSay(text)} className={`card-paper flex w-full items-center gap-3 px-4 py-2 text-left text-xl font-extrabold leading-tight text-ink ${glow ? GLOW : ''}`}>
      <span className="flex shrink-0 items-center">{icon}</span>
      <span className="flex-1">{text}</span>
      <span aria-hidden>🔊</span>
    </button>
  )
}

/** De más alto a más bajo, para mostrar el resultado. */
const HEIGHTS = [1.55, 1.25, 0.98, 0.74]

function OrderScene({ ex, ...p }: SceneProps<OrderExercise>) {
  const n = ex.order.length
  const label = (i: number) => (ex.theme === 'race' ? `${i + 1}.º` : i === 0 ? 'Más alto' : i === n - 1 ? 'Más bajo' : '')
  /** Va al lugar donde se soltó o, con un toque, al primero libre. */
  const place = (c: Color, slot?: number) => {
    const next = p.sel.map((x) => (x === c ? '' : x))
    const at = slot ?? next.indexOf('')
    if (at < 0) return
    next[at] = c
    p.onChange(next, `${colorOne(c)}.`)
  }
  return (
    <div className="grid w-full grid-cols-[400px_1fr] items-center gap-6">
      <div className="flex flex-col gap-3">
        {ex.clues.map((c, i) => {
          const pair = c.text.toLowerCase().startsWith(`el ${colorOne(c.first)}`) ? [c.first, c.second] : [c.second, c.first]
          return <Clue key={i} id={`clue${i}`} text={c.text} glow={p.hi.includes(`clue${i}`)} onSay={p.onSay} icon={pair.map((color) => <CritterPicture key={color} critter={{ color }} size={50} stretch={1.25} />)} />
        })}
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-3">
          {p.sel.map((c, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div data-dropzone={`slot${i}`} className={`flex h-[150px] w-[122px] items-end justify-center rounded-3xl border-4 border-dashed pb-1 ${c ? 'border-forest bg-[#e3f0d8]' : 'border-[#cdb27a] bg-[#fbf3e0]'}`}>
                {c ? (
                  <button type="button" aria-label={`Sacar ${colorOne(c as Color)}`} disabled={p.locked} onClick={() => p.onChange(p.sel.map((x, k) => (k === i ? '' : x)))} className={`rounded-2xl ${p.hi.includes(c) ? GLOW : ''}`}>
                    <CritterPicture critter={{ color: c as Color }} size={134} stretch={p.solved && ex.theme === 'height' ? (n === 3 ? HEIGHTS[i + (i === 2 ? 1 : 0)] : HEIGHTS[i]) : 1.25} />
                  </button>
                ) : (
                  <span className="mb-12 text-4xl font-black text-[#cdb27a]">{i + 1}</span>
                )}
              </div>
              <span className="h-7 text-lg font-extrabold text-ink/70">{label(i)}</span>
            </div>
          ))}
        </div>
        <div className="flex h-[126px] items-center gap-4">
          {ex.tray
            .filter((c) => !p.sel.includes(c))
            .map((c) => (
              <Piece key={c} label={colorOne(c)} zone="slot" glow={p.hi.includes(c)} finger={p.target === c} disabled={p.locked} onPick={(at) => place(c, at ? Number(at.slice(4)) : undefined)} className="px-4 py-1">
                <CritterPicture critter={{ color: c }} size={108} stretch={1.25} />
              </Piece>
            ))}
        </div>
      </div>
    </div>
  )
}

/** Dibujo de la pista, para quien todavía no lee. */
function ClueIcon({ text }: { text: string }) {
  const color = COLORS.find((c) => text.includes(colorOne(c)))
  const no = text.startsWith('No ')
  return (
    <span className="relative flex h-11 w-11 items-center justify-center text-3xl" aria-hidden>
      {color ? <span className="h-9 w-9 rounded-full" style={{ background: FILL[color] }} /> : text.includes('sombrero') ? '🎩' : text.includes('anteojos') ? '👓' : '🎈'}
      {no && (
        <svg viewBox="0 0 44 44" className="absolute inset-0">
          <circle cx="22" cy="22" r="19" fill="none" stroke="#c0392b" strokeWidth="4" />
          <path d="M9 35 L35 9" stroke="#c0392b" strokeWidth="4" />
        </svg>
      )}
    </span>
  )
}

function MysteryScene({ ex, ...p }: SceneProps<MysteryExercise>) {
  const n = ex.critters.length
  const toggle = (id: string) => {
    if (p.sel.includes(id)) p.onChange(p.sel.filter((x) => x !== id))
    // El último no se puede tachar: es el misterioso.
    else if (p.sel.length < ex.critters.length - 1) p.onChange([...p.sel, id])
  }
  const last = p.sel.length === ex.critters.length - 1
  return (
    <div className="grid w-full grid-cols-[340px_1fr] items-center gap-8">
      <div className="flex flex-col gap-3">
        {ex.clues.map((c, i) => (
          <Clue key={i} id={`clue${i}`} text={c.text} glow={p.hi.includes(`clue${i}`)} onSay={p.onSay} icon={<ClueIcon text={c.text} />} />
        ))}
      </div>
      <div className={`grid justify-center gap-4 ${n !== 4 ? 'grid-cols-[repeat(3,auto)]' : 'grid-cols-[repeat(4,auto)]'}`}>
        {ex.critters.map((c, i) => {
          const crossed = p.sel.includes(c.id) || p.out.includes(c.id)
          return (
            <Piece
              key={c.id}
              label={`Bichito ${i + 1}: ${colorOne(c.color)}${c.hat ? ', sombrero' : ''}${c.glasses ? ', anteojos' : ''}${c.balloon ? ', globo' : ''}${crossed ? ', descartado' : ''}`}
              selected={last && !p.sel.includes(c.id)}
              glow={p.hi.includes(c.id)}
              finger={p.target === c.id}
              disabled={p.locked}
              onPick={() => toggle(c.id)}
              className="px-4 py-1"
            >
              <span style={{ opacity: crossed ? 0.35 : 1 }}>
                <CritterPicture critter={c} size={n === 3 ? 178 : 142} />
              </span>
              {crossed && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 flex items-center justify-center text-7xl font-black text-[#c0392b]" aria-hidden>
                  ✕
                </motion.span>
              )}
            </Piece>
          )
        })}
      </div>
    </div>
  )
}
