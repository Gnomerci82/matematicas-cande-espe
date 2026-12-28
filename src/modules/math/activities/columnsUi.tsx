import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export interface TrackerStep {
  label: string
}

/** Pasos de la cuenta a la vista: lo hecho con ✓, el actual resaltado. */
export function StepTracker({ steps, current, compact }: { steps: TrackerStep[]; current: number; compact?: boolean }) {
  return (
    <ol className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-2'}`}>
      {steps.map((s, i) => {
        const done = i < current
        const now = i === current
        return (
          <li key={i} className={`flex items-center ${compact ? 'gap-1' : 'gap-2'}`}>
            <span
              className={`flex items-center rounded-full font-extrabold ${compact ? 'h-8 gap-1 px-2 text-base' : 'h-10 gap-2 px-4 text-lg'} ${
                done ? 'bg-[#e3f0d8] text-forest' : now ? 'bg-peach text-white shadow' : 'bg-sage/70 text-ink/50'
              }`}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${done ? 'bg-forest text-white' : now ? 'bg-white text-peach' : 'bg-paper'}`}>
                {done ? '✓' : i + 1}
              </span>
              {s.label}
            </span>
            {i < steps.length - 1 && <span className="text-ink/30">›</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** La cuenta de la columna activa con los colores de cada número. */
export function MiniEquation({ title, parts, note }: { title: string; parts: { text: string | number; color?: string }[]; note?: ReactNode }) {
  return (
    <motion.div
      key={title + parts.map((p) => p.text).join()}
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center justify-center gap-3 rounded-2xl bg-[#fff8e8] px-5 py-2"
    >
      <span className="text-xl font-extrabold text-ink/70">{title}:</span>
      <span className="text-4xl font-black">
        {parts.map((p, i) => (
          <span key={i} className="mx-1" style={{ color: p.color ?? '#2f5d46' }}>
            {p.text}
          </span>
        ))}
      </span>
      {note && <span className="text-xl font-extrabold text-ink/80">{note}</span>}
    </motion.div>
  )
}

export const COLORS = { a: '#d08a64', b: '#5f9ba8', carry: '#6ea458', ink: '#2f5d46' }
