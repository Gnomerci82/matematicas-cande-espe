import type { ReactNode } from 'react'
import type { ConceptQuestion } from '../../core/subjects/types'
import { SyllableWord } from './pictures'

const Tray = ({ children }: { children: ReactNode }) => <div className="flex min-h-32 items-center justify-center gap-6 rounded-3xl bg-[#fbf3e0] px-10 py-5 text-8xl">{children}</div>
const Line = ({ children }: { children: ReactNode }) => (
  <Tray>
    <span className="text-center text-4xl font-black leading-snug text-ink">{children}</span>
  </Tray>
)
const Word = ({ s }: { s: string }) => <SyllableWord syllables={s.split('-')} size={72} />

/** La primera opción es la correcta; en pantalla se mezclan. */
function q(id: string, question: string, options: [string, string, string], why: string, Visual: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: options.map((label, i) => ({ id: `${id}-${i}`, label })), correctOptionId: `${id}-0`, why, Visual }
}

export const readingConcepts: Record<string, ConceptQuestion[]> = {
  'read-sounds': [
    q('snd-rhyme', '¿Qué quiere decir que dos palabras riman?', ['Que terminan igual', 'Que empiezan igual', 'Que son largas'], 'Gato y pato terminan con el mismo sonido: ato. Por eso riman.', () => <Tray>🐱 🦆</Tray>),
    q('snd-long', '¿Cuál de estas palabras es más larga: tren o mariposa?', ['Mariposa', 'Tren', 'Son iguales'], 'Un tren es más grande, pero la palabra mariposa tiene cuatro golpecitos, y tren tiene uno solo.', ({ solved }) => <Tray>{solved ? <span className="flex flex-col items-center gap-3"><Word s="tren" /><Word s="ma-ri-po-sa" /></span> : '🚂 🦋'}</Tray>),
    q('snd-start', 'Casa y caracol empiezan igual. ¿Qué parte es igual?', ['El principio: ca', 'El final', 'Toda la palabra'], 'Las dos empiezan con ca, y después siguen distinto.', ({ solved }) => <Tray>{solved ? <span className="flex gap-10"><Word s="ca-sa" /><Word s="ca-ra-col" /></span> : '🏠 🐌'}</Tray>),
    q('snd-clap', '¿Para qué sirve aplaudir una palabra?', ['Para escuchar sus pedacitos', 'Para que suene más fuerte', 'Para decirla más rápido'], 'Con cada aplauso decimos un pedacito. Así podemos contarlos.', () => <Tray>👏 👏 👏</Tray>),
  ],
  'read-syllables': [
    q('syl-order', 'Con los pedacitos “sa” y “ca”, ¿importa cuál va primero?', ['Sí, cambia lo que dice', 'No, dice lo mismo', 'Solo si es larga'], 'Ca y sa dicen casa. Sa y ca dicen saca. El orden cambia la palabra.', ({ solved }) => <Tray>{solved ? <span className="flex gap-12"><Word s="ca-sa" /><Word s="sa-ca" /></span> : <span className="flex gap-12"><Word s="sa" /><Word s="ca" /></span>}</Tray>),
    q('syl-change', 'Tengo “pato” y cambio “pa” por “ga”. ¿Qué dice ahora?', ['Gato', 'Pata', 'Pato'], 'Cambiamos solo el principio: ga y to. Dice gato.', ({ solved }) => <Tray><Word s={solved ? 'ga-to' : 'pa-to'} /></Tray>),
    q('syl-one', '¿Puede haber una palabra de un solo pedacito?', ['Sí, como sol', 'No, siempre son dos', 'Solo los nombres'], 'Sol, pan y tren se dicen de una sola vez.', () => <Tray>☀️ 🍞 🚂</Tray>),
    q('syl-missing', 'Quiero escribir “banana” y puse “bana”. ¿Qué pasó?', ['Me falta un pedacito', 'Me sobra un pedacito', 'Está bien'], 'Ba, na, na: son tres pedacitos, y puse solamente dos.', ({ solved }) => <Tray><Word s={solved ? 'ba-na-na' : 'ba-na'} /></Tray>),
  ],
  'read-words': [
    q('wrd-end', '“Pato” y “pala” empiezan igual. ¿Cómo sé cuál es cuál?', ['Leyendo hasta el final', 'Mirando la primera letra', 'Eligiendo la más linda'], 'Las dos empiezan con pa. Lo que las hace distintas está al final.', () => <Tray><span className="flex gap-12"><Word s="pa-to" /><Word s="pa-la" /></span></Tray>),
    q('wrd-letter', '“Mono” y “mano”: ¿qué cambia?', ['Una sola letra', 'Todas las letras', 'Nada'], 'Cambia una letra, la o por la a, y ya es otra palabra.', () => <Tray><span className="flex gap-12"><Word s="mo-no" /><Word s="ma-no" /></span></Tray>),
    q('wrd-case', '“SOL” y “sol”, ¿dicen lo mismo?', ['Sí, con letras grandes o chicas', 'No, son distintas', 'Solo de día'], 'Una está en mayúsculas y la otra en minúsculas, pero dicen lo mismo.', () => <Tray><span className="flex gap-12"><Word s="SOL" /><Word s="sol" /></span></Tray>),
    q('wrd-size', '¿La palabra “hormiga” es más corta que “oso”?', ['No, tiene más letras', 'Sí, porque la hormiga es chiquita', 'Son iguales'], 'El tamaño del animal no cambia la palabra. Hormiga tiene siete letras, y oso tiene tres.', ({ solved }) => <Tray>{solved ? <span className="flex gap-12"><Word s="hor-mi-ga" /><Word s="o-so" /></span> : '🐜 🐻'}</Tray>),
  ],
  'read-sentences': [
    q('sen-no', '“El gato no duerme.” ¿Qué está haciendo el gato?', ['Está despierto', 'Está dormido', 'Está en su cama'], 'La palabra no es chiquita, pero da vuelta toda la frase.', () => <Line>El gato no duerme.</Line>),
    q('sen-who', '“El nene busca al perro.” ¿Quién busca?', ['El nene', 'El perro', 'Los dos'], 'El nene es el que busca. Al perro lo están buscando.', () => <Line>El nene busca al perro.</Line>),
    q('sen-dot', '¿Para qué sirve el punto?', ['Para mostrar dónde termina la frase', 'Para decorar', 'Para leer más fuerte'], 'Cuando llegamos al punto, la frase terminó. Ahí descansamos un poquito.', () => <Line>El pez nada<span className="text-7xl text-[#d9643a]">.</span></Line>),
    q('sen-ask', '¿Cuál de estas frases es una pregunta?', ['¿Vamos a la plaza?', 'Vamos a la plaza.', '¡Vamos a la plaza!'], 'Los signos de pregunta van uno al principio y otro al final.', () => <Line><span className="text-7xl text-[#d9643a]">¿ ?</span></Line>),
  ],
  'read-stories': [
    q('sto-forgot', 'Si no me acuerdo de algo del cuento, ¿qué puedo hacer?', ['Volver a leer esa parte', 'Inventarlo', 'Leer otro cuento'], 'El cuento sigue ahí. Siempre podemos volver a mirar.', () => <Tray>📖 👀</Tray>),
    q('sto-who', 'Si me preguntan “¿dónde?”, ¿qué tengo que buscar?', ['Un lugar', 'Una persona', 'Un color'], 'Dónde pregunta por un lugar. Quién pregunta por una persona o un personaje.', () => <Tray>🗺️ ❓</Tray>),
    q('sto-order', '“Se puso las medias y después las zapatillas.” ¿Qué se puso primero?', ['Las medias', 'Las zapatillas', 'Todo junto'], 'La palabra después nos avisa que las zapatillas vinieron más tarde.', () => <Tray>🧦 👟</Tray>),
    q('sto-title', '¿Para qué sirve el título de un cuento?', ['Para saber de qué va a tratar', 'Para saber cómo termina', 'Para saber cuántas hojas tiene'], 'El título nos da una idea de lo que vamos a leer.', () => <Line>🐌 El caracol viajero</Line>),
  ],
  'read-clues': [
    q('clu-what', 'El cuento dice: “Tina tiritaba y le salía humito de la boca.” ¿Qué nos quiere contar?', ['Que hacía frío', 'Que hacía calor', 'Que tenía hambre'], 'No dice la palabra frío, pero tiritar y el humito son pistas de que hacía frío.', () => <Line>Tina tiritaba y le salía humito de la boca.</Line>),
    q('clu-sure', '¿Qué es una pista en un cuento?', ['Algo que ayuda a descubrir otra cosa', 'La última palabra', 'Un dibujo escondido'], 'Con una pista descubrimos algo que el cuento no dice.', () => <Tray>🔎 📖</Tray>),
    q('clu-unknown', '“Beto tiene un perro.” ¿Podemos saber de qué color es?', ['No, el texto no lo dice', 'Sí, es marrón', 'Sí, es blanco'], 'No lo dice, y tampoco hay pistas. A veces la respuesta es: todavía no se sabe.', () => <Line>Beto tiene un perro.</Line>),
    q('clu-why', 'Si pienso que alguien está triste, ¿cómo lo muestro?', ['Con una parte del texto', 'Diciendo “porque sí”', 'Mirando el título'], 'Buscamos en el texto qué hizo o qué dijo. Eso nos muestra cómo se siente.', () => <Tray>😢 🔎</Tray>),
  ],
}
