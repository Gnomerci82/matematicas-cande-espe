/** Avance dentro de una tanda: un punto por ejercicio. */
export function StepDots({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="mt-1 flex items-center gap-3">
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-3.5 w-3.5 rounded-full border-2 ${i < done ? 'border-[#d9a21f] bg-[#f2c14e]' : i === done ? 'border-peach bg-[#fff3e6]' : 'border-[#cdbb91] bg-paper'}`}
          />
        ))}
      </div>
      <span className="whitespace-nowrap text-lg font-extrabold text-ink/60">{label}</span>
    </div>
  )
}
