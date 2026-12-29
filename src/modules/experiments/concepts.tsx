import type { ConceptQuestion } from '../../core/subjects/types'
import type { Bench } from './engine/types'
import { BenchPicture } from './pictures'

/** Mesas chicas. Se prueban al responder, salvo que `before` pida verlas ya probadas. */
const scene = (benches: Bench[], before = false): ConceptQuestion['Visual'] =>
  function Scene({ solved }) {
    return (
      <div className="flex gap-6 rounded-3xl bg-[#fbf3e0] p-4">
        {benches.map((b, i) => (
          <BenchPicture key={i} bench={b} size={190} tested={before || solved} />
        ))}
      </div>
    )
  }

/** La primera opción es la correcta; en pantalla se mezclan. */
function q(id: string, question: string, options: [string, string, string], why: string, Visual: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: options.map((label, i) => ({ id: `${id}-${i}`, label })), correctOptionId: `${id}-0`, why, Visual }
}

const water = (thing: string, floats: boolean): Bench => ({ k: 'water', thing, floats })
const pot = (light: boolean, wet: boolean, big = true): Bench => ({ k: 'pot', light, water: wet, big })

export const experimentConcepts: Record<string, ConceptQuestion[]> = {
  'exp-float': [
    q('flo-heavy', 'La sandía pesa mucho más que la moneda. ¿Por qué flota la sandía?', ['Porque es liviana para su tamaño', 'Porque es verde', 'Porque es pesada'], 'La sandía ocupa mucho lugar en el agua. Para ese tamaño, pesa poco.', scene([water('sandia', true), water('moneda', false)], true)),
    q('flo-shape', 'La bola de plastilina se hunde. ¿Qué hacemos para que flote?', ['Le damos forma de barquito', 'La apretamos más fuerte', 'La tiramos más despacio'], 'Con forma de barquito ocupa más lugar en el agua, y el agua la sostiene.', scene([water('plasti-bola', false), water('plasti-barco', true)])),
    q('flo-sure', '¿Cómo sabemos de verdad si algo flota?', ['Lo probamos en el agua', 'Miramos el color', 'Le preguntamos a un amigo'], 'Podemos pensar qué va a pasar, pero para estar seguras hay que probar.', scene([water('corcho', true)])),
    q('flo-wrong', 'Pensaste que flotaba, y se hundió. ¿Qué pasó?', ['Aprendiste algo nuevo', 'El agua se equivocó', 'No hay que probar más'], 'A los científicos les pasa todo el tiempo. Las sorpresas nos enseñan.', scene([water('papa', false)], true)),
  ],
  'exp-magnet': [
    q('mag-iron', '¿Qué cosas atrae el imán?', ['Las que tienen hierro', 'Todas las que brillan', 'Las más livianas'], 'El anillo de oro brilla, pero no tiene hierro. Por eso el imán no lo atrae.', scene([{ k: 'magnet', thing: 'tornillo', sticks: true }, { k: 'magnet', thing: 'anillo', sticks: false }])),
    q('mag-paper', 'Ponemos una hoja de papel entre el imán y el clip. ¿Qué pasa?', ['El imán lo atrae igual', 'El papel lo frena', 'El clip se rompe'], 'La fuerza del imán pasa a través del papel. Por eso puede sostener un dibujo en la heladera.', scene([{ k: 'magnet', thing: 'clip', sticks: true }])),
    q('mag-fridge', '¿Por qué los imanes se quedan pegados en la heladera?', ['Porque la puerta tiene hierro', 'Porque está fría', 'Porque es blanca'], 'La puerta tiene acero, y el acero tiene hierro. En una pared, el imán se cae.', () => <span className="text-9xl">🧲</span>),
    q('mag-push', 'Dos imanes se empujan. ¿Qué hacemos para que se junten?', ['Damos vuelta uno', 'Los apretamos fuerte', 'Los mojamos'], 'Al dar vuelta uno, quedan frente a frente dos puntas distintas, y esas se juntan.', ({ solved }) => (
      <BenchPicture bench={{ k: 'poles', a: 'red', b: solved ? 'blue' : 'red' }} size={260} tested />
    )),
  ],
  'exp-mix': [
    q('mix-sugar', 'El azúcar se disolvió y ya no se ve. ¿Dónde está?', ['En el agua, en partecitas chiquitas', 'Desapareció para siempre', 'Se fue al aire'], 'Sigue estando. Si probás el agua, ¡está dulce!', scene([{ k: 'jar', stuff: 'azucar', dissolves: true }], true)),
    q('mix-sand', '¿Cómo sabemos que la arena no se disolvió?', ['Porque la seguimos viendo en el fondo', 'Porque el agua está fría', 'Porque es amarilla'], 'Si se hubiera disuelto, ya no veríamos los granitos.', scene([{ k: 'jar', stuff: 'arena', dissolves: false }], true)),
    q('mix-more', 'Al rojo le pusimos blanco y salió rosa. ¿Y si ponemos más blanco?', ['Un rosa más clarito', 'Un rosa más oscuro', 'Se hace verde'], 'Cuanto más blanco ponemos, más clarito queda el color.', scene([{ k: 'paint', a: 'red', b: 'white', result: 'pink', ask: 'result' }], true)),
    q('mix-oil', '¿Qué pasa si ponemos aceite en el agua?', ['El aceite queda arriba', 'El aceite desaparece', 'Se hacen un solo líquido'], 'El aceite no se disuelve en el agua. Aunque revuelvas, al rato vuelve a subir.', scene([{ k: 'jar', stuff: 'aceite', dissolves: false }])),
  ],
  'exp-heat': [
    q('hea-same', 'El hielo se derritió. ¿Qué es ahora?', ['Agua', 'Jugo', 'Nada'], 'El hielo es agua dura por el frío. Al derretirse, vuelve a ser agua.', scene([{ k: 'heat', thing: 'hielo', place: 'sun', change: 'melt' }], true)),
    q('hea-back', 'Tenemos agua y queremos hielo otra vez. ¿Qué hacemos?', ['La ponemos en el freezer', 'La ponemos al sol', 'La revolvemos'], 'Con mucho frío, el agua se congela. Puede ir y volver muchas veces.', scene([{ k: 'heat', thing: 'agua', place: 'freezer', change: 'freeze' }])),
    q('hea-puddle', 'Llovió y quedó un charco. Al otro día no estaba más. ¿Qué pasó?', ['El agua se fue al aire', 'Se la llevó un pájaro', 'Se hizo hielo'], 'Se fue al aire en gotitas tan chiquitas que no se ven. Después pueden formar nubes.', scene([{ k: 'heat', thing: 'charco', place: 'sun', change: 'dry' }])),
    q('hea-coat', 'Queremos que el helado tarde más en derretirse. ¿Dónde lo comemos?', ['A la sombra', 'Al sol', 'Al lado de la estufa'], 'A la sombra hay menos calor, y se derrite más despacio.', scene([{ k: 'heat', thing: 'helado', place: 'shade', change: 'slow' }, { k: 'heat', thing: 'helado', place: 'sun', change: 'melt' }])),
  ],
  'exp-light': [
    q('lig-why', '¿Por qué se forma una sombra?', ['Porque algo tapa la luz', 'Porque hace frío', 'Porque la pared está sucia'], 'La luz no puede pasar, y atrás queda un lugar oscuro.', scene([{ k: 'wall', thing: 'dino', near: 2 }])),
    q('lig-dark', 'Apagamos todas las luces. ¿Hay sombras?', ['No, porque no hay luz', 'Sí, más grandes', 'Sí, de colores'], 'Para que haya sombra tiene que haber luz, y algo que la tape.', () => (
      <div className="flex h-48 w-80 items-center justify-center rounded-3xl bg-[#2d3142] text-7xl">🌙</div>
    )),
    q('lig-side', 'Tu sombra está adelante tuyo. ¿Dónde está el sol?', ['Atrás tuyo', 'Adelante tuyo', 'Abajo del piso'], 'La sombra siempre queda del lado contrario a la luz.', scene([{ k: 'floor', thing: 'osito', lamp: 'left' }])),
    q('lig-hand', 'Queremos que la sombra sea más grande. ¿Qué hacemos?', ['Acercamos el objeto a la linterna', 'Lo alejamos de la linterna', 'Lo pintamos de negro'], 'Cerca de la linterna tapa más luz, y la sombra crece.', scene([{ k: 'wall', thing: 'mariposa', near: 1 }, { k: 'wall', thing: 'mariposa', near: 3 }])),
  ],
  'exp-fair': [
    q('fai-one', 'En una prueba justa, ¿cuántas cosas cambiamos?', ['Una sola', 'Todas', 'Ninguna'], 'Si cambia una sola cosa, sabemos que lo que pasó fue por eso.', scene([pot(true, true), pot(true, false)])),
    q('fai-two', 'Una planta tiene luz y agua. La otra, ni luz ni agua. ¿Sabemos qué le faltó?', ['No, porque cambiamos dos cosas', 'Sí, fue el agua', 'Sí, fue la luz'], 'Pudo ser la luz o pudo ser el agua. Para saberlo, hay que cambiar una por vez.', scene([pot(true, true), pot(false, false)], true)),
    q('fai-race', 'Queremos saber qué rampa es mejor. ¿Qué autito usamos en cada una?', ['El mismo en las dos', 'Uno más pesado en una', 'El que más nos gusta en cada una'], 'Si cambiamos el autito, no sabemos si fue por la rampa o por el autito.', scene([{ k: 'ramp', height: 3, floor: 'smooth', car: 'red' }, { k: 'ramp', height: 1, floor: 'smooth', car: 'red' }])),
    q('fai-again', 'Probamos una vez y salió algo raro. ¿Qué conviene hacer?', ['Probar otra vez', 'Inventar el resultado', 'Enojarnos'], 'Los científicos repiten sus pruebas para estar más seguros.', scene([{ k: 'ramp', height: 2, floor: 'smooth', car: 'blue' }])),
  ],
}
