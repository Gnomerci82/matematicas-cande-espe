import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LessonDefinition } from '../../core/subjects/types'
import type { Bench } from './engine/types'
import { BenchPicture } from './pictures'

const Caption = ({ children }: { children: ReactNode }) => (
  <motion.p initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl bg-[#fff8e8] px-6 py-2 text-3xl font-black text-ink">
    {children}
  </motion.p>
)

/** Mesas en fila: cada una se prueba en el paso que le toca. */
function Row({ benches, step, caption, size = 270 }: { benches: { bench: Bench; at: number; from?: number }[]; step: number; caption?: ReactNode; size?: number }) {
  const shown = benches.filter((b) => step >= (b.from ?? 0))
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-6">
        {shown.map(({ bench, at }, i) => (
          <motion.div key={i} animate={{ scale: step === at ? 1.05 : 1 }} className={`rounded-3xl border-4 p-3 ${step === at ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'}`}>
            <BenchPicture bench={bench} size={size} tested={step >= at} />
          </motion.div>
        ))}
      </div>
      <div className="h-14">{caption && <Caption key={step}>{caption}</Caption>}</div>
    </div>
  )
}

const water = (thing: string, floats: boolean): Bench => ({ k: 'water', thing, floats })

export const experimentLessons: Record<string, LessonDefinition> = {
  'exp-float': {
    title: '¿Flota o se hunde?',
    steps: [
      'En esta isla somos científicas. Primero pensamos qué va a pasar, después probamos, y al final miramos.',
      'Un tronco pesa mucho. ¿Se hundirá? Probemos. ¡Flota!',
      'Una moneda es chiquita y pesa poco. ¿Flotará? Probemos. ¡Se hunde!',
      '¡Qué raro! Entonces no alcanza con saber cuánto pesa. También importa el tamaño.',
      'Flota lo que es liviano para el tamaño que tiene. Se hunde lo que es pesado para el tamaño que tiene.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step}
        benches={[
          { bench: water('tronco', true), at: 1 },
          { bench: water('moneda', false), at: 2 },
        ]}
        caption={[null, '¡Flota!', '¡Se hunde!', '¿Por qué?', 'Liviano para su tamaño: flota'][step]}
      />
    ),
  },
  'exp-magnet': {
    title: 'El imán',
    steps: [
      'Esto es un imán. Atrae algunas cosas sin tocarlas. ¿Cuáles serán?',
      'Probemos con un clavo de hierro. ¡Se pega! Al hierro el imán lo atrae.',
      'Probemos con una media. No pasa nada, porque es de tela.',
      'Y ahora un anillo de oro. Es de metal, pero tampoco se pega. El imán no atrae todos los metales: atrae los que tienen hierro.',
      'Una cosa importante: los imanes nunca van a la boca. Si encontrás uno chiquito suelto, dáselo a un grande.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step}
        size={250}
        benches={[
          { bench: { k: 'magnet', thing: 'clavo', sticks: true }, at: 1 },
          { bench: { k: 'magnet', thing: 'media', sticks: false }, at: 2 },
          { bench: { k: 'magnet', thing: 'anillo', sticks: false }, at: 3 },
        ]}
        caption={[null, 'Hierro: se pega', 'Tela: no se pega', 'Oro: no se pega', '🧲 Los imanes no van a la boca'][step]}
      />
    ),
  },
  'exp-mix': {
    title: 'Mezclas',
    steps: [
      'Cuando mezclamos dos cosas, a veces aparece algo nuevo.',
      'Mirá: juntamos amarillo con azul, y sale… ¡verde!',
      'Ahora ponemos azúcar en el agua y revolvemos. ¡Ya no se ve! Pero no se fue: está en partecitas muy, muy chiquitas. Por eso el agua queda dulce. A eso le decimos disolverse.',
      'Con la arena no pasa lo mismo. Los granitos quedan en el fondo y se siguen viendo. La arena no se disuelve.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step}
        size={250}
        benches={[
          { bench: { k: 'paint', a: 'yellow', b: 'blue', result: 'green', ask: 'result' }, at: 1 },
          { bench: { k: 'jar', stuff: 'azucar', dissolves: true }, at: 2 },
          { bench: { k: 'jar', stuff: 'arena', dissolves: false }, at: 3 },
        ]}
        caption={[null, 'amarillo + azul = verde', 'El azúcar se disuelve', 'La arena no se disuelve'][step]}
      />
    ),
  },
  'exp-heat': {
    title: 'Calor y frío',
    steps: [
      'El calor y el frío cambian algunas cosas. Vamos a ver qué les pasa.',
      'Dejamos un hielo al sol. El calor lo derrite, y se hace agua.',
      'Ponemos agua en el freezer. El frío la congela, y se hace hielo. ¡Es la misma agua que va y vuelve!',
      'Dejamos un charco al sol. Se seca, porque el agua se va al aire en gotitas tan chiquitas que no se ven.',
      'Y una piedra al sol se pone calentita, pero queda igual. No todo se derrite con el sol.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step}
        size={208}
        benches={[
          { bench: { k: 'heat', thing: 'hielo', place: 'sun', change: 'melt' }, at: 1 },
          { bench: { k: 'heat', thing: 'agua', place: 'freezer', change: 'freeze' }, at: 2 },
          { bench: { k: 'heat', thing: 'charco', place: 'sun', change: 'dry' }, at: 3 },
          { bench: { k: 'heat', thing: 'piedra', place: 'sun', change: 'same' }, at: 4 },
        ]}
        caption={[null, 'Se derrite', 'Se congela', 'Se seca', 'Queda igual'][step]}
      />
    ),
  },
  'exp-light': {
    title: 'Luz y sombra',
    steps: [
      '¿De dónde salen las sombras? Vamos a descubrirlo con una linterna y con el sol.',
      'Prendemos la linterna. La luz no puede pasar a través del gato. En la pared, donde no llega la luz, aparece la sombra.',
      'La sombra queda siempre del otro lado de la luz. Si la lámpara está a la izquierda, la sombra va para la derecha.',
      'Afuera, la luz es la del sol. Cuando está bajito, las sombras son larguísimas. Y cuando está bien alto, son cortitas.',
      'Un cuidado: a la sombra la miramos todo lo que queramos, pero al sol nunca lo miramos directo, porque lastima los ojos.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step}
        size={250}
        benches={[
          { bench: { k: 'wall', thing: 'gato', near: 2 }, at: 1 },
          { bench: { k: 'floor', thing: 'manzana', lamp: 'left' }, at: 2 },
          { bench: { k: 'sunny', thing: 'arbol', sun: 1 }, at: 3 },
        ]}
        caption={[null, 'Donde no llega la luz, hay sombra', 'Del otro lado de la luz', 'Sol bajito: sombra larga', '😎 Al sol no se lo mira directo'][step]}
      />
    ),
  },
  'exp-fair': {
    title: 'La prueba justa',
    steps: [
      'Queremos saber si las plantas necesitan agua. ¿Cómo lo averiguamos? ¡Comparando!',
      'Usamos dos plantas iguales, con la misma maceta y la misma luz. A una le damos agua, y a la otra no.',
      'Esperamos unos días y miramos. La que tenía agua creció, y la otra no.',
      'Lo único distinto era el agua. Entonces, ¡fue por el agua!',
      'A eso le decimos una prueba justa: cambiamos una sola cosa, y todo lo demás queda igual.',
    ],
    Scene: ({ step }) => (
      <Row
        step={step >= 2 ? 2 : 1}
        benches={[
          { bench: { k: 'pot', light: true, water: true, big: true }, at: 2 },
          { bench: { k: 'pot', light: true, water: false, big: true }, at: 2 },
        ]}
        caption={[null, 'Misma maceta, misma luz', 'Con agua creció', '¡Fue por el agua!', 'Cambiamos una sola cosa'][step]}
      />
    ),
  },
}
