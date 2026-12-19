import { motion } from 'framer-motion'

const BITS = ['⭐', '🐢', '✨', '💛', '🌟', '🐚']

/** Festejo breve y suave, sin ruido. */
export function Celebration({ message }: { message: string }) {
  return (
    <div className="pointer-events-none relative flex flex-col items-center">
      {BITS.map((b, i) => (
        <motion.span
          key={i}
          className="absolute text-4xl"
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], x: Math.cos((i / BITS.length) * Math.PI * 2) * 140, y: Math.sin((i / BITS.length) * Math.PI * 2) * 80 - 20, scale: 1.2 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        >
          {b}
        </motion.span>
      ))}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        className="rounded-3xl bg-white px-8 py-4 text-4xl font-extrabold text-sea shadow-lg"
      >
        {message}
      </motion.div>
    </div>
  )
}
