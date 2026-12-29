import { motion } from 'framer-motion'
import type { ComponentType, ReactNode } from 'react'
import type { LessonDefinition } from '../../core/subjects/types'
import { en } from '../../services/voice/language'
import type { Pic } from './engine/types'
import { COLORS, GREETINGS, NUMBERS } from './engine/words'
import { Picture } from './pictures'

function Tile({ on, off, word, children }: { on?: boolean; off?: boolean; word?: string; children: ReactNode }) {
  return (
    <motion.div animate={{ scale: on ? 1.08 : 1, opacity: off ? 0.45 : 1 }} className={`flex flex-col items-center justify-center gap-2 rounded-3xl border-4 px-5 py-3 ${on ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'}`}>
      {children}
      {word !== undefined && (
        <span lang="en" className="min-h-10 text-3xl font-black text-[#b0562a]">
          {word}
        </span>
      )}
    </motion.div>
  )
}

/** Tarjetas de palabras: en el paso k se encienden las del grupo k. Antes de su turno no muestran la palabra. */
function wordScene(groups: { pic: Pic; en: string }[][], size: number): ComponentType<{ step: number }> {
  return function WordScene({ step }) {
    return (
      <div className="flex max-w-5xl flex-wrap justify-center gap-5">
        {groups.flatMap((g, k) =>
          g.map((w) => (
            <Tile key={w.en} on={step === k + 1} off={step > 0 && step < k + 1} word={step > k ? w.en : ''}>
              <Picture pic={w.pic} size={size} />
            </Tile>
          )),
        )}
      </div>
    )
  }
}

const hey = (id: string) => GREETINGS.find((w) => w.id === id)!
const col = (id: string) => COLORS.find((w) => w.id === id)!
const emo = (emoji: string, word: string) => ({ pic: { kind: 'emoji', emoji } as Pic, en: word })

/** Frase armada con fichas; se resalta la que toca. */
function Chips({ words, on, shown = words.length }: { words: string[]; on: number[]; shown?: number }) {
  return (
    <div className="flex min-h-20 gap-4">
      {words.slice(0, shown).map((w, i) => (
        <motion.span
          key={i}
          lang="en"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1, scale: on.includes(i) ? 1.12 : 1 }}
          className={`rounded-3xl border-4 px-7 py-3 text-4xl font-black text-[#b0562a] ${on.includes(i) ? 'border-peach bg-[#fff3e6]' : 'border-[#e9e4d4] bg-[#fffaf0]'}`}
        >
          {w}
        </motion.span>
      ))}
    </div>
  )
}

function LikeScene({ step }: { step: number }) {
  if (step < 3) return <FoodWords step={step} />
  const no = step >= 5
  return (
    <div className="flex flex-col items-center gap-10">
      <Picture pic={{ kind: 'like', emoji: no ? '🧀' : '🍎', like: !no }} size={220} />
      <Chips words={no ? ['I', "don't", 'like', 'cheese'] : ['I', 'like', 'apples']} on={no ? [1] : step === 3 ? [0, 1] : [2]} />
    </div>
  )
}
const FoodWords = wordScene([[emo('🍎', 'apple'), emo('🍌', 'banana'), emo('🥛', 'milk')], [emo('🍞', 'bread'), emo('🧀', 'cheese'), emo('🥚', 'egg')]], 120)

function PhraseScene({ step }: { step: number }) {
  const many = step >= 4
  return (
    <div className="flex flex-col items-center gap-10">
      <Picture pic={{ kind: 'pets', pet: 'cat', color: 'red', count: many ? 2 : 1 }} size={200} />
      <Chips words={many ? ['two', 'red', 'cats'] : ['a', 'red', 'cat']} shown={many ? 3 : step} on={many ? [2] : [step - 1]} />
    </div>
  )
}

export const englishLessons: Record<string, LessonDefinition> = {
  'en-hello': {
    title: 'Hola y chau',
    steps: [
      'En otros países la gente habla inglés. Vamos a aprender a saludar para poder hacer amigas de todo el mundo.',
      `Al llegar decimos ${en('Hello!')} Es hola. Al irnos decimos ${en('Goodbye!')} Es chau. Decilas en voz alta.`,
      `Para pedir algo, ${en('please')}: por favor. Y cuando nos lo dan, ${en('thank you')}: gracias.`,
      `A la mañana, ${en('Good morning!')} Buen día. A la noche, ${en('Good night!')} Buenas noches.`,
      `Si te preguntan ${en("What's your name?")} quieren saber cómo te llamás. Contestás: ${en('My name is')}, y tu nombre.`,
      `Y si te preguntan ${en('How are you?')} quieren saber cómo estás. Contestás: ${en("I'm fine")}, estoy bien.`,
    ],
    Scene: wordScene([[hey('hello'), hey('goodbye')], [hey('please'), hey('thanks')], [hey('morning'), hey('night')], [emo('🧒', 'My name is…')], [emo('😊', "I'm fine")]], 110),
  },
  'en-colors': {
    title: 'Los colores',
    steps: [
      'Los colores son los mismos en todo el mundo, pero cada idioma les pone su nombre. Vamos a escucharlos en inglés.',
      `Rojo es ${en('red')}. Azul es ${en('blue')}. Decilos en voz alta.`,
      `Amarillo es ${en('yellow')}. Verde es ${en('green')}.`,
      `Rosa es ${en('pink')}. Violeta es ${en('purple')}.`,
      `Naranja es ${en('orange')}, y se parecen un poco. Negro es ${en('black')}. Blanco es ${en('white')}. Y marrón es ${en('brown')}.`,
    ],
    Scene: wordScene([[col('red'), col('blue')], [col('yellow'), col('green')], [col('pink'), col('purple')], [col('orange'), col('black'), col('white'), col('brown')]], 104),
  },
  'en-numbers': {
    title: 'Del 1 al 10',
    steps: [
      'Ya sabés contar en castellano. Ahora contamos lo mismo, con palabras nuevas.',
      `Uno, dos, tres: ${en('one, two, three')}. Contá en voz alta.`,
      `Cuatro y cinco: ${en('four, five')}. ¡Ya contamos una mano entera!`,
      `Seis, siete y ocho: ${en('six, seven, eight')}.`,
      `Nueve y diez: ${en('nine, ten')}. ¡Ya contamos las dos manos!`,
    ],
    Scene: wordScene([NUMBERS.slice(0, 3), NUMBERS.slice(3, 5), NUMBERS.slice(5, 8), NUMBERS.slice(8)], 100),
  },
  'en-animals': {
    title: 'Los animales',
    steps: [
      'Vamos a conocer a los animales con su nombre en inglés. Escuchá y repetí en voz alta.',
      `El gato es ${en('cat')}. El perro es ${en('dog')}.`,
      `El pájaro es ${en('bird')}. El pez es ${en('fish')}.`,
      `El conejo es ${en('rabbit')}. La vaca es ${en('cow')}.`,
      `Para decir un gato, decimos ${en('a cat')}. Y si hay más de uno, casi siempre agregamos una S: ${en('two cats')}.`,
    ],
    Scene: wordScene([[emo('🐱', 'cat'), emo('🐶', 'dog')], [emo('🐦', 'bird'), emo('🐟', 'fish')], [emo('🐰', 'rabbit'), emo('🐮', 'cow')], [{ pic: { kind: 'pets', pet: 'cat', color: 'orange', count: 2 }, en: 'two cats' }]], 120),
  },
  'en-food': {
    title: 'Me gusta',
    steps: [
      'Vamos a aprender comidas en inglés, y después a contar cuáles nos gustan.',
      `Manzana es ${en('apple')}. Banana es ${en('banana')}, ¡casi igual! Leche es ${en('milk')}.`,
      `Pan es ${en('bread')}. Queso es ${en('cheese')}. Huevo es ${en('egg')}.`,
      `Para decir me gusta, decimos ${en('I like')}. ${en('I')} es yo, y ${en('like')} es gustar.`,
      `Después va la comida: ${en('I like apples')}. Me gustan las manzanas.`,
      `Y si no nos gusta, agregamos ${en("don't")}: ${en("I don't like cheese")}. No me gusta el queso.`,
    ],
    Scene: LikeScene,
  },
  'en-phrases': {
    title: 'Mis primeras frases',
    steps: [
      'Ya sabés números, colores y animales. Ahora los juntamos para contar lo que vemos: un gato rojo.',
      `Primero decimos cuántos hay. Uno solo: ${en('a')}. Quiere decir un o una.`,
      `Después va el color: ${en('red')}. ¡En inglés el color va antes que el animal!`,
      `Y al final, el animal: ${en('a red cat')}. Un gato rojo.`,
      `Si hay dos, decimos ${en('two red cats')}. La S va solo en el animal. El color no cambia nunca.`,
    ],
    Scene: PhraseScene,
  },
}
