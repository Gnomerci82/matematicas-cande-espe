import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { DISSOLVES, PAINTS, thing } from './engine/things'
import type { Bench, Floor, Level, Side } from './engine/types'

const INK = '#2f5d46'
const WATER = '#9fd3e6'
const GLASS = '#7ba6bb'
const SHADOW = '#2d3142'

/** Dibujos propios, en un cuadro de 80x80. */
const DRAWINGS: Record<string, ReactNode> = {
  corcho: (
    <>
      <path d="M22 16 H58 L54 66 H26 Z" fill="#dcb27c" stroke="#a87c48" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 28 h4 M44 36 h5 M34 46 h5 M44 54 h4" stroke="#a87c48" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  tronco: (
    <>
      <rect x="6" y="26" width="62" height="30" rx="14" fill="#a9764a" stroke="#74502f" strokeWidth="3" />
      <path d="M18 36 H46 M24 46 H52" stroke="#74502f" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="64" cy="41" rx="10" ry="15" fill="#e7c796" stroke="#74502f" strokeWidth="3" />
      <ellipse cx="64" cy="41" rx="4.5" ry="7" fill="none" stroke="#a9764a" strokeWidth="2" />
    </>
  ),
  pluma: (
    <g transform="rotate(35 40 40)">
      <path d="M40 4 Q58 24 50 58 H30 Q22 24 40 4 Z" fill="#b9d3ea" stroke="#6f97b8" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 12 V76 M40 30 L30 24 M40 42 L29 36 M40 30 L50 24 M40 42 L51 36" stroke="#6f97b8" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  patito: (
    <g fill="#f7cf3d" stroke="#c99a1c" strokeWidth="3" strokeLinejoin="round">
      <path d="M12 44 Q20 50 32 44 Q60 38 70 34 Q74 66 42 66 Q14 66 12 44 Z" />
      <circle cx="28" cy="30" r="16" />
      <path d="M14 30 L3 34 L14 39 Z" fill="#f08c35" stroke="#c96a1c" />
      <circle cx="24" cy="26" r="2" fill={SHADOW} stroke="none" />
    </g>
  ),
  sandia: (
    <>
      <ellipse cx="40" cy="42" rx="35" ry="26" fill="#6fae5a" stroke="#3f7a3a" strokeWidth="3" />
      <path d="M22 21 Q14 42 22 63 M34 16.5 Q29 42 34 67.5 M46 16.5 Q51 42 46 67.5 M58 21 Q66 42 58 63" stroke="#3f7a3a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </>
  ),
  piedra: (
    <>
      <path d="M8 58 Q6 36 24 24 Q42 12 60 28 Q76 42 72 60 Q40 70 8 58 Z" fill="#a4a8ab" stroke="#6f7478" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 36 Q32 28 42 30" stroke="#d5d8d9" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  moneda: (
    <>
      <circle cx="40" cy="40" r="26" fill="#eac456" stroke="#b18a24" strokeWidth="3.5" />
      <circle cx="40" cy="40" r="18" fill="none" stroke="#b18a24" strokeWidth="2" />
      <text x="40" y="51" textAnchor="middle" fontSize="30" fontWeight="900" fill="#8a6914" fontFamily="Nunito Variable, sans-serif">
        1
      </text>
    </>
  ),
  bolita: (
    <>
      <circle cx="40" cy="42" r="22" fill="#8fd0c4" stroke="#4c9a8c" strokeWidth="3" />
      <path d="M28 52 Q32 32 52 34 Q44 50 28 52 Z" fill="#f08c35" />
      <circle cx="33" cy="33" r="4.5" fill="#fff" />
    </>
  ),
  'plasti-bola': <circle cx="40" cy="42" r="22" fill="#e98f8f" stroke="#b95f5f" strokeWidth="3" />,
  'plasti-barco': <path d="M4 34 Q8 62 28 62 H52 Q72 62 76 34 Q66 46 40 46 Q14 46 4 34 Z" fill="#e98f8f" stroke="#b95f5f" strokeWidth="3" strokeLinejoin="round" />,
  'plasti-palo': <rect x="3" y="34" width="74" height="15" rx="7.5" fill="#e98f8f" stroke="#b95f5f" strokeWidth="3" />,
  clavo: (
    <g transform="rotate(40 40 40)" fill="#a9b2b8" stroke="#6d777e" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M36 14 H44 V60 L40 74 L36 60 Z" />
      <rect x="26" y="6" width="28" height="8" rx="3" />
    </g>
  ),
  tuerca: (
    <>
      <path d="M40 10 L66 25 V55 L40 70 L14 55 V25 Z" fill="#a9b2b8" stroke="#6d777e" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="40" cy="40" r="13" fill="#fffaf0" stroke="#6d777e" strokeWidth="3.5" />
    </>
  ),
  goma: (
    <g transform="rotate(-18 40 40)">
      <rect x="8" y="24" width="64" height="32" rx="7" fill="#f4a3b5" stroke="#c46f83" strokeWidth="3" />
      <rect x="40" y="24" width="32" height="32" rx="4" fill="#5b9bd0" stroke="#3b74a4" strokeWidth="3" />
    </g>
  ),
  aluminio: (
    <>
      <path d="M10 22 L30 16 L48 22 L70 14 L66 40 L72 62 L48 66 L28 62 L8 68 L14 44 Z" fill="#dfe5e8" stroke="#98a4ab" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 16 L34 40 L28 62 M48 22 L50 44 L48 66 M14 44 L34 40 L50 44 L66 40" stroke="#b6c0c6" strokeWidth="2.5" fill="none" />
    </>
  ),
  hielo: (
    <>
      <path d="M14 26 L42 14 L68 26 V56 L42 70 L14 56 Z" fill="#cdeaf5" stroke="#7fb6cf" strokeWidth="3" strokeLinejoin="round" />
      <path d="M14 26 L42 38 L68 26 M42 38 V70" stroke="#7fb6cf" strokeWidth="2.5" fill="none" />
      <path d="M22 38 V50" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  manteca: (
    <>
      <path d="M10 34 L24 24 H72 V48 L60 60 H10 Z" fill="#f9e48f" stroke="#cfae3c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M10 34 H60 V60 M60 34 L72 24" stroke="#cfae3c" strokeWidth="2.5" fill="none" />
    </>
  ),
  agua: cup(WATER),
  jugo: cup('#f7b267'),
  leche: cup('#ffffff'),
  vaso: <path d="M20 12 H60 L55 72 H25 Z" fill="#e6f4f8" fillOpacity="0.6" stroke={GLASS} strokeWidth="3" strokeLinejoin="round" />,
  ventana: (
    <>
      <rect x="12" y="8" width="56" height="66" rx="3" fill="#e0f1f7" fillOpacity="0.6" stroke="#c99a6b" strokeWidth="6" />
      <path d="M24 34 L40 18 M28 48 L54 22" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  bolsa: (
    <>
      <path d="M20 26 Q20 6 30 6 Q36 6 36 24 H44 Q44 6 50 6 Q60 6 60 26 L66 72 H14 Z" fill="#e6f4f8" fillOpacity="0.55" stroke={GLASS} strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 38 L24 60" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  madera: (
    <>
      <rect x="22" y="6" width="36" height="68" rx="4" fill="#c99a6b" stroke="#96693f" strokeWidth="3" />
      <path d="M32 14 V66 M42 12 V40 M48 34 V68" stroke="#96693f" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  charco: <path d="M6 54 Q8 42 28 42 Q40 34 54 42 Q76 44 73 56 Q66 68 40 66 Q10 68 6 54 Z" fill={WATER} stroke={GLASS} strokeWidth="2.5" />,
  remera: shirt('#7fa9dc', '#4d78ac'),
}

function cup(fill: string) {
  return (
    <>
      <path d="M20 12 H60 L55 72 H25 Z" fill="#eef7f9" stroke={GLASS} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22.5 26 H57.5 L53.5 69 H26.5 Z" fill={fill} />
    </>
  )
}
function shirt(fill: string, edge: string) {
  return <path d="M28 14 Q40 24 52 14 L74 26 L66 42 L58 38 V70 H22 V38 L14 42 L6 26 Z" fill={fill} stroke={edge} strokeWidth="3" strokeLinejoin="round" />
}

export const hasPicture = (id: string) => id in DRAWINGS || !!thing(id).emoji || id in STUFF

/** Una cosa centrada en (x, y), de `s` unidades de lado. */
export function ThingG({ id, x, y, s, shadow }: { id: string; x: number; y: number; s: number; shadow?: boolean }) {
  const own = DRAWINGS[id]
  return (
    <g style={shadow ? { filter: 'brightness(0)' } : undefined}>
      {own ? (
        <g transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 80})`}>{own}</g>
      ) : (
        <text x={x} y={y + s * 0.29} textAnchor="middle" fontSize={s * 0.8}>
          {thing(id).emoji}
        </text>
      )}
    </g>
  )
}

const spring = { type: 'spring', stiffness: 60, damping: 13 } as const

function Water({ b, tested }: { b: Extract<Bench, { k: 'water' }>; tested: boolean }) {
  return (
    <>
      <path d="M22 84 V188 Q22 194 30 194 H170 Q178 194 178 188 V84" fill="#eef7f9" />
      <motion.g initial={false} animate={{ y: tested ? (b.floats ? 57 : 121) : 0 }} transition={tested ? { ...spring, damping: b.floats ? 6 : 16 } : { duration: 0 }}>
        <ThingG id={b.thing} x={100} y={41} s={66} />
      </motion.g>
      <path d="M22 106 Q41 100 61 106 T100 106 T139 106 T178 106 V188 Q178 194 170 194 H30 Q22 194 22 188 Z" fill={WATER} opacity="0.55" />
      <path d="M22 84 V188 Q22 194 30 194 H170 Q178 194 178 188 V84" fill="none" stroke={GLASS} strokeWidth="4" strokeLinecap="round" />
    </>
  )
}

function Magnet({ b, tested }: { b: Extract<Bench, { k: 'magnet' }>; tested: boolean }) {
  return (
    <>
      <rect x="14" y="184" width="172" height="10" rx="5" fill="#d9b98f" />
      <motion.g initial={false} animate={{ y: tested ? 14 : 0 }}>
        <path d="M62 78 V50 A38 38 0 0 1 138 50 V78 H112 V52 A12 12 0 0 0 88 52 V78 Z" fill="#e2574c" stroke="#a83c33" strokeWidth="3" strokeLinejoin="round" />
        <path d="M62 62 H88 V78 H62 Z M112 62 H138 V78 H112 Z" fill="#dfe5e8" stroke="#98a4ab" strokeWidth="3" />
      </motion.g>
      <motion.g initial={false} animate={{ y: tested && b.sticks ? -26 : 0 }} transition={tested ? { ...spring, delay: 0.5, stiffness: 160 } : { duration: 0 }}>
        <ThingG id={b.thing} x={100} y={150} s={68} />
      </motion.g>
    </>
  )
}

function Poles({ b, tested }: { b: Extract<Bench, { k: 'poles' }>; tested: boolean }) {
  const hex = { red: '#e2574c', blue: '#3f7fd0' }
  const other = { red: 'blue', blue: 'red' } as const
  const shift = tested ? (b.a !== b.b ? 14 : -10) : 0
  const bar = (x: number, left: 'red' | 'blue', right: 'red' | 'blue') => (
    <>
      <rect x={x} y="82" width="34" height="38" rx="5" fill={hex[left]} />
      <rect x={x + 34} y="82" width="34" height="38" rx="5" fill={hex[right]} />
      <rect x={x} y="82" width="68" height="38" rx="5" fill="none" stroke={SHADOW} strokeOpacity="0.35" strokeWidth="3" />
    </>
  )
  return (
    <>
      <rect x="6" y="124" width="188" height="10" rx="5" fill="#d9b98f" />
      <motion.g initial={false} animate={{ x: shift }} transition={{ ...spring, stiffness: 180 }}>
        {bar(18, other[b.a], b.a)}
      </motion.g>
      <motion.g initial={false} animate={{ x: -shift }} transition={{ ...spring, stiffness: 180 }}>
        {bar(114, b.b, other[b.b])}
      </motion.g>
    </>
  )
}

const BLOB = 'M-34 4 C-38 -22 -14 -36 6 -32 C30 -28 40 -8 34 12 C28 34 -2 38 -18 30 C-28 25 -33 16 -34 4 Z'
export function Blob({ color, x, y, s = 1 }: { color: string; x: number; y: number; s?: number }) {
  return <path d={BLOB} transform={`translate(${x} ${y}) scale(${s})`} fill={PAINTS[color].hex} stroke={INK} strokeOpacity="0.25" strokeWidth="3" />
}
const Ask = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r="28" fill="#fffaf0" stroke="#cdb27a" strokeWidth="4" strokeDasharray="9 7" />
    <text x={x} y={y + 13} textAnchor="middle" fontSize="38" fontWeight="900" fill="#cdb27a" fontFamily="Nunito Variable, sans-serif">
      ?
    </text>
  </>
)

function Paint({ b, tested }: { b: Extract<Bench, { k: 'paint' }>; tested: boolean }) {
  return (
    <>
      <Blob color={b.a} x={50} y={50} s={0.95} />
      <text x="100" y="64" textAnchor="middle" fontSize="40" fontWeight="900" fill={INK}>
        +
      </text>
      {b.ask === 'b' && !tested ? <Ask x={150} y={50} /> : <Blob color={b.b} x={150} y={50} s={0.95} />}
      <path d="M100 86 V104 M92 97 L100 106 L108 97" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {b.ask === 'result' && !tested ? (
        <Ask x={100} y={152} />
      ) : (
        <motion.g initial={b.ask === 'result' ? { scale: 0.2, rotate: -120 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.9 }}>
          <Blob color={b.result} x={100} y={152} s={1.15} />
        </motion.g>
      )}
    </>
  )
}

/** Granitos y pedacitos: color, forma y tamaño. */
const STUFF: Record<string, { fill: string; edge: string; r: number; rx?: number }> = {
  sal: { fill: '#ffffff', edge: '#b9c4ca', r: 3.4 },
  azucar: { fill: '#fdfdfd', edge: '#c8bfa8', r: 4 },
  bicarbonato: { fill: '#f3f6f8', edge: '#b9c4ca', r: 3 },
  polvo: { fill: '#f08c35', edge: '#c96a1c', r: 3.2 },
  cafe: { fill: '#6b4327', edge: '#46290f', r: 3.6 },
  miel: { fill: '#eaa92e', edge: '#c4841a', r: 6.5 },
  arena: { fill: '#e0bd7c', edge: '#b28d49', r: 3.2 },
  arroz: { fill: '#fffaf0', edge: '#b5a888', r: 3, rx: 6 },
  aceite: { fill: '#f0cd45', edge: '#c9a21c', r: 6.5 },
  piedritas: { fill: '#a4a8ab', edge: '#6f7478', r: 7.5 },
  lentejas: { fill: '#a98352', edge: '#7a5a32', r: 5, rx: 6.5 },
  fideos: { fill: '#f6d98a', edge: '#cfa648', r: 3.4, rx: 11 },
  botones: { fill: '#e98f8f', edge: '#b95f5f', r: 8 },
}

/** Montoncito: siempre los mismos lugares, para que no salte al redibujar. */
function Pile({ stuff, x, y, wide = 1 }: { stuff: string; x: number; y: number; wide?: number }) {
  const { fill, edge, r, rx = r } = STUFF[stuff]
  const rows = r > 6 ? [4, 3, 2] : [8, 7, 5, 3]
  return rows.map((n, row) =>
    Array.from({ length: n }, (_, i) => (
      <ellipse
        key={`${row}-${i}`}
        cx={x + (i - (n - 1) / 2) * r * 2 * wide + ((i * 7 + row * 5) % 3) - 1}
        cy={y - row * r * 1.5}
        rx={rx}
        ry={r}
        transform={rx > r ? `rotate(${((i * 37 + row * 53) % 70) - 35} ${x + (i - (n - 1) / 2) * r * 2 * wide} ${y - row * r * 1.5})` : undefined}
        fill={fill}
        stroke={edge}
        strokeWidth="1.5"
      />
    )),
  )
}

function Jar({ b, tested }: { b: Extract<Bench, { k: 'jar' }>; tested: boolean }) {
  const oil = b.stuff === 'aceite'
  return (
    <>
      <path d="M46 72 H154 V184 Q154 194 144 194 H56 Q46 194 46 184 Z" fill="#eef7f9" />
      <motion.path initial={false} animate={{ fill: tested && b.dissolves ? DISSOLVES[b.stuff] : '#bfe2ee' }} transition={{ duration: 1.4, delay: tested ? 0.8 : 0 }} d="M48 94 H152 V184 Q152 192 144 192 H56 Q48 192 48 184 Z" />
      {oil && tested && <motion.rect initial={{ height: 0 }} animate={{ height: 20 }} transition={{ delay: 0.9, duration: 0.8 }} x="48" y="92" width="104" fill="#f0cd45" opacity="0.9" />}
      <motion.g
        initial={false}
        animate={tested ? { y: oil ? 70 : 128, opacity: b.dissolves || oil ? 0 : 1 } : { y: 0, opacity: 1 }}
        transition={tested ? { y: { duration: 0.9, ease: 'easeIn' }, opacity: { delay: oil ? 0.7 : 1, duration: oil ? 0.3 : 1.3 } } : { duration: 0 }}
      >
        <Pile stuff={b.stuff} x={92} y={58} />
      </motion.g>
      <motion.g initial={false} animate={tested ? { rotate: [0, 9, -7, 9, -5, 0] } : { rotate: 0 }} transition={{ duration: 1.8, delay: 0.5 }} style={{ originY: 0 }}>
        <path d="M150 30 L128 164" stroke="#98a4ab" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="126" cy="172" rx="9" ry="13" fill="#c3ccd1" stroke="#98a4ab" strokeWidth="2.5" transform="rotate(9 126 172)" />
      </motion.g>
      <path d="M46 72 V184 Q46 194 56 194 H144 Q154 194 154 184 V72" fill="none" stroke={GLASS} strokeWidth="4" strokeLinecap="round" />
    </>
  )
}

const Sun = ({ x, y, r = 16 }: { x: number; y: number; r?: number }) => (
  <g>
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={x} y1={y - r - 5} x2={x} y2={y - r - 12} stroke="#f0b93a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} ${x} ${y})`} />
    ))}
    <circle cx={x} cy={y} r={r} fill="#fbd45c" stroke="#f0b93a" strokeWidth="3" />
  </g>
)
const Flake = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => (
  <g stroke="#7fb6cf" strokeWidth="2.5" strokeLinecap="round">
    {[0, 60, 120].map((a) => (
      <line key={a} x1={x - r} y1={y} x2={x + r} y2={y} transform={`rotate(${a} ${x} ${y})`} />
    ))}
  </g>
)

const DRIPS: Record<string, string> = { hielo: WATER, helado: '#fbeec6', chocolate: '#7a4a2b', manteca: '#f9e48f' }

function Heat({ b, tested }: { b: Extract<Bench, { k: 'heat' }>; tested: boolean }) {
  const bg = { sun: '#fff1c2', shade: '#dcebd0', fridge: '#eaf3f6', freezer: '#d3e8f3' }[b.place]
  const cold = b.place === 'freezer' || b.place === 'fridge'
  const on = tested ? b.change : 'same'
  const slow = { duration: 1.8, delay: 0.3 }
  return (
    <>
      <rect x="6" y="6" width="188" height="188" rx="20" fill={bg} stroke={cold ? '#a9c3cf' : '#ecdcae'} strokeWidth={cold ? 7 : 3} />
      {b.place === 'sun' && <Sun x={40} y={42} />}
      {b.place === 'shade' && <path d="M10 60 Q8 12 60 12 H140 Q192 12 190 60 Q170 78 150 62 Q126 80 102 62 Q78 80 54 62 Q28 78 10 60 Z" fill="#79a66b" />}
      {b.place === 'freezer' && [[34, 36], [100, 28], [166, 38]].map(([x, y]) => <Flake key={x} x={x} y={y} />)}
      <path d="M20 166 H180" stroke={cold ? '#a9c3cf' : '#dcc48e'} strokeWidth="6" strokeLinecap="round" />
      {(on === 'melt' || on === 'slow') && (
        <motion.ellipse cx="100" cy="162" ry="12" fill={DRIPS[b.thing]} stroke={INK} strokeOpacity="0.2" strokeWidth="2.5" initial={{ rx: 0 }} animate={{ rx: on === 'melt' ? 66 : 40 }} transition={slow} />
      )}
      <motion.g
        initial={false}
        // Se achata contra la mesa, no hacia el centro.
        style={{ originY: 1 }}
        animate={on === 'melt' ? { scaleY: 0.1, scaleX: 1.15, opacity: 0 } : on === 'slow' ? { scaleY: 0.72, scaleX: 1, opacity: 1 } : on === 'dry' && b.thing === 'charco' ? { scale: 0.12, opacity: 0.4 } : { scaleX: 1, scaleY: 1, scale: 1, opacity: 1 }}
        transition={tested ? slow : { duration: 0 }}
      >
        <ThingG id={b.thing} x={100} y={b.thing === 'charco' ? 134 : 118} s={92} />
      </motion.g>
      {b.thing === 'remera' && (
        <motion.g initial={false} animate={{ opacity: on === 'dry' ? 0 : 1 }} transition={slow} fill="#d8f1fb" stroke="#3d6e96" strokeWidth="1.5">
          {[[84, 104], [106, 120], [121, 98], [90, 138], [112, 146]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y} q-9 13 0 17 q9 -4 0 -17 Z`} />
          ))}
        </motion.g>
      )}
      {on === 'dry' &&
        [74, 100, 126].map((x, i) => (
          <motion.path key={x} d={`M${x} 118 q-8 -10 0 -20 t0 -20`} stroke="#8fc4d8" strokeWidth="4" fill="none" strokeLinecap="round" initial={{ opacity: 0, y: 14 }} animate={{ opacity: [0, 1, 0], y: -24 }} transition={{ duration: 1.5, delay: 0.4 + i * 0.25, repeat: 1 }} />
        ))}
      {on === 'freeze' && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={slow}>
          <path d="M74 88 H126 L121 159 H79 Z" fill="#e4f5fc" fillOpacity="0.55" />
          <Flake x={92} y={108} r={11} />
          <Flake x={110} y={136} r={11} />
        </motion.g>
      )}
    </>
  )
}

const Flashlight = ({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) => (
  <g transform={`rotate(${rotate} ${x} ${y})`}>
    <rect x={x - 16} y={y - 7} width="20" height="14" rx="3" fill="#6b7f95" />
    <path d={`M${x + 4} ${y - 7} L${x + 14} ${y - 13} V${y + 13} L${x + 4} ${y + 7} Z`} fill="#8fa3b8" />
    <rect x={x + 14} y={y - 13} width="4" height="26" rx="2" fill="#fbd45c" />
  </g>
)

const NEAR_X: Record<Level, number> = { 3: 54, 2: 76, 1: 100 }
const SHADOW_SIZE: Record<Level, number> = { 3: 104, 2: 68, 1: 42 }

function Wall({ b, tested }: { b: Extract<Bench, { k: 'wall' }>; tested: boolean }) {
  const x = NEAR_X[b.near]
  const size = SHADOW_SIZE[b.near]
  return (
    <>
      <rect x="4" y="10" width="192" height="180" rx="16" fill="#e9e6f2" />
      <rect x="122" y="10" width="74" height="180" rx="12" fill={tested ? '#fff3c4' : '#d9d4e8'} />
      {tested && <motion.path initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} d="M36 100 L122 16 V184 Z" fill="#fff0a8" />}
      <Flashlight x={20} y={100} />
      {tested && (
        // La pared se ve de costado: la sombra queda angosta y alta.
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: b.clear ? 0.12 : 0.72 }} transition={{ delay: 0.4 }}>
          <g transform={`translate(159 100) scale(${Math.min(1, 72 / size)} 1) translate(-159 -100)`}>
            <ThingG id={b.thing} x={159} y={100} s={size} shadow />
          </g>
        </motion.g>
      )}
      <ThingG id={b.thing} x={x} y={100} s={36} />
      <path d={`M${x} 122 V176`} stroke="#b3aac8" strokeWidth="4" />
      <path d="M12 178 H120" stroke="#b3aac8" strokeWidth="5" strokeLinecap="round" />
    </>
  )
}

function FloorLight({ b, tested }: { b: Extract<Bench, { k: 'floor' }>; tested: boolean }) {
  const lamp: Record<Side, [number, number, number]> = { left: [28, 60, 35], right: [172, 60, 145], top: [100, 22, 90] }
  const beam: Record<Side, string> = { left: 'M44 72 L190 152 H70 Z', right: 'M156 72 L10 152 H130 Z', top: 'M100 40 L160 152 H40 Z' }
  const [x, y, a] = lamp[b.lamp]
  const [cx, rx] = b.lamp === 'left' ? [142, 38] : b.lamp === 'right' ? [58, 38] : [100, 30]
  return (
    <>
      <rect x="4" y="6" width="192" height="188" rx="18" fill="#e9e6f2" />
      <path d="M4 150 H196 V176 Q196 194 178 194 H22 Q4 194 4 176 Z" fill="#d8c9a8" />
      {tested && <motion.path initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} d={beam[b.lamp]} fill="#fff0a8" />}
      {tested && <motion.ellipse initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 0.4 }} cx={cx} cy="162" rx={rx} ry="9" fill={SHADOW} />}
      <ThingG id={b.thing} x={100} y={124} s={74} />
      <Flashlight x={x} y={y} rotate={a} />
    </>
  )
}

function Sunny({ b, tested }: { b: Extract<Bench, { k: 'sunny' }>; tested: boolean }) {
  const at: Record<Level, [number, number]> = { 1: [28, 112], 2: [44, 48], 3: [100, 28] }
  const [x, y] = at[b.sun]
  const length = { 1: 98, 2: 52, 3: 18 }[b.sun]
  return (
    <>
      <rect x="4" y="6" width="192" height="188" rx="18" fill="#d9ecf4" />
      <path d="M4 146 H196 V176 Q196 194 178 194 H22 Q4 194 4 176 Z" fill="#b7d19c" />
      <Sun x={x} y={y} r={14} />
      {tested && <motion.rect initial={{ width: 0 }} animate={{ width: length }} transition={{ duration: 0.9 }} x="94" y="150" height="16" rx="8" fill={SHADOW} opacity="0.55" />}
      <ThingG id={b.thing} x={98} y={126} s={58} />
    </>
  )
}

function Pot({ b, tested }: { b: Extract<Bench, { k: 'pot' }>; tested: boolean }) {
  const well = b.light && b.water
  const w = b.big ? 46 : 28
  const top = b.big ? 128 : 144
  const stem = tested ? (well ? 74 : 26) : 30
  const leaf = tested && !well ? '#c9b65a' : '#6fae5a'
  return (
    <>
      <rect x="6" y="6" width="188" height="188" rx="20" fill={b.light ? '#fff1c2' : '#7b7f95'} />
      {b.light ? (
        <Sun x={38} y={40} r={14} />
      ) : (
        <g>
          <circle cx="38" cy="40" r="14" fill="#a9adc0" stroke="#d6d8e4" strokeWidth="3" />
          <path d="M20 24 L56 56" stroke="#e5736b" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      <g transform="translate(160 40)">
        <path d="M0 -20 Q-16 4 0 12 Q16 4 0 -20 Z" fill={b.water ? '#5fb3d6' : '#e4e4e4'} stroke={b.water ? '#3b8bb0' : '#9a9a9a'} strokeWidth="3" />
        {!b.water && <path d="M-16 -16 L16 14" stroke="#c0392b" strokeWidth="5" strokeLinecap="round" />}
      </g>
      {/* La planta triste se dobla hacia un costado. */}
      <motion.g initial={false} animate={{ rotate: tested && !well ? 42 : 0 }} transition={{ duration: 1.3 }} style={{ originY: 1 }}>
        <motion.line x1="100" y1={top} x2="100" initial={false} animate={{ y2: top - stem }} transition={{ duration: 1.3 }} stroke={leaf} strokeWidth="6" strokeLinecap="round" />
        <motion.g initial={false} animate={{ y: -stem }} transition={{ duration: 1.3 }}>
          <path d={`M100 ${top + 14} q-22 -14 -28 2 q14 12 28 -2 q22 -14 28 2 q-14 12 -28 -2 Z`} fill={leaf} stroke={INK} strokeOpacity="0.25" strokeWidth="2" />
          {tested && well && (
            <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1 }}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx="100" cy={top - 10} r="8" fill="#f4a3b5" transform={`rotate(${a} 100 ${top})`} />
              ))}
              <circle cx="100" cy={top} r="7" fill="#f7cf3d" />
            </motion.g>
          )}
        </motion.g>
      </motion.g>
      <path d={`M${100 - w} ${top} H${100 + w} L${100 + w * 0.74} 184 H${100 - w * 0.74} Z`} fill="#d0825f" stroke="#a45f40" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${100 - w - 4} ${top} H${100 + w + 4}`} stroke="#a45f40" strokeWidth="9" strokeLinecap="round" />
    </>
  )
}

const FLOOR_LOOK: Record<Floor, { fill: string; grip: number }> = { smooth: { fill: '#dfe5e8', grip: 1 }, carpet: { fill: '#c98aa6', grip: 0.55 }, sand: { fill: '#e8cd8f', grip: 0.25 } }

function RampBench({ b, tested }: { b: Extract<Bench, { k: 'ramp' }>; tested: boolean }) {
  const h = { 1: 26, 2: 56, 3: 92 }[b.height]
  const y = 160
  const end = 76
  const { fill, grip } = FLOOR_LOOK[b.floor]
  const stop = end + 10 + (20 + h * 0.68) * grip
  /** Altura de la rampa donde arranca el autito. */
  const startX = 30
  const startY = y - (h * (end - startX)) / (end - 12)
  const slope = (Math.atan2(h, end - 12) * 180) / Math.PI
  const body = b.car === 'red' ? '#e2574c' : '#3f7fd0'
  return (
    <>
      <rect x="4" y="6" width="192" height="188" rx="18" fill="#edf3ec" />
      <rect x="8" y={y} width="184" height="22" rx="4" fill={fill} stroke={INK} strokeOpacity="0.25" strokeWidth="2" />
      {b.floor === 'carpet' && Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${82 + i * 7} ${y} v-6`} stroke="#a9688a" strokeWidth="3" />)}
      {b.floor === 'sand' && Array.from({ length: 13 }, (_, i) => <circle key={i} cx={84 + i * 8.5} cy={y + 6 + (i % 3) * 5} r="2" fill="#b28d49" />)}
      <path d={`M12 ${y} V${y - h} L${end} ${y} Z`} fill="#c99a6b" stroke="#96693f" strokeWidth="3" strokeLinejoin="round" />
      <motion.g
        initial={false}
        animate={tested ? { x: [startX, end, stop], y: [startY, y, y], rotate: [slope, slope, 0] } : { x: startX, y: startY, rotate: slope }}
        transition={tested ? { duration: 1.7, times: [0, 0.4, 1], ease: ['easeIn', 'easeOut'] } : { duration: 0 }}
        style={{ originX: 0.5, originY: 1 }}
      >
        <path d="M-16 -8 V-16 H-9 L-5 -25 H7 L11 -16 H17 V-8 Z" fill={body} stroke={SHADOW} strokeOpacity="0.4" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="-9" cy="-5" r="5.5" fill={SHADOW} />
        <circle cx="10" cy="-5" r="5.5" fill={SHADOW} />
      </motion.g>
    </>
  )
}

function Inside({ b, tested }: { b: Exclude<Bench, { k: 'pair' }>; tested: boolean }) {
  switch (b.k) {
    case 'water':
      return <Water b={b} tested={tested} />
    case 'magnet':
      return <Magnet b={b} tested={tested} />
    case 'poles':
      return <Poles b={b} tested={tested} />
    case 'paint':
      return <Paint b={b} tested={tested} />
    case 'jar':
      return <Jar b={b} tested={tested} />
    case 'heat':
      return <Heat b={b} tested={tested} />
    case 'wall':
      return <Wall b={b} tested={tested} />
    case 'floor':
      return <FloorLight b={b} tested={tested} />
    case 'sunny':
      return <Sunny b={b} tested={tested} />
    case 'pot':
      return <Pot b={b} tested={tested} />
    case 'ramp':
      return <RampBench b={b} tested={tested} />
    case 'swatch':
      return <Blob color={b.color} x={100} y={100} s={2.3} />
    case 'silhouette':
      return (
        <g opacity="0.72">
          <ThingG id={b.thing} x={100} y={100} s={170} shadow />
        </g>
      )
  }
}

/** La mesa de prueba. Con `tested` se anima lo que pasa. `size` es el ancho de cada dibujo. */
export function BenchPicture({ bench, size, tested = false }: { bench: Bench; size: number; tested?: boolean }) {
  if (bench.k === 'pair')
    return (
      <div className="flex gap-2">
        {bench.items.map((b, i) => (
          <BenchPicture key={i} bench={b} size={size} tested={tested} />
        ))}
      </div>
    )
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden className="block shrink-0">
      <Inside b={bench} tested={tested} />
    </svg>
  )
}
