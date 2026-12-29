import type { ReactNode } from 'react'
import type { ConceptQuestion } from '../../core/subjects/types'
import type { Color, Shape } from './engine/types'
import { CritterPicture, Figure } from './figures'

const Tray = ({ children }: { children: ReactNode }) => <div className="flex min-h-32 items-center justify-center gap-5 rounded-3xl bg-[#fbf3e0] px-8 py-4">{children}</div>
const F = ({ s, c, small }: { s: Shape; c: Color; small?: boolean }) => <Figure fig={{ shape: s, color: c, size: small ? 'small' : 'big' }} size={92} />
const Hole = () => <span className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-[#cdb27a] bg-paper text-4xl font-black text-[#cdb27a]">?</span>
const Row = ({ s, colors }: { s: Shape; colors: Color[] }) => colors.map((c, i) => <F key={i} s={s} c={c} />)

/** La primera opción es la correcta; en pantalla se mezclan. */
function q(id: string, question: string, options: [string, string, string], why: string, Visual: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: options.map((label, i) => ({ id: `${id}-${i}`, label })), correctOptionId: `${id}-0`, why, Visual }
}

export const logicConcepts: Record<string, ConceptQuestion[]> = {
  'logic-odd': [
    q('odd-same', '¿En qué se parecen estas figuras?', ['Son todas estrellas', 'Son todas rojas', 'Son todas chicas'], 'Los colores cambian, pero todas tienen la misma forma: son estrellas.', () => (
      <Tray>
        <Row s="star" colors={['red', 'blue', 'green']} />
      </Tray>
    )),
    q('odd-why', '¿Por qué el cuadrado no va con los demás?', ['Porque los otros son círculos', 'Porque es azul', 'Porque está último'], 'Todos son azules, así que el color no lo hace diferente. Lo diferente es su forma.', () => (
      <Tray>
        <Row s="circle" colors={['blue', 'blue', 'blue']} />
        <F s="square" c="blue" />
      </Tray>
    )),
    q('odd-first', '¿Qué conviene mirar primero para encontrar al que no va?', ['En qué se parecen casi todos', 'Cuál es más lindo', 'Cuál está primero'], 'Si sabemos en qué se parecen casi todos, enseguida vemos cuál es diferente.', () => (
      <Tray>
        <F s="heart" c="red" />
        <F s="heart" c="violet" />
        <F s="triangle" c="green" />
        <F s="heart" c="blue" />
      </Tray>
    )),
    q('odd-size', '¿Qué cambia entre estas figuras?', ['El tamaño', 'El color', 'La forma'], 'Todas son triángulos verdes. Lo único que cambia es el tamaño: una es chica.', () => (
      <Tray>
        <F s="triangle" c="green" />
        <F s="triangle" c="green" />
        <F s="triangle" c="green" small />
      </Tray>
    )),
  ],
  'logic-patterns': [
    q('pat-block', '¿Cuál es el grupito que se repite?', ['Rojo, azul', 'Rojo, rojo', 'Azul, azul, rojo'], 'Después de rojo siempre viene azul, y vuelve a empezar: rojo, azul, rojo, azul.', () => (
      <Tray>
        <Row s="circle" colors={['red', 'blue', 'red', 'blue', 'red', 'blue']} />
      </Tray>
    )),
    q('pat-know', '¿Cómo podemos saber qué viene después?', ['Mirando qué se repite', 'Eligiendo el que más me gusta', 'Mirando solo el último'], 'Lo que se repite nos dice lo que sigue. Con mirar solo el último no alcanza.', () => (
      <Tray>
        <Row s="square" colors={['yellow', 'green', 'green', 'yellow', 'green']} />
        <Hole />
      </Tray>
    )),
    q('pat-break', 'En esta fila algo se rompió. ¿Qué pasó?', ['Hay dos rojos juntos', 'Hay muchos azules', 'Falta un verde'], 'Iba rojo, azul, rojo, azul. Después del rojo tenía que venir azul, y vino otro rojo.', () => (
      <Tray>
        <Row s="star" colors={['red', 'blue', 'red', 'blue', 'red', 'red']} />
      </Tray>
    )),
    q('pat-week', 'Lunes, martes, miércoles… ¿qué pasa después del domingo?', ['Vuelve a empezar: lunes', 'Se terminan los días', 'Viene el sábado'], 'Los días de la semana se repiten siempre en el mismo orden. Son un grupito de siete.', () => (
      <Tray>
        <span className="text-8xl">📅</span>
      </Tray>
    )),
  ],
  'logic-grid': [
    q('grid-row', '¿Qué tienen igual las figuras de esta fila?', ['El color', 'La forma', 'Nada'], 'Una es un círculo y otra es un corazón, pero todas son violetas.', () => (
      <Tray>
        <F s="circle" c="violet" />
        <F s="heart" c="violet" />
        <F s="square" c="violet" />
      </Tray>
    )),
    q('grid-two', 'Si solo sé que la figura es roja, ¿ya sé cuál es?', ['No, me falta saber la forma', 'Sí, es el círculo', 'Sí, son todas iguales'], 'Hay varias figuras rojas. Con una sola pista no alcanza: hace falta la otra.', () => (
      <Tray>
        <F s="circle" c="red" />
        <F s="star" c="red" />
        <F s="triangle" c="red" />
      </Tray>
    )),
    q('grid-both', '¿Cuál es verde y también es un corazón?', ['El corazón verde', 'El corazón rojo', 'El cuadrado verde'], 'Tiene que cumplir las dos cosas a la vez: ser verde y ser un corazón.', () => (
      <Tray>
        <F s="heart" c="red" />
        <F s="heart" c="green" />
        <F s="square" c="green" />
      </Tray>
    )),
    q('grid-col', 'En una columna hay un círculo rojo y un círculo azul. ¿Qué va abajo?', ['Otro círculo', 'Una estrella', 'Cualquier figura roja'], 'En esa columna todos son círculos. Por eso, el que falta también es un círculo.', () => (
      <Tray>
        <div className="flex flex-col items-center gap-2 [zoom:0.8]">
          <F s="circle" c="red" />
          <F s="circle" c="blue" />
          <Hole />
        </div>
      </Tray>
    )),
  ],
  'logic-groups': [
    q('grp-all', '“Todas las estrellas son amarillas.” ¿Es verdad?', ['No, hay una que es roja', 'Sí, porque casi todas lo son', 'Sí, porque hay tres amarillas'], 'Para decir todas no puede faltar ni una. Con una sola roja, ya no es verdad.', () => (
      <Tray>
        <Row s="star" colors={['yellow', 'yellow', 'red', 'yellow']} />
      </Tray>
    )),
    q('grp-none', '¿Qué quiere decir “ningún círculo es verde”?', ['Que no hay ni un círculo verde', 'Que hay uno solo verde', 'Que todos son verdes'], 'Ninguno quiere decir ni uno solo.', () => (
      <Tray>
        <Row s="circle" colors={['red', 'blue', 'yellow']} />
      </Tray>
    )),
    q('grp-some', '¿Cuál frase es verdad?', ['Algunos corazones son azules', 'Todos los corazones son azules', 'Ningún corazón es azul'], 'Hay corazones azules, pero no son todos. Entonces decimos algunos.', () => (
      <Tray>
        <Row s="heart" colors={['blue', 'red', 'blue', 'green']} />
      </Tray>
    )),
    q('grp-dogs', 'Todos los perros son animales. ¿Todos los animales son perros?', ['No, también hay gatos y otros', 'Sí, es lo mismo', 'Sí, si son grandes'], 'Un gato es un animal y no es un perro. Dar vuelta la frase puede cambiar si es verdad.', () => (
      <Tray>
        <span className="text-8xl">🐶 🐱 🐰</span>
      </Tray>
    )),
  ],
  'logic-order': [
    q('ord-chain', 'El rojo es más alto que el azul, y el azul es más alto que el verde. ¿Quién es más alto, el rojo o el verde?', ['El rojo', 'El verde', 'No se puede saber'], 'El rojo le gana al azul, y el azul le gana al verde. Entonces el rojo también le gana al verde.', ({ solved }) => (
      <Tray>
        {(['red', 'blue', 'green'] as Color[]).map((c, i) => (
          <CritterPicture key={c} critter={{ color: c }} size={130} stretch={solved ? [1.5, 1.1, 0.75][i] : 1} />
        ))}
      </Tray>
    )),
    q('ord-flip', 'El rojo es más alto que el azul. ¿Qué otra cosa es verdad?', ['El azul es más bajo que el rojo', 'El azul es más alto que el rojo', 'Son iguales'], 'Es lo mismo dicho al revés: si uno es más alto, el otro es más bajo.', ({ solved }) => (
      <Tray>
        <CritterPicture critter={{ color: 'red' }} size={130} stretch={solved ? 1.4 : 1} />
        <CritterPicture critter={{ color: 'blue' }} size={130} stretch={solved ? 0.8 : 1} />
      </Tray>
    )),
    q('ord-unknown', 'El rojo es más alto que el azul, y el rojo es más alto que el verde. ¿Quién es más alto, el azul o el verde?', ['Todavía no se sabe', 'El azul', 'El verde'], 'Sabemos que el rojo es el más alto, pero nadie comparó al azul con el verde. Falta una pista.', () => (
      <Tray>
        <CritterPicture critter={{ color: 'red' }} size={130} stretch={1.4} />
        <Hole />
        <Hole />
      </Tray>
    )),
    q('ord-race', 'El verde llegó antes que el violeta. ¿Quién llegó después?', ['El violeta', 'El verde', 'Llegaron juntos'], 'Si el verde llegó antes, el violeta llegó después.', ({ solved }) => (
      <Tray>
        {solved && <span className="text-6xl">🏁</span>}
        <CritterPicture critter={{ color: 'green' }} size={120} />
        <CritterPicture critter={{ color: 'violet' }} size={120} />
      </Tray>
    )),
  ],
  'logic-mystery': [
    q('mys-out', 'La pista dice: “Tiene sombrero”. ¿A quién podemos tachar?', ['Al que no tiene sombrero', 'Al que tiene sombrero', 'A nadie'], 'El misterioso tiene sombrero. Entonces, el que no tiene seguro que no es.', () => (
      <Tray>
        <CritterPicture critter={{ color: 'red', hat: true }} size={130} />
        <CritterPicture critter={{ color: 'green' }} size={130} />
      </Tray>
    )),
    q('mys-not', 'La pista dice: “No es azul”. ¿Quién puede ser?', ['El rojo o el verde', 'El azul', 'Solo el rojo'], 'No es azul nos dice quién no es. Todavía pueden ser los otros dos.', () => (
      <Tray>
        {(['red', 'blue', 'green'] as Color[]).map((c) => (
          <CritterPicture key={c} critter={{ color: c }} size={130} />
        ))}
      </Tray>
    )),
    q('mys-more', 'Después de una pista quedan dos bichitos. ¿Qué hacemos?', ['Buscamos otra pista', 'Elegimos cualquiera', 'Tachamos los dos'], 'Si quedan dos, todavía no estamos seguras. Otra pista nos ayuda a saber cuál es.', () => (
      <Tray>
        <CritterPicture critter={{ color: 'yellow', glasses: true }} size={130} />
        <CritterPicture critter={{ color: 'violet', glasses: true }} size={130} />
      </Tray>
    )),
    q('mys-sure', 'Tachamos a todos menos a uno. ¿Por qué estamos seguras de que es ese?', ['Porque los demás no pueden ser', 'Porque es el más lindo', 'Porque está en el medio'], 'Uno tenía que ser. Si todos los otros no pueden, es el que queda.', () => (
      <Tray>
        <span className="text-6xl font-black text-[#c0392b]">✕</span>
        <CritterPicture critter={{ color: 'blue', hat: true, glasses: true }} size={130} />
        <span className="text-6xl font-black text-[#c0392b]">✕</span>
      </Tray>
    )),
  ],
}
