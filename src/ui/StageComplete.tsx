import { useAutoSpeak } from '../app/useSpeak'
import { Celebration } from './Celebration'
import { TurtleMeter } from './TurtleMeter'

/** La tortuga llegó a la bandera: nivel completo y se propone el siguiente. */
export function StageComplete({ title, name, total, next, onNext, onMap, onWorkout }: { title: string; name: string; total: number; next?: string; onNext(): void; onMap(): void; onWorkout?(): void }) {
  const cheer = `¡Lo lograste${name ? `, ${name}` : ''}!`
  const nextText = onWorkout ? 'Ahora vienen los ejercicios de esta parada.' : next ? `La próxima parada es: ${next}.` : '¡Terminaste todas las paradas de esta isla!'
  useAutoSpeak(`${cheer} La tortuga llegó a la meta. ${nextText}`)
  return (
    <div className="h-full px-6 pb-5">
      <section className="card-paper flex h-full flex-col items-center justify-center gap-8 p-6">
        <Celebration message={cheer} />
        <TurtleMeter value={total} total={total} width={640} />
        <div className="text-center">
          <p className="text-3xl font-black text-ink">Completaste “{title}”</p>
          <p className="mt-2 text-2xl font-extrabold text-ink/70">{nextText}</p>
        </div>
        <div className="flex gap-4">
          <button onClick={onMap} className="card-paper h-20 px-8 text-2xl font-extrabold text-ink">
            🗺️ Ver el mapa
          </button>
          {onWorkout && (
            <button onClick={onWorkout} className="btn-3d h-20 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
              ✏️ Hacer ejercicios ▶
            </button>
          )}
          {!onWorkout && next && (
            <button onClick={onNext} className="btn-3d h-20 rounded-2xl bg-forest px-8 text-2xl font-black text-white">
              Seguir ▶
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
