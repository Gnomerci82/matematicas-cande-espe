import type { ReactNode } from 'react'
import type { Thing as ThingName } from '../engine/types'

/** Frutas y estrellas para contar y repartir (dibujos propios). */
export function Thing({ kind, size = 48 }: { kind: ThingName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="block">
      {DRAWINGS[kind]}
    </svg>
  )
}

const leaf = <path d="M25 11 Q29 3 37 5 Q35 13 25 12 Z" fill="#8fbb78" stroke="#5f8f55" strokeWidth="1.5" strokeLinejoin="round" />

const DRAWINGS: Record<ThingName, ReactNode> = {
  manzana: (
    <>
      <path d="M24 14 Q31 9 38 14 Q45 21 40 33 Q35 44 28 43 Q24 41 20 43 Q13 44 8 33 Q3 21 10 14 Q17 9 24 14 Z" fill="#e98f8f" stroke="#c0645f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 15 Q23 10 25 6" stroke="#8a6a4f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {leaf}
      <path d="M12 21 Q13 17 17 17" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  naranja: (
    <>
      <circle cx="24" cy="27" r="17" fill="#f3b568" stroke="#d08f3f" strokeWidth="2" />
      {leaf}
      <path d="M13 23 Q15 18 20 17" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M31 30 v.1 M27 36 v.1 M34 24 v.1" stroke="#d08f3f" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  frutilla: (
    <>
      <path d="M24 44 Q9 35 8 22 Q8 13 17 13 Q24 13 24 14 Q24 13 31 13 Q40 13 40 22 Q39 35 24 44 Z" fill="#ec8a93" stroke="#c25a68" strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 13 Q18 10 24 11 Q30 10 35 13 Q31 18 28 16 Q26 21 24 17 Q22 21 20 16 Q17 18 13 13 Z" fill="#8fbb78" stroke="#5f8f55" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M24 11 V6" stroke="#5f8f55" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 24 v2 M24 25 v2 M32 24 v2 M20 32 v2 M28 32 v2" stroke="#fff3cf" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  estrella: (
    <>
      <path d="M24 5 L29.6 17.2 L43 18.8 L33.1 28 L35.8 41.2 L24 34.6 L12.2 41.2 L14.9 28 L5 18.8 L18.4 17.2 Z" fill="#f6d58e" stroke="#d3a748" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 26 v.1 M28 26 v.1" stroke="#8a6a2f" strokeWidth="3" strokeLinecap="round" />
      <path d="M21.5 29.5 Q24 31.5 26.5 29.5" stroke="#8a6a2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
}

/** Canasta de mimbre: el contenido se apoya sobre el tejido. */
export function Basket({ children, highlight, minHeight = 190 }: { children?: ReactNode; highlight?: boolean; minHeight?: number }) {
  return (
    <div className="relative w-full pt-9">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="absolute inset-x-[12%] top-0 h-12 w-[76%]" aria-hidden>
        <path d="M6 60 Q12 6 100 6 Q188 6 194 60" stroke="#b9925f" strokeWidth="9" fill="none" />
        <path d="M6 60 Q12 6 100 6 Q188 6 194 60" stroke="#e2c08c" strokeWidth="3" strokeDasharray="8 7" fill="none" />
      </svg>
      <div
        className={`relative flex flex-wrap content-end items-end justify-center gap-1 rounded-b-[2.75rem] rounded-t-2xl border-4 px-2 pb-4 pt-5 transition-colors ${highlight ? 'border-peach' : 'border-[#c49a63]'}`}
        style={{
          minHeight,
          backgroundColor: '#efd7a8',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(185,146,95,.28) 0 3px, transparent 3px 22px), repeating-linear-gradient(90deg, rgba(185,146,95,.18) 0 3px, transparent 3px 30px)',
        }}
      >
        <span className="absolute inset-x-0 top-0 h-3 rounded-t-xl bg-[#d3ab70]" />
        {children}
      </div>
    </div>
  )
}

/** Plato para un grupo. */
export function Plate({ children, size, highlight }: { children?: ReactNode; size: number; highlight?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center rounded-full border-4 transition-colors ${highlight ? 'border-peach bg-[#fff3e6]' : 'border-[#e1cfa8] bg-paper'}`}
      style={{ width: size, height: size, boxShadow: 'inset 0 0 0 10px rgba(231,211,171,.35), 0 5px 0 rgba(0,0,0,.08)' }}
    >
      <div className="flex flex-wrap items-center justify-center gap-1" style={{ maxWidth: size * 0.74 }}>
        {children}
      </div>
    </div>
  )
}

export function CountBadge({ n }: { n: number }) {
  return <span className="absolute -right-1 -top-1 flex h-7 min-w-7 items-center justify-center rounded-full bg-forest px-1 text-sm font-black text-white">{n}</span>
}
