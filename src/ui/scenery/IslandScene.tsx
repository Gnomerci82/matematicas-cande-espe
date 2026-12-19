import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { PALETTES, type ScenePalette } from './palettes'

export function Tree({ x, y, s = 1, p, kind = 'pine' }: { x: number; y: number; s?: number; p: ScenePalette; kind?: 'pine' | 'round' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.6" y="-4" width="3.2" height="9" rx="1" fill="#8a6a4f" />
      {kind === 'pine' ? (
        <>
          <path d="M0 -30 L-11 -10 L-6 -10 L-13 2 L13 2 L6 -10 L11 -10 Z" fill={p.tree} />
          <path d="M0 -30 L-11 -10 L-6 -10 L-13 2 L0 2 Z" fill={p.treeLight} opacity="0.35" />
        </>
      ) : (
        <>
          <circle cx="0" cy="-12" r="11" fill={p.treeLight} />
          <circle cx="4" cy="-9" r="8" fill={p.tree} opacity="0.55" />
          <path d="M-3 -10 l3 4 5 -7" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.4" fill="none" />
        </>
      )}
    </g>
  )
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity="0.9">
      <ellipse cx="0" cy="0" rx="16" ry="6" />
      <circle cx="-5" cy="-4" r="6" />
      <circle cx="5" cy="-6" r="8" />
    </g>
  )
}

function Bird({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 5} ${y} q2.5 -3 5 0 q2.5 -3 5 0`} stroke="#5d7a6a" strokeWidth="1.2" fill="none" />
}

/**
 * Isla ilustrada: cielo, montañas, agua, isla con camino, casita, bandera y árboles.
 * viewBox 400x220. `children` se dibuja encima (por ejemplo, la mascota).
 */
export function IslandScene({
  paletteId = 'math',
  className = '',
  detail = 'full',
  children,
}: {
  paletteId?: string
  className?: string
  detail?: 'full' | 'card'
  children?: ReactNode
}) {
  const p = PALETTES[paletteId] ?? PALETTES.math
  return (
    <svg viewBox="0 0 400 220" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="220" fill={p.sky} />
      <motion.circle cx="330" cy="46" r="24" fill="#f6d58e" animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 4, repeat: Infinity }} />
      <Cloud x={120} y={30} s={1.2} />
      <Cloud x={265} y={22} s={0.8} />
      <Bird x={210} y={44} />
      <Bird x={372} y={20} />
      {/* montañas */}
      <path d="M150 150 L215 60 L280 150 Z" fill={p.mountain} />
      <path d="M215 60 L280 150 L232 150 Z" fill={p.mountainShade} />
      <path d="M215 60 L201 80 L209 77 L215 84 L222 77 L229 80 Z" fill="#f2f5ee" />
      <path d="M240 150 L300 78 L360 150 Z" fill={p.mountain} />
      <path d="M300 78 L360 150 L318 150 Z" fill={p.mountainShade} />
      <path d="M300 78 L289 92 L296 90 L301 96 L307 90 L313 93 Z" fill="#f2f5ee" />
      <path d="M330 150 L375 98 L420 150 Z" fill={p.mountainShade} opacity="0.8" />
      {/* agua */}
      <rect y="140" width="400" height="80" fill={p.water} />
      <path d="M20 170 q8 -4 16 0 M300 200 q8 -4 16 0 M60 205 q8 -4 16 0" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" fill="none" />
      {/* islita del fondo */}
      <ellipse cx="70" cy="168" rx="52" ry="16" fill={p.hillBack} />
      <Tree x={56} y={160} s={0.8} p={p} kind="round" />
      <Tree x={80} y={162} s={0.75} p={p} />
      {/* isla principal */}
      <ellipse cx="250" cy="178" rx="128" ry="30" fill={p.sand} />
      <ellipse cx="250" cy="168" rx="122" ry="34" fill={p.hill} />
      <ellipse cx="240" cy="160" rx="96" ry="24" fill={p.hillLight} />
      <path d="M170 182 C200 170 215 168 230 160 S270 140 290 136" stroke="#f6ead0" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M170 182 C200 170 215 168 230 160 S270 140 290 136" stroke="#e7d2a8" strokeWidth="1.4" strokeDasharray="3 5" fill="none" />
      {/* casita */}
      <g transform="translate(290 118)">
        <rect x="-12" y="0" width="24" height="18" fill="#f3e6c8" />
        <path d="M-16 2 L0 -14 L16 2 Z" fill={p.roof} />
        <rect x="-3" y="7" width="6" height="11" rx="3" fill={p.tree} />
        <rect x="5" y="5" width="5" height="5" fill="#9ec3cf" />
      </g>
      {/* bandera */}
      <g transform="translate(232 98)">
        <rect x="0" y="0" width="2" height="44" fill="#6b5442" />
        <motion.path d="M2 1 L22 6 L2 12 Z" fill={p.flag} animate={{ skewY: [0, 4, 0] }} transition={{ duration: 2.5, repeat: Infinity }} />
      </g>
      <Tree x={182} y={160} s={1} p={p} kind="round" />
      <Tree x={198} y={152} s={0.8} p={p} kind="round" />
      {detail === 'full' && (
        <>
          <Tree x={322} y={154} s={1.1} p={p} />
          <Tree x={340} y={160} s={0.9} p={p} />
          <Tree x={355} y={166} s={1.15} p={p} />
          <circle cx="256" cy="168" r="2" fill="#f6d58e" />
          <circle cx="210" cy="176" r="2" fill="#f6d58e" />
          <circle cx="300" cy="160" r="2" fill="#ffffff" />
        </>
      )}
      {detail === 'card' && (
        <>
          <Tree x={322} y={154} s={1.1} p={p} />
          <Tree x={342} y={162} s={0.9} p={p} />
        </>
      )}
      {children}
    </svg>
  )
}

/** La tortuga guía (personaje propio), para dibujar dentro de un SVG. */
export function TurtleMascot({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
    <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
      <ellipse cx="0" cy="14" rx="20" ry="4" fill="#000" opacity="0.1" />
      <circle cx="-12" cy="10" r="4.5" fill="#86cfa0" />
      <circle cx="10" cy="10" r="4.5" fill="#86cfa0" />
      <circle cx="21" cy="-1" r="8" fill="#86cfa0" />
      <circle cx="24" cy="-3" r="1.6" fill="#2d3142" />
      <path d="M21 2 q2.5 2 5 0" stroke="#2d3142" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M-20 8 A20 18 0 0 1 18 8 Z" fill="#4f9d6d" />
      <path d="M-10 0 l5 -6 l6 0 l4 6 l-4 6 l-6 0 Z" fill="#6ab585" />
      <circle cx="-15" cy="4" r="2.5" fill="#6ab585" />
      <circle cx="11" cy="3" r="2.5" fill="#6ab585" />
    </motion.g>
    </g>
  )
}
