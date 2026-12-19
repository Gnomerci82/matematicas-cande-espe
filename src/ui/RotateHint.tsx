/** Pide girar la tablet cuando está en vertical. */
export function RotateHint() {
  return (
    <div className="fixed inset-0 z-[100] hidden flex-col items-center justify-center gap-4 bg-cream text-center text-3xl font-extrabold portrait:flex">
      <span className="text-7xl">🔄</span>
      Girá el celular o la tablet para jugar
    </div>
  )
}
