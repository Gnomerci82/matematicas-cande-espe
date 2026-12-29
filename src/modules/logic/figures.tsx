import type { Color, Critter as CritterData, Fig, Item, Shape } from './engine/types'

export const FILL: Record<Color, string> = { red: '#e5736b', blue: '#5b9bd0', yellow: '#f3c648', green: '#79b560', violet: '#a67fd1' }
const EDGE: Record<Color, string> = { red: '#b94f48', blue: '#3b74a4', yellow: '#c4951f', green: '#548c3e', violet: '#7a55a5' }

function ShapePath({ shape }: { shape: Shape }) {
  switch (shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="40" />
    case 'square':
      return <rect x="13" y="13" width="74" height="74" rx="9" />
    case 'triangle':
      return <path d="M50 12 L90 84 H10 Z" />
    case 'star':
      return <path d="M50 7 L62.5 35.5 L93 38.5 L70 59 L76.5 90 L50 74 L23.5 90 L30 59 L7 38.5 L37.5 35.5 Z" />
    case 'heart':
      return <path d="M50 88 C18 64 9 48 9 34 C9 11 38 7 50 29 C62 7 91 11 91 34 C91 48 82 64 50 88 Z" />
  }
}

/** Una figura. Con `count` se dibuja varias veces en el mismo cuadrado. */
export function Figure({ fig, size }: { fig: Fig; size: number }) {
  const n = fig.count ?? 1
  const cols = Math.ceil(Math.sqrt(n))
  const cell = 100 / cols
  const rows = Math.ceil(n / cols)
  const k = fig.size === 'small' ? 0.5 : 1
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="shrink-0">
      <g fill={FILL[fig.color]} stroke={EDGE[fig.color]} strokeWidth="5" strokeLinejoin="round">
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={`translate(${(i % cols) * cell} ${Math.floor(i / cols) * cell + (100 - rows * cell) / 2}) scale(${cell / 100}) translate(${50 - 50 * k} ${50 - 50 * k}) scale(${k})`}>
            <ShapePath shape={fig.shape} />
          </g>
        ))}
      </g>
    </svg>
  )
}

export function ItemPicture({ item, size }: { item: Item; size: number }) {
  if (item.fig) return <Figure fig={item.fig} size={size} />
  return (
    <span aria-hidden className="flex items-center justify-center leading-none" style={{ width: size, height: size, fontSize: size * 0.78 }}>
      {item.emoji}
    </span>
  )
}

/** Bichito propio de la app. `stretch` lo hace más alto o más bajo. */
export function CritterPicture({ critter, size, stretch = 1 }: { critter: Omit<CritterData, 'id'>; size: number; stretch?: number }) {
  const fill = FILL[critter.color]
  const edge = EDGE[critter.color]
  const h = 62 * stretch
  const top = 112 - h
  return (
    <svg viewBox="0 0 100 124" width={(size * 100) / 124} height={size} aria-hidden className="shrink-0">
      <ellipse cx="50" cy="118" rx="28" ry="4" fill="#000" opacity="0.1" />
      <ellipse cx="38" cy="113" rx="9" ry="6" fill={edge} />
      <ellipse cx="62" cy="113" rx="9" ry="6" fill={edge} />
      {critter.balloon && (
        <g>
          <path d="M78 80 Q90 62 85 44" stroke="#8a6a4f" strokeWidth="2" fill="none" />
          <ellipse cx="85" cy="28" rx="13" ry="16" fill="#fffdf7" stroke="#e98f8f" strokeWidth="4" />
        </g>
      )}
      <rect x="22" y={top} width="56" height={h} rx="26" fill={fill} stroke={edge} strokeWidth="3" />
      <circle cx="40" cy={top + 24} r="4.5" fill="#2d3142" />
      <circle cx="60" cy={top + 24} r="4.5" fill="#2d3142" />
      <path d={`M43 ${top + 36} q7 6 14 0`} stroke="#2d3142" strokeWidth="3" fill="none" strokeLinecap="round" />
      {critter.glasses && (
        <g fill="#fff" fillOpacity="0.35" stroke="#2d3142" strokeWidth="3.5">
          <circle cx="39" cy={top + 24} r="10" />
          <circle cx="61" cy={top + 24} r="10" />
          <path d={`M49 ${top + 24} h2`} />
        </g>
      )}
      {critter.hat && (
        <g fill="#6b4f3a">
          <rect x="33" y={top - 25} width="34" height="26" rx="4" />
          <rect x="22" y={top - 1} width="56" height="8" rx="4" />
          <rect x="33" y={top - 8} width="34" height="6" fill="#f2c46d" />
        </g>
      )}
    </svg>
  )
}

/** Manito que muestra dónde tocar. */
export function Finger() {
  return (
    <span aria-hidden className="tap-finger pointer-events-none absolute -bottom-7 left-1/2 z-20 text-4xl">
      👆
    </span>
  )
}
