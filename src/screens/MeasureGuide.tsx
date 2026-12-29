import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useServices } from '../app/services'
import { useAutoSpeak, useSpeak } from '../app/useSpeak'
import { GUIDE, type Amount } from '../modules/math/measures/guide'
import { ItemPic } from '../modules/math/measures/ItemPic'
import { Clock } from '../modules/math/measures/pictures'
import { TurtleMascot } from '../ui/scenery/IslandScene'
import { SpeakButton } from '../ui/SpeakButton'
import { TopBar } from '../ui/TopBar'

const BACK = '/materia/math?isla=3'

const textOf = (a: Amount) => `${a.label}. ${a.about} Es como ${a.examples.map((e) => e.text).join(', o como ')}.`

/** Rincón "¿Cuánto es…?": se elige una cantidad y se ve con cosas de todos los días. Sin preguntas ni puntaje. */
export function MeasureGuide() {
  const { speak } = useSpeak()
  const { voice } = useServices()
  const [groupId, setGroupId] = useState(GUIDE[0].id)
  const group = GUIDE.find((g) => g.id === groupId)!
  const [amount, setAmount] = useState<Amount | null>(null)
  const [feeling, setFeeling] = useState(false)
  useAutoSpeak('¿Cuánto es? Tocá lo que quieras saber.')
  useEffect(() => () => voice.stop(), [voice])

  const open = (a: Amount) => {
    setFeeling(false)
    setAmount(a)
    void speak(textOf(a))
  }

  return (
    <main className="flex h-full flex-col">
      <TopBar title="¿Cuánto es…?" back={BACK} />
      <nav className="flex gap-3 px-6 pb-3">
        {GUIDE.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              setGroupId(g.id)
              setAmount(null)
              setFeeling(false)
              void speak(g.title)
            }}
            className={`h-14 rounded-2xl px-5 text-xl font-extrabold ${g.id === groupId ? 'btn-3d bg-forest text-white' : 'card-paper text-ink'}`}
          >
            {g.emoji} {g.title}
          </button>
        ))}
      </nav>
      <div className="grid min-h-0 flex-1 grid-cols-[230px_1fr] gap-5 px-6 pb-5">
        <div className="flex flex-col gap-2.5 overflow-y-auto pb-2 pr-1">
          {group.amounts.map((a) => (
            <button
              key={a.id}
              onClick={() => open(a)}
              className={`min-h-15 shrink-0 rounded-2xl border-4 px-3 text-xl font-black text-ink active:scale-95 ${amount?.id === a.id ? 'border-forest' : 'border-paper'}`}
              style={{ background: group.color }}
            >
              {a.label}
            </button>
          ))}
        </div>
        {!amount ? (
          <section className="card-paper flex flex-col items-center justify-center gap-6 p-6">
            <span className="text-9xl" aria-hidden>
              {group.emoji}
            </span>
            <p className="text-3xl font-black text-ink">Tocá lo que quieras saber</p>
          </section>
        ) : feeling && amount.feel ? (
          <FeelTime key={amount.id} label={amount.label} seconds={amount.feel} onClose={() => setFeeling(false)} />
        ) : (
          <motion.section key={amount.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card-paper flex min-h-0 flex-col gap-4 p-5">
            <div className="flex items-center gap-4">
              <SpeakButton text={textOf(amount)} />
              <div>
                <p className="text-4xl font-black text-ink">{amount.label}</p>
                <p className="text-2xl font-extrabold leading-tight text-ink/70">{amount.about}</p>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center gap-5">
              {amount.clock && <Clock time={180 + amount.clock} sweep={amount.clock} size={230} />}
              {amount.examples.map((e) => (
                <button key={e.text} onClick={() => void speak(e.text)} className="flex w-[190px] flex-col items-center gap-2 rounded-3xl bg-[#fbf3e0] p-4 active:scale-95">
                  <ItemPic pic={e.pic} size={amount.examples.length > 2 ? 100 : 130} />
                  <span className="text-center text-xl font-extrabold leading-tight text-ink">{e.text}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => void speak(amount.tryIt)} className="flex min-h-20 flex-1 items-center gap-3 rounded-3xl bg-sage/70 px-5 py-2 text-left text-xl font-extrabold leading-snug text-ink">
                <span className="text-3xl" aria-hidden>
                  🏠
                </span>
                <span>
                  <b className="font-black">Probalo: </b>
                  {amount.tryIt} 🔊
                </span>
              </button>
              {amount.feel && (
                <button
                  onClick={() => {
                    voice.stop()
                    setFeeling(true)
                  }}
                  className="btn-3d h-20 shrink-0 rounded-2xl bg-forest px-6 text-xl font-black leading-tight text-white"
                >
                  🐢 Sentir
                  <br />
                  {amount.label}
                </button>
              )}
            </div>
          </motion.section>
        )}
      </div>
    </main>
  )
}

/** La tortuga camina justo ese tiempo y avisa al llegar. No hay nada que ganar ni perder. */
function FeelTime({ label, seconds, onClose }: { label: string; seconds: number; onClose(): void }) {
  const { speak } = useSpeak()
  const [start] = useState(() => Date.now())
  const [done, setDone] = useState(0)
  const said = useRef(false)
  const finished = done >= 1

  useEffect(() => {
    void speak(seconds > 60 ? `¡Arranca la tortuga! Podés ir a jugar. Te aviso cuando pasen ${label}.` : `¡Arranca la tortuga! Llega justo en ${label}.`)
    const t = setInterval(() => setDone(Math.min(1, (Date.now() - start) / 1000 / seconds)), 200)
    // Que la pantalla no se apague mientras la tortuga camina.
    let lock: WakeLockSentinel | undefined
    let gone = false
    navigator.wakeLock
      ?.request('screen')
      .then((l) => {
        if (gone) void l.release()
        else lock = l
      })
      .catch(() => {})
    return () => {
      gone = true
      clearInterval(t)
      void lock?.release()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!finished || said.current) return
    said.current = true
    void speak(`¡Llegó! Así se siente ${label}.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  return (
    <section className="card-paper flex flex-col items-center justify-center gap-6 p-6">
      <p className="text-4xl font-black text-ink">{finished ? `¡Llegó! Así se siente ${label}` : `La tortuga tarda ${label}`}</p>
      <svg viewBox="0 0 800 170" className="w-full max-w-[820px]" role="img" aria-label={`Recorrido: ${Math.round(done * 100)} por ciento`}>
        <rect x="20" y="104" width="760" height="34" rx="17" fill="#f7e8c6" stroke="#e3c99a" strokeWidth="4" />
        <rect x="24" y="108" width={Math.max(1, done * 690)} height="26" rx="13" fill="#8fbb78" />
        <text x="745" y="98" fontSize="64" textAnchor="middle">
          🏁
        </text>
        <TurtleMascot x={50 + done * 660} y={80} s={2.1} />
      </svg>
      <p className="text-2xl font-extrabold text-ink/70">{seconds > 60 && !finished ? 'Dejá la app abierta y andá a jugar. Te aviso.' : finished ? '¿Te pareció corto o largo?' : 'Mirala caminar, o cerrá los ojos.'}</p>
      <button onClick={onClose} className="card-paper h-16 px-8 text-2xl font-extrabold text-ink">
        {finished ? 'Listo' : 'Terminar'}
      </button>
    </section>
  )
}
