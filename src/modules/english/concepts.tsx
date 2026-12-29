import type { ReactNode } from 'react'
import type { ConceptQuestion } from '../../core/subjects/types'
import { en } from '../../services/voice/language'
import type { Color, PetId } from './engine/types'
import { Pet, Picture } from './pictures'

const Tray = ({ children }: { children: ReactNode }) => <div className="flex min-h-32 items-center justify-center gap-6 rounded-3xl bg-[#fbf3e0] px-8 py-4">{children}</div>
const Big = ({ children }: { children: string }) => <span className="text-8xl leading-tight">{children}</span>
const Tag = ({ children }: { children: ReactNode }) => (
  <span lang="en" className="text-4xl font-black text-[#b0562a]">
    {children}
  </span>
)
const P = ({ pet, color, size = 120 }: { pet: PetId; color: Color; size?: number }) => <Pet pet={pet} color={color} size={size} />

/** La primera opción es la correcta; en pantalla se mezclan. */
function q(id: string, question: string, options: [string, string, string], why: string, Visual: ConceptQuestion['Visual']): ConceptQuestion {
  return { id, question, options: options.map((label, i) => ({ id: `${id}-${i}`, label })), correctOptionId: `${id}-0`, why, Visual }
}
const emoji = (e: string) => () => (
  <Tray>
    <Big>{e}</Big>
  </Tray>
)

export const englishConcepts: Record<string, ConceptQuestion[]> = {
  'en-hello': [
    q('hel-night', `Es de noche y te vas a dormir. ¿Por qué no decimos ${en('Good morning')}?`, [`Porque ${en('morning')} es la mañana`, 'Porque es muy largo', 'Porque solo lo dicen los grandes'], `${en('Morning')} quiere decir mañana. A la noche decimos ${en('Good night')}.`, emoji('🌙 🛏️')),
    q('hel-good', `${en('Good morning')} y ${en('Good night')} empiezan igual. ¿Qué quiere decir ${en('good')}?`, ['Bueno o buena', 'Noche', 'Chau'], `${en('Good')} es bueno o buena. Buen día y buenas noches también empiezan parecido.`, () => (
      <Tray>
        <Big>🌅</Big>
        <Tag>Good…</Tag>
        <Big>🌙</Big>
      </Tray>
    )),
    q('hel-thanks', `¿Cuándo decimos ${en('Thank you')}?`, ['Cuando nos dan o nos ayudan', 'Cuando pedimos algo', 'Cuando llegamos'], `${en('Thank you')} es gracias. Cuando pedimos algo, decimos ${en('please')}.`, emoji('🎁')),
    q('hel-name', `Alguien te pregunta: ${en("What's your name?")} ¿Qué quiere saber?`, ['Cómo te llamás', 'Cuántos años tenés', 'Cómo estás'], `${en('Name')} quiere decir nombre. Contestamos: ${en('My name is')}, y nuestro nombre.`, emoji('🧒 💬')),
  ],
  'en-colors': [
    q('col-same', `Un auto rojo es ${en('red')}. ¿Cómo decimos que una flor es roja?`, [`También ${en('red')}`, `${en('Reda')}`, 'No se puede decir'], `En inglés el color no cambia: ${en('red')} sirve para rojo, roja, rojos y rojas.`, emoji('🚗 🌹')),
    q('col-orange', `${en('Orange')} es un color. ¿Qué otra cosa se llama igual?`, ['Una fruta', 'Un animal', 'Un número'], `${en('Orange')} es naranja: el color y la fruta. ¡En castellano pasa lo mismo!`, ({ solved }) => (
      <Tray>
        <Picture pic={{ kind: 'color', color: 'orange' }} size={110} />
        {solved && <Big>🍊</Big>}
      </Tray>
    )),
    q('col-two', `${en('Yellow')} y amarillo suenan muy distinto. ¿Nombran el mismo color?`, ['Sí, en dos idiomas', 'No, son dos colores', `No, ${en('yellow')} es más claro`], 'El color es el mismo. Lo que cambia es la palabra, porque son dos idiomas.', () => (
      <Tray>
        <Picture pic={{ kind: 'color', color: 'yellow' }} size={120} />
      </Tray>
    )),
    q('col-ask', `Te preguntan: ${en('What color is it?')} ¿Qué tenés que contestar?`, ['Un color', 'Un número', 'Un nombre'], `${en('What color')} quiere decir qué color. Por ejemplo: ${en('green')}.`, emoji('🐸 ❓')),
  ],
  'en-numbers': [
    q('num-last', `Contamos los patitos: ${en('one, two, three')}. ¿Cuántos patitos hay?`, [en('three'), en('one'), en('two')], `El último número que decimos nos cuenta cuántos hay en total. Pasa igual en todos los idiomas.`, emoji('🐥🐥🐥')),
    q('num-more', '¿Cuál es el número más grande?', [en('nine'), en('five'), en('two')], `${en('Nine')} es nueve. Nueve es más que cinco y que dos.`, ({ solved }) => (
      <Tray>
        {([['nine', 9], ['five', 5], ['two', 2]] as const).map(([w, n]) => (
          <span key={w} className="flex w-40 flex-col items-center gap-2">
            <Tag>{w}</Tag>
            {solved && <span className="text-4xl font-black text-ink">{n}</span>}
          </span>
        ))}
      </Tray>
    )),
    q('num-apples', 'Si contamos las manzanas en inglés, ¿cambia cuántas hay?', ['No, solo cambian las palabras', 'Sí, hay más', 'Sí, hay menos'], `Cuatro y ${en('four')} son la misma cantidad, dicha en dos idiomas.`, emoji('🍎🍎🍎🍎')),
    q('num-before', `¿Qué número va justo antes de ${en('four')}?`, [en('three'), en('five'), en('ten')], `${en('Four')} es cuatro. Antes va el tres: ${en('three')}.`, () => (
      <Tray>
        <Tag>two</Tag>
        <span className="flex h-20 w-28 items-center justify-center rounded-2xl border-4 border-dashed border-[#cdb27a] bg-paper text-4xl font-black text-[#cdb27a]">?</span>
        <Tag>four</Tag>
      </Tray>
    )),
  ],
  'en-animals': [
    q('ani-s', `${en('One cat. Two cats.')} ¿Qué cambió en la palabra?`, ['Se agregó una S al final', 'Cambió toda la palabra', 'No cambió nada'], `Cuando hay más de uno, casi siempre se agrega una S: ${en('cats')}. Igual que gato y gatos.`, () => (
      <Tray>
        <P pet="cat" color="orange" />
        <span className="w-8" />
        <P pet="cat" color="orange" />
        <P pet="cat" color="orange" />
      </Tray>
    )),
    q('ani-a', `¿Qué quiere decir ${en('a')} cuando decimos ${en('a dog')}?`, ['Un', 'Dos', 'Mi'], `${en('A dog')} es un perro. Y para una vaca también decimos ${en('a: a cow')}.`, emoji('🐶')),
    q('ani-its', `¿Qué quiere decir ${en("It's a rabbit")}?`, ['Es un conejo', 'Hay dos conejos', '¿Dónde está el conejo?'], `${en("It's")} quiere decir es. Sirve para contar qué es algo.`, emoji('🐰')),
    q('ani-woof', `Acá el perro hace guau. En inglés se escribe ${en('woof')}. ¿Por qué?`, ['Cada idioma lo imita a su manera', 'Allá los perros ladran distinto', 'Porque es otro animal'], 'Los perros ladran igual en todos lados. Lo que cambia es la palabra que usa cada idioma para imitarlos.', () => (
      <Tray>
        <span className="text-4xl font-black text-ink">¡Guau!</span>
        <Big>🐶</Big>
        <Tag>Woof!</Tag>
      </Tray>
    )),
  ],
  'en-food': [
    q('foo-like', `${en('I like milk.')} ¿Qué estamos diciendo?`, ['Que me gusta la leche', 'Que no hay leche', 'Que la leche es blanca'], `${en('I like')} es me gusta, y ${en('milk')} es leche.`, emoji('😋 🥛')),
    q('foo-dont', `${en("I don't like carrots.")} ¿Qué palabra dice que no?`, [en("don't"), en('like'), en('carrots')], `${en("Don't")} da vuelta la frase: ${en('I like')} es me gusta, y ${en("I don't like")} es no me gusta.`, emoji('🙅 🥕')),
    q('foo-i', `En ${en('I like apples')}, ¿de quién estamos hablando?`, ['De mí', 'De vos', 'De las dos'], `${en('I')} quiere decir yo. Se escribe siempre con mayúscula.`, () => (
      <Tray>
        <Tag>I like apples</Tag>
        <Big>🍎</Big>
      </Tray>
    )),
    q('foo-an', `Decimos ${en('a banana')}, pero ${en('an apple')}. ¿Por qué cambia?`, ['Porque la palabra empieza con sonido de vocal', 'Porque la manzana es roja', 'Porque la manzana es más grande'], `Antes de un sonido de vocal decimos ${en('an')}, así es más fácil: ${en('an apple, an egg')}.`, emoji('🍌 🍎')),
  ],
  'en-phrases': [
    q('phr-order', `Un gato rojo se dice ${en('a red cat')}. ¿Qué va primero en inglés?`, ['El color', 'El animal', 'Da lo mismo'], `En inglés el color va antes: ${en('red cat')}. En castellano va después: gato rojo.`, () => (
      <Tray>
        <P pet="cat" color="red" size={140} />
      </Tray>
    )),
    q('phr-s', `Dos gatos rojos: ${en('two red cats')}. ¿Cuál palabra lleva la S?`, [`Solo ${en('cats')}`, `${en('red')} y ${en('cats')}`, 'Ninguna'], `En inglés el color no cambia nunca. La S va solo en el animal: ${en('cats')}.`, () => (
      <Tray>
        <P pet="cat" color="red" />
        <P pet="cat" color="red" />
      </Tray>
    )),
    q('phr-right', 'Queremos decir: un perro azul. ¿Cuál está bien?', [en('a blue dog'), en('a dog blue'), en('blue a dog')], `Primero cuántos hay, después el color y al final el animal: ${en('a blue dog')}.`, () => (
      <Tray>
        <P pet="dog" color="blue" size={140} />
      </Tray>
    )),
    q('phr-count', `Escuchás ${en('a yellow bird')}. ¿Cuántos pájaros son?`, ['Uno', 'Dos', 'No se puede saber'], `${en('A')} quiere decir un o una. Además, ${en('bird')} no tiene S al final.`, ({ solved }) => <Tray>{solved ? <P pet="bird" color="yellow" size={140} /> : <Big>🙈</Big>}</Tray>),
  ],
}
