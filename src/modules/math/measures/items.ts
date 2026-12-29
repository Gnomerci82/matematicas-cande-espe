/** Cosas de todos los días, con su medida aproximada. `pic` es un emoji o un dibujo propio (ver ItemPic). */
export interface Item {
  pic: string
  label: string
  /** Para comparar, en una misma unidad: segundos, gramos, centímetros o mililitros. */
  size: number
  /** Pregunta "¿cuánto … más o menos?": la primera opción es la correcta. */
  options?: [string, string, string]
}

export type MeasureKind = 'time' | 'weight' | 'length' | 'capacity'

export const TIME_ITEMS: Item[] = [
  { pic: '🤧', label: 'un estornudo', size: 1, options: ['1 segundo', '1 minuto', '1 hora'] },
  { pic: '👏', label: 'dar un aplauso', size: 1, options: ['1 segundo', '1 minuto', '1 hora'] },
  { pic: '✍️', label: 'escribir tu nombre', size: 10, options: ['10 segundos', '10 minutos', '10 horas'] },
  { pic: '🧼', label: 'lavarse las manos', size: 20, options: ['20 segundos', '20 minutos', '20 horas'] },
  { pic: 'cepillo', label: 'cepillarse los dientes', size: 120, options: ['2 minutos', '2 segundos', '2 horas'] },
  { pic: '🥚', label: 'hacer un huevo duro', size: 600, options: ['10 minutos', '10 segundos', '10 horas'] },
  { pic: '🚿', label: 'darse una ducha', size: 600, options: ['10 minutos', '10 segundos', '10 horas'] },
  { pic: '🎂', label: 'hornear una torta', size: 2400, options: ['40 minutos', '40 segundos', '40 horas'] },
  { pic: '🎬', label: 'ver una película', size: 7200, options: ['2 horas', '2 minutos', '2 segundos'] },
  { pic: '🏫', label: 'una mañana en la escuela', size: 14400, options: ['4 horas', '4 minutos', '4 segundos'] },
  { pic: '😴', label: 'dormir toda la noche', size: 36000, options: ['10 horas', '10 minutos', '10 segundos'] },
]

export const WEIGHT_ITEMS: Item[] = [
  { pic: '📎', label: 'un clip', size: 1, options: ['1 gramo', '1 kilo', '10 kilos'] },
  { pic: '🍓', label: 'una frutilla', size: 20, options: ['20 gramos', '20 kilos', '2 kilos'] },
  { pic: '🥚', label: 'un huevo', size: 60, options: ['60 gramos', '60 kilos', '6 kilos'] },
  { pic: '🍎', label: 'una manzana', size: 150, options: ['150 gramos', '150 kilos', '15 kilos'] },
  { pic: 'fideos', label: 'un paquete de fideos', size: 500, options: ['medio kilo', '50 kilos', '5 gramos'] },
  { pic: 'azucar', label: 'un paquete de azúcar', size: 1000, options: ['1 kilo', '1 gramo', '100 kilos'] },
  { pic: '🐱', label: 'un gato', size: 4000, options: ['4 kilos', '4 gramos', '400 kilos'] },
  { pic: '🍉', label: 'una sandía', size: 6000, options: ['6 kilos', '6 gramos', '600 kilos'] },
  { pic: '🚲', label: 'una bicicleta', size: 15000, options: ['15 kilos', '15 gramos', '1500 kilos'] },
  { pic: '🐄', label: 'una vaca', size: 500000, options: ['500 kilos', '500 gramos', '5 kilos'] },
  { pic: '🐘', label: 'un elefante', size: 5000000, options: ['5000 kilos', '50 kilos', '5 gramos'] },
]

export const LENGTH_ITEMS: Item[] = [
  { pic: '🐞', label: 'una vaquita de San Antonio', size: 0.7 },
  { pic: '👆', label: 'el ancho de un dedo', size: 1, options: ['1 centímetro', '1 metro', '100 metros'] },
  { pic: '🔑', label: 'una llave', size: 6, options: ['6 centímetros', '6 metros', '60 metros'] },
  { pic: '✏️', label: 'un lápiz nuevo', size: 18, options: ['18 centímetros', '18 metros', '1 centímetro'] },
  { pic: '👟', label: 'una zapatilla', size: 20, options: ['20 centímetros', '20 metros', '2 centímetros'] },
  { pic: '🎸', label: 'una guitarra', size: 100, options: ['1 metro', '1 centímetro', '100 metros'] },
  { pic: 'puerta', label: 'el alto de una puerta', size: 200, options: ['2 metros', '2 centímetros', '200 metros'] },
  { pic: '🚗', label: 'un auto', size: 400, options: ['4 metros', '4 centímetros', '400 metros'] },
  { pic: '🚌', label: 'un colectivo', size: 1200, options: ['12 metros', '12 centímetros', '1 metro'] },
  { pic: '🏘️', label: 'una cuadra', size: 10000, options: ['100 metros', '100 centímetros', '1 metro'] },
]

export const CAPACITY_ITEMS: Item[] = [
  { pic: '🥄', label: 'una cucharita', size: 5, options: ['5 mililitros', '5 litros', '50 litros'] },
  { pic: 'vaso', label: 'un vaso', size: 250, options: ['250 mililitros', '250 litros', '25 litros'] },
  { pic: 'botella', label: 'una botellita de agua', size: 500, options: ['medio litro', '50 litros', '5 mililitros'] },
  { pic: 'leche', label: 'una caja de leche', size: 1000, options: ['1 litro', '1 mililitro', '100 litros'] },
  { pic: '🍲', label: 'una olla', size: 5000, options: ['5 litros', '5 mililitros', '500 litros'] },
  { pic: 'balde', label: 'un balde', size: 10000, options: ['10 litros', '10 mililitros', '1000 litros'] },
  { pic: '🛁', label: 'una bañadera', size: 150000, options: ['150 litros', '150 mililitros', '1 litro'] },
  { pic: '🏊', label: 'una pileta de natación', size: 100000000 },
]

export const ITEMS: Record<MeasureKind, Item[]> = { time: TIME_ITEMS, weight: WEIGHT_ITEMS, length: LENGTH_ITEMS, capacity: CAPACITY_ITEMS }

/** Qué cosas son de esa cantidad y cuáles no, para "¿cuál es más o menos…?". */
export const ABOUT_ONE: Record<MeasureKind, { unit: string; verb: string; yes: Item[]; no: Item[] }[]> = {
  time: [
    {
      unit: '10 minutos',
      verb: 'dura',
      yes: [
        { pic: '🥚', label: 'hacer un huevo duro', size: 600 },
        { pic: '🚿', label: 'darse una ducha', size: 600 },
        { pic: '📺', label: 'un dibujito corto', size: 600 },
      ],
      no: [
        { pic: '😴', label: 'dormir toda la noche', size: 36000 },
        { pic: '🎬', label: 'una película entera', size: 7200 },
        { pic: '🤧', label: 'un estornudo', size: 1 },
        { pic: '👏', label: 'un aplauso', size: 1 },
      ],
    },
  ],
  weight: [
    {
      unit: '1 kilo',
      verb: 'pesa',
      yes: [
        { pic: 'azucar', label: 'un paquete de azúcar', size: 1000 },
        { pic: 'harina', label: 'un paquete de harina', size: 1000 },
        { pic: 'leche', label: 'una caja de leche', size: 1030 },
      ],
      no: [
        { pic: '📎', label: 'un clip', size: 1 },
        { pic: '🍓', label: 'una frutilla', size: 20 },
        { pic: '🚲', label: 'una bicicleta', size: 15000 },
        { pic: '🐘', label: 'un elefante', size: 5000000 },
        { pic: '🚗', label: 'un auto', size: 1200000 },
      ],
    },
  ],
  length: [
    {
      unit: '1 metro',
      verb: 'mide',
      yes: [
        { pic: '🎸', label: 'una guitarra', size: 100 },
        { pic: 'picaporte', label: 'del piso al picaporte', size: 100 },
      ],
      no: [
        { pic: '🔑', label: 'una llave', size: 6 },
        { pic: '🐞', label: 'una vaquita de San Antonio', size: 0.7 },
        { pic: '🚌', label: 'un colectivo', size: 1200 },
        { pic: '🏘️', label: 'una cuadra', size: 10000 },
      ],
    },
    {
      unit: '1 centímetro',
      verb: 'mide',
      yes: [
        { pic: '👆', label: 'el ancho de un dedo', size: 1 },
        { pic: '🐞', label: 'una vaquita de San Antonio', size: 0.7 },
      ],
      no: [
        { pic: '👟', label: 'una zapatilla', size: 20 },
        { pic: '✏️', label: 'un lápiz nuevo', size: 18 },
        { pic: '🚗', label: 'un auto', size: 400 },
        { pic: 'puerta', label: 'una puerta', size: 200 },
      ],
    },
  ],
  capacity: [
    {
      unit: '1 litro',
      verb: 'tiene',
      yes: [
        { pic: 'leche', label: 'una caja de leche', size: 1000 },
        { pic: 'jarra', label: 'una jarra de 4 vasos', size: 1000 },
      ],
      no: [
        { pic: '🥄', label: 'una cucharita', size: 5 },
        { pic: '🛁', label: 'una bañadera', size: 150000 },
        { pic: '🏊', label: 'una pileta de natación', size: 100000000 },
        { pic: 'balde', label: 'un balde', size: 10000 },
      ],
    },
  ],
}

/** Cosas para poner en la balanza, con los kilos posibles. */
export const BALANCE_THINGS: { pic: string; label: string; min: number; max: number }[] = [
  { pic: '🐱', label: 'el gato', min: 3, max: 5 },
  { pic: '🐔', label: 'la gallina', min: 2, max: 3 },
  { pic: '🥔', label: 'la bolsa de papas', min: 2, max: 9 },
  { pic: '🎃', label: 'el zapallo', min: 2, max: 8 },
  { pic: '🍉', label: 'la sandía', min: 4, max: 9 },
  { pic: '🎒', label: 'la mochila', min: 2, max: 5 },
  { pic: '🐶', label: 'el perrito', min: 4, max: 9 },
  { pic: '👶', label: 'el bebé', min: 3, max: 8 },
]
