import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LessonDefinition } from '../../core/subjects/types'
import type { Pic } from './engine/types'
import { Picture, SyllableWord } from './pictures'

function Card({ on, off, children, className = 'p-5' }: { on?: boolean; off?: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.div animate={{ scale: on ? 1.07 : 1, opacity: off ? 0.35 : 1 }} className={`flex flex-col items-center justify-center gap-3 rounded-3xl border-4 ${on ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${className}`}>
      {children}
    </motion.div>
  )
}

const E = ({ children, size = 150 }: { children: string; size?: number }) => <Picture pic={{ kind: 'one', emoji: children }} size={size} />
const W = ({ s, on, size = 60 }: { s: string; on?: number; size?: number }) => <SyllableWord syllables={s.split('-')} on={on} size={size} />

function SoundsScene({ step }: { step: number }) {
  if (step === 0)
    return (
      <div className="flex flex-col items-center gap-8">
        <E size={190}>🐰</E>
        <motion.span className="text-7xl" animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>👏 👏 👏</motion.span>
        <W s="co-ne-jo" size={72} />
      </div>
    )
  if (step === 3)
    return (
      <div className="flex gap-10">
        <Card on><E>🐱</E><span className="text-6xl font-black text-ink">g<span className="text-[#d9643a]">ato</span></span></Card>
        <Card on><E>🦆</E><span className="text-6xl font-black text-ink">p<span className="text-[#d9643a]">ato</span></span></Card>
      </div>
    )
  return (
    <div className="flex gap-8">
      <Card on><E>🏠</E><W s="ca-sa" on={0} /></Card>
      <Card on={step === 1}><E>🐌</E><W s="ca-ra-col" on={step === 1 ? 0 : undefined} /></Card>
      {step === 2 && <Card off><E>🌙</E><W s="lu-na" /></Card>}
    </div>
  )
}

function SyllablesScene({ step }: { step: number }) {
  const parts = ['pe', 'lo', 'ta']
  const tray = ['lo', 'ta', 'pe']
  return (
    <div className="flex flex-col items-center gap-9">
      <E size={170}>⚽</E>
      <div className="flex gap-3">
        {parts.map((s, i) => (
          <div key={s} className="flex h-28 w-36 items-center justify-center rounded-2xl border-4 border-dashed border-[#cdb27a] bg-paper text-6xl font-black text-ink">
            {step > i && <motion.span initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{s}</motion.span>}
          </div>
        ))}
      </div>
      <div className="flex h-24 gap-4">
        {step < 3 && tray.filter((s) => step <= parts.indexOf(s)).map((s) => <Card key={s} className="h-24 w-32"><span className="text-5xl font-black text-ink">{s}</span></Card>)}
      </div>
    </div>
  )
}

function WordsScene({ step }: { step: number }) {
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="rounded-3xl bg-[#fbf3e0] px-12 py-6"><W s="pe-ra" size={110} on={step === 1 ? 0 : step === 2 ? 1 : undefined} /></div>
      <div className="flex gap-8">
        <Card off={step >= 3}><E>🐶</E>{step >= 2 && <W s="pe-rro" size={44} />}</Card>
        <Card on={step >= 3}><E>🍐</E>{step >= 3 && <W s="pe-ra" size={44} />}</Card>
        <Card off={step >= 1}><E>🌙</E></Card>
      </div>
    </div>
  )
}

function SentencesScene({ step }: { step: number }) {
  const cards: Pic[] = [{ kind: 'has', who: '🐰', thing: '📕' }, { kind: 'has', who: '🐰', thing: '🎈' }, { kind: 'has', who: '🐸', thing: '🎈' }]
  return (
    <div className="flex flex-col items-center gap-10">
      <p className="rounded-3xl bg-[#fbf3e0] px-10 py-6 text-6xl font-black text-ink">
        <span className={step === 1 ? 'text-[#d9643a]' : ''}>El conejo</span> tiene <span className={step === 2 ? 'text-[#d9643a]' : ''}>un globo.</span>
      </p>
      <div className="flex gap-8">
        {cards.map((pic, i) => (
          <Card key={i} on={step >= 3 && i === 1} off={(step >= 1 && i === 2) || (step >= 2 && i === 0)}><Picture pic={pic} size={160} /></Card>
        ))}
      </div>
    </div>
  )
}

function Page({ emoji, lines, on, children }: { emoji: string; lines: string[]; on: number; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-7">
      <div className="flex items-center gap-8 rounded-3xl bg-[#fbf3e0] px-10 py-7">
        <E size={150}>{emoji}</E>
        <div className="flex flex-col gap-2">
          {lines.map((l, i) => <p key={i} className={`rounded-xl px-3 py-1 text-4xl font-black text-ink ${on === i ? 'bg-sun' : ''}`}>{l}</p>)}
        </div>
      </div>
      <div className="flex h-20 items-center">{children}</div>
    </div>
  )
}

const Tag = ({ children }: { children: ReactNode }) => <motion.span initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl bg-sage px-7 py-3 text-4xl font-black text-ink">{children}</motion.span>

export const readingLessons: Record<string, LessonDefinition> = {
  'read-sounds': {
    title: 'Los sonidos',
    steps: [
      'Las palabras están hechas de pedacitos. Aplaudamos: co, ne, jo. ¡Conejo tiene tres golpecitos!',
      'Escuchá cómo empiezan: casa, caracol. Las dos empiezan con ca.',
      'Luna empieza distinto: empieza con lu. Entonces, luna no va con casa.',
      'Ahora escuchá cómo terminan: gato, pato. Las dos terminan en ato. ¡Eso es una rima!',
    ],
    Scene: SoundsScene,
  },
  'read-syllables': {
    title: 'Armamos palabras',
    steps: [
      'Queremos escribir pelota. Los pedacitos están mezclados.',
      'Decimos la palabra despacito: pe, lo, ta. ¿Qué suena primero? Pe. Lo ponemos primero.',
      'Después suena lo. Va en el segundo lugar.',
      'Al final suena ta. ¡Listo! Pe, lo, ta: dice pelota.',
    ],
    Scene: SyllablesScene,
  },
  'read-words': {
    title: 'Palabras y dibujos',
    steps: [
      'Acá hay una palabra escrita, y tres dibujos. ¿Cuál es?',
      'Leemos el primer pedacito: pe. La luna no puede ser, porque no empieza con pe.',
      'Seguimos leyendo: ra. Perro también empieza con pe, pero termina distinto.',
      'Pe, ra: dice pera. Por eso siempre leemos la palabra hasta el final.',
    ],
    Scene: WordsScene,
  },
  'read-sentences': {
    title: 'Leo la frase',
    steps: [
      'Una frase nos cuenta algo. Empieza con mayúscula y termina con un punto. Vamos a leerla.',
      'El conejo. Ya sabemos quién es. La rana no puede ser.',
      'Un globo. Ya sabemos qué tiene. El que tiene un libro no puede ser.',
      'El conejo tiene un globo. ¡Es este! Leímos toda la frase para saberlo.',
    ],
    Scene: SentencesScene,
  },
  'read-stories': {
    title: 'Cuentos cortos',
    steps: [
      'Vamos a leer un cuento cortito. Bruno plantó una pera. Al otro día llovió. En el patio creció un árbol.',
      'Ahora una pregunta: ¿qué plantó Bruno? Si no nos acordamos, volvemos a mirar el cuento.',
      'Acá está. Bruno plantó una pera. Este renglón nos da la respuesta.',
      '¡Una pera! El cuento siempre está ahí para volver a leerlo. Y si querés, tocá Escuchar y te lo leo.',
    ],
    Scene: ({ step }) => (
      <Page emoji="🌳" lines={['Bruno plantó una pera.', 'Al otro día llovió.', 'En el patio creció un árbol.']} on={step === 2 ? 0 : -1}>
        {step > 0 && <Tag>{step < 3 ? '¿Qué plantó Bruno?' : '🍐 Una pera'}</Tag>}
      </Page>
    ),
  },
  'read-clues': {
    title: 'Las pistas del cuento',
    steps: [
      'A veces el cuento no dice todo. Escuchá: Mica bostezó. Se le cerraban los ojos.',
      '¿Cómo se siente Mica? El cuento no lo dice. ¡Pero hay pistas!',
      'Bostezó, y se le cerraban los ojos. ¿Cuándo nos pasa eso a nosotras?',
      '¡Cuando tenemos sueño! Juntamos la pista con lo que ya sabemos, y lo descubrimos.',
    ],
    Scene: ({ step }) => (
      <Page emoji={step === 3 ? '😴' : '🔎'} lines={['Mica bostezó.', 'Se le cerraban los ojos.']} on={step === 2 ? 1 : -1}>
        {step > 0 && <Tag>{step < 3 ? '¿Cómo se siente Mica?' : 'Tiene sueño'}</Tag>}
      </Page>
    ),
  },
}
