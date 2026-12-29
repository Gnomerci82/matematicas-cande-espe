import { motion } from 'framer-motion'
import type { Pic } from './engine/types'

export const GLOW = 'outline-6 outline-solid outline-peach'

function CardboardBox({ size, open }: { size: number; open?: boolean }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden>
      {open && <path d="M4 12 L-2 2 H20 L24 12 Z M56 12 L62 2 H40 L36 12 Z" fill="#e3c08e" />}
      <rect x="4" y="12" width="52" height="34" rx="3" fill="#d2a873" />
      <rect x="4" y="12" width="52" height="7" fill="#b98d58" />
      <rect x="26" y="19" width="8" height="12" fill="#ecd9b4" />
    </svg>
  )
}

/** Dibujo de una opción o de la consigna. `size` es el alto aproximado. */
export function Picture({ pic, size = 130 }: { pic: Pic; size?: number }) {
  if (pic.kind === 'one')
    return (
      <span aria-hidden style={{ fontSize: size * 0.82, lineHeight: 1.15 }}>
        {pic.emoji}
      </span>
    )
  if (pic.kind === 'has')
    return (
      <span aria-hidden className="flex items-end" style={{ fontSize: size * 0.78, lineHeight: 1.15 }}>
        {pic.who}
        <span style={{ fontSize: size * 0.5 }}>{pic.thing}</span>
      </span>
    )
  const box = size * 0.62
  const animal = { fontSize: size * 0.42, lineHeight: 1.1 }
  const spot = { arriba: { left: '50%', top: size * 0.14 }, abajo: { left: '50%', bottom: 0 }, 'al-lado': { left: '20%', bottom: 0 }, adentro: { left: '50%', top: size * 0.12 } }[pic.place]
  const boxAt = { arriba: { left: '50%', bottom: 0 }, abajo: { left: '50%', top: size * 0.12 }, 'al-lado': { left: '68%', bottom: 0 }, adentro: { left: '50%', bottom: 0 } }[pic.place]
  return (
    <span aria-hidden className="relative block" style={{ width: size * 1.25, height: size }}>
      <span className="absolute -translate-x-1/2" style={{ ...animal, ...spot }}>
        {pic.who}
      </span>
      <span className="absolute -translate-x-1/2" style={boxAt}>
        <CardboardBox size={box} open={pic.place === 'adentro'} />
      </span>
    </span>
  )
}

const TONES = ['#d9643a', '#2f7fa8', '#7a55b5', '#3a7d5c']

/** Palabra escrita, con un color por pedacito. `on` agranda el que se está diciendo. */
export function SyllableWord({ syllables, on, colored = true, size = 88 }: { syllables: string[]; on?: number; colored?: boolean; size?: number }) {
  return (
    <span className="flex font-black leading-none" style={{ fontSize: size }}>
      {syllables.map((s, i) => (
        <motion.span key={i} animate={{ scale: on === i ? 1.18 : 1, y: on === i ? -8 : 0 }} style={{ color: colored ? TONES[i % TONES.length] : '#2f5d46' }}>
          {s}
        </motion.span>
      ))}
    </span>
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
