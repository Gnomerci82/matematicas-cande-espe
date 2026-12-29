import type { Color, PetId, Pic } from './engine/types'

export const FILL: Record<Color, string> = { red: '#d9473f', blue: '#3f86cc', yellow: '#f5cd3d', green: '#5fa84a', pink: '#f59ac0', purple: '#8f5cc4', orange: '#f28c28', black: '#33343a', white: '#ffffff', brown: '#8a5a35' }
const EDGE: Record<Color, string> = { red: '#a32f29', blue: '#295f96', yellow: '#c49a17', green: '#3f7a2e', pink: '#cf6592', purple: '#633c8e', orange: '#b8630f', black: '#111216', white: '#b9b3a2', brown: '#5e3b20' }
const EYE = '#2d3142'

/** Animalitos propios, pintables de cualquier color. */
export function Pet({ pet, color, size }: { pet: PetId; color: Color; size: number }) {
  const s = { fill: FILL[color], stroke: EDGE[color], strokeWidth: 3.5, strokeLinejoin: 'round' as const }
  const face = (y: number) => (
    <g>
      <circle cx="38" cy={y} r="4.5" fill={EYE} />
      <circle cx="62" cy={y} r="4.5" fill={EYE} />
    </g>
  )
  const snout = (y: number) => (
    <g>
      <ellipse cx="50" cy={y + 5} rx="15" ry="11" fill="#fff" opacity="0.75" />
      <path d={`M45 ${y - 1} h10 l-5 6 z`} fill={EYE} />
      <path d={`M43 ${y + 9} q4 4 7 -1 q3 5 7 1`} stroke={EYE} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  )
  let body
  if (pet === 'cat')
    body = (
      <g>
        <path d="M20 48 L20 12 L40 27 H60 L80 12 L80 48 Q82 88 50 88 Q18 88 20 48 Z" {...s} />
        {face(50)}
        {snout(62)}
        <path d="M6 58 L26 62 M6 72 L26 69 M94 58 L74 62 M94 72 L74 69" stroke={EYE} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    )
  else if (pet === 'dog')
    body = (
      <g>
        <path d="M24 46 Q24 18 50 18 Q76 18 76 46 V62 Q76 88 50 88 Q24 88 24 62 Z" {...s} />
        <path d="M28 24 Q8 20 7 46 Q7 66 19 66 Q29 62 29 40 Z M72 24 Q92 20 93 46 Q93 66 81 66 Q71 62 71 40 Z" {...s} fill={EDGE[color]} />
        {face(46)}
        {snout(59)}
        <path d="M46 75 h8 v5 q-4 6 -8 0 z" fill="#f08a9b" />
      </g>
    )
  else if (pet === 'rabbit')
    body = (
      <g>
        <path d="M36 42 Q22 4 34 3 Q46 4 46 40 Z M64 42 Q78 4 66 3 Q54 4 54 40 Z" {...s} />
        <ellipse cx="50" cy="63" rx="29" ry="27" {...s} />
        {face(58)}
        {snout(67)}
        <path d="M46 80 h8 v7 h-8 z M50 80 v7" fill="#fff" stroke={EYE} strokeWidth="1.5" />
      </g>
    )
  else
    body = (
      <g>
        <path d="M44 84 V95 M56 84 V95 M38 95 H48 M52 95 H62" stroke="#c98a2e" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M78 58 L97 46 L93 70 Z" {...s} />
        <path d="M18 40 Q18 14 42 14 Q60 14 64 34 Q86 40 84 62 Q80 86 50 86 Q20 84 18 40 Z" {...s} />
        <path d="M20 34 L3 42 L20 48 Z" fill="#f2a63b" stroke="#c0761a" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="37" cy="35" r="5" fill={EYE} />
        <path d="M48 52 Q72 48 76 62 Q62 76 48 66 Z" fill={EDGE[color]} opacity="0.65" />
      </g>
    )
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="shrink-0">
      {body}
    </svg>
  )
}

function Splash({ color, size }: { color: Color; size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="shrink-0">
      <path d="M50 10 Q66 4 72 18 Q92 18 88 38 Q100 52 86 62 Q88 84 68 80 Q58 98 45 84 Q24 94 22 72 Q2 66 13 48 Q4 28 25 26 Q32 6 50 10 Z" fill={FILL[color]} stroke={EDGE[color]} strokeWidth="3" />
    </svg>
  )
}

const Emoji = ({ children, size }: { children: string; size: number }) => (
  <span aria-hidden className="flex items-center justify-center leading-none" style={{ width: size, height: size, fontSize: size * 0.8 }}>
    {children}
  </span>
)

/** Puntitos en filas de cinco, para contarlos fácil. */
function Dots({ n, size }: { n: number; size: number }) {
  const left = 50 - (Math.min(n, 5) - 1) * 9.5
  return (
    <svg viewBox="0 0 100 44" width={size} height={size * 0.44} aria-hidden className="shrink-0">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={left + (i % 5) * 19} cy={i < 5 ? 12 : 32} r="8" fill="#efb08c" stroke="#c87f56" strokeWidth="2" />
      ))}
    </svg>
  )
}

/** `digit` en falso: solo los puntitos, para contarlos. */
export function Picture({ pic, size, digit = true }: { pic: Pic; size: number; digit?: boolean }) {
  switch (pic.kind) {
    case 'emoji':
      return pic.label ? (
        <span className="flex flex-col items-center gap-1">
          <Emoji size={size * 0.78}>{pic.emoji}</Emoji>
          <span className="text-2xl font-black text-ink">{pic.label}</span>
        </span>
      ) : (
        <Emoji size={size}>{pic.emoji}</Emoji>
      )
    case 'color':
      return <Splash color={pic.color} size={size} />
    case 'number':
      return (
        <span className="flex flex-col items-center justify-center gap-2" style={{ width: size, height: size }}>
          {digit && (
            <span className="font-black leading-none text-ink" style={{ fontSize: size * 0.5 }}>
              {pic.n}
            </span>
          )}
          <Dots n={pic.n} size={digit ? size * 0.8 : size * 1.5} />
        </span>
      )
    case 'pets':
      return (
        <span className="flex items-center justify-center gap-1" style={{ minWidth: size, height: size }}>
          {Array.from({ length: pic.count }, (_, i) => (
            <Pet key={i} pet={pic.pet} color={pic.color} size={pic.count === 1 ? size : pic.count === 2 ? size * 0.72 : size * 0.6} />
          ))}
        </span>
      )
    case 'like':
      return (
        <span className="flex items-center justify-center" style={{ height: size }}>
          <Emoji size={size * 0.72}>{pic.like ? '😋' : '🙅'}</Emoji>
          <Emoji size={size * 0.72}>{pic.emoji}</Emoji>
        </span>
      )
  }
}
