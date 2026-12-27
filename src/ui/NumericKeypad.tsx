import { motion } from 'framer-motion'

interface Props {
  value: string
  onChange(value: string): void
  onSubmit(): void
  maxLength?: number
  disabled?: boolean
  /** Cada tecla es una casilla: un 0 al principio no se reemplaza. */
  keepLeadingZero?: boolean
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'borrar', '0', 'listo'] as const

/** Teclado propio: no abre el teclado del sistema. Botones de 72 px. */
export function NumericKeypad({ value, onChange, onSubmit, maxLength = 4, disabled, keepLeadingZero }: Props) {
  const press = (k: (typeof KEYS)[number]) => {
    if (disabled) return
    if (k === 'borrar') onChange(value.slice(0, -1))
    else if (k === 'listo') {
      if (value.length > 0) onSubmit()
    } else if (value.length < maxLength) onChange(value === '0' && !keepLeadingZero ? k : value + k)
  }
  return (
    <div className="grid grid-cols-3 gap-3" role="group" aria-label="Teclado numérico">
      {KEYS.map((k) => (
        <motion.button
          key={k}
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => press(k)}
          disabled={disabled || (k === 'listo' && value.length === 0)}
          aria-label={k === 'borrar' ? 'Borrar' : k === 'listo' ? 'Listo' : k}
          className={[
            'btn-3d flex h-[72px] w-[72px] items-center justify-center rounded-2xl text-3xl font-black disabled:opacity-40',
            k === 'listo' ? 'bg-forest text-white' : k === 'borrar' ? 'bg-[#f8dccf] text-[#a2584f]' : 'bg-paper text-ink',
          ].join(' ')}
        >
          {k === 'borrar' ? '⌫' : k === 'listo' ? '✓' : k}
        </motion.button>
      ))}
    </div>
  )
}

/** Visor del número que se está escribiendo. */
export function AnswerDisplay({ value, placeholder = '?' }: { value: string; placeholder?: string }) {
  return (
    <div className="flex h-24 min-w-40 items-center justify-center rounded-3xl border-4 border-dashed border-peach bg-paper text-ink px-6 text-6xl font-extrabold tabular-nums">
      {value || <span className="text-slate-300">{placeholder}</span>}
    </div>
  )
}
