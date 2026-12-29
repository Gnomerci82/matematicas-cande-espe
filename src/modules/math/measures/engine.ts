import type { ExerciseBase } from '../../../core/exercise/types'
import { createRng } from '../../../core/exercise/rng'
import type { Difficulty } from '../engine/types'
import { ABOUT_ONE, BALANCE_THINGS, ITEMS, type Item, type MeasureKind } from './items'

export type RulerThing = 'lapiz' | 'cinta' | 'gusanito'

/** Lo que se dibuja. `step` (0 a `steps.count`) dice cuánto se fue tocando. */
export type MeasurePicture =
  | { type: 'item'; pic: string }
  | { type: 'none' }
  | { type: 'timebar'; total: number; piece: 5 | 10; past: number; ask: 'past' | 'left' }
  | { type: 'clock'; time: number }
  | { type: 'elapsed'; from: number; minutes: number }
  | { type: 'balance'; pic: string; kilos: number }
  | { type: 'packs'; pic: 'fideos' | 'botella'; units: number }
  | { type: 'ruler'; bars: { thing: RulerThing; start: number; length: number }[]; ask: 'length' | 'diff' }
  | { type: 'jug'; glasses: number; used: number }
  | { type: 'liters'; liters: number }

export interface MeasureOption {
  id: string
  label: string
  pic?: string
}

export type MeasureAnswer =
  | { type: 'number'; value: number; unit: string }
  | { type: 'option'; correct: string; options: MeasureOption[] }
  | { type: 'clock'; target: number; start: number; minuteStep: 0 | 15 | 30 }

/** Medir tocando: cada toque del botón avanza un paso y se cuenta en voz alta. */
export interface MeasureSteps {
  count: number
  button: string
  /** Lo que se dice en cada paso (de 1 a `count`). */
  say: string[]
}

export interface MeasureExercise extends ExerciseBase {
  kind: 'measure'
  picture: MeasurePicture
  answer: MeasureAnswer
  steps?: MeasureSteps
  hint: string
  /** Se dice al acertar y al explicar. */
  why: string
  solution: string
}

export const MEASURE_STAGES = ['time-feel', 'time-clock', 'weight', 'length', 'capacity'] as const
export type MeasureStage = (typeof MEASURE_STAGES)[number]
export const isMeasureStage = (id: string): id is MeasureStage => (MEASURE_STAGES as readonly string[]).includes(id)

type Rng = ReturnType<typeof createRng>
type Draft = Omit<MeasureExercise, 'id' | 'stageId' | 'seed' | 'kind'>
type Task = (rng: Rng, age: number, tier: number) => Draft

const upper = (s: string) => s[0].toUpperCase() + s.slice(1)
const kilos = (n: number) => `${n} ${n === 1 ? 'kilo' : 'kilos'}`
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

function shuffled<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** La primera es la correcta; se mezclan acá para que el ejercicio quede fijo. */
function optionAnswer(rng: Rng, options: { label: string; pic?: string }[]): MeasureAnswer {
  return { type: 'option', correct: 'o0', options: shuffled(rng, options.map((o, i) => ({ id: `o${i}`, ...o }))) }
}

/* ---------- tareas comunes ---------- */

const COMPARE: Record<MeasureKind, { more: string; less: string; moreWhy: string; lessWhy: string; hint: string }> = {
  time: { more: '¿Qué dura más?', less: '¿Qué dura menos?', moreWhy: 'dura más', lessWhy: 'dura menos', hint: 'Imaginate que lo hacés. ¿Cuál termina enseguida y cuál tarda un montón?' },
  weight: { more: '¿Qué pesa más?', less: '¿Qué pesa menos?', moreWhy: 'pesa más', lessWhy: 'pesa menos', hint: 'Imaginate que lo levantás. ¿Cuál te cuesta más?' },
  length: { more: '¿Qué es más largo?', less: '¿Qué es más corto?', moreWhy: 'es lo más largo', lessWhy: 'es lo más corto', hint: 'Imaginate uno al lado del otro. ¿Cuál llega más lejos?' },
  capacity: { more: '¿Dónde entra más agua?', less: '¿Dónde entra menos agua?', moreWhy: 'es donde entra más', lessWhy: 'es donde entra menos', hint: 'Imaginate que los llenás. ¿Cuál tarda más en llenarse?' },
}

/** Tres cosas bien distintas: cada una es por lo menos 4 veces la anterior. */
const compare =
  (kind: MeasureKind): Task =>
  (rng, _age, tier) => {
    const c = COMPARE[kind]
    let trio: Item[] = []
    do {
      trio = shuffled(rng, ITEMS[kind]).slice(0, 3).sort((a, b) => a.size - b.size)
    } while (trio[1].size < trio[0].size * 4 || trio[2].size < trio[1].size * 4)
    const less = tier > 0 && rng.next() < 0.5
    const [right, ...others] = less ? trio : [...trio].reverse()
    const why = `${upper(right.label)} ${less ? c.lessWhy : c.moreWhy}.`
    return {
      skillId: `${kind}-compare`,
      prompt: { text: less ? c.less : c.more },
      picture: { type: 'none' },
      answer: optionAnswer(rng, [right, ...others]),
      hint: c.hint,
      why,
      solution: `${why.slice(0, -1)} (entre ${trio.map((t) => t.label).join(', ')})`,
    }
  }

const ESTIMATE_HINT: Record<MeasureKind, string> = {
  time: 'Un segundo es un aplauso. Un minuto es contar despacito hasta 60. Una hora es muchísimo más.',
  weight: 'Un gramo es como un clip. Un kilo es como un paquete de azúcar.',
  length: 'Un centímetro es el ancho de un dedo. Un metro es del piso al picaporte.',
  capacity: 'Un mililitro es poquito, unas gotas. Un litro es una caja de leche.',
}
const VERB: Record<MeasureKind, string> = { time: 'dura', weight: 'pesa', length: 'mide', capacity: 'puede tener' }

const estimate =
  (kind: MeasureKind): Task =>
  (rng) => {
    const item = rng.pick(ITEMS[kind].filter((i) => i.options))
    const [right] = item.options!
    return {
      skillId: `${kind}-estimate`,
      prompt: { text: `¿Cuánto ${VERB[kind]}, más o menos, ${item.label}?` },
      picture: { type: 'item', pic: item.pic },
      answer: optionAnswer(rng, item.options!.map((label) => ({ label }))),
      hint: ESTIMATE_HINT[kind],
      why: `${upper(item.label)}: más o menos ${right}.`,
      solution: `${upper(item.label)}: más o menos ${right}`,
    }
  }

const aboutOne =
  (kind: MeasureKind): Task =>
  (rng) => {
    const a = rng.pick(ABOUT_ONE[kind])
    const right = rng.pick(a.yes)
    return {
      skillId: `${kind}-about`,
      prompt: { text: `¿Qué ${a.verb} más o menos ${a.unit}?` },
      picture: { type: 'none' },
      answer: optionAnswer(rng, [right, ...shuffled(rng, a.no).slice(0, 2)]),
      hint: ESTIMATE_HINT[kind],
      why: `${upper(right.label)} ${a.verb} más o menos ${a.unit}.`,
      solution: `${upper(a.unit)}: ${right.label}`,
    }
  }

/* ---------- tiempo ---------- */

const WAITS = [
  { start: 'La torta tarda', pic: '🎂' },
  { start: 'La película corta dura', pic: '🎬' },
  { start: 'El viaje en colectivo dura', pic: '🚌' },
  { start: 'La clase de baile dura', pic: '💃' },
]

const minutesPast: Task = (rng, _age, tier) => {
  const piece = tier === 0 ? 10 : rng.pick([5, 10] as const)
  const n = piece === 10 ? rng.int(1, tier === 0 ? 4 : 6) : rng.int(2, 6)
  const value = n * piece
  return {
    skillId: 'time-minutes',
    prompt: { text: `Cada pedacito son ${piece} minutos. ¿Cuántos minutos pasaron?` },
    picture: { type: 'timebar', total: Math.max(value, Math.min(60, value + piece)), piece, past: value, ask: 'past' },
    answer: { type: 'number', value, unit: 'minutos' },
    steps: { count: n, button: `Contar ${piece} minutos`, say: range(n).map((i) => `${i * piece}`) },
    hint: `Contá los pedacitos de color de ${piece} en ${piece}.`,
    why: `Pasaron ${value} minutos.`,
    solution: `${n} ${n === 1 ? 'vez' : 'veces'} ${piece} minutos = ${value} minutos`,
  }
}

const minutesLeft: Task = (rng, age, tier) => {
  const piece = tier >= 2 && age >= 7 ? rng.pick([5, 10] as const) : 10
  const total = piece === 10 ? rng.int(2, tier <= 1 ? 4 : 6) * 10 : rng.int(3, 6) * 5
  const left = rng.int(1, total / piece - 1)
  const value = left * piece
  const past = total - value
  const w = rng.pick(WAITS)
  return {
    skillId: 'time-left',
    prompt: { text: `${w.start} ${total} minutos. Ya pasaron ${past}. ¿Cuántos minutos faltan?` },
    picture: { type: 'timebar', total, piece, past, ask: 'left' },
    answer: { type: 'number', value, unit: 'minutos' },
    steps: { count: left, button: 'Contar los que faltan', say: range(left).map((i) => `${i * piece}`) },
    hint: `Los pedacitos blancos son los que faltan. Contalos de ${piece} en ${piece}.`,
    why: `Faltan ${value} minutos: ${past} y ${value} son ${total}.`,
    solution: `De ${total} minutos ya pasaron ${past}: faltan ${value}`,
  }
}

/* ---------- reloj (la hora va en minutos, de 0 a 719) ---------- */

export const HALF_DAY = 720

/** "la 1 y media", "las 3 en punto", "las 4 menos cuarto". */
export function timeName(time: number): string {
  const m = time % 60
  const h0 = Math.floor(time / 60) + (m === 45 ? 1 : 0)
  const h = ((h0 + 11) % 12) + 1
  const tail = m === 0 ? 'en punto' : m === 15 ? 'y cuarto' : m === 30 ? 'y media' : m === 45 ? 'menos cuarto' : `y ${m}`
  return `${h === 1 ? 'la' : 'las'} ${h} ${tail}`
}

function minuteFor(rng: Rng, age: number, tier: number) {
  if (tier === 0) return 0
  if (tier === 1) return rng.pick([0, 30, 30])
  return rng.pick(age >= 8 ? [15, 30, 45] : [15, 30])
}

const CLOCK_HINT: Record<number, string> = {
  0: 'Si la aguja larga está en el 12, la hora es en punto. La aguja corta dice qué hora es.',
  15: 'Con la aguja larga en el 3 decimos «y cuarto». La aguja corta dice qué hora es.',
  30: 'Con la aguja larga en el 6 decimos «y media». La aguja corta ya pasó la hora y va hacia la que sigue.',
  45: 'Con la aguja larga en el 9 decimos «menos cuarto»: falta poquito para la hora que sigue.',
}

const readClock: Task = (rng, age, tier) => {
  const h = rng.int(1, 12) % 12
  const time = h * 60 + minuteFor(rng, age, tier)
  const m = time % 60
  const at = (dh: number, min: number) => (((h + dh + 12) % 12) * 60 + min) % HALF_DAY
  const near = m === 45 ? [at(-1, 45), at(1, 45), at(0, 15), at(0, 30)] : [at(1, m), at(-1, m), at(2, m), ...(tier ? [at(0, m === 0 ? 30 : 0)] : [])]
  return {
    skillId: 'clock-read',
    prompt: { text: '¿Qué hora es?' },
    picture: { type: 'clock', time },
    answer: optionAnswer(rng, [time, ...shuffled(rng, near).slice(0, 2)].map((t) => ({ label: upper(timeName(t)) }))),
    hint: CLOCK_HINT[m],
    why: `${timeName(time).startsWith('las') ? 'Son' : 'Es'} ${timeName(time)}.`,
    solution: `El reloj marca ${timeName(time)}`,
  }
}

const setClock: Task = (rng, age, tier) => {
  const time = (rng.int(1, 12) % 12) * 60 + minuteFor(rng, age, tier)
  const minuteStep = tier === 0 ? 0 : tier === 1 ? 30 : 15
  const start = ((Math.floor(time / 60) + 12 - rng.int(1, 4)) % 12) * 60
  return {
    skillId: 'clock-set',
    prompt: { text: `Poné el reloj a ${timeName(time)}.` },
    picture: { type: 'clock', time },
    answer: { type: 'clock', target: time, start, minuteStep },
    hint: CLOCK_HINT[time % 60],
    why: `El reloj marca ${timeName(time)}.`,
    solution: `Poner el reloj a ${timeName(time)}`,
  }
}

const elapsed: Task = (rng, age, tier) => {
  const n = rng.int(1, tier === 1 ? 4 : age >= 7 ? 9 : 6)
  const minutes = n * 5
  const from = (rng.int(1, 12) % 12) * 60
  const hour = timeName(from).replace(' en punto', '')
  return {
    skillId: 'clock-elapsed',
    prompt: { text: `${hour === 'la 1' ? 'Era' : 'Eran'} ${hour} en punto. ¿Cuántos minutos pasaron?` },
    picture: { type: 'elapsed', from, minutes },
    answer: { type: 'number', value: minutes, unit: 'minutos' },
    steps: { count: n, button: 'Pasan 5 minutos', say: range(n).map((i) => `${i * 5}`) },
    hint: 'Cada número que pasa la aguja larga son 5 minutos. Contá de 5 en 5.',
    why: `Pasaron ${minutes} minutos.`,
    solution: `La aguja larga pasó ${n} ${n === 1 ? 'número' : 'números'}: ${minutes} minutos`,
  }
}

/* ---------- peso ---------- */

const balance: Task = (rng, _age, tier) => {
  const [lo, hi] = tier === 0 ? [2, 4] : tier === 1 ? [3, 6] : [5, 9]
  const thing = rng.pick(BALANCE_THINGS.filter((t) => t.max >= lo && t.min <= hi))
  const n = rng.int(Math.max(lo, thing.min), Math.min(hi, thing.max))
  return {
    skillId: 'weight-balance',
    prompt: { text: `¿Cuántos kilos pesa ${thing.label}?` },
    picture: { type: 'balance', pic: thing.pic, kilos: n },
    answer: { type: 'number', value: n, unit: n === 1 ? 'kilo' : 'kilos' },
    steps: { count: n, button: 'Poner 1 kilo', say: range(n).map((i) => (i === n ? `${i}. ¡Quedó derecha!` : `${i}`)) },
    hint: 'Cuando los dos platos quedan a la misma altura, pesan lo mismo. Contá las pesas de 1 kilo.',
    why: `${upper(thing.label)} pesa ${kilos(n)}.`,
    solution: `${upper(thing.label)}: ${kilos(n)}`,
  }
}

/** Paquetes de medio kilo o botellitas de medio litro. */
const halves =
  (kind: 'weight' | 'capacity'): Task =>
  (rng, age, tier) => {
    const units = rng.int(1, tier === 1 ? 3 : age <= 6 ? 4 : 6)
    const value = units * 2
    const w = kind === 'weight'
    const whole = `${units} ${w ? (units === 1 ? 'kilo' : 'kilos') : units === 1 ? 'litro' : 'litros'}`
    const pack = w ? 'paquetes de medio kilo' : 'botellitas de medio litro'
    return {
      skillId: `${kind}-halves`,
      prompt: { text: `¿${w ? 'Cuántos' : 'Cuántas'} ${pack} necesitamos para tener ${whole}?` },
      picture: { type: 'packs', pic: w ? 'fideos' : 'botella', units },
      answer: { type: 'number', value, unit: w ? 'paquetes' : 'botellitas' },
      steps: { count: value, button: w ? 'Poner medio kilo' : 'Poner medio litro', say: range(value).map(String) },
      hint: w ? 'Dos medios kilos forman 1 kilo. Contá 2 por cada kilo.' : 'Dos medios litros forman 1 litro. Contá 2 por cada litro.',
      why: `Con ${value} ${pack} tenemos ${whole}.`,
      solution: `${whole} = ${value} ${pack}`,
    }
  }

/* ---------- largo ---------- */

const RULER: Record<RulerThing, string> = { lapiz: 'el lápiz', cinta: 'la cinta', gusanito: 'el gusanito' }
const cm = (n: number) => `${n} ${n === 1 ? 'centímetro' : 'centímetros'}`

const ruler: Task = (rng, age, tier) => {
  const thing = rng.pick(['lapiz', 'cinta', 'gusanito'] as const)
  const shifted = tier >= 2 && age >= 7 && rng.next() < 0.5
  const start = shifted ? rng.int(1, 3) : 0
  const n = tier === 0 ? rng.int(3, 6) : tier === 1 ? rng.int(5, 10) : rng.int(shifted ? 4 : 8, shifted ? 9 : 12)
  return {
    skillId: 'length-ruler',
    prompt: { text: `¿Cuántos centímetros mide ${RULER[thing]}?` },
    picture: { type: 'ruler', bars: [{ thing, start, length: n }], ask: 'length' },
    answer: { type: 'number', value: n, unit: n === 1 ? 'centímetro' : 'centímetros' },
    steps: { count: n, button: 'Contar 1 centímetro', say: range(n).map(String) },
    hint: shifted ? `¡Ojo! No empieza en el 0, empieza en el ${start}. Contá los espacios.` : 'Empieza en el 0. Mirá en qué número termina.',
    why: `${upper(RULER[thing])} mide ${cm(n)}.`,
    solution: `${upper(RULER[thing])}${shifted ? `, del ${start} al ${start + n}` : ''}: ${cm(n)}`,
  }
}

const rulerDiff: Task = (rng, _age, tier) => {
  const [a, b] = shuffled(rng, ['lapiz', 'cinta', 'gusanito'] as const)
  const short = rng.int(3, tier === 1 ? 5 : 8)
  const n = rng.int(1, tier === 1 ? 3 : 4)
  return {
    skillId: 'length-diff',
    prompt: { text: `¿Cuántos centímetros más mide ${RULER[a]} que ${RULER[b]}?` },
    picture: { type: 'ruler', bars: [{ thing: a, start: 0, length: short + n }, { thing: b, start: 0, length: short }], ask: 'diff' },
    answer: { type: 'number', value: n, unit: n === 1 ? 'centímetro' : 'centímetros' },
    steps: { count: n, button: 'Contar 1 centímetro', say: range(n).map(String) },
    hint: 'Mirá dónde termina el más corto. Contá desde ahí hasta donde termina el más largo.',
    why: `${upper(RULER[a])} mide ${cm(n)} más.`,
    solution: `${cm(short + n)} y ${cm(short)}: ${n} más`,
  }
}

/* ---------- capacidad ---------- */

const jug: Task = (rng, _age, tier) => {
  const n = tier === 0 ? rng.int(3, 5) : tier === 1 ? rng.int(4, 8) : rng.int(6, 10)
  return {
    skillId: 'capacity-glasses',
    prompt: { text: '¿Cuántos vasos entran en la jarra?', speech: 'Cada rayita es un vaso. ¿Cuántos vasos entran en la jarra?' },
    picture: { type: 'jug', glasses: n, used: 0 },
    answer: { type: 'number', value: n, unit: 'vasos' },
    steps: { count: n, button: 'Echar un vaso', say: range(n).map((i) => (i === n ? `${i}. ¡Se llenó!` : `${i}`)) },
    hint: 'Cada parte de la jarra es un vaso. Contá todas las partes.',
    why: `En la jarra entran ${n} vasos.`,
    solution: `En la jarra entran ${n} vasos`,
  }
}

const jugLeft: Task = (rng, age, tier) => {
  const n = tier === 1 ? rng.int(4, 6) : rng.int(6, age <= 6 ? 8 : 10)
  const used = rng.int(1, n - 1)
  const left = n - used
  return {
    skillId: 'capacity-left',
    prompt: { text: `En la jarra había ${n} vasos de agua. Servimos ${used}. ¿Cuántos quedan?` },
    picture: { type: 'jug', glasses: n, used },
    answer: { type: 'number', value: left, unit: left === 1 ? 'vaso' : 'vasos' },
    steps: { count: left, button: 'Contar lo que queda', say: range(left).map(String) },
    hint: 'Contá las partes de la jarra que todavía tienen agua.',
    why: `${left === 1 ? 'Queda 1 vaso' : `Quedan ${left} vasos`}: ${used} y ${left} son ${n}.`,
    solution: `Había ${n} vasos, servimos ${used}: ${left === 1 ? 'queda 1' : `quedan ${left}`}`,
  }
}

const liters: Task = (rng, age, tier) => {
  const l = rng.int(tier === 1 ? 1 : 2, tier === 1 || age <= 6 ? 3 : 5)
  const value = l * 4
  const whole = `${l} ${l === 1 ? 'litro' : 'litros'}`
  return {
    skillId: 'capacity-liters',
    prompt: { text: `1 litro son 4 vasos. ¿Cuántos vasos hay en ${whole}?` },
    picture: { type: 'liters', liters: l },
    answer: { type: 'number', value, unit: 'vasos' },
    steps: { count: l, button: 'Sumar 1 litro', say: range(l).map((i) => `${i * 4}`) },
    hint: 'Cada litro son 4 vasos. Contá de 4 en 4.',
    why: `En ${whole} hay ${value} vasos.`,
    solution: `${whole} = ${value} vasos`,
  }
}

/* ---------- por nivel y dificultad ---------- */

/** El primero de cada lista es el que se resuelve tocando: con ese empieza el nivel. */
const TASKS: Record<MeasureStage, [Task[], Task[], Task[]]> = {
  'time-feel': [
    [minutesPast, compare('time'), estimate('time')],
    [minutesPast, estimate('time'), aboutOne('time'), minutesLeft],
    [minutesLeft, estimate('time'), compare('time')],
  ],
  'time-clock': [
    [setClock, readClock],
    [setClock, readClock, elapsed],
    [setClock, elapsed, readClock],
  ],
  weight: [
    [balance, compare('weight'), aboutOne('weight')],
    [balance, estimate('weight'), compare('weight')],
    [balance, estimate('weight'), halves('weight')],
  ],
  length: [
    [ruler, compare('length'), aboutOne('length')],
    [ruler, estimate('length'), rulerDiff],
    [ruler, estimate('length'), rulerDiff],
  ],
  capacity: [
    [jug, compare('capacity'), aboutOne('capacity')],
    [liters, estimate('capacity'), jugLeft],
    [halves('capacity'), estimate('capacity'), jugLeft, liters],
  ],
}

/** `turn` va rotando el tipo de ejercicio, para que no salgan todos iguales. */
export function generateMeasure(stageId: MeasureStage, seed: number, d: Difficulty, tier = 0, turn = 0): MeasureExercise {
  const rng = createRng(seed)
  const t = Math.max(0, Math.min(2, tier))
  const tasks = TASKS[stageId][t]
  const draft = tasks[turn % tasks.length](rng, d.age, t)
  return { ...draft, id: `${stageId}-${seed}`, stageId, seed, kind: 'measure' }
}

/** Del mismo tipo que `source`, con otros números. */
export function generateMeasureIsomorph(source: MeasureExercise, seed: number, d: Difficulty, tier: number): MeasureExercise {
  for (let i = 0; i < 200; i++) {
    const ex = generateMeasure(source.stageId as MeasureStage, seed + i, d, tier, i)
    if (ex.skillId === source.skillId && ex.solution !== source.solution) return { ...ex, isomorphOf: source.id }
  }
  return { ...generateMeasure(source.stageId as MeasureStage, seed, d, tier), isomorphOf: source.id }
}
