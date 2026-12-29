import type { Change, Place } from './types'

/** Una cosa del laboratorio. `the` lleva el artículo: "el corcho". */
export interface Thing {
  id: string
  the: string
  /** Nombre en plural ("las piedritas"). */
  many?: boolean
  /** Sin emoji, tiene dibujo propio en pictures.tsx. */
  emoji?: string
}

const t = (id: string, the: string, emoji?: string, many = false): Thing => ({ id, the, emoji, many })

/** Solo emojis de 2019 o antes, para que se vean también en tablets con Android viejo. */
const LIST: Thing[] = [
  t('corcho', 'el corcho'),
  t('tronco', 'el tronco'),
  t('pluma', 'la pluma'),
  t('patito', 'el patito de goma'),
  t('piedra', 'la piedra'),
  t('moneda', 'la moneda'),
  t('bolita', 'la bolita de vidrio'),
  t('plasti-bola', 'la bola'),
  t('plasti-barco', 'el barquito'),
  t('plasti-palo', 'la viborita'),
  t('clavo', 'el clavo de hierro'),
  t('tuerca', 'la tuerca de hierro'),
  t('goma', 'la goma de borrar'),
  t('aluminio', 'el papel de aluminio'),
  t('hielo', 'el hielo'),
  t('manteca', 'la manteca'),
  t('charco', 'el charco'),
  t('agua', 'el agua'),
  t('jugo', 'el jugo'),
  t('leche', 'la leche'),
  t('remera', 'la remera mojada'),
  t('vaso', 'el vaso de vidrio'),
  t('ventana', 'el vidrio de la ventana'),
  t('bolsa', 'la bolsa transparente'),
  t('madera', 'la tabla de madera'),
  t('manzana', 'la manzana', '🍎'),
  t('banana', 'la banana', '🍌'),
  t('sandia', 'la sandía', '🍉'),
  t('limon', 'el limón', '🍋'),
  t('pelota', 'la pelota', '⚽'),
  t('vela', 'la vela', '🕯️'),
  t('lapiz', 'el lápiz de madera', '✏️'),
  t('hoja', 'la hoja de árbol', '🍃'),
  t('llave', 'la llave', '🔑'),
  t('tornillo', 'el tornillo de hierro', '🔩'),
  t('tijera', 'la tijera de acero', '✂️'),
  t('anillo', 'el anillo de oro', '💍'),
  t('papa', 'la papa', '🥔'),
  t('zanahoria', 'la zanahoria', '🥕'),
  t('cuchara', 'la cuchara de metal', '🥄'),
  t('clip', 'el clip de acero', '📎'),
  t('alfiler', 'el alfiler de gancho', '🧷'),
  t('martillo', 'el martillo de hierro', '🔨'),
  t('cadena', 'la cadena de hierro', '⛓️'),
  t('media', 'la media', '🧦'),
  t('libro', 'el libro', '📕'),
  t('osito', 'el osito', '🧸'),
  t('mono', 'el moño', '🎀'),
  t('helado', 'el helado', '🍦'),
  t('chocolate', 'el chocolate', '🍫'),
  t('gato', 'el gato', '🐈'),
  t('auto', 'el auto', '🚗'),
  t('paraguas', 'el paraguas', '☂️'),
  t('arbol', 'el árbol', '🌳'),
  t('bici', 'la bici', '🚲'),
  t('avion', 'el avión', '✈️'),
  t('mariposa', 'la mariposa', '🦋'),
  t('dino', 'el dinosaurio', '🦕'),
  t('sal', 'la sal'),
  t('azucar', 'el azúcar'),
  t('polvo', 'el jugo en polvo'),
  t('cafe', 'el café instantáneo'),
  t('miel', 'la miel'),
  t('bicarbonato', 'el bicarbonato'),
  t('arena', 'la arena'),
  t('arroz', 'el arroz'),
  t('aceite', 'el aceite'),
  t('piedritas', 'las piedritas', undefined, true),
  t('lentejas', 'las lentejas', undefined, true),
  t('fideos', 'los fideos', undefined, true),
  t('botones', 'los botones', undefined, true),
]

const BY_ID = new Map(LIST.map((x) => [x.id, x]))
export const ALL_THINGS = LIST

export function thing(id: string): Thing {
  const found = BY_ID.get(id)
  if (!found) throw new Error(`No existe la cosa "${id}"`)
  return found
}

export const FLOATS = ['corcho', 'tronco', 'pluma', 'patito', 'manzana', 'banana', 'sandia', 'limon', 'pelota', 'vela', 'lapiz', 'hoja', 'hielo']
export const SINKS = ['piedra', 'moneda', 'bolita', 'llave', 'tornillo', 'tijera', 'anillo', 'papa', 'zanahoria', 'cuchara']
/** Pesan bastante y flotan / son chiquitas y se hunden: para ver que el peso solo no alcanza. */
export const BIG_FLOATS = ['tronco', 'sandia', 'pelota', 'manzana']
export const TINY_SINKS = ['moneda', 'bolita', 'anillo', 'llave', 'tornillo']

export const STICKS = ['clip', 'tornillo', 'tijera', 'clavo', 'tuerca', 'alfiler', 'martillo', 'cadena']
/** De qué están hechas las que el imán no atrae. */
export const NO_STICK: Record<string, string> = {
  lapiz: 'es de madera',
  goma: 'es de goma',
  pelota: 'es de cuero y plástico',
  manzana: 'es una fruta',
  media: 'es de tela',
  libro: 'es de papel',
  osito: 'es de tela',
  mono: 'es de tela',
  corcho: 'es de corcho',
  vaso: 'es de vidrio',
  anillo: 'es de metal, pero no tiene hierro',
  aluminio: 'es de metal, pero no tiene hierro',
}

/** Las que se disuelven, y de qué color queda el agua. */
export const DISSOLVES: Record<string, string> = { sal: '#d3ecf5', azucar: '#d3ecf5', bicarbonato: '#e2f0f3', polvo: '#f7b267', cafe: '#a8754c', miel: '#f4dc98' }
export const NO_DISSOLVE = ['arena', 'arroz', 'aceite', 'piedritas', 'lentejas', 'fideos', 'botones']

export const PAINTS: Record<string, { name: string; hex: string }> = {
  red: { name: 'rojo', hex: '#e2574c' },
  yellow: { name: 'amarillo', hex: '#f7cf3d' },
  blue: { name: 'azul', hex: '#3f7fd0' },
  white: { name: 'blanco', hex: '#fffdf7' },
  black: { name: 'negro', hex: '#33363f' },
  orange: { name: 'naranja', hex: '#f08c35' },
  green: { name: 'verde', hex: '#5cab53' },
  violet: { name: 'violeta', hex: '#8b5cb8' },
  pink: { name: 'rosa', hex: '#f4a3b5' },
  sky: { name: 'celeste', hex: '#9ccbee' },
  gray: { name: 'gris', hex: '#a2a5ab' },
}
export const MIXES: [string, string, string][] = [
  ['red', 'yellow', 'orange'],
  ['yellow', 'blue', 'green'],
  ['red', 'blue', 'violet'],
  ['red', 'white', 'pink'],
  ['blue', 'white', 'sky'],
  ['black', 'white', 'gray'],
]

export const HEAT: { thing: string; place: Place; change: Exclude<Change, 'slow'>; why: string }[] = [
  { thing: 'hielo', place: 'sun', change: 'melt', why: 'El sol lo calienta y el hielo se hace agua.' },
  { thing: 'helado', place: 'sun', change: 'melt', why: 'El calor lo ablanda y se pone líquido.' },
  { thing: 'chocolate', place: 'sun', change: 'melt', why: 'El chocolate se derrite con poquito calor. ¡Hasta en la mano!' },
  { thing: 'manteca', place: 'sun', change: 'melt', why: 'Con calor, la manteca deja de ser dura y se pone líquida.' },
  { thing: 'agua', place: 'freezer', change: 'freeze', why: 'Con mucho frío, el agua se pone dura: se hace hielo.' },
  { thing: 'jugo', place: 'freezer', change: 'freeze', why: 'El jugo tiene mucha agua, y con mucho frío se hace hielo. ¡Un helado de jugo!' },
  { thing: 'leche', place: 'freezer', change: 'freeze', why: 'La leche tiene mucha agua, y con mucho frío se pone dura.' },
  { thing: 'charco', place: 'sun', change: 'dry', why: 'El agua no desaparece: se va al aire, en gotitas tan chiquitas que no se ven.' },
  { thing: 'remera', place: 'sun', change: 'dry', why: 'El agua de la remera se va al aire. Por eso colgamos la ropa al sol.' },
  { thing: 'piedra', place: 'sun', change: 'same', why: 'Se pone calentita, pero el sol no alcanza para derretir una piedra.' },
  { thing: 'cuchara', place: 'sun', change: 'same', why: 'Se pone calentita, pero el sol no alcanza para derretir el metal.' },
  { thing: 'pelota', place: 'sun', change: 'same', why: 'Se entibia un poco, pero sigue siendo la misma pelota.' },
  { thing: 'llave', place: 'freezer', change: 'same', why: 'Se pone fría, pero ya era dura. Sigue siendo la misma llave.' },
  { thing: 'piedra', place: 'freezer', change: 'same', why: 'Se pone fría, pero ya era dura. Sigue siendo la misma piedra.' },
  { thing: 'hielo', place: 'freezer', change: 'same', why: 'En el freezer hace mucho frío, así que el hielo sigue siendo hielo.' },
]

export const SHADOW_THINGS = ['gato', 'auto', 'paraguas', 'arbol', 'bici', 'avion', 'mariposa', 'dino', 'tijera', 'llave', 'banana', 'osito']
/** Dejan pasar la luz / la tapan. */
export const CLEAR = ['vaso', 'ventana', 'bolsa']
export const OPAQUE = ['libro', 'madera', 'pelota', 'osito', 'piedra', 'manzana']
