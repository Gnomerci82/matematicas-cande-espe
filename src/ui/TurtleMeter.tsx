import { motion } from 'framer-motion'
import { TurtleMascot } from './scenery/IslandScene'

/** Camino de la Misión Tortuga: una piedra por acierto sin ayuda y la bandera al final. */
export function TurtleMeter({ value, total, width = 300 }: { value: number; total: number; width?: number }) {
  const step = 44
  const W = 30 + step * total + 50
  const x = (i: number) => 24 + i * step
  return (
    <svg viewBox={`0 0 ${W} 40`} width={width} height={(width * 40) / W} role="img" aria-label={`Misión Tortuga: ${value} de ${total}`} className="overflow-visible">
      <path d={`M${x(0)} 30 H${x(total) + 28}`} stroke="#e3c99a" strokeWidth="10" strokeLinecap="round" />
      {Array.from({ length: total }, (_, i) => (
        <circle key={i} cx={x(i + 1)} cy="30" r="7" fill={i < value ? '#f2c14e' : '#fffdf7'} stroke={i < value ? '#d9a21f' : '#cdbb91'} strokeWidth="2" />
      ))}
      <path d={`M${x(total) + 28} 32 V6 l16 6 l-16 6`} fill="#efb08c" stroke="#2f5d46" strokeWidth="2" strokeLinejoin="round" />
      <motion.g initial={false} animate={{ x: x(value) }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
        <TurtleMascot x={0} y={14} s={0.75} />
      </motion.g>
    </svg>
  )
}
