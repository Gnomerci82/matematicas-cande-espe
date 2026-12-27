import type { ReactNode } from 'react'
import type { ConceptQuestion } from '../../core/subjects/types'
import type { Thing as ThingName } from './engine/types'
import { Cube, Rod, type Owner } from './manipulatives/Blocks'
import { Basket, Plate, Thing } from './manipulatives/Things'

function Tray({ children }: { children: ReactNode }) {
  return <div className="flex min-h-28 items-center justify-center gap-6 rounded-3xl bg-[#fbf3e0] px-8 py-4">{children}</div>
}

function Cubes({ n, owner = 0, size = 40, cols = 5 }: { n: number; owner?: Owner; size?: number; cols?: number }) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(n, cols)}, auto)` }}>
      {Array.from({ length: n }, (_, i) => (
        <Cube key={i} owner={owner} size={size} />
      ))}
    </div>
  )
}

function Rods({ n, owner = 0 }: { n: number; owner?: Owner }) {
  return (
    <div className="flex gap-2">
      {Array.from({ length: n }, (_, i) => (
        <Rod key={i} owner={owner} height={104} />
      ))}
    </div>
  )
}

const Sign = ({ children }: { children: ReactNode }) => <span className="text-5xl font-black text-ink">{children}</span>

/** Cuadro de diez con algunos lugares llenos. */
function TenFrame({ filled, added = 0 }: { filled: number; added?: number }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-dashed border-[#d9c391] bg-paper">
          {i < filled ? <Cube owner={0} size={36} /> : i < filled + added ? <Cube owner={1} size={36} /> : null}
        </div>
      ))}
    </div>
  )
}

/** Diez cubitos que, al resolver, se ven también como una barra. */
function TenIsARod({ solved }: { solved: boolean }) {
  return (
    <Tray>
      {solved && (
        <>
          <Cubes n={10} owner="carry" />
          <Sign>=</Sign>
        </>
      )}
      <Rod owner="carry" height={104} />
    </Tray>
  )
}

/** Cuenta en columnas, sin resultado. */
function Column({ a, b, op, carry }: { a: string; b: string; op: '+' | '−'; carry?: boolean }) {
  return (
    <div className="grid grid-cols-3 text-center text-5xl font-black leading-tight">
      {carry && <span className="col-start-2 text-3xl text-[#6ea458]">1</span>}
      <span className="col-start-2 text-[#d08a64]">{a[0]}</span>
      <span className="col-start-3 text-[#d08a64]">{a[1]}</span>
      <span className="text-ink">{op}</span>
      <span className="text-[#5f9ba8]">{b.length > 1 ? b[0] : ''}</span>
      <span className="text-[#5f9ba8]">{b.at(-1)}</span>
      <span className="col-span-2 col-start-2 mt-1 h-1 rounded bg-ink" />
    </div>
  )
}

/** Canastas con objetos y, si hay, los que quedaron afuera. */
function Baskets({ counts, left = 0, kind = 'manzana' }: { counts: number[]; left?: number; kind?: ThingName }) {
  return (
    <div className="flex items-center gap-5">
      {left > 0 && (
        <div className="flex gap-1 rounded-3xl bg-[#fff3e6] p-3">
          {Array.from({ length: left }, (_, i) => (
            <Thing key={i} kind={kind} size={42} />
          ))}
        </div>
      )}
      {counts.map((n, i) => (
        <div key={i} className="w-[170px]">
          <Basket minHeight={118}>
            {Array.from({ length: n }, (_, k) => (
              <Thing key={k} kind={kind} size={34} />
            ))}
          </Basket>
        </div>
      ))}
    </div>
  )
}

function Plates({ groups, size, kind = 'frutilla' }: { groups: number; size: number; kind?: ThingName }) {
  return (
    <div className="flex gap-3">
      {Array.from({ length: groups }, (_, i) => (
        <Plate key={i} size={124}>
          {Array.from({ length: size }, (_, k) => (
            <Thing key={k} kind={kind} size={34} />
          ))}
        </Plate>
      ))}
    </div>
  )
}

/** La primera opción siempre es la correcta; la pantalla las mezcla. */
function q(id: string, question: string, labels: [string, string, string], why: string, Visual?: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: labels.map((label, i) => ({ id: `o${i}`, label })), correctOptionId: 'o0', why, Visual }
}

/** Preguntas de comprensión por nivel. */
export const mathConcepts: Record<string, ConceptQuestion[]> = {
  'add-small': [
    q(
      'order-does-not-matter',
      'Si contamos primero los celestes y después los naranjas, ¿cambia el total?',
      ['No, da lo mismo', 'Sí, da más', 'Sí, da menos'],
      'Son los mismos cubitos. No importa por cuál grupo empezamos: el total es 5.',
      () => (
        <Tray>
          <Cubes n={3} />
          <Sign>+</Sign>
          <Cubes n={2} owner={1} />
        </Tray>
      ),
    ),
    q(
      'adding-is-joining',
      '¿Qué hacemos con los dos grupos cuando sumamos?',
      ['Los juntamos', 'Sacamos uno', 'Los escondemos'],
      'Sumar es juntar: ponemos todo en un solo grupo y contamos.',
      ({ solved }) => (
        <Tray>
          <Cubes n={4} />
          {!solved && <Sign>+</Sign>}
          <Cubes n={2} owner={1} />
        </Tray>
      ),
    ),
    q(
      'adding-one-is-more',
      'Tenemos 4 cubitos y agregamos 1. ¿Ahora hay más, menos o igual?',
      ['Hay más', 'Hay menos', 'Hay igual'],
      'Cuando agregamos, hay más. Teníamos 4 y ahora tenemos 5.',
      ({ solved }) => (
        <Tray>
          <Cubes n={4} />
          <Sign>+</Sign>
          <Cubes n={1} owner={1} />
          {solved && <Sign>= 5</Sign>}
        </Tray>
      ),
    ),
  ],
  'make-ten': [
    q(
      'count-empty',
      'Queremos saber cuántos faltan para llegar a 10. ¿Qué contamos?',
      ['Los lugares vacíos', 'Los lugares llenos', 'Todos los lugares'],
      'Los lugares vacíos son los que faltan llenar. Acá faltan 4.',
      ({ solved }) => (
        <Tray>
          <TenFrame filled={6} added={solved ? 4 : 0} />
        </Tray>
      ),
    ),
    q(
      'swap-parts',
      '7 y 3 forman 10. ¿Y 3 y 7?',
      ['También forman 10', 'Forman más de 10', 'Forman menos de 10'],
      'Son los mismos grupos, en otro orden. Juntos siempre forman 10.',
      ({ solved }) => (
        <Tray>
          <TenFrame filled={solved ? 3 : 7} added={solved ? 7 : 3} />
        </Tray>
      ),
    ),
    q(
      'not-yet-ten',
      'Hay 8 cubitos y ponemos 1 más. ¿Ya llegamos a 10?',
      ['No, falta 1', 'Sí, está lleno', 'No, faltan 5'],
      '8 y 1 son 9. Queda un lugar vacío: falta 1.',
      ({ solved }) => (
        <Tray>
          <TenFrame filled={8} added={solved ? 1 : 0} />
        </Tray>
      ),
    ),
  ],
  'place-value': [
    q('ten-units-one-ten', '¿Cuántos cubitos juntamos para armar una barra?', ['10', '1', '5'], 'Con 10 cubitos armamos una barra. Una barra es una decena.', TenIsARod),
    q(
      'what-the-three-says',
      'En el número 34, ¿qué nos dice el 3?',
      ['Que hay 3 barras', 'Que hay 3 cubitos', 'Que hay 34 barras'],
      'El 3 está en las decenas: son 3 barras, que valen 30.',
      ({ solved }) => (
        <Tray>
          <span className="text-7xl font-black">
            <span className="text-[#d08a64]">3</span>
            <span className="text-ink">4</span>
          </span>
          {solved && <Rods n={3} />}
        </Tray>
      ),
    ),
    q(
      'rods-worth-more',
      '¿Qué vale más: 2 barras o 9 cubitos?',
      ['2 barras', '9 cubitos', 'Valen lo mismo'],
      'Cada barra vale 10, así que 2 barras valen 20. Es más que 9.',
      ({ solved }) => (
        <Tray>
          <Rods n={2} />
          {solved && <Sign>20</Sign>}
          <span className="w-6" />
          <Cubes n={9} owner={1} />
          {solved && <Sign>9</Sign>}
        </Tray>
      ),
    ),
  ],
  'add-vertical-no-carry': [
    q(
      'align-units',
      'Queremos sumar 32 más 5. ¿Dónde escribimos el 5?',
      ['Abajo del 2', 'Abajo del 3', 'En cualquier lado'],
      'El 5 son 5 cubitos sueltos: va con las unidades, abajo del 2.',
      ({ solved }) => <Tray>{solved ? <Column a="32" b="5" op="+" /> : <Sign>32 + 5</Sign>}</Tray>,
    ),
    q(
      'why-align',
      '¿Por qué ponemos las unidades abajo de las unidades?',
      ['Para juntar cubitos con cubitos', 'Para que quede más lindo', 'Para juntar cubitos con barras'],
      'Así juntamos cosas iguales: cubitos con cubitos y barras con barras.',
      () => (
        <Tray>
          <Column a="23" b="14" op="+" />
        </Tray>
      ),
    ),
    q(
      'tens-are-worth-ten',
      'En las decenas hay 2 barras y 1 barra. ¿Cuánto valen todas juntas?',
      ['30', '3', '21'],
      'Son 3 barras y cada una vale 10: diez, veinte, treinta.',
      ({ solved }) => (
        <Tray>
          <Rods n={2} />
          <Sign>+</Sign>
          <Rods n={1} owner={1} />
          {solved && <Sign>= 30</Sign>}
        </Tray>
      ),
    ),
  ],
  'add-vertical-carry': [
    q(
      'why-carry-one',
      '¿Por qué anotamos un 1 arriba de las decenas?',
      ['Porque armamos una barra nueva', 'Porque sobró un cubito', 'Porque siempre va un 1'],
      'Juntamos 10 cubitos y armamos una barra. Ese 1 es la barra nueva: vale 10.',
      ({ solved }) => (
        <Tray>
          <Column a="27" b="5" op="+" carry />
          {solved && <Rod owner="carry" height={104} />}
        </Tray>
      ),
    ),
    q('how-many-to-carry', '¿Cuántas unidades tuvimos que juntar para armar una decena?', ['10', '1', '5'], 'Siempre juntamos 10 unidades para armar una decena.', TenIsARod),
    q(
      'which-carries',
      '¿En cuál de estas sumas nos llevamos una decena?',
      ['27 + 5', '21 + 4', '32 + 6'],
      '7 y 5 son 12: llegan a 10 y alcanza para una barra. En las otras no llegamos a 10.',
    ),
    q(
      'fourteen-units',
      'En las unidades hay 14 cubitos. ¿Qué hacemos con 10 de ellos?',
      ['Armamos una barra', 'Los borramos', 'Los dejamos ahí'],
      'Con 10 cubitos armamos una barra, que pasa a las decenas. Quedan 4 cubitos.',
      ({ solved }) => (
        <Tray>
          {solved ? <Rod owner="carry" height={104} /> : <Cubes n={10} />}
          <Cubes n={4} />
        </Tray>
      ),
    ),
  ],
  'sub-borrow': [
    q(
      'when-to-borrow',
      '¿Cuándo pedimos prestada una barra?',
      ['Cuando no alcanzan los cubitos', 'Siempre que restamos', 'Cuando sobran cubitos'],
      'Si hay menos cubitos de los que tenemos que quitar, abrimos una barra para tener más.',
      () => (
        <Tray>
          <Column a="32" b="5" op="−" />
        </Tray>
      ),
    ),
    q('open-a-rod', 'Cuando abrimos una barra, ¿cuántos cubitos salen?', ['10', '1', '5'], 'Una barra está hecha de 10 cubitos. Al abrirla, salen los 10.', TenIsARod),
    q(
      'same-number',
      'Teníamos 32. Abrimos una barra y quedaron 2 barras y 12 cubitos. ¿Cuánto tenemos ahora?',
      ['Lo mismo: 32', 'Más que 32', 'Menos que 32'],
      '2 barras son 20, y 12 más son 32. Cambió la forma, no la cantidad.',
      () => (
        <Tray>
          <Rods n={2} />
          <Cubes n={12} owner="carry" size={32} cols={4} />
        </Tray>
      ),
    ),
    q(
      'which-borrows',
      '¿En cuál de estas restas tenemos que pedir prestado?',
      ['32 − 5', '38 − 5', '47 − 3'],
      'En el 32 hay 2 cubitos y tenemos que quitar 5: no alcanzan. En las otras sí alcanzan.',
    ),
  ],
  'fair-share': [
    q(
      'share-same-amount',
      'Si repartimos 12 manzanas en 3 canastas, ¿todas tienen que tener la misma cantidad?',
      ['Sí, todas lo mismo', 'No, una tiene más', 'No, una queda vacía'],
      'Repartir en partes iguales es darles a todas lo mismo. Acá son 4 en cada canasta.',
      ({ solved }) => <Baskets counts={solved ? [4, 4, 4] : [0, 0, 0]} />,
    ),
    q(
      'share-more-baskets',
      'Repartimos 12 manzanas en 2 canastas. Si después usamos 3 canastas, ¿cuántas hay en cada una?',
      ['Menos que antes', 'Más que antes', 'Las mismas'],
      'Con más canastas, a cada una le toca menos. En 2 canastas van 6, y en 3 canastas van 4.',
      ({ solved }) => <Baskets counts={solved ? [4, 4, 4] : [6, 6]} />,
    ),
    q(
      'share-leftover-why',
      'Repartimos 7 manzanas en 3 canastas y sobró 1. ¿Por qué la dejamos afuera?',
      ['Porque una canasta tendría más', 'Porque no entra', 'Porque nos olvidamos'],
      'Si la ponemos, una canasta tiene 3 y las otras 2. Ya no sería lo mismo para todas.',
      () => <Baskets counts={[2, 2, 2]} left={1} />,
    ),
    q(
      'share-which-is-fair',
      'Repartimos 9 manzanas. ¿En cuál reparto todas tienen lo mismo?',
      ['3, 3 y 3', '4, 3 y 2', '5, 2 y 2'],
      'En 3, 3 y 3 todas las canastas tienen la misma cantidad.',
      ({ solved }) => <Baskets counts={solved ? [3, 3, 3] : [0, 0, 0]} />,
    ),
  ],
  'equal-groups': [
    q(
      'times-meaning',
      '¿Qué quiere decir 3 × 4?',
      ['3 grupos de 4', '3 más 4', 'El número 34'],
      'El 3 dice cuántos grupos hay y el 4 cuántas hay en cada uno: 4 más 4 más 4.',
      ({ solved }) => (solved ? <Plates groups={3} size={4} /> : <Tray><Sign>3 × 4</Sign></Tray>),
    ),
    q(
      'one-more-group',
      '3 platos de 4 son 12. Si agregamos otro plato de 4, ¿cuántas hay?',
      ['16', '13', '12'],
      'Agregamos un grupo entero de 4: 12 más 4 son 16.',
      ({ solved }) => <Plates groups={solved ? 4 : 3} size={4} />,
    ),
    q(
      'when-to-multiply',
      'Un plato tiene 2 frutillas, otro tiene 5 y otro tiene 1. ¿Son grupos iguales?',
      ['No, tienen distinta cantidad', 'Sí, son 3 platos', 'Sí, todos tienen frutillas'],
      'Para ser grupos iguales, todos los platos tienen que tener la misma cantidad.',
      () => (
        <div className="flex gap-3">
          {[2, 5, 1].map((n) => (
            <Plates key={n} groups={1} size={n} />
          ))}
        </div>
      ),
    ),
    q(
      'swap-groups',
      '2 platos de 3 y 3 platos de 2. ¿Dónde hay más frutillas?',
      ['Hay lo mismo', 'En 2 platos de 3', 'En 3 platos de 2'],
      '3 más 3 son 6, y 2 más 2 más 2 también son 6.',
      () => (
        <div className="flex items-center gap-10">
          <Plates groups={2} size={3} />
          <Plates groups={3} size={2} />
        </div>
      ),
    ),
  ],
}
