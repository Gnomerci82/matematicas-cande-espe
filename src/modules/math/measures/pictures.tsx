import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { MeasurePicture, RulerThing } from './engine'
import { ItemPic } from './ItemPic'

const INK = '#2f5d46'
const HOUR = '#d08a64'
const MINUTE = '#5f9ba8'
const FONT = 'Nunito Variable, sans-serif'

/** Punto a `r` del centro; 0 = arriba, en sentido del reloj (en vueltas). */
const polar = (turn: number, r: number) => [100 + r * Math.sin(turn * 2 * Math.PI), 100 - r * Math.cos(turn * 2 * Math.PI)] as const

/**
 * Reloj de agujas. `time` está en minutos y puede pasarse de 12 horas: así las agujas
 * siempre giran para el lado correcto. `sweep` pinta los minutos que pasaron desde el 12.
 */
export function Clock({ time, size = 280, sweep = 0, badges = 0 }: { time: number; size?: number; sweep?: number; badges?: number }) {
  const turn = Math.min(sweep, 59.99) / 60
  const [x, y] = polar(turn, 74)
  const hand = (deg: number) => ({ transform: `rotate(${deg}deg)`, transformOrigin: '100px 100px', transition: 'transform 0.7s ease-in-out' })
  return (
    <svg viewBox="-14 -14 228 228" width={size} height={size} aria-hidden>
      <circle cx="100" cy="100" r="96" fill="#fffdf7" stroke="#e0b98c" strokeWidth="8" />
      {sweep > 0 && <path d={`M100 100 L100 26 A74 74 0 ${turn > 0.5 ? 1 : 0} 1 ${x} ${y} Z`} fill={MINUTE} opacity="0.3" />}
      {Array.from({ length: 60 }, (_, i) => {
        const [a, b] = polar(i / 60, 91)
        const [c, d] = polar(i / 60, i % 5 ? 88 : 84)
        return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={INK} strokeWidth={i % 5 ? 1 : 2.5} opacity="0.6" />
      })}
      <line x1="100" y1="108" x2="100" y2="54" stroke={HOUR} strokeWidth="9" strokeLinecap="round" style={hand(time / 2)} />
      <line x1="100" y1="112" x2="100" y2="24" stroke={MINUTE} strokeWidth="5.5" strokeLinecap="round" style={hand(time * 6)} />
      <circle cx="100" cy="100" r="7" fill={INK} />
      {Array.from({ length: 12 }, (_, i) => {
        const [a, b] = polar((i + 1) / 12, 70)
        return (
          <text key={i} x={a} y={b + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill={INK} fontFamily={FONT}>
            {i + 1}
          </text>
        )
      })}
      {Array.from({ length: badges }, (_, i) => {
        const [a, b] = polar((i + 1) / 12, 99)
        return (
          <g key={i}>
            <circle cx={a} cy={b} r="13" fill="#245a40" />
            <text x={a} y={b + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff" fontFamily={FONT}>
              {(i + 1) * 5}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Qué dice cada aguja. */
export function ClockLegend() {
  return (
    <div className="flex flex-col gap-3 text-2xl font-extrabold">
      <span style={{ color: HOUR }}>▬ aguja corta: la hora</span>
      <span style={{ color: MINUTE }}>▬▬ aguja larga: los minutos</span>
    </div>
  )
}

function Count({ children }: { children: ReactNode }) {
  return (
    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex h-9 min-w-9 items-center justify-center rounded-full bg-forest px-1.5 text-lg font-black text-white">
      {children}
    </motion.span>
  )
}

/** Tira de tiempo partida en pedacitos iguales. `step` numera los que se van contando. */
function TimeBar({ total, piece, past, ask, step }: Extract<MeasurePicture, { type: 'timebar' }> & { step: number }) {
  const n = total / piece
  const done = past / piece
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-2">
      <div className="flex">
        {Array.from({ length: n }, (_, i) => {
          const isPast = i < done
          const k = ask === 'past' ? i : i - done
          const counted = k >= 0 && k < step && (ask === 'past') === isPast
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-10 items-end">{counted && <Count>{(k + 1) * piece}</Count>}</div>
              <motion.div
                animate={{ scaleY: counted ? 1.1 : 1 }}
                className={`flex h-24 w-full items-center justify-center border-4 border-[#e0b98c] text-xl font-black ${i ? 'border-l-0' : 'rounded-l-2xl'} ${i === n - 1 ? 'rounded-r-2xl' : ''}`}
                style={{ background: isPast ? '#9cc3c9' : '#fffdf7', color: isPast ? '#fff' : '#2f5d4688' }}
              >
                {piece}
              </motion.div>
            </div>
          )
        })}
      </div>
      <div className="flex justify-between text-xl font-extrabold text-ink/70">
        <span className="flex items-center gap-2">
          <span className="h-5 w-5 rounded bg-[#9cc3c9]" /> ya pasó
        </span>
        {done < n && (
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 rounded border-2 border-[#e0b98c] bg-paper" /> falta
          </span>
        )}
      </div>
    </div>
  )
}

function KiloWeight({ x, y }: { x: number; y: number }) {
  return (
    <motion.g initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }}>
      <g transform={`translate(${x} ${y})`}>
        <circle cx="19" cy="3" r="5" fill="none" stroke="#6b7a86" strokeWidth="3" />
        <path d="M5 8 H33 L37 32 H1 Z" fill="#8fa0ad" stroke="#6b7a86" strokeWidth="1.5" strokeLinejoin="round" />
        <text x="19" y="25" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff" fontFamily={FONT}>
          1 kg
        </text>
      </g>
    </motion.g>
  )
}

/** Balanza de dos platos: la cosa a la izquierda, `weights` pesas de 1 kilo a la derecha. */
export function Balance({ pic, kilos, weights, width = 560 }: { pic: string; kilos: number; weights: number; width?: number }) {
  const tilt = Math.max(-13, Math.min(13, (weights - kilos) * 5))
  const drop = 170 * Math.sin((tilt * Math.PI) / 180)
  const move = { transition: 'transform 0.6s ease-in-out' }
  const pan = (cx: number, dy: number, children: ReactNode) => (
    <g style={{ ...move, transform: `translateY(${dy}px)` }}>
      <path d={`M${cx} 70 L${cx - 72} 190 M${cx} 70 L${cx + 72} 190`} stroke="#b9925f" strokeWidth="2.5" />
      {children}
      <path d={`M${cx - 84} 190 H${cx + 84} Q${cx + 66} 216 ${cx} 216 Q${cx - 66} 216 ${cx - 84} 190 Z`} fill="#e8c78f" stroke="#b9925f" strokeWidth="2.5" />
    </g>
  )
  return (
    <svg viewBox="0 0 560 300" width={width} height={(width * 300) / 560} aria-hidden>
      <path d="M272 70 H288 L292 268 H268 Z" fill="#d9b98f" />
      <path d="M210 284 Q212 264 280 264 Q348 264 350 284 Z" fill="#c49a63" />
      {pan(
        110,
        -drop,
        <foreignObject x="60" y="92" width="100" height="100">
          <ItemPic pic={pic} size={100} />
        </foreignObject>,
      )}
      {pan(
        450,
        drop,
        Array.from({ length: weights }, (_, i) => {
          const row = Math.floor(i / 3)
          const inRow = Math.min(3, weights - row * 3)
          return <KiloWeight key={i} x={450 - (inRow * 40) / 2 + (i % 3) * 40 + 1} y={157 - row * 36} />
        }),
      )}
      <g style={{ ...move, transform: `rotate(${tilt}deg)`, transformOrigin: '280px 70px' }}>
        <rect x="104" y="63" width="352" height="14" rx="7" fill="#c49a63" />
      </g>
      <circle cx="280" cy="70" r="13" fill="#efb08c" stroke="#b9925f" strokeWidth="2.5" />
    </svg>
  )
}

/** Un recuadro por kilo (o litro), con lugar para dos medios. */
function Packs({ pic, units, step }: { pic: 'fideos' | 'botella'; units: number; step: number }) {
  return (
    <div className="flex max-w-[720px] flex-wrap justify-center gap-4">
      {Array.from({ length: units }, (_, u) => (
        <div key={u} className="flex flex-col items-center gap-1 rounded-3xl border-4 border-[#e7d3ab] bg-[#fbf3e0] px-3 py-2">
          <div className="flex gap-1">
            {[0, 1].map((k) => {
              const i = u * 2 + k
              return (
                <div key={k} className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-[#d9c391] bg-paper">
                  {i < step ? (
                    <>
                      <ItemPic pic={pic} size={84} />
                      <span className="absolute -right-2 -top-2">
                        <Count>{i + 1}</Count>
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl font-black text-ink/30">½</span>
                  )}
                </div>
              )
            })}
          </div>
          <span className="text-xl font-extrabold text-ink">{pic === 'fideos' ? '1 kilo' : '1 litro'}</span>
        </div>
      ))}
    </div>
  )
}

const CM = 50

function Bar({ thing, x, w, y }: { thing: RulerThing; x: number; w: number; y: number }) {
  if (thing === 'lapiz')
    return (
      <g>
        <rect x={x} y={y} width="16" height="30" rx="6" fill="#e98f8f" />
        <rect x={x + 14} y={y} width={w - 44} height="30" fill="#f6d58e" stroke="#d9a21f" strokeWidth="1.5" />
        <path d={`M${x + w - 30} ${y} L${x + w} ${y + 15} L${x + w - 30} ${y + 30} Z`} fill="#f3e0c2" stroke="#d9a21f" strokeWidth="1.5" />
        <path d={`M${x + w - 9} ${y + 10.5} L${x + w} ${y + 15} L${x + w - 9} ${y + 19.5} Z`} fill={INK} />
      </g>
    )
  if (thing === 'cinta')
    return (
      <g>
        <rect x={x} y={y + 3} width={w} height="24" fill="#b6a3d4" />
        <path d={`M${x} ${y + 9} H${x + w} M${x} ${y + 21} H${x + w}`} stroke="#fff" strokeWidth="2" strokeDasharray="6 6" />
      </g>
    )
  const n = Math.max(3, Math.round(w / 28))
  const r = w / (2 * n * 0.82 + 0.36)
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={x + r + (i * (w - 2 * r)) / (n - 1)} cy={y + 15} rx={r} ry="15" fill={i % 2 ? '#8fcf9f' : '#a9dcae'} stroke="#5f9f70" strokeWidth="1.2" />
      ))}
      <circle cx={x + w - r * 0.8} cy={y + 11} r="2.6" fill={INK} />
      <path d={`M${x + w - r * 1.1} ${y + 19} q4 4 8 0`} stroke={INK} strokeWidth="1.6" fill="none" />
    </g>
  )
}

/** Regla en centímetros con las cosas apoyadas arriba. `step` cuenta los espacios. */
function Ruler({ bars, ask, step, length = 13 }: { bars: { thing: RulerThing; start: number; length: number }[]; ask: 'length' | 'diff'; step: number; length?: number }) {
  const W = length * CM + 40
  const top = 34
  const ry = top + bars.length * 46
  const from = ask === 'diff' ? bars[1].length : bars[0].start
  const gx = (n: number) => 20 + n * CM
  return (
    <svg viewBox={`0 0 ${W} ${ry + 84}`} width="100%" style={{ maxWidth: 780 }} aria-hidden>
      {bars.map((b, i) => (
        <g key={i}>
          <Bar thing={b.thing} x={gx(b.start)} w={b.length * CM} y={top + i * 46} />
          {[b.start, b.start + b.length].map((n) => (
            <line key={n} x1={gx(n)} x2={gx(n)} y1={top + i * 46 - 4} y2={ry + 8} stroke="#d9694a" strokeWidth="2" strokeDasharray="5 5" />
          ))}
        </g>
      ))}
      <rect x="4" y={ry + 6} width={W - 8} height="70" rx="10" fill="#fdeab8" stroke="#d9b56a" strokeWidth="3" />
      {Array.from({ length: step }, (_, i) => (
        <g key={i}>
          <rect x={gx(from + i) + 1} y={ry + 8} width={CM - 2} height="22" fill="#8fbb78" opacity="0.75" />
          <circle cx={gx(from + i) + CM / 2} cy="16" r="15" fill="#245a40" />
          <text x={gx(from + i) + CM / 2} y="22" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff" fontFamily={FONT}>
            {i + 1}
          </text>
        </g>
      ))}
      {Array.from({ length: length * 2 + 1 }, (_, i) => (
        <line key={i} x1={gx(i / 2)} x2={gx(i / 2)} y1={ry + 8} y2={ry + (i % 2 ? 20 : 30)} stroke={INK} strokeWidth={i % 2 ? 1.2 : 2.5} />
      ))}
      {Array.from({ length: length + 1 }, (_, i) => (
        <text key={i} x={gx(i)} y={ry + 56} textAnchor="middle" fontSize="24" fontWeight="900" fill={INK} fontFamily={FONT}>
          {i}
        </text>
      ))}
      <text x={W - 14} y={ry + 71} textAnchor="end" fontSize="13" fontWeight="800" fill={INK} opacity="0.7" fontFamily={FONT}>
        centímetros
      </text>
    </svg>
  )
}

/** Jarra con una marca por vaso. `water` = vasos de agua que tiene; `counted` numera desde abajo. */
export function Jug({ glasses, water, counted = 0, height = 300 }: { glasses: number; water: number; counted?: number; height?: number }) {
  const H = 250
  const h = H / glasses
  return (
    <svg viewBox="0 0 260 290" height={height} width={(height * 260) / 290} aria-hidden>
      <path d="M200 70 Q252 70 250 130 Q248 185 200 180" fill="none" stroke="#7ba6bb" strokeWidth="13" />
      <rect x="30" y="16" width="172" height={H + 6} rx="16" fill="#f2f9fb" stroke="#7ba6bb" strokeWidth="6" />
      <motion.rect x="34" width="164" rx="12" fill="#9fd0e0" initial={false} animate={{ y: 19 + H - water * h, height: water * h }} transition={{ duration: 0.5 }} />
      {Array.from({ length: glasses - 1 }, (_, i) => (
        <line key={i} x1="34" x2="110" y1={19 + H - (i + 1) * h} y2={19 + H - (i + 1) * h} stroke={INK} strokeWidth="3" opacity="0.65" />
      ))}
      {Array.from({ length: counted }, (_, i) => (
        <g key={i}>
          <circle cx="152" cy={19 + H - (i + 0.5) * h} r={Math.min(15, h / 2 - 1)} fill="#245a40" />
          <text x="152" y={19 + H - (i + 0.5) * h + Math.min(6, h / 5)} textAnchor="middle" fontSize={Math.min(18, h * 0.66)} fontWeight="900" fill="#fff" fontFamily={FONT}>
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  )
}

/**
 * Dibujo de un ejercicio. Con `step` se está midiendo de a poco (en el nivel);
 * sin `step` se ve como en el cuaderno, con todo lo necesario para contestar.
 */
export function MeasurePictureView({ picture: p, step }: { picture: MeasurePicture; step?: number }) {
  const s = step ?? 0
  switch (p.type) {
    case 'none':
      return null
    case 'item':
      return (
        <div className="rounded-[2.5rem] bg-[#fbf3e0] p-6">
          <ItemPic pic={p.pic} size={170} />
        </div>
      )
    case 'timebar':
      return <TimeBar {...p} step={s} />
    case 'clock':
      return <Clock time={p.time} size={330} />
    case 'elapsed':
      return (
        <div className="flex items-center gap-6">
          <Clock time={p.from} size={250} />
          <span className="text-5xl font-black text-ink">→</span>
          <Clock time={p.from + p.minutes} size={300} sweep={p.minutes} badges={s} />
        </div>
      )
    case 'balance':
      return <Balance pic={p.pic} kilos={p.kilos} weights={step ?? p.kilos} />
    case 'packs':
      return <Packs pic={p.pic} units={p.units} step={s} />
    case 'ruler':
      return <Ruler bars={p.bars} ask={p.ask} step={s} />
    case 'jug':
      if (p.used) return <Jug glasses={p.glasses} water={p.glasses - p.used} counted={s} />
      return (
        <div className="flex items-end gap-6">
          <Jug glasses={p.glasses} water={step ?? p.glasses} counted={s} />
          <ItemPic pic="vaso" size={90} />
        </div>
      )
    case 'liters':
      return (
        <div className="flex items-end gap-2">
          {Array.from({ length: p.liters }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="flex h-10 items-end">{i < s && <Count>{(i + 1) * 4}</Count>}</div>
              <Jug glasses={4} water={4} height={p.liters > 3 ? 150 : 200} />
              <span className="text-xl font-extrabold text-ink">1 litro</span>
            </div>
          ))}
        </div>
      )
  }
}
