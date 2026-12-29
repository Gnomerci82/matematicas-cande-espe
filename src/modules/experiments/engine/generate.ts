import { createRng } from '../../../core/exercise/rng'
import { BIG_FLOATS, CLEAR, DISSOLVES, FLOATS, HEAT, MIXES, NO_DISSOLVE, NO_STICK, OPAQUE, PAINTS, SHADOW_THINGS, SINKS, STICKS, thing, TINY_SINKS } from './things'
import type { Bench, Change, ExpExercise, ExpOption, ExpStageId, Level, Place, Side } from './types'

type Rng = ReturnType<typeof createRng>
/** Lo que arma cada receta; el resto se completa igual para todas. */
type Draft = Pick<ExpExercise, 'options' | 'answer' | 'hint' | 'why' | 'solution'> & { ask: string; show?: Bench; pick?: 'one' | 'many' }
type Recipe = (r: Rng, tier: number, age: number) => Draft

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const the = (id: string) => thing(id).the
const The = (id: string) => cap(the(id))
/** "el agua" es femenina: el agua está fría. */
const fem = (id: string) => id === 'agua' || the(id).startsWith('la ')
/** "del gato", "de la bici" */
const of = (id: string) => (the(id).startsWith('el ') ? `del ${the(id).slice(3)}` : `de ${the(id)}`)
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`)
const verb = (ids: string[], one: string, many: string) => (ids.length > 1 || thing(ids[0]).many ? many : one)
/** "Se hunden la llave y la papa" */
const doing = (ids: string[], one: string, many: string) => `${verb(ids, one, many)} ${list(ids.map(the))}`

function shuffle<T>(r: Rng, xs: readonly T[]): T[] {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) {
    const j = r.int(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
const some = <T,>(r: Rng, xs: readonly T[], n: number) => shuffle(r, xs).slice(0, n)

/**
 * Los niveles de "sí o no" (flota, se pega, se disuelve) comparten las tres formas de preguntar:
 * una sola cosa, cuál de tres, y marcar todas.
 */
interface Sorting {
  yes: string[]
  no: string[]
  bench(id: string): Bench
  options: { yes: [label: string, icon: string]; no: [label: string, icon: string] }
  /** Verbos en singular y plural: "flota", "flotan". */
  does: [string, string]
  doesNot: [string, string]
  askOne(id: string): string
  askWhich: [yes: string, no: string]
  askAll: string
  rule: string
  reason(id: string): string
}

const sortOne = (s: Sorting): Recipe => (r) => {
  const yes = r.next() < 0.5
  const id = r.pick(yes ? s.yes : s.no)
  const [one, many] = yes ? s.does : s.doesNot
  const says = `${The(id)} ${verb([id], one, many)}`
  return {
    ask: s.askOne(id),
    show: s.bench(id),
    options: [
      { id: 'yes', label: s.options.yes[0], icon: s.options.yes[1] },
      { id: 'no', label: s.options.no[0], icon: s.options.no[1] },
    ],
    answer: [yes ? 'yes' : 'no'],
    hint: s.rule,
    why: `${says}. ${s.reason(id)}`,
    solution: says,
  }
}

const stations = (s: Sorting, ids: string[]): ExpOption[] => ids.map((id) => ({ id, label: The(id), bench: s.bench(id) }))

const sortWhich = (s: Sorting): Recipe => (r) => {
  const yes = r.next() < 0.6
  const [right] = some(r, yes ? s.yes : s.no, 1)
  const others = some(r, yes ? s.no : s.yes, 2)
  const [a, b] = yes ? [s.does, s.doesNot] : [s.doesNot, s.does]
  return {
    ask: s.askWhich[yes ? 0 : 1],
    options: stations(s, shuffle(r, [right, ...others])),
    answer: [right],
    hint: s.rule,
    why: `${cap(doing([right], ...a))}. ${s.reason(right)} ${cap(doing(others, ...b))}.`,
    solution: `Entre ${list([right, ...others].sort().map(the))}, ${doing([right], ...a)}`,
  }
}

const sortAll = (s: Sorting): Recipe => (r, tier, age) => {
  const n = tier >= 2 && age >= 7 ? 5 : 4
  const right = some(r, s.yes, r.int(1, n - 1))
  const wrong = some(r, s.no, n - right.length)
  return {
    ask: s.askAll,
    pick: 'many',
    options: stations(s, shuffle(r, [...right, ...wrong])),
    answer: right,
    hint: s.rule,
    why: `${cap(doing(right, ...s.does))}. ${cap(doing(wrong, ...s.doesNot))}.`,
    solution: `${cap(doing(right, ...s.does))}; ${doing(wrong, ...s.doesNot)}`,
  }
}

const float: Sorting = {
  yes: FLOATS,
  no: SINKS,
  bench: (id) => ({ k: 'water', thing: id, floats: FLOATS.includes(id) }),
  options: { yes: ['Flota', '⬆️'], no: ['Se hunde', '⬇️'] },
  does: ['flota', 'flotan'],
  doesNot: ['se hunde', 'se hunden'],
  askOne: (id) => `¿Qué va a pasar con ${the(id)} en el agua?`,
  askWhich: ['¿Cuál va a flotar?', '¿Cuál se va a hundir?'],
  askAll: 'Marcá todo lo que va a flotar.',
  rule: 'Imaginá que lo tenés en la mano. ¿Es liviano para el tamaño que tiene? Entonces flota.',
  reason: (id) => `Para el tamaño que tiene, es ${FLOATS.includes(id) ? 'livian' : 'pesad'}${fem(id) ? 'a' : 'o'}.`,
}

const magnet: Sorting = {
  yes: STICKS,
  no: Object.keys(NO_STICK),
  bench: (id) => ({ k: 'magnet', thing: id, sticks: STICKS.includes(id) }),
  options: { yes: ['Se pega', '🧲'], no: ['No se pega', '✋'] },
  does: ['se pega', 'se pegan'],
  doesNot: ['no se pega', 'no se pegan'],
  askOne: (id) => `Acercamos el imán. ¿Qué va a pasar con ${the(id)}?`,
  askWhich: ['¿Cuál se va a pegar al imán?', '¿Cuál no se va a pegar al imán?'],
  askAll: 'Marcá todo lo que se va a pegar al imán.',
  rule: 'Pensá de qué está hecho. El imán atrae las cosas que tienen hierro, y el acero tiene hierro.',
  reason: (id) => (NO_STICK[id] ? `El imán no ${fem(id) ? 'la' : 'lo'} atrae, porque ${NO_STICK[id]}.` : 'Tiene hierro, y el imán atrae al hierro.'),
}

const dissolve: Sorting = {
  yes: Object.keys(DISSOLVES),
  no: NO_DISSOLVE,
  bench: (id) => ({ k: 'jar', stuff: id, dissolves: id in DISSOLVES }),
  options: { yes: ['Se disuelve', '✨'], no: ['No se disuelve', '👀'] },
  does: ['se disuelve', 'se disuelven'],
  doesNot: ['no se disuelve', 'no se disuelven'],
  askOne: (id) => `Revolvemos ${the(id)} en el agua. ¿Se disuelve?`,
  askWhich: ['Revolvemos en el agua. ¿Cuál se disuelve?', 'Revolvemos en el agua. ¿Cuál no se disuelve?'],
  askAll: 'Marcá todo lo que se disuelve en el agua.',
  rule: 'Disolverse es separarse en partecitas tan chiquitas que ya no se ven. Si los pedacitos se siguen viendo, no se disolvió.',
  reason: (id) => (id in DISSOLVES ? 'Se separa en partecitas tan chiquitas que ya no se ven.' : id === 'aceite' ? 'No se mezcla con el agua: queda arriba.' : 'Los pedacitos se siguen viendo en el fondo.'),
}

const surprise: Recipe = (r) => {
  const big = r.pick(BIG_FLOATS)
  const tiny = r.pick(TINY_SINKS)
  return {
    ask: `${The(big)} pesa mucho más que ${the(tiny)}. ¿Cuál se hunde?`,
    options: [...shuffle(r, stations(float, [big, tiny])), { id: 'both', label: 'Se hunden los dos', icon: '⬇️' }],
    answer: [tiny],
    hint: 'No alcanza con saber cuál pesa más. Pensá si cada uno es liviano o pesado para el tamaño que tiene.',
    why: `Se hunde ${the(tiny)}: es ${fem(tiny) ? 'chiquita, pero pesada' : 'chiquito, pero pesado'} para su tamaño. ${The(big)} pesa más, pero ocupa mucho lugar, y por eso flota.`,
    solution: `Entre ${the(big)} y ${the(tiny)}, se hunde ${the(tiny)}`,
  }
}

const dough: Recipe = (r) => {
  const where = r.pick(['la pileta', 'el balde', 'la bañadera'])
  return {
    ask: `Las tres tienen la misma cantidad de plastilina. ¿Cuál va a flotar en ${where}?`,
    options: stations({ ...float, bench: (id) => ({ k: 'water', thing: id, floats: id === 'plasti-barco' }) }, shuffle(r, ['plasti-bola', 'plasti-barco', 'plasti-palo'])),
    answer: ['plasti-barco'],
    hint: 'Todas pesan lo mismo. Mirá la forma: ¿cuál ocupa más lugar en el agua, porque tiene aire adentro?',
    why: 'Flota el barquito. Es la misma plastilina, pero así ocupa más lugar en el agua, y el agua lo sostiene.',
    solution: `De la misma plastilina en ${where}, flota la que tiene forma de barquito`,
  }
}

const poles: Recipe = (r) => {
  const a = r.pick(['red', 'blue'] as const)
  const b = r.pick(['red', 'blue'] as const)
  const together = a !== b
  const n = (c: string) => (c === 'red' ? 'rojo' : 'azul')
  return {
    ask: `Acercamos dos imanes: ${n(a)} contra ${n(b)}. ¿Qué va a pasar?`,
    show: { k: 'poles', a, b },
    options: [
      { id: 'pull', label: 'Se juntan', icon: '🤝' },
      { id: 'push', label: 'Se empujan', icon: '↔️' },
      { id: 'none', label: 'No pasa nada', icon: '💤' },
    ],
    answer: [together ? 'pull' : 'push'],
    hint: 'Cada imán tiene dos puntas distintas. Las puntas distintas se quieren juntar, y las iguales no.',
    why: together ? 'Se juntan, porque las dos puntas son distintas.' : 'Se empujan, porque las dos puntas son iguales. Aunque hagas fuerza, no se quieren juntar.',
    solution: `Imanes, ${n(a)} contra ${n(b)}: ${together ? 'se juntan' : 'se empujan'}`,
  }
}

const swatch = (c: string): ExpOption => ({ id: c, label: cap(PAINTS[c].name), bench: { k: 'swatch', color: c } })
const paintName = (c: string) => PAINTS[c].name

const mix: Recipe = (r, tier) => {
  const [x, y, result] = r.pick(tier === 0 ? MIXES.slice(0, 4) : MIXES)
  const [a, b] = shuffle(r, [x, y])
  const others = some(r, MIXES.map((m) => m[2]).filter((c) => c !== result), tier === 0 ? 2 : 3)
  return {
    ask: `¿Qué color sale si mezclamos ${paintName(a)} con ${paintName(b)}?`,
    show: { k: 'paint', a, b, result, ask: 'result' },
    options: shuffle(r, [result, ...others]).map(swatch),
    answer: [result],
    hint: 'El color nuevo se parece un poquito a los dos. Imaginá los dos colores juntos.',
    why: `${cap(paintName(a))} y ${paintName(b)} hacen ${paintName(result)}.`,
    solution: `${cap(paintName(x))} + ${paintName(y)} = ${paintName(result)}`,
  }
}

const missingPaint: Recipe = (r) => {
  const [x, y, result] = r.pick(MIXES)
  const [a, b] = shuffle(r, [x, y])
  const others = some(r, ['red', 'yellow', 'blue', 'white', 'black'].filter((c) => c !== a && c !== b), 2)
  return {
    ask: `Tenemos ${paintName(a)} y queremos ${paintName(result)}. ¿Qué color le ponemos?`,
    show: { k: 'paint', a, b, result, ask: 'b' },
    options: shuffle(r, [b, ...others]).map(swatch),
    answer: [b],
    hint: `Probá en tu cabeza: ¿qué sale si juntás ${paintName(a)} con cada uno de esos colores?`,
    why: `${cap(paintName(a))} con ${paintName(b)} hace ${paintName(result)}.`,
    solution: `Para hacer ${paintName(result)} con ${paintName(a)}, falta ${paintName(b)}`,
  }
}

const PLACE: Record<Place, string> = { sun: 'al sol', shade: 'a la sombra', fridge: 'en la heladera', freezer: 'en el freezer' }
const CHANGE: Record<Exclude<Change, 'slow'>, { option: string; does: string; icon: string }> = {
  melt: { option: 'Se derrite', does: 'se derrite', icon: '💧' },
  freeze: { option: 'Se congela', does: 'se congela', icon: '❄️' },
  dry: { option: 'Se seca', does: 'se seca', icon: '💨' },
  same: { option: 'Queda igual', does: 'queda igual', icon: '👌' },
}

const HEAT_HINT = 'El calor ablanda y derrite algunas cosas. El frío endurece las que tienen agua. Y a otras no las cambia.'

const whatHappens: Recipe = (r, tier) => {
  const h = r.pick(tier === 0 ? HEAT.filter((x) => x.change !== 'same') : HEAT)
  const wrong = (h.change === 'dry' ? ['freeze', 'same'] : h.change === 'same' ? ['melt', 'freeze'] : h.change === 'melt' ? ['freeze', 'same'] : ['melt', 'dry']) as (keyof typeof CHANGE)[]
  return {
    ask: `Dejamos ${the(h.thing)} ${PLACE[h.place]}. ¿Qué va a pasar?`,
    show: { k: 'heat', thing: h.thing, place: h.place, change: h.change },
    options: shuffle(r, [h.change, ...wrong]).map((c) => ({ id: c, label: CHANGE[c].option, icon: CHANGE[c].icon })),
    answer: [h.change],
    hint: HEAT_HINT,
    why: `${CHANGE[h.change].option}. ${h.why}`,
    solution: `${The(h.thing)} ${PLACE[h.place]} ${CHANGE[h.change].does}`,
  }
}

const MELTS = HEAT.filter((h) => h.change === 'melt').map((h) => h.thing)
const STAYS = ['piedra', 'cuchara', 'pelota', 'llave', 'moneda']
const melting: Sorting = {
  yes: MELTS,
  no: STAYS,
  bench: (id) => ({ k: 'heat', thing: id, place: 'sun', change: MELTS.includes(id) ? 'melt' : 'same' }),
  options: { yes: ['Se derrite', '💧'], no: ['Queda igual', '👌'] },
  does: ['se derrite', 'se derriten'],
  doesNot: ['queda igual', 'quedan iguales'],
  askOne: () => '',
  askWhich: ['Los dejamos al sol. ¿Cuál se va a derretir?', 'Los dejamos al sol. ¿Cuál va a quedar igual?'],
  askAll: 'Los dejamos al sol. Marcá todo lo que se va a derretir.',
  rule: 'Pensá en un día de mucho calor. ¿Cuáles se ablandan o chorrean?',
  reason: (id) => (MELTS.includes(id) ? `Con el calor del sol se pone ${fem(id) ? 'líquida' : 'líquido'}.` : `El calor del sol no alcanza para ${fem(id) ? 'derretirla' : 'derretirlo'}.`),
}

const where: Recipe = (r) => {
  const cold = r.next() < 0.5
  if (cold) {
    const id = r.pick(['agua', 'jugo', 'leche'])
    return {
      ask: `Queremos que ${the(id)} se ponga ${fem(id) ? 'dura' : 'duro'} como un hielo. ¿Dónde ${fem(id) ? 'la' : 'lo'} ponemos?`,
      options: shuffle(r, ['sun', 'fridge', 'freezer'] as Place[]).map((p) => ({ id: p, label: cap(PLACE[p]), bench: { k: 'heat', thing: id, place: p, change: p === 'freezer' ? 'freeze' : 'same' } })),
      answer: ['freezer'],
      hint: 'Para hacer hielo hace falta mucho, mucho frío. ¿Cuál es el lugar más frío?',
      why: 'En el freezer. La heladera enfría, pero no tanto como para hacer hielo.',
      solution: `${The(id)} se congela en el freezer, no en la heladera`,
    }
  }
  const id = r.pick(['hielo', 'helado', 'chocolate', 'manteca'])
  // Afuera del frío, el hielo y el helado se derriten igual, pero más despacio.
  const middle: [Place, Change] = id === 'hielo' || id === 'helado' ? ['shade', 'slow'] : ['fridge', 'same']
  const places: [Place, Change][] = [['sun', 'melt'], middle, ['freezer', 'same']]
  return {
    ask: `¿Dónde se va a derretir más rápido ${the(id)}?`,
    options: shuffle(r, places).map(([place, change]) => ({ id: place, label: cap(PLACE[place]), bench: { k: 'heat', thing: id, place, change } })),
    answer: ['sun'],
    hint: 'Para derretir hace falta calor. ¿Cuál es el lugar más calentito?',
    why: 'Al sol, porque es el lugar con más calor. Cuanto más calor, más rápido se derrite.',
    solution: `${The(id)} se derrite más rápido al sol`,
  }
}

const whoseShadow: Recipe = (r) => {
  const [id, ...others] = some(r, SHADOW_THINGS, 3)
  return {
    ask: `Prendemos la linterna. ¿Cuál es la sombra ${of(id)}?`,
    show: { k: 'wall', thing: id, near: 2 },
    options: shuffle(r, [id, ...others]).map((x, i) => ({ id: x, label: `Sombra ${i + 1}`, bench: { k: 'silhouette', thing: x } })),
    answer: [id],
    hint: 'La sombra no tiene colores, solo el borde. Mirá bien la forma de afuera.',
    why: 'La sombra tiene la misma forma que el objeto, porque la luz no puede pasar por ahí.',
    solution: `La sombra ${of(id)} tiene su misma forma`,
  }
}

const SIDE_LAMP: Record<Side, string> = { left: 'a la izquierda', right: 'a la derecha', top: 'arriba' }
const whichSide: Recipe = (r) => {
  const lamp = r.pick(['left', 'right', 'top'] as Side[])
  const id = r.pick(['gato', 'arbol', 'osito', 'pelota', 'manzana', 'paraguas'])
  const right = { left: 'right', right: 'left', top: 'under' }[lamp]
  return {
    ask: `La lámpara está ${SIDE_LAMP[lamp]}. ¿Para dónde va la sombra ${of(id)}?`,
    show: { k: 'floor', thing: id, lamp },
    options: [
      { id: 'left', label: 'Para la izquierda', icon: '⬅️' },
      { id: 'under', label: 'Justo abajo', icon: '⬇️' },
      { id: 'right', label: 'Para la derecha', icon: '➡️' },
    ],
    answer: [right],
    hint: 'La luz sale de la lámpara y choca con el objeto. La sombra queda del otro lado.',
    why: 'La sombra siempre queda del lado contrario a la luz.',
    solution: `Lámpara ${SIDE_LAMP[lamp]}, sombra ${right === 'under' ? 'abajo' : right === 'left' ? 'a la izquierda' : 'a la derecha'} (${the(id)})`,
  }
}

const shadowSize: Recipe = (r) => {
  const big = r.next() < 0.5
  const id = r.pick(['gato', 'osito', 'mariposa', 'dino', 'auto'])
  const names: Record<Level, string> = { 3: 'Cerca de la linterna', 2: 'En el medio', 1: 'Lejos de la linterna' }
  return {
    ask: `¿En cuál la sombra va a salir más ${big ? 'grande' : 'chiquita'}?`,
    options: shuffle(r, [1, 2, 3] as Level[]).map((near) => ({ id: `near${near}`, label: names[near], bench: { k: 'wall', thing: id, near } })),
    answer: [big ? 'near3' : 'near1'],
    hint: 'Cuando algo está pegadito a la linterna, tapa mucha luz. Cuando está lejos, tapa poquita.',
    why: big ? 'Cerca de la linterna tapa más luz, y la sombra sale enorme.' : 'Lejos de la linterna tapa poca luz, y la sombra sale chiquita.',
    solution: `${big ? 'Cerca' : 'Lejos'} de la linterna, la sombra es más ${big ? 'grande' : 'chica'} (${the(id)})`,
  }
}

const sunShadow: Recipe = (r) => {
  const long = r.next() < 0.5
  const id = r.pick(['arbol', 'gato', 'dino', 'osito'])
  const names: Record<Level, string> = { 1: 'Sol bajito', 2: 'Sol a media altura', 3: 'Sol bien alto' }
  return {
    ask: `Mirá dónde está el sol. ¿Cuándo va a ser más ${long ? 'larga' : 'corta'} la sombra?`,
    options: shuffle(r, [1, 2, 3] as Level[]).map((sun) => ({ id: `sun${sun}`, label: names[sun], bench: { k: 'sunny', thing: id, sun } })),
    answer: [long ? 'sun1' : 'sun3'],
    hint: 'Si la luz viene de arriba, la sombra queda cerquita. Si viene de costado, se estira.',
    why: long ? 'Con el sol bajito, a la mañana temprano o a la tardecita, las sombras son larguísimas.' : 'Con el sol bien alto, al mediodía, las sombras son cortitas.',
    solution: `Con el sol ${long ? 'bajo, la sombra es larga' : 'alto, la sombra es corta'} (${the(id)})`,
  }
}

const letsLight: Recipe = (r) => {
  const clear = r.next() < 0.5
  const right = r.pick(clear ? CLEAR : OPAQUE)
  const others = some(r, clear ? OPAQUE : CLEAR, 2)
  return {
    ask: clear ? '¿Cuál deja pasar la luz?' : '¿Cuál va a hacer una sombra bien oscura?',
    options: shuffle(r, [right, ...others]).map((x) => ({ id: x, label: The(x), bench: { k: 'wall', thing: x, near: 2, clear: CLEAR.includes(x) } })),
    answer: [right],
    hint: '¿Se puede ver a través? Entonces la luz también puede pasar.',
    why: clear ? `Por ${the(right)} se puede ver, y la luz también pasa. Casi no hace sombra.` : `La luz no puede pasar por ${the(right)}. Por eso su sombra es oscura.`,
    solution: `Entre ${list([right, ...others].sort().map(the))}, ${the(right)} ${clear ? 'deja pasar la luz' : 'hace sombra oscura'}`,
  }
}

type Pot = Extract<Bench, { k: 'pot' }>
type Ramp = Extract<Bench, { k: 'ramp' }>
const potName = (p: Pot) => `${p.light ? 'Con luz' : 'Sin luz'}, ${p.water ? 'con agua' : 'sin agua'}`

const growing: Recipe = (r) => {
  const big = r.next() < 0.5
  const good: Pot = { k: 'pot', light: true, water: true, big }
  const others = some(r, [{ ...good, light: false }, { ...good, water: false }, { ...good, light: false, water: false }], 2)
  return {
    ask: '¿Cuál planta va a crecer mejor?',
    options: shuffle(r, [good, ...others]).map((p) => ({ id: potName(p), label: potName(p), bench: p })),
    answer: [potName(good)],
    hint: 'Una planta necesita luz y también necesita agua. Fijate cuál tiene las dos cosas.',
    why: 'Con luz y con agua, la planta crece. Si le falta una de las dos, se pone triste.',
    solution: `Crece mejor con luz y agua que ${others.map((o) => potName(o).toLowerCase().replace(', ', ' y ')).sort().join(' o que ')} (maceta ${big ? 'grande' : 'chica'})`,
  }
}

const slope: Recipe = (r) => {
  const far = r.next() < 0.5
  const car = r.pick(['red', 'blue'] as const)
  const names: Record<Level, string> = { 3: 'Rampa alta', 2: 'Rampa mediana', 1: 'Rampa bajita' }
  return {
    ask: `El mismo autito baja por tres rampas. ¿En cuál llega ${far ? 'más' : 'menos'} lejos?`,
    options: shuffle(r, [1, 2, 3] as Level[]).map((height) => ({ id: `h${height}`, label: names[height], bench: { k: 'ramp', height, floor: 'smooth', car } })),
    answer: [far ? 'h3' : 'h1'],
    hint: 'Pensá en un tobogán alto y en uno bajito. ¿En cuál salís con más velocidad?',
    why: far ? 'De la rampa más alta baja con más velocidad, y llega más lejos.' : 'De la rampa más bajita baja despacio, y frena enseguida.',
    solution: `Con la rampa ${far ? 'más alta' : 'más baja'} el autito ${car === 'red' ? 'rojo' : 'azul'} llega ${far ? 'más' : 'menos'} lejos`,
  }
}

const ground: Recipe = (r) => {
  const far = r.next() < 0.5
  const car = r.pick(['red', 'blue'] as const)
  const names = { smooth: 'Piso liso', carpet: 'Alfombra', sand: 'Arena' } as const
  return {
    ask: `Las tres rampas son iguales, pero cambia el piso. ¿En cuál llega ${far ? 'más' : 'menos'} lejos?`,
    options: shuffle(r, ['smooth', 'carpet', 'sand'] as const).map((floor) => ({ id: floor, label: names[floor], bench: { k: 'ramp', height: 2, floor, car } })),
    answer: [far ? 'smooth' : 'sand'],
    hint: 'Pensá en andar en bici. ¿Dónde cuesta más: en la vereda, en el pasto o en la arena?',
    why: far ? 'El piso liso casi no frena las ruedas, así que el autito sigue de largo.' : 'En la arena las ruedas se frenan mucho, y el autito para enseguida.',
    solution: `En ${far ? 'el piso liso' : 'la arena'} el autito ${car === 'red' ? 'rojo' : 'azul'} llega ${far ? 'más' : 'menos'} lejos`,
  }
}

interface Factor<B> {
  id: string
  label: string
  icon: string
  /** "importa la luz" */
  matters: string
  flip(b: B): B
}
const POT_FACTORS: Factor<Pot>[] = [
  { id: 'light', label: 'La luz', icon: '☀️', matters: 'la planta necesita luz', flip: (p) => ({ ...p, light: !p.light }) },
  { id: 'water', label: 'El agua', icon: '💧', matters: 'la planta necesita agua', flip: (p) => ({ ...p, water: !p.water }) },
  { id: 'big', label: 'La maceta', icon: '🌱', matters: 'importa el tamaño de la maceta', flip: (p) => ({ ...p, big: !p.big }) },
]
const RAMP_FACTORS: Factor<Ramp>[] = [
  { id: 'height', label: 'La rampa', icon: '⛰️', matters: 'importa la altura de la rampa', flip: (p) => ({ ...p, height: p.height === 3 ? 1 : 3 }) },
  { id: 'floor', label: 'El piso', icon: '🏁', matters: 'importa el piso', flip: (p) => ({ ...p, floor: p.floor === 'smooth' ? 'carpet' : 'smooth' }) },
  { id: 'car', label: 'El autito', icon: '🚗', matters: 'importa cuál autito usamos', flip: (p) => ({ ...p, car: p.car === 'red' ? 'blue' : 'red' }) },
]

/** Un caso para comparar: el mismo experimento con lo que se puede cambiar. */
function pickCase(r: Rng): { base: Bench; factors: Factor<Bench>[] } {
  return r.next() < 0.5
    ? { base: { k: 'pot', light: true, water: true, big: r.next() < 0.5 }, factors: shuffle(r, POT_FACTORS) as unknown as Factor<Bench>[] }
    : { base: { k: 'ramp', height: r.pick([1, 3] as const), floor: r.pick(['smooth', 'carpet'] as const), car: r.pick(['red', 'blue'] as const) }, factors: shuffle(r, RAMP_FACTORS) as unknown as Factor<Bench>[] }
}

const whatChanged: Recipe = (r) => {
  const { base, factors } = pickCase(r)
  const [f] = factors
  const pair: [Bench, Bench] = r.next() < 0.5 ? [base, f.flip(base)] : [f.flip(base), base]
  return {
    ask: 'Mirá las dos pruebas. ¿Qué es lo único que cambia?',
    show: { k: 'pair', items: pair },
    options: factors.map((x) => ({ id: x.id, label: x.label, icon: x.icon })),
    answer: [f.id],
    hint: 'Compará de a una cosa por vez: primero una, después la otra.',
    why: `Lo único que cambia es ${f.label.toLowerCase()}. Todo lo demás es igual, así que es una prueba justa.`,
    solution: `Entre dos ${base.k === 'pot' ? 'macetas' : 'rampas'}, solo cambia ${f.label.toLowerCase()}`,
  }
}

const fairTest: Recipe = (r, tier) => {
  const { base, factors } = pickCase(r)
  const [f, g, h] = factors
  const pairs: { id: string; items: [Bench, Bench] }[] = [
    { id: 'fair', items: [base, f.flip(base)] },
    // Cambia otra cosa: no contesta la pregunta.
    { id: 'other', items: [base, g.flip(base)] },
    // Cambian dos cosas: no se sabe cuál fue.
    { id: 'two', items: tier >= 2 ? [base, h.flip(f.flip(base))] : [base, h.flip(base)] },
  ]
  return {
    ask: `Queremos saber si ${f.matters}. ¿Qué dos comparamos?`,
    options: shuffle(r, pairs).map((p, i) => ({ id: p.id, label: `Prueba ${i + 1}`, bench: { k: 'pair', items: p.items } })),
    answer: ['fair'],
    hint: `Buscá las dos que son iguales en todo, menos en ${f.label.toLowerCase()}.`,
    why: `Ahí solo cambia ${f.label.toLowerCase()}. Si cambiamos dos cosas a la vez, no sabemos cuál de las dos fue.`,
    solution: `Para saber si ${f.matters}, cambiar solo ${f.label.toLowerCase()}`,
  }
}

/** Qué experimentos salen en cada dificultad. Repetido = más seguido. */
const RECIPES: Record<ExpStageId, { all: Record<string, Recipe>; tiers: [string[], string[], string[]] }> = {
  'exp-float': {
    all: { uno: sortOne(float), cual: sortWhich(float), todos: sortAll(float), sorpresa: surprise, forma: dough },
    tiers: [['uno', 'uno', 'cual'], ['cual', 'cual', 'todos', 'sorpresa', 'forma'], ['todos', 'todos', 'sorpresa', 'cual', 'forma']],
  },
  'exp-magnet': {
    all: { uno: sortOne(magnet), cual: sortWhich(magnet), todos: sortAll(magnet), puntas: poles },
    tiers: [['uno', 'uno', 'cual'], ['cual', 'cual', 'todos'], ['todos', 'todos', 'cual', 'puntas']],
  },
  'exp-mix': {
    all: { color: mix, falta: missingPaint, uno: sortOne(dissolve), cual: sortWhich(dissolve), todos: sortAll(dissolve) },
    tiers: [['color', 'color', 'uno'], ['color', 'cual', 'cual', 'falta'], ['falta', 'todos', 'todos', 'cual']],
  },
  'exp-heat': {
    all: { pasa: whatHappens, cual: sortWhich(melting), todos: sortAll(melting), donde: where },
    tiers: [['pasa', 'pasa', 'cual'], ['pasa', 'cual', 'donde'], ['pasa', 'todos', 'todos', 'donde']],
  },
  'exp-light': {
    all: { forma: whoseShadow, lado: whichSide, pasa: letsLight, tamano: shadowSize, sol: sunShadow },
    tiers: [['forma', 'forma', 'lado'], ['lado', 'pasa', 'pasa', 'forma'], ['tamano', 'sol', 'pasa', 'lado']],
  },
  'exp-fair': {
    all: { planta: growing, rampa: slope, piso: ground, cambia: whatChanged, justa: fairTest },
    tiers: [['planta', 'rampa', 'piso'], ['cambia', 'cambia', 'piso', 'justa'], ['justa', 'justa', 'cambia']],
  },
}

/** Con `like`, otro experimento del mismo tipo pero distinto. */
export function generateExperiment(stageId: string, seed: number, age: number, tier: number, like?: ExpExercise): ExpExercise {
  const { all, tiers } = RECIPES[stageId as ExpStageId]
  const r = createRng(seed)
  const variant = like?.variant ?? r.pick(tiers[Math.max(0, Math.min(2, tier))])
  let d = all[variant](r, tier, age)
  for (let i = 0; i < 40 && d.solution === like?.solution; i++) d = all[variant](r, tier, age)
  const { ask, ...rest } = d
  return { pick: 'one', ...rest, id: `${stageId}-${seed}`, stageId: stageId as ExpStageId, skillId: `${stageId}-${variant}`, seed, prompt: { text: ask }, variant }
}

/** Correcto solo si marcó todas las que van y ninguna de más. */
export function isRight(ex: ExpExercise, sel: string[]) {
  return sel.length === ex.answer.length && ex.answer.every((a) => sel.includes(a))
}
