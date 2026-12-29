import { useEffect, useState } from 'react'
import { useServices } from '../app/services'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { HOME, type HomeExperiment } from '../modules/experiments/home'
import { SpeakButton } from '../ui/SpeakButton'
import { TopBar } from '../ui/TopBar'

const BACK = '/materia/experiments?isla=1'

/** Rincón "Para hacer en casa": experimentos de verdad con un grande. Sin preguntas ni puntaje. */
export function HomeExperiments() {
  const { speak } = useSpeak()
  const { voice } = useServices()
  const [open, setOpen] = useState<HomeExperiment | null>(null)
  useAutoSpeak('Experimentos para hacer en casa, con un grande. Elegí uno.')
  useEffect(() => () => voice.stop(), [voice])

  return (
    <main className="flex h-full flex-col">
      <TopBar title="Para hacer en casa" back={BACK} />
      <div className="grid min-h-0 flex-1 grid-cols-[250px_1fr] gap-5 px-6 pb-5">
        <div className="flex flex-col gap-2.5 overflow-y-auto pb-2 pr-1">
          {HOME.map((h) => (
            <button
              key={h.id}
              onClick={() => {
                setOpen(h)
                void speak(`${h.title}. ${h.guess}`)
              }}
              className={`flex min-h-16 shrink-0 items-center gap-2 rounded-2xl border-4 px-3 text-left text-lg font-black leading-tight text-ink active:scale-95 ${open?.id === h.id ? 'border-forest' : 'border-paper'}`}
              style={{ background: h.color }}
            >
              <span className="text-3xl" aria-hidden>
                {h.emoji}
              </span>
              {h.title}
            </button>
          ))}
        </div>
        {open ? (
          <Recipe key={open.id} h={open} />
        ) : (
          <section className="card-paper flex flex-col items-center justify-center gap-6 p-6">
            <span className="text-9xl" aria-hidden>
              🔬
            </span>
            <p className="text-3xl font-black text-ink">Buscá a un grande y elijan un experimento</p>
          </section>
        )}
      </div>
    </main>
  )
}

function Recipe({ h }: { h: HomeExperiment }) {
  const { speak } = useSpeak()
  const [showWhy, setShowWhy] = useState(false)
  return (
    <section className="card-paper flex min-h-0 flex-col gap-3 overflow-y-auto p-5">
      <div className="flex items-center gap-4">
        <SpeakButton text={`${h.title}. ${h.guess}`} />
        <div>
          <p className="text-3xl font-black text-ink">
            {h.emoji} {h.title}
          </p>
          <p className="text-lg font-extrabold text-ink/70">👩‍👧 Con un grande · {h.time}</p>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-[250px_1fr] gap-4">
        <button onClick={() => void speak(`Necesitamos: ${h.needs.join('. ')}.`)} className="flex flex-col gap-2 rounded-3xl p-4 text-left text-ink" style={{ background: h.color }}>
          <span className="text-xl font-black">Necesitamos 🔊</span>
          {h.needs.map((n) => (
            <span key={n} className="text-lg font-extrabold leading-tight">
              • {n}
            </span>
          ))}
        </button>
        <div className="flex flex-col gap-2.5">
          <button onClick={() => void speak(h.guess)} className="rounded-2xl bg-[#fff3e6] px-4 py-2.5 text-left text-xl font-black leading-tight text-ink">
            🤔 Primero pensá: {h.guess} 🔊
          </button>
          {h.steps.map((s, i) => (
            <button key={s} onClick={() => void speak(s)} className="flex flex-1 items-center gap-3 rounded-2xl border-2 border-[#e9e4d4] bg-[#fffaf0] px-4 py-2.5 text-left text-xl font-extrabold leading-tight text-ink">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sea text-xl font-black text-white">{i + 1}</span>
              <span className="flex-1">{s}</span>
              <span aria-hidden>🔊</span>
            </button>
          ))}
        </div>
      </div>
      <p className="rounded-2xl bg-sage/70 px-4 py-2 text-lg font-bold leading-snug text-ink">
        <b className="font-black">Para el grande: </b>
        {h.care}
      </p>
      {showWhy ? (
        <button onClick={() => void speak(h.why)} className="min-h-16 rounded-2xl bg-[#e3f0d8] px-4 py-2 text-left text-xl font-black leading-snug text-forest">
          💡 {h.why} 🔊
        </button>
      ) : (
        <button
          onClick={() => {
            setShowWhy(true)
            void speak(h.why)
          }}
          className="btn-3d h-16 shrink-0 self-center rounded-2xl bg-forest px-8 text-xl font-black text-white"
        >
          Ya lo probamos. ¿Por qué pasó? 💡
        </button>
      )}
    </section>
  )
}
