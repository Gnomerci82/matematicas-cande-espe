import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LessonDefinition } from '../../core/subjects/types'
import type { Color, Critter, Shape } from './engine/types'
import { CritterPicture, Figure } from './figures'

const F = ({ s, c, size = 110, small }: { s: Shape; c: Color; size?: number; small?: boolean }) => <Figure fig={{ shape: s, color: c, size: small ? 'small' : 'big' }} size={size} />

/** Tarjeta que se resalta o se apaga según el paso. */
function Card({ on, off, cross, children, className = 'p-4' }: { on?: boolean; off?: boolean; cross?: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.div
      animate={{ scale: on ? 1.08 : 1, opacity: off ? 0.4 : 1 }}
      className={`relative flex items-center justify-center rounded-3xl border-4 ${on ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'} ${className}`}
    >
      <div className={cross ? 'opacity-35' : ''}>{children}</div>
      {cross && <span className="absolute inset-0 flex items-center justify-center text-7xl font-black text-[#c0392b]">✕</span>}
    </motion.div>
  )
}

const Caption = ({ children }: { children: ReactNode }) => (
  <motion.p initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl bg-[#fff8e8] px-6 py-2 text-3xl font-black text-ink">
    {children}
  </motion.p>
)

function OddScene({ step }: { step: number }) {
  const items: [Shape, Color][] = [['star', 'red'], ['star', 'blue'], ['heart', 'yellow'], ['star', 'green']]
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex gap-6">
        {items.map(([s, c], i) => (
          <Card key={i} on={(step === 2 && s === 'star') || (step >= 3 && s === 'heart')} off={step >= 3 && s === 'star'}>
            <F s={s} c={c} size={130} />
          </Card>
        ))}
      </div>
      {step === 1 && <Caption>¿El color? Son todos distintos.</Caption>}
      {step === 2 && <Caption>¿La forma? Estrella, estrella, estrella…</Caption>}
      {step >= 3 && <Caption>El corazón no va</Caption>}
    </div>
  )
}

function PatternScene({ step }: { step: number }) {
  const row: Color[] = ['red', 'blue', 'blue', 'red', 'blue', 'blue', 'red']
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex items-center gap-3">
        {row.map((c, i) => (
          <Card key={i} on={(step === 1 && i < 3) || (step === 2 && i >= 3 && i < 6)} className="p-2">
            <F s="circle" c={c} size={92} />
          </Card>
        ))}
        <Card on={step >= 3} className="h-28 w-28">
          {step >= 4 ? <F s="circle" c="blue" size={92} /> : <span className="text-5xl font-black text-[#cdb27a]">?</span>}
        </Card>
      </div>
      {step >= 1 && step < 3 && <Caption>rojo, azul, azul</Caption>}
      {step >= 3 && <Caption>rojo… {step >= 4 ? '¡azul!' : '¿y después?'}</Caption>}
    </div>
  )
}

function GridScene({ step }: { step: number }) {
  const rows: Color[] = ['green', 'violet']
  const cols: Shape[] = ['circle', 'star']
  return (
    <div className="flex items-center gap-12">
      <div className="grid grid-cols-2 gap-4">
        {rows.map((c, r) =>
          cols.map((s, k) => {
            const gap = r === 1 && k === 1
            return (
              <Card key={`${r}${k}`} on={(step === 1 && r === 1) || (step === 2 && k === 1) || (step >= 3 && gap)} className="h-36 w-36">
                {gap && step < 3 ? <span className="text-5xl font-black text-[#cdb27a]">?</span> : <F s={s} c={c} size={104} />}
              </Card>
            )
          }),
        )}
      </div>
      <div className="flex w-72 flex-col gap-4">
        {step >= 1 && <Caption>Fila: violeta</Caption>}
        {step >= 2 && <Caption>Columna: estrella</Caption>}
        {step >= 3 && <Caption>Estrella violeta</Caption>}
      </div>
    </div>
  )
}

function GroupsScene({ step }: { step: number }) {
  const boxes: { name: string; colors: Color[] }[] = [
    { name: 'Todos', colors: ['blue', 'blue', 'blue', 'blue'] },
    { name: 'Algunos', colors: ['blue', 'red', 'blue', 'yellow'] },
    { name: 'Ninguno', colors: ['red', 'yellow', 'green', 'red'] },
  ]
  return (
    <div className="flex gap-8">
      {boxes.map((b, i) => (
        <div key={b.name} className="flex flex-col items-center gap-5">
          <Card on={step === i + 1}>
            <div className="grid grid-cols-2 gap-3">
              {b.colors.map((c, k) => (
                <F key={k} s="circle" c={c} size={96} />
              ))}
            </div>
          </Card>
          <div className="h-14">{step > i && <Caption>{b.name}</Caption>}</div>
        </div>
      ))}
    </div>
  )
}

function OrderScene({ step }: { step: number }) {
  const all: { c: Color; h: number }[] = [
    { c: 'green', h: 1.5 },
    { c: 'red', h: 1.1 },
    { c: 'blue', h: 0.75 },
  ]
  const shown = step === 0 ? [] : step === 1 ? all.slice(0, 2) : step === 2 ? all.slice(1) : all
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex h-56 items-end gap-8">
        {step === 0
          ? [all[2], all[0], all[1]].map(({ c }) => <CritterPicture key={c} critter={{ color: c }} size={180} />)
          : shown.map(({ c, h }) => (
              <motion.div key={c} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <CritterPicture critter={{ color: c }} size={200} stretch={h} />
              </motion.div>
            ))}
      </div>
      {step === 1 && <Caption>El verde es más alto que el rojo</Caption>}
      {step === 2 && <Caption>El rojo es más alto que el azul</Caption>}
      {step >= 3 && <Caption>verde, rojo, azul</Caption>}
    </div>
  )
}

function MysteryScene({ step }: { step: number }) {
  const cs: Critter[] = [
    { id: 'a', color: 'red', hat: true },
    { id: 'b', color: 'blue', hat: true },
    { id: 'c', color: 'blue' },
    { id: 'd', color: 'red', glasses: true },
  ]
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex gap-6">
        {cs.map((c) => (
          <Card key={c.id} on={step >= 3 && c.id === 'b'} cross={(step >= 1 && !c.hat) || (step >= 2 && c.color === 'red')}>
            <CritterPicture critter={c} size={180} />
          </Card>
        ))}
      </div>
      {step === 1 && <Caption>🎩 Tiene sombrero</Caption>}
      {step >= 2 && <Caption>{step === 2 ? 'No es rojo' : '¡Era este!'}</Caption>}
    </div>
  )
}

export const logicLessons: Record<string, LessonDefinition> = {
  'logic-odd': {
    title: 'El que no va',
    steps: [
      'Acá hay cuatro figuras. Una no va con las demás. ¿Cómo la descubrimos?',
      'Miremos primero el color. Son todos distintos, así que el color no nos ayuda.',
      'Ahora miremos la forma. Esta es una estrella, esta también, y esta también. ¡En eso se parecen!',
      'El corazón no es una estrella. Entonces, el corazón no va. Primero buscamos en qué se parecen, y después aparece el diferente.',
    ],
    Scene: OddScene,
  },
  'logic-patterns': {
    title: 'Lo que sigue',
    steps: [
      'Mirá esta fila de colores. Hay un secreto: algo se repite.',
      'Digamos los colores en voz alta. Rojo, azul, azul. Este es el grupito.',
      'Y acá está otra vez: rojo, azul, azul. ¡Es el mismo grupito!',
      'Ahora empieza de nuevo con rojo. ¿Qué viene después del rojo?',
      '¡Azul! Cuando sabemos qué se repite, podemos adivinar lo que sigue.',
    ],
    Scene: PatternScene,
  },
  'logic-grid': {
    title: 'Dos pistas juntas',
    steps: [
      'En este cuadro falta una figura. Tenemos dos pistas para encontrarla.',
      'Primera pista: la fila, que va de costado. Acá todo es violeta. Entonces la que falta es violeta.',
      'Segunda pista: la columna, que va de arriba para abajo. Acá hay estrellas. Entonces la que falta es una estrella.',
      'Juntamos las dos pistas: violeta y estrella. ¡Es una estrella violeta!',
    ],
    Scene: GridScene,
  },
  'logic-groups': {
    title: 'Todos, algunos, ninguno',
    steps: [
      'Vamos a mirar los círculos de tres cajas. ¿Cuántos son azules en cada una?',
      'En la primera caja, todos son azules. Todos quiere decir que no falta ni uno.',
      'En la segunda, algunos son azules, y otros no.',
      'En la tercera, ninguno es azul. Ninguno quiere decir que no hay ni uno solo.',
    ],
    Scene: GroupsScene,
  },
  'logic-order': {
    title: 'En orden con pistas',
    steps: [
      'Queremos ordenar a estos bichitos del más alto al más bajo. Así, a simple vista, parecen iguales. ¡Pero tenemos pistas!',
      'Primera pista: el verde es más alto que el rojo. Entonces el verde va antes.',
      'Segunda pista: el rojo es más alto que el azul. Entonces el azul va después del rojo.',
      'Juntamos las dos pistas: verde, rojo y azul. ¡Y sabemos que el verde es más alto que el azul, aunque nadie nos lo dijo!',
    ],
    Scene: OrderScene,
  },
  'logic-mystery': {
    title: 'El bichito misterioso',
    steps: [
      'Uno de estos bichitos es el misterioso. Vamos a encontrarlo como los detectives: con pistas.',
      'Primera pista: tiene sombrero. Entonces tachamos a los que no tienen sombrero. ¡Seguro que no son!',
      'Segunda pista: no es rojo. Entonces tachamos al rojo.',
      'Quedó uno solo. ¡Es él! Lo encontramos sacando a los que no podían ser.',
    ],
    Scene: MysteryScene,
  },
}
