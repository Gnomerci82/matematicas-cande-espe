import type { ReactNode } from 'react'
import type { ConceptQuestion } from '../../../core/subjects/types'
import { ItemPic } from './ItemPic'
import { Balance, Clock, Jug, MeasurePictureView } from './pictures'

/** La primera opción siempre es la correcta; la pantalla las mezcla. */
function q(id: string, question: string, labels: [string, string, string], why: string, Visual?: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: labels.map((label, i) => ({ id: `o${i}`, label })), correctOptionId: 'o0', why, Visual }
}

const Pics = ({ children }: { children: ReactNode }) => <div className="flex items-end justify-center gap-10 rounded-3xl bg-[#fbf3e0] px-8 py-4">{children}</div>
const pics = (...names: string[]) =>
  function ItemRow() {
    return (
      <Pics>
        {names.map((n, i) => (
          <ItemPic key={i} pic={n} size={130} />
        ))}
      </Pics>
    )
  }

export const measureConcepts: Record<string, ConceptQuestion[]> = {
  'time-feel': [
    q(
      'time-feels-long',
      'Jugando, 10 minutos parecen cortos. Esperando, parecen largos. ¿Cuál dura más?',
      ['Duran lo mismo', 'Los de esperar', 'Los de jugar'],
      '10 minutos siempre duran 10 minutos. Solo cambia cómo los sentimos.',
      pics('🎠', '🚏'),
    ),
    q('minute-or-hour', '¿Qué es más largo: 50 minutos o 1 hora?', ['1 hora', '50 minutos', 'Son iguales'], 'Una hora son 60 minutos, y 60 es más que 50.', ({ solved }) => (
      <MeasurePictureView picture={{ type: 'timebar', total: 60, piece: 10, past: 50, ask: 'past' }} step={solved ? 5 : 0} />
    )),
    q('which-unit-time', '¿Con qué contamos lo que dura una noche de sueño?', ['Con horas', 'Con segundos', 'Con centímetros'], 'La noche es larga: la contamos con horas. Los segundos son para cosas muy cortitas.', pics('😴')),
    q('ten-minutes-twice', 'Esperamos 10 minutos, y después otros 10. ¿Cuánto esperamos?', ['20 minutos', '10 minutos', '1 hora'], '10 más 10 son 20: esperamos 20 minutos.', ({ solved }) => (
      <MeasurePictureView picture={{ type: 'timebar', total: 60, piece: 10, past: 20, ask: 'past' }} step={solved ? 2 : 0} />
    )),
  ],
  'time-clock': [
    q('hour-hand', '¿Cuál aguja nos dice la hora?', ['La corta', 'La larga', 'Las dos a la vez'], 'La aguja corta dice la hora. La larga dice los minutos.', () => <Clock time={300} size={260} />),
    q('full-turn', 'La aguja larga dio una vuelta entera. ¿Cuánto tiempo pasó?', ['1 hora', '1 minuto', '1 día'], 'Una vuelta de la aguja larga son 60 minutos: 1 hora.', ({ solved }) => <Clock time={solved ? 240 : 180} size={260} sweep={solved ? 60 : 0} />),
    q('why-half', '¿Por qué decimos «y media» cuando la aguja larga está en el 6?', ['Porque dio media vuelta', 'Porque son las 6', 'Porque pasaron 6 minutos'], 'Del 12 al 6 hay media vuelta. Media hora son 30 minutos.', () => <Clock time={270} size={260} sweep={30} />),
    q('two-is-ten', 'La aguja larga fue del 12 al 2. ¿Cuántos minutos pasaron?', ['10 minutos', '2 minutos', '20 minutos'], 'Cada número son 5 minutos: 5, 10. Pasaron 10 minutos.', ({ solved }) => <Clock time={190} size={260} sweep={10} badges={solved ? 2 : 0} />),
  ],
  weight: [
    q('kilo-vs-kilo', '¿Qué pesa más: 1 kilo de plumas o 1 kilo de azúcar?', ['Pesan lo mismo', 'El azúcar', 'Las plumas'], '1 kilo siempre es 1 kilo. Las plumas ocupan mucho más lugar, pero pesan lo mismo.', pics('🐔', 'azucar')),
    q('big-not-heavy', 'Un globo inflado es más grande que una manzana. ¿Cuál pesa más?', ['La manzana', 'El globo', 'Pesan lo mismo'], 'Lo más grande no siempre pesa más. El globo está lleno de aire y es muy liviano.', pics('🎈', '🍎')),
    q('balance-down', 'En la balanza, un plato bajó. ¿Qué quiere decir?', ['Que ese lado pesa más', 'Que ese lado pesa menos', 'Que pesan lo mismo'], 'El lado más pesado baja. Si pesan lo mismo, quedan derechos.', () => <Balance pic="🍉" kilos={6} weights={3} width={420} />),
    q('grams-or-kilos', 'Queremos pesar una frutilla. ¿Qué usamos?', ['Gramos', 'Kilos', 'Litros'], 'La frutilla es livianita: se pesa en gramos. Los kilos son para cosas más pesadas.', pics('🍓')),
  ],
  length: [
    q('start-at-zero', 'Para medir con la regla, ¿dónde ponemos la punta del lápiz?', ['En el 0', 'En el 1', 'En cualquier número'], 'Si empieza en el 0, el número donde termina nos dice cuánto mide.', ({ solved }) => (
      <MeasurePictureView picture={{ type: 'ruler', bars: [{ thing: 'lapiz', start: 0, length: 6 }], ask: 'length' }} step={solved ? 6 : 0} />
    )),
    q('bent-ribbon', 'Una cinta mide 8 centímetros. Si la doblamos en zigzag, ¿cuánto mide la cinta?', ['Lo mismo: 8', 'Menos que 8', 'Más que 8'], 'La cinta es la misma. Ocupa menos lugar, pero si la estiramos sigue midiendo 8.', () => (
      <svg viewBox="0 0 420 110" width="480" aria-hidden>
        <path d="M20 85 L80 25 L140 85 L200 25 L260 85 L320 25 L380 85" fill="none" stroke="#b6a3d4" strokeWidth="18" strokeLinejoin="round" />
      </svg>
    )),
    q('cm-or-m', 'Queremos medir el largo del patio. ¿Qué nos conviene usar?', ['Metros', 'Centímetros', 'Kilos'], 'El patio es largo: lo medimos en metros. En centímetros habría que contar muchísimo.', pics('🏫')),
    q('hundred-cm', '¿Cuántos centímetros forman 1 metro?', ['100', '10', '2'], '100 centímetros, uno al lado del otro, forman 1 metro.', pics('picaporte')),
  ],
  capacity: [
    q('tall-thin-glass', 'Pasamos toda el agua de un vaso ancho a uno finito y llega más alto. ¿Hay más agua?', ['No, es la misma', 'Sí, hay más', 'No, hay menos'], 'No agregamos ni sacamos agua. El vaso es más finito y por eso llega más alto.', () => (
      <div className="flex items-end gap-10">
        <Jug glasses={1} water={0.4} height={190} />
        <svg viewBox="0 0 70 190" height="190" aria-hidden>
          <rect x="6" y="40" width="58" height="144" fill="#9fd0e0" />
          <path d="M5 4 V185 H65 V4" fill="none" stroke="#7ba6bb" strokeWidth="6" />
        </svg>
      </div>
    )),
    q('small-cups', 'Llenamos la misma jarra con vasos grandes o con vasitos chicos. ¿De cuáles necesitamos más?', ['De los chicos', 'De los grandes', 'Lo mismo'], 'En cada vasito chico entra menos agua. Por eso hacen falta más.', ({ solved }) => (
      <div className="flex items-end gap-10">
        <Jug glasses={4} water={4} counted={solved ? 4 : 0} height={210} />
        {solved && <Jug glasses={8} water={8} counted={8} height={210} />}
      </div>
    )),
    q('two-halves', 'Tenemos dos botellitas de medio litro. ¿Cuánto hay en total?', ['1 litro', '2 litros', 'Medio litro'], 'Dos mitades forman un entero: medio litro y medio litro son 1 litro.', pics('botella', 'botella')),
    q('liter-or-kilo', '¿Con qué medimos cuánta agua entra en la bañadera?', ['Con litros', 'Con metros', 'Con minutos'], 'Los litros dicen cuánta agua entra. Los metros son para el largo y los minutos para el tiempo.', pics('🛁')),
  ],
}
