import { motion } from 'framer-motion'
import type { Place } from '../engine/types'

export type Owner = 0 | 1 | 'carry' | 'helper'

export const OWNER_COLOR: Record<string, { fill: string; edge: string }> = {
  '0': { fill: '#efb08c', edge: '#d08a64' },
  '1': { fill: '#8fc1cc', edge: '#5f9ba8' },
  carry: { fill: '#9fcd86', edge: '#6ea458' },
  helper: { fill: '#b6a3d4', edge: '#8e78b4' },
}

export function Cube({ owner, size = 26 }: { owner: Owner; size?: number }) {
  const c = OWNER_COLOR[String(owner)]
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden>
      <rect x="1" y="1" width="24" height="24" rx="5" fill={c.fill} stroke={c.edge} strokeWidth="2" />
      <rect x="5" y="4" width="10" height="4" rx="2" fill="#fff" opacity="0.45" />
    </svg>
  )
}

export function Rod({ owner, height = 96 }: { owner: Owner; height?: number }) {
  const c = OWNER_COLOR[String(owner)]
  const seg = (height - 4) / 10
  return (
    <svg width={18} height={height} viewBox={`0 0 18 ${height}`} aria-hidden>
      <rect x="1" y="1" width="16" height={height - 2} rx="4" fill={c.fill} stroke={c.edge} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1="2" x2="16" y1={2 + seg * (i + 1)} y2={2 + seg * (i + 1)} stroke={c.edge} strokeWidth="1" opacity="0.7" />
      ))}
      <rect x="4" y="4" width="3" height={height - 12} rx="1.5" fill="#fff" opacity="0.35" />
    </svg>
  )
}

export function Flat({ owner, size = 62 }: { owner: Owner; size?: number }) {
  const c = OWNER_COLOR[String(owner)]
  const s = (size - 4) / 10
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <rect x="1" y="1" width={size - 2} height={size - 2} rx="5" fill={c.fill} stroke={c.edge} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} stroke={c.edge} strokeWidth="0.8" opacity="0.6">
          <line x1="2" x2={size - 2} y1={2 + s * (i + 1)} y2={2 + s * (i + 1)} />
          <line y1="2" y2={size - 2} x1={2 + s * (i + 1)} x2={2 + s * (i + 1)} />
        </g>
      ))}
    </svg>
  )
}

export function Block({ place, owner, big }: { place: Place; owner: Owner; big?: boolean }) {
  if (place === 'units') return <Cube owner={owner} size={big ? 36 : 26} />
  if (place === 'tens') return <Rod owner={owner} height={big ? 136 : 96} />
  return <Flat owner={owner} size={big ? 80 : 62} />
}

/** Un bloque con identidad estable para que Framer Motion anime sus cambios de lugar. */
export function AnimatedBlock({
  id,
  place,
  owner,
  leaving,
  highlight,
  label,
  big,
}: {
  big?: boolean
  id: string
  place: Place
  owner: Owner
  leaving?: boolean
  highlight?: boolean
  label?: number
}) {
  return (
    <motion.div
      layout
      layoutId={id}
      initial={{ scale: 0.3, opacity: 0 }}
      animate={leaving ? { scale: 0.2, opacity: 0, y: -30 } : { scale: highlight ? 1.18 : 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="relative"
    >
      <Block place={place} owner={owner} big={big} />
      {label !== undefined && (
        <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-forest px-1 text-sm font-black text-white">
          {label}
        </span>
      )}
    </motion.div>
  )
}
