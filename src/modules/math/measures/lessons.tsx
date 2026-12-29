import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LessonDefinition } from '../../../core/subjects/types'
import { ItemPic } from './ItemPic'
import { Balance, Clock, ClockLegend, Jug, MeasurePictureView } from './pictures'

/** Cosas de todos los días con su medida abajo. */
function Things({ items, size = 170 }: { items: { pic: string; label: string }[]; size?: number }) {
  return (
    <div className="flex items-end justify-center gap-8">
      {items.map((it, i) => (
        <motion.div key={`${it.pic}-${it.label}`} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.25 }} className="flex flex-col items-center gap-3 rounded-[2rem] bg-[#fbf3e0] px-7 py-5">
          <ItemPic pic={it.pic} size={size} />
          <span className="text-3xl font-black text-ink">{it.label}</span>
        </motion.div>
      ))}
    </div>
  )
}

const Row = ({ children }: { children: ReactNode }) => <div className="flex items-center justify-center gap-10">{children}</div>
const Big = ({ children }: { children: ReactNode }) => <span className="text-5xl font-black text-ink">{children}</span>

function FeelScene({ step }: { step: number }) {
  if (step === 0) return <Things items={[{ pic: '👏', label: '1 segundo' }]} />
  if (step === 1) return <Things items={[{ pic: 'cepillo', label: '2 minutos' }]} />
  if (step === 2)
    return (
      <Row>
        <Clock time={190} sweep={10} badges={2} size={320} />
        <Things items={[{ pic: '🥚', label: '10 minutos' }]} size={130} />
      </Row>
    )
  if (step === 3) return <MeasurePictureView picture={{ type: 'timebar', total: 60, piece: 10, past: 60, ask: 'past' }} step={6} />
  if (step === 4) return <Things items={[{ pic: '🌞', label: 'de día' }, { pic: '🌙', label: 'de noche' }]} />
  return <MeasurePictureView picture={{ type: 'timebar', total: 50, piece: 10, past: 30, ask: 'past' }} step={3} />
}

function ClockScene({ step }: { step: number }) {
  const time = [180, 180, 240, 270, 255, 250][step]
  return (
    <Row>
      <Clock time={time} size={380} sweep={step === 3 ? 30 : step === 4 ? 15 : step === 5 ? 10 : 0} badges={step === 5 ? 2 : 0} />
      {step === 0 ? <ClockLegend /> : <Big>{['', '3 en punto', '4 en punto', '4 y media', '4 y cuarto', '4 y 10'][step]}</Big>}
    </Row>
  )
}

function WeightScene({ step }: { step: number }) {
  if (step === 0) return <Things items={[{ pic: '🐘', label: 'pesa mucho' }, { pic: '🍓', label: 'pesa poquito' }]} />
  if (step === 1) return <Balance pic="🐱" kilos={4} weights={0} />
  if (step === 2) return <Balance pic="🐱" kilos={4} weights={4} />
  if (step === 3) return <Things items={[{ pic: 'azucar', label: '1 kilo' }, { pic: 'harina', label: '1 kilo' }]} />
  if (step === 4) return <Things items={[{ pic: 'fideos', label: 'medio kilo' }, { pic: 'fideos', label: '+ medio kilo' }]} />
  return <Things items={[{ pic: '📎', label: '1 gramo' }, { pic: '🍓', label: '20 gramos' }, { pic: '🍎', label: '150 gramos' }]} size={130} />
}

function LengthScene({ step }: { step: number }) {
  if (step === 1) return <Things items={[{ pic: '👆', label: '1 centímetro' }]} />
  if (step === 3) return <Things items={[{ pic: 'picaporte', label: '1 metro' }, { pic: '🎸', label: '1 metro' }]} />
  if (step === 4) return <Things items={[{ pic: '🏘️', label: '100 metros' }]} />
  return <MeasurePictureView picture={{ type: 'ruler', bars: [{ thing: 'lapiz', start: 0, length: 5 }], ask: 'length' }} step={step === 2 ? 5 : 0} />
}

/** La misma agua en un vaso ancho y en uno finito. */
function SameWater() {
  const glass = (w: number, water: number) => (
    <svg viewBox={`0 0 ${w + 12} 270`} width={w + 12} height={270} aria-hidden>
      <motion.rect x="6" width={w} rx="6" fill="#9fd0e0" initial={{ y: 262, height: 0 }} animate={{ y: 262 - water, height: water }} transition={{ duration: 1 }} />
      <path d={`M5 6 V262 H${w + 7} V6`} fill="none" stroke="#7ba6bb" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
  return (
    <div className="flex items-end gap-10">
      {glass(180, 90)}
      <Big>=</Big>
      {glass(75, 216)}
    </div>
  )
}

function CapacityScene({ step }: { step: number }) {
  if (step === 0) return <Things items={[{ pic: '🛁', label: 'entra mucha' }, { pic: 'vaso', label: 'entra poca' }]} />
  if (step === 1) return <Things items={[{ pic: 'leche', label: '1 litro' }]} />
  if (step === 2)
    return (
      <Row>
        <Jug glasses={4} water={4} counted={4} height={330} />
        <Big>4 vasos = 1 litro</Big>
      </Row>
    )
  if (step === 3) return <MeasurePictureView picture={{ type: 'packs', pic: 'botella', units: 1 }} step={2} />
  if (step === 4) return <Things items={[{ pic: '🥄', label: '5 mililitros' }]} />
  return <SameWater />
}

export const measureLessons: Record<string, LessonDefinition> = {
  'time-feel': {
    title: '¿Cuánto dura?',
    steps: [
      'El tiempo no se ve, pero se puede medir. Un segundo es cortito: dura lo que dura un aplauso.',
      'Un minuto son 60 segundos. Es como contar despacito hasta 60. Cepillarse los dientes lleva 2 minutos.',
      '10 minutos son 10 de esos minutos, uno atrás de otro. Es lo que tarda en hacerse un huevo duro.',
      'Una hora son 60 minutos. Contá los pedacitos de 10: diez, veinte, treinta, cuarenta, cincuenta, sesenta.',
      'Un día entero, con su noche, tiene 24 horas.',
      'Para saber cuánto pasó, contamos los pedacitos de color: diez, veinte, treinta. ¡Pasaron 30 minutos!',
    ],
    Scene: FeelScene,
  },
  'time-clock': {
    title: 'El reloj',
    steps: [
      'El reloj tiene dos agujas. La corta dice la hora. La larga dice los minutos.',
      'La aguja larga está en el 12: es una hora en punto. La corta está en el 3. ¡Son las 3 en punto!',
      'Cuando la aguja larga da una vuelta entera, pasó una hora. La corta avanza un número: son las 4.',
      'Si la aguja larga llega al 6, dio media vuelta. Son las 4 y media.',
      'Si la aguja larga está en el 3, son las 4 y cuarto: pasaron 15 minutos.',
      'Cada número que pasa la aguja larga son 5 minutos. Del 12 al 2 son 5, 10. ¡10 minutos!',
    ],
    Scene: ClockScene,
  },
  weight: {
    title: '¿Cuánto pesa?',
    steps: [
      'El peso nos dice qué tan pesado es algo. Un elefante pesa muchísimo. Una frutilla, poquito.',
      'Esto es una balanza. El plato más pesado baja. El gato pesa más que un plato vacío.',
      'Ponemos pesas de 1 kilo hasta que los platos quedan derechos. Hay 4 pesas: ¡el gato pesa 4 kilos!',
      '¿Cuánto es 1 kilo? Es lo que pesa un paquete de azúcar, o uno de harina. Pedí uno en casa y levantalo.',
      'Un paquete de fideos pesa medio kilo. Dos medios kilos forman 1 kilo.',
      'Para las cosas livianitas usamos gramos. Un clip pesa 1 gramo. Mil gramos forman 1 kilo.',
    ],
    Scene: WeightScene,
  },
  length: {
    title: '¿Cuánto mide?',
    steps: [
      'Medir es saber cuánto hay de una punta a la otra. Para eso usamos una regla.',
      '1 centímetro es chiquito: más o menos el ancho de un dedo.',
      'Ponemos la punta del lápiz en el 0 y contamos los espacios: uno, dos, tres, cuatro, cinco. ¡Mide 5 centímetros!',
      '100 centímetros forman 1 metro. Es lo que hay del piso al picaporte de la puerta.',
      'Una cuadra mide 100 metros. Y 10 cuadras son 1 kilómetro: se usa para distancias largas.',
    ],
    Scene: LengthScene,
  },
  capacity: {
    title: '¿Cuánto entra?',
    steps: [
      'Hay cosas donde entra mucha agua y otras donde entra poca. Eso también se mide.',
      '1 litro es lo que trae una caja de leche.',
      'Con 4 vasos llenamos 1 litro. Contamos: uno, dos, tres, cuatro.',
      'En una botellita de agua hay medio litro. Con dos botellitas tenemos 1 litro.',
      'Para poquito usamos mililitros. En una cucharita entran 5 mililitros, como cuando tomás un remedio.',
      '¡Ojo! Si pasamos el agua a un vaso más finito, llega más alto. Pero es la misma agua.',
    ],
    Scene: CapacityScene,
  },
}
