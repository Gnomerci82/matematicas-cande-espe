import type { Color, PetId, Word } from './types'

/* Cada lista va de lo más usado a lo menos usado: los primeros ejercicios toman el principio. */

export interface Greeting extends Word {
  /** Situación en castellano. */
  when: string
  /** Respuestas que también podrían ir en esa situación: nunca aparecen juntas. */
  clash?: string[]
}

const g = (id: string, en: string, es: string, emoji: string, when: string, clash?: string[]): Greeting => ({ id, en, es, pic: { kind: 'emoji', emoji, label: es }, when, clash })

export const GREETINGS: Greeting[] = [
  g('hello', 'Hello!', '¡Hola!', '👋', 'Llega una amiga a tu casa.', ['morning', 'night']),
  g('goodbye', 'Goodbye!', '¡Chau!', '🚗', 'Te vas de la casa de una amiga.', ['night', 'thanks']),
  g('thanks', 'Thank you!', '¡Gracias!', '🎁', 'Te dan un regalo.', ['yes']),
  g('please', 'Please', 'Por favor', '🥺', 'Pedís algo y querés ser amable. ¿Qué palabra agregás?', ['thanks', 'sorry']),
  g('morning', 'Good morning!', '¡Buen día!', '🌅', 'Te despertás y ves a tu familia.', ['hello']),
  g('night', 'Good night!', '¡Buenas noches!', '🌙', 'Te vas a dormir.', ['goodbye']),
  g('yes', 'Yes', 'Sí', '👍', 'Te preguntan si querés jugar, y tenés ganas.', ['please', 'thanks']),
  g('no', 'No', 'No', '👎', 'Te preguntan si tenés frío, y no tenés.', ['thanks']),
  g('sorry', "I'm sorry", 'Perdón', '😟', 'Pisaste a alguien sin querer.'),
  g('fine', "I'm fine", 'Estoy bien', '😊', 'Te preguntan cómo estás, y estás bien.', ['thanks', 'yes']),
]

/** Alguien dice algo y hay que contestar. */
export const REPLIES: { id: string; says: string; means: string; answer: string; answerEs: string; avoid: string[] }[] = [
  { id: 'r-hello', says: 'Hello!', means: '¡Hola!', answer: 'Hello!', answerEs: '¡Hola!', avoid: ['r-morning'] },
  { id: 'r-how', says: 'How are you?', means: '¿Cómo estás?', answer: "I'm fine", answerEs: 'Estoy bien', avoid: [] },
  { id: 'r-name', says: "What's your name?", means: '¿Cómo te llamás?', answer: 'My name is Sol', answerEs: 'Me llamo Sol', avoid: [] },
  { id: 'r-thanks', says: 'Thank you!', means: '¡Gracias!', answer: "You're welcome", answerEs: 'De nada', avoid: [] },
  { id: 'r-morning', says: 'Good morning!', means: '¡Buen día!', answer: 'Good morning!', answerEs: '¡Buen día!', avoid: ['r-hello'] },
  { id: 'r-bye', says: 'Goodbye!', means: '¡Chau!', answer: 'Goodbye!', answerEs: '¡Chau!', avoid: [] },
]

/** Color en castellano, en singular y plural masculino. */
export const COLOR_ES: Record<Color, [string, string]> = {
  red: ['rojo', 'rojos'],
  blue: ['azul', 'azules'],
  yellow: ['amarillo', 'amarillos'],
  green: ['verde', 'verdes'],
  pink: ['rosa', 'rosas'],
  purple: ['violeta', 'violetas'],
  orange: ['naranja', 'naranjas'],
  black: ['negro', 'negros'],
  white: ['blanco', 'blancos'],
  brown: ['marrón', 'marrones'],
}
export const COLORS = (Object.keys(COLOR_ES) as Color[]).map((c): Word => ({ id: c, en: c, es: COLOR_ES[c][0], pic: { kind: 'color', color: c } }))

/** Cosas de un color que no deja dudas. */
export const THINGS: { emoji: string; es: string; color: Color }[] = [
  { emoji: '🍌', es: 'la banana', color: 'yellow' },
  { emoji: '🐸', es: 'la rana', color: 'green' },
  { emoji: '🍓', es: 'la frutilla', color: 'red' },
  { emoji: '🥕', es: 'la zanahoria', color: 'orange' },
  { emoji: '🐷', es: 'el chanchito', color: 'pink' },
  { emoji: '🍇', es: 'la uva', color: 'purple' },
  { emoji: '🐻', es: 'el oso', color: 'brown' },
  { emoji: '👖', es: 'el pantalón', color: 'blue' },
  { emoji: '🥦', es: 'el brócoli', color: 'green' },
  { emoji: '🍅', es: 'el tomate', color: 'red' },
]

const NUM: [string, string][] = [['one', 'uno'], ['two', 'dos'], ['three', 'tres'], ['four', 'cuatro'], ['five', 'cinco'], ['six', 'seis'], ['seven', 'siete'], ['eight', 'ocho'], ['nine', 'nueve'], ['ten', 'diez']]
export const NUMBERS = NUM.map(([en, es], i): Word => ({ id: en, en, es, pic: { kind: 'number', n: i + 1 } }))

export interface Animal extends Word {
  /** Pista en castellano, sin decir el nombre. */
  clue: string
}
const a = (en: string, es: string, emoji: string, clue: string): Animal => ({ id: en, en, es, pic: { kind: 'emoji', emoji }, clue })

export const ANIMALS: Animal[] = [
  a('cat', 'el gato', '🐱', 'Hace miau y tiene bigotes.'),
  a('dog', 'el perro', '🐶', 'Hace guau y mueve la cola.'),
  a('bird', 'el pájaro', '🐦', 'Tiene plumas y canta en los árboles.'),
  a('fish', 'el pez', '🐟', 'Vive siempre abajo del agua.'),
  a('rabbit', 'el conejo', '🐰', 'Tiene orejas largas y salta.'),
  a('cow', 'la vaca', '🐮', 'Hace muuu y nos da leche.'),
  a('duck', 'el pato', '🦆', 'Hace cuac y nada en la laguna.'),
  a('horse', 'el caballo', '🐴', 'Galopa, y se puede andar arriba de él.'),
  a('pig', 'el chancho', '🐷', 'Hace oinc y le gusta el barro.'),
  a('frog', 'la rana', '🐸', 'Es verde y hace croac.'),
  a('bear', 'el oso', '🐻', 'Es grande y peludo, y duerme todo el invierno.'),
  a('lion', 'el león', '🦁', 'Ruge y tiene melena.'),
]

export interface Food extends Word {
  emoji: string
  /** Cómo va después de "I like". */
  many: string
  /** "me gusta la leche", "me gustan las manzanas". */
  plural: boolean
  manyEs: string
}
const f = (en: string, es: string, emoji: string, many: string, manyEs: string): Food => ({ id: en, en, es, emoji, pic: { kind: 'emoji', emoji }, many, manyEs, plural: many !== en })

export const FOODS: Food[] = [
  f('apple', 'la manzana', '🍎', 'apples', 'las manzanas'),
  f('banana', 'la banana', '🍌', 'bananas', 'las bananas'),
  f('milk', 'la leche', '🥛', 'milk', 'la leche'),
  f('bread', 'el pan', '🍞', 'bread', 'el pan'),
  f('cheese', 'el queso', '🧀', 'cheese', 'el queso'),
  f('egg', 'el huevo', '🥚', 'eggs', 'los huevos'),
  f('cookie', 'la galletita', '🍪', 'cookies', 'las galletitas'),
  f('carrot', 'la zanahoria', '🥕', 'carrots', 'las zanahorias'),
  f('ice cream', 'el helado', '🍦', 'ice cream', 'el helado'),
  f('water', 'el agua', '💧', 'water', 'el agua'),
]

/** Animales para las primeras frases: los que sabemos dibujar de cualquier color. */
export const PETS: Record<PetId, [string, string]> = { cat: ['gato', 'gatos'], dog: ['perro', 'perros'], bird: ['pájaro', 'pájaros'], rabbit: ['conejo', 'conejos'] }
/** Sin naranja: diría "an orange cat" y ese "an" todavía no se explicó. */
export const PET_COLORS: Color[] = ['red', 'blue', 'yellow', 'green', 'pink', 'purple']
export const COUNT_WORDS: Record<number, [string, string]> = { 1: ['a', 'un'], 2: ['two', 'dos'], 3: ['three', 'tres'] }
