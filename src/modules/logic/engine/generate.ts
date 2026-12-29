import { createRng } from '../../../core/exercise/rng'
import type { Color, Critter, Fig, GridExercise, GroupsExercise, Item, LogicExercise, LogicStageId, LogicStep, MysteryExercise, OddExercise, OrderClue, OrderExercise, PatternExercise, Shape } from './types'
import { aFig, aShape, cap, colorMany, colorOne, COLORS, figName, isFem, list, shapeMany, shapeOne, SHAPES, sizeWord } from './words'

type Rng = ReturnType<typeof createRng>

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
const sample = <T>(rng: Rng, items: readonly T[], n: number) => shuffle(rng, items).slice(0, n)

/* ---------- 1. El que no va ---------- */

const KINDS: { many: string; one: string; things: [string, string][] }[] = [
  { many: 'frutas', one: 'una fruta', things: [['🍎', 'manzana'], ['🍌', 'banana'], ['🍇', 'uvas'], ['🍓', 'frutilla'], ['🍐', 'pera'], ['🍉', 'sandía']] },
  { many: 'animales', one: 'un animal', things: [['🐶', 'perro'], ['🐱', 'gato'], ['🐰', 'conejo'], ['🐸', 'rana'], ['🐷', 'chancho'], ['🐻', 'oso']] },
  { many: 'prendas de ropa', one: 'una prenda de ropa', things: [['👕', 'remera'], ['👖', 'pantalón'], ['🧦', 'medias'], ['👗', 'vestido'], ['🧤', 'guantes'], ['🧥', 'campera']] },
  { many: 'vehículos', one: 'un vehículo', things: [['🚗', 'auto'], ['🚌', 'colectivo'], ['🚲', 'bicicleta'], ['🚂', 'tren'], ['🚚', 'camión'], ['🛵', 'moto']] },
]

/**
 * Valores para un atributo que distrae: nunca deja a uno solo distinto,
 * porque entonces habría dos respuestas defendibles.
 */
function noise<T>(rng: Rng, pool: readonly T[], n: number): T[] {
  if (pool.length >= n && rng.next() < 0.4) return sample(rng, pool, n)
  const [a, b] = sample(rng, pool, 2)
  return shuffle(rng, Array.from({ length: n }, (_, i) => (i < 2 ? a : b)))
}

function odd(rng: Rng, seed: number, age: number, tier: number): OddExercise {
  const n = tier >= 2 && age >= 7 ? 5 : 4
  const at = rng.int(0, n - 1)
  const variant = rng.pick(['forma', 'color', 'tamaño', 'tipo'] as const)
  const base = { id: `odd-${seed}`, stageId: 'logic-odd' as const, skillId: 'logic-odd', seed, kind: 'odd' as const, variant, prompt: { text: '¿Cuál no va con los demás?' }, answerId: `i${at}` }
  const others = Array.from({ length: n }, (_, i) => `i${i}`).filter((id) => id !== base.answerId)
  const finish = (items: Item[], same: string, different: string, hint: string): OddExercise => ({
    ...base,
    items,
    solution: `${cap(list(items.map((i) => i.name)))}: no va ${items[at].name}`,
    hint,
    success: `${same} ${different}`,
    steps: [{ say: 'Busquemos en qué se parecen casi todos.' }, { say: same, hi: others }, { say: `${different} ¡Ese no va!`, hi: [base.answerId] }],
  })

  if (variant === 'tipo') {
    const [main, other] = sample(rng, KINDS, 2)
    const same = sample(rng, main.things, n - 1)
    const stranger = rng.pick(other.things)
    const all = [...same.slice(0, at), stranger, ...same.slice(at)]
    return finish(
      all.map(([emoji, name], i) => ({ id: `i${i}`, name, emoji })),
      `Casi todos son ${main.many}.`,
      `Y uno es ${other.one}.`,
      'Pensá qué es cada cosa. ¿Cuáles van juntas?',
    )
  }

  // Con más dificultad, los otros atributos también cambian, pero no sirven para decidir.
  const noisy = shuffle(rng, (['forma', 'color', 'tamaño'] as const).filter((a) => a !== variant)).slice(0, tier)
  const values = <T>(attr: 'forma' | 'color' | 'tamaño', pool: readonly T[], fixed?: T): T[] => {
    if (attr === variant) {
      const [common, rare] = sample(rng, pool, 2)
      return Array.from({ length: n }, (_, i) => (i === at ? rare : common))
    }
    if (noisy.includes(attr)) return noise(rng, pool, n)
    return Array(n).fill(fixed ?? rng.pick(pool))
  }
  const shapes = values('forma', SHAPES)
  const colors = values('color', COLORS)
  const sizes = values<Fig['size']>('tamaño', ['big', 'small'], 'big')
  const naming = variant === 'tamaño' || noisy.includes('tamaño')
  const items = shapes.map((shape, i): Item => {
    const fig: Fig = { shape, color: colors[i], size: sizes[i] }
    return { id: `i${i}`, fig, name: naming ? `${figName(fig)} ${sizeWord(fig.size, isFem(shape))}` : figName(fig) }
  })
  const ref = items[at === 0 ? 1 : 0].fig!
  const me = items[at].fig!
  if (variant === 'forma') return finish(items, `Casi todos son ${shapeMany(ref.shape)}.`, `Y uno es ${aShape(me.shape)}.`, 'Mirá la forma de cada uno.')
  if (variant === 'color') return finish(items, `Casi todos son de color ${colorOne(ref.color)}.`, `Y uno es de color ${colorOne(me.color)}.`, 'Mirá el color de cada uno.')
  return finish(items, `Casi todos son ${ref.size === 'big' ? 'grandes' : 'chicos'}.`, `Y uno es ${sizeWord(me.size)}.`, 'Mirá el tamaño de cada uno.')
}

/* ---------- 2. Lo que sigue ---------- */

const TEMPLATES = [['AB'], ['ABB', 'AAB', 'ABC'], ['ABBC', 'AABB', 'ABAC', 'ABC']]

function growing(rng: Rng, seed: number, age: number): PatternExercise {
  const step = rng.pick(age >= 7 ? [1, 2, -1] : [1, -1])
  const start = step > 0 ? rng.int(1, step === 2 ? 2 : 4) : rng.int(5, 8)
  const look = { shape: rng.pick(SHAPES), color: rng.pick(COLORS), size: 'big' as const }
  const row = Array.from({ length: 5 }, (_, i): Fig => ({ ...look, count: start + i * step }))
  const answer = start + 4 * step
  const wrong = shuffle(rng, [answer - 1, answer + 1, answer - step * 2].filter((n) => n > 0 && n !== answer))
  const counts = shuffle(rng, [answer, ...new Set(wrong)].slice(0, 3))
  const one = isFem(look.shape) ? 'una' : 'uno'
  const change = step === -1 ? `hay ${one} menos` : step === 1 ? `hay ${one} más` : 'hay dos más'
  const shown = row.slice(0, 4).map((f) => String(f.count))
  return {
    id: `pattern-${seed}`,
    stageId: 'logic-patterns',
    skillId: 'logic-patterns',
    seed,
    kind: 'pattern',
    variant: 'cambia',
    prompt: { text: '¿Qué va en el lugar vacío?' },
    row,
    gap: 4,
    options: counts.map((count) => ({ id: `n${count}`, name: String(count), fig: { ...look, count } })),
    answerId: `n${answer}`,
    solution: `${cap(shapeMany(look.shape))} ${colorMany(look.color, isFem(look.shape))}: ${shown.join(', ')}… sigue ${answer}`,
    hint: 'Contá los dibujos de cada lugar. ¿Qué cambia cada vez?',
    success: `Cada vez ${change}. ${answer === 1 ? 'Va' : 'Van'} ${answer}.`,
    steps: [
      { say: `Contemos: ${shown.join(', ')}.`, hi: ['p0', 'p1', 'p2', 'p3'] },
      { say: `Cada vez ${change}.`, hi: ['p2', 'p3'] },
      { say: `Después de ${shown[3]} ${answer === 1 ? 'va' : 'van'} ${answer}.`, hi: ['p4', `n${answer}`] },
    ],
  }
}

function pattern(rng: Rng, seed: number, age: number, tier: number): PatternExercise {
  if (tier >= 1 && rng.next() < 0.3) return growing(rng, seed, age)
  const template = rng.pick(TEMPLATES[Math.min(tier, 2)])
  const letters = [...new Set(template)]
  const vary = rng.pick(letters.length === 2 ? (['color', 'shape', 'both', 'size'] as const) : (['color', 'shape', 'both'] as const))
  const cs = sample(rng, COLORS, 4)
  const ss = sample(rng, SHAPES, 4)
  // La última es una que no está en la fila: sirve de opción para completar tres.
  const look = (i: number): Fig =>
    vary === 'size'
      ? { shape: i < 2 ? ss[0] : ss[1], color: cs[0], size: i === 0 ? 'big' : 'small' }
      : { shape: ss[vary === 'color' ? 0 : i], color: cs[vary === 'shape' ? 0 : i], size: 'big' }
  const name = (i: number) => {
    const f = look(i)
    if (vary === 'size') return i < 2 ? sizeWord(f.size, isFem(f.shape)) : `${shapeOne(f.shape)} ${sizeWord(f.size, isFem(f.shape))}`
    return vary === 'color' ? colorOne(f.color, isFem(f.shape)) : vary === 'shape' ? shapeOne(f.shape) : figName(f)
  }
  const p = template.length
  const middle = tier >= 2 && rng.next() < 0.5
  // Siempre se ven al menos dos vueltas (menos el hueco) para poder descubrir la regla.
  const length = 2 * p + rng.int(1, 2)
  const gap = middle ? rng.int(1, length - 2) : length - 1
  const at = (i: number) => letters.indexOf(template[i % p])
  const answer = at(gap)
  const choices = letters.length >= 3 ? letters.map((_, i) => i) : [0, 1, 2]
  const inBlock = Math.floor(gap / p)
  const clear = inBlock === 0 ? 1 : 0
  const block = Array.from({ length: p }, (_, i) => clear * p + i)
  const names = [...template].map((_, i) => name(at(i)))
  const gapBlock = Array.from({ length: p }, (_, i) => inBlock * p + i).filter((i) => i < length)
  const before = list(names).replace(/ y ([^,]*)$/, ', $1')
  return {
    id: `pattern-${seed}`,
    stageId: 'logic-patterns',
    skillId: 'logic-patterns',
    seed,
    kind: 'pattern',
    variant: middle ? 'falta' : 'sigue',
    prompt: { text: '¿Qué va en el lugar vacío?' },
    row: Array.from({ length }, (_, i) => look(at(i))),
    gap,
    options: shuffle(rng, choices).map((i) => ({ id: `o${i}`, name: name(i), fig: look(i) })),
    answerId: `o${answer}`,
    solution: `Se repite “${before}”${middle ? ' y falta uno en el medio' : ''}: va ${name(answer)}`,
    hint: 'Decí la fila en voz alta, desde el principio. ¿Qué grupito se repite?',
    success: `Se repite: ${before}.`,
    steps: [
      { say: `Este grupito se repite: ${before}.`, hi: block.map((i) => `p${i}`) },
      { say: middle ? 'Acá al grupito le falta uno.' : 'Acá empieza otra vez, y falta uno.', hi: gapBlock.map((i) => `p${i}`) },
      { say: `Va ${name(answer)}.`, hi: [`p${gap}`, `o${answer}`] },
    ],
  }
}

/* ---------- 3. Dos pistas juntas ---------- */

function grid(rng: Rng, seed: number, tier: number): GridExercise {
  const nr = tier >= 2 ? 3 : 2
  const nc = tier >= 1 ? 3 : 2
  const rows = sample(rng, COLORS, nr)
  const cols = sample(rng, SHAPES, nc)
  const gap: [number, number] = [rng.int(0, nr - 1), rng.int(0, nc - 1)]
  const color = rows[gap[0]]
  const shape = cols[gap[1]]
  const otherColor = rng.pick(rows.filter((c) => c !== color))
  const otherShape = rng.pick(cols.filter((s) => s !== shape))
  const option = (id: string, s: Shape, c: Color): Item => {
    const fig: Fig = { shape: s, color: c, size: 'big' }
    return { id, fig, name: figName(fig) }
  }
  const headers = tier < 2
  const cells = (pick: (r: number, c: number) => boolean) => rows.flatMap((_, r) => cols.flatMap((_, c) => (pick(r, c) ? [`${r}-${c}`] : [])))
  const fig = { shape, color }
  return {
    id: `grid-${seed}`,
    stageId: 'logic-grid',
    skillId: 'logic-grid',
    seed,
    kind: 'grid',
    variant: headers ? 'con-titulos' : 'sin-titulos',
    prompt: { text: '¿Qué figura falta en el cuadro?', speech: 'Mirá la fila y la columna. ¿Qué figura falta en el cuadro?' },
    rows,
    cols,
    gap,
    headers,
    options: shuffle(rng, [option('ok', shape, color), option('shape', otherShape, color), option('color', shape, otherColor), option('both', otherShape, otherColor)]),
    answerId: 'ok',
    solution: `Fila de color ${colorOne(color)} y columna de ${shapeMany(shape)}: ${figName(fig)}`,
    hint: 'Mirá primero la fila y después la columna.',
    success: `Es de color ${colorOne(color)} por la fila, y es ${aShape(shape)} por la columna.`,
    steps: [
      { say: `Miremos la fila. Acá todo es de color ${colorOne(color)}.`, hi: [`r${gap[0]}`, ...cells((r) => r === gap[0])] },
      { say: `Ahora la columna. Acá hay ${shapeMany(shape)}.`, hi: [`c${gap[1]}`, ...cells((_, c) => c === gap[1])] },
      { say: `Juntamos las dos pistas: va ${aFig(fig)}.`, hi: [`${gap[0]}-${gap[1]}`, 'ok'] },
    ],
  }
}

/* ---------- 4. Todos, algunos, ninguno ---------- */

function groups(rng: Rng, seed: number, tier: number): GroupsExercise {
  const [shape, second, third] = sample(rng, SHAPES, 3)
  const color = rng.pick(COLORS)
  const rest = COLORS.filter((c) => c !== color)
  const f = isFem(shape)
  const fig = (s: Shape, c: Color): Fig => ({ shape: s, color: c, size: 'big' })
  const variant = rng.pick(tier >= 2 ? (['todos', 'algunos', 'ninguno', 'y-no'] as const) : (['todos', 'algunos', 'ninguno'] as const))
  let sentence: string
  let specs: { figs: Fig[]; say: string }[]

  if (variant === 'y-no') {
    const some = (s: Shape, n: number) => Array.from({ length: n }, () => fig(s, rng.pick(COLORS)))
    const [x, y] = [shapeMany(shape), shapeMany(second)]
    sentence = `Hay ${x} y no hay ${y}.`
    specs = [
      { figs: [...some(shape, 2), ...some(third, 2)], say: `En esta caja hay ${x} y no hay ${y}.` },
      { figs: [...some(shape, 2), ...some(second, 1), ...some(third, 1)], say: `En esta caja hay ${x}, pero también hay ${y}.` },
      { figs: [...some(second, 1), ...some(third, 3)], say: `En esta caja no hay ${x}.` },
    ]
  } else {
    const total = rng.int(3, 4)
    // Las otras figuras son una trampa: no importan para la frase, que habla solo de `shape`.
    const box = (kind: 'todos' | 'algunos' | 'ninguno') => {
      const yes = kind === 'todos' ? total : kind === 'ninguno' ? 0 : rng.int(2, total - 1)
      const mine = Array.from({ length: total }, (_, i) => fig(shape, i < yes ? color : rng.pick(rest)))
      const extra = tier >= 1 ? [fig(second, kind === 'todos' ? rng.pick(rest) : color), ...(total === 3 ? [fig(third, rng.pick(COLORS))] : [])] : []
      const name = shapeMany(shape)
      const say = {
        todos: `En esta caja ${f ? 'todas las' : 'todos los'} ${name} son ${colorMany(color, f)}.`,
        algunos: `En esta caja ${f ? 'algunas' : 'algunos'} ${name} son ${colorMany(color, f)}, pero no ${f ? 'todas' : 'todos'}.`,
        ninguno: `En esta caja ${f ? 'ninguna' : 'ningún'} ${shapeOne(shape)} es ${colorOne(color, f)}.`,
      }[kind]
      return { figs: [...mine, ...extra], say }
    }
    sentence = {
      todos: `${f ? 'Todas las' : 'Todos los'} ${shapeMany(shape)} son ${colorMany(color, f)}.`,
      algunos: `${f ? 'Algunas' : 'Algunos'} ${shapeMany(shape)} son ${colorMany(color, f)}.`,
      ninguno: `${f ? 'Ninguna' : 'Ningún'} ${shapeOne(shape)} es ${colorOne(color, f)}.`,
    }[variant]
    // "Algunos" nunca se compara con "todos": en lógica también sería verdad y confundiría.
    specs = variant === 'todos' ? [box('todos'), box('algunos'), box('ninguno')] : variant === 'algunos' ? [box('algunos'), box('ninguno'), box('ninguno')] : [box('ninguno'), box('algunos'), box('todos')]
  }

  const placed = shuffle(rng, specs.map((s, i) => ({ ...s, ok: i === 0 }))).map((s, i) => ({ ...s, id: `b${i}`, figs: shuffle(rng, s.figs) }))
  const right = placed.find((b) => b.ok)!
  const out: string[] = []
  const steps: LogicStep[] = placed
    .filter((b) => !b.ok)
    .map((b) => {
      out.push(b.id)
      return { say: `${b.say} No es esta.`, hi: [b.id], out: [...out] }
    })
  steps.push({ say: `${right.say} ¡Es esta!`, hi: [right.id], out })
  return {
    id: `groups-${seed}`,
    stageId: 'logic-groups',
    skillId: 'logic-groups',
    seed,
    kind: 'groups',
    variant,
    prompt: { text: `“${sentence}” ¿En qué caja es verdad?`, speech: `Escuchá: ${sentence} ¿En qué caja es verdad?` },
    boxes: placed.map(({ id, figs }) => ({ id, figs })),
    answerId: right.id,
    solution: `Encontrar la caja donde es verdad: “${sentence}”`,
    hint: variant === 'y-no' ? 'Tienen que cumplirse las dos partes de la frase.' : `Mirá solo ${f ? 'las' : 'los'} ${shapeMany(shape)}, caja por caja.`,
    success: right.say,
    steps,
  }
}

/* ---------- 5. En orden con pistas ---------- */

const ORDER_WORDS = {
  height: { ask: 'Ordenalos del más alto al más bajo.', before: 'es más alto que', after: 'es más bajo que', title: 'del más alto al más bajo' },
  race: { ask: 'Ordenalos como llegaron en la carrera.', before: 'llegó antes que', after: 'llegó después que', title: 'como llegaron' },
}

function order(rng: Rng, seed: number, age: number, tier: number): OrderExercise {
  const n = tier >= 2 && age >= 7 ? 4 : 3
  const theme = rng.pick(['height', 'race'] as const)
  const w = ORDER_WORDS[theme]
  const right = sample(rng, COLORS, n)
  const el = (c: Color) => `el ${colorOne(c)}`
  // Cada par de vecinos tiene su pista: así hay un solo orden posible.
  let clues: OrderClue[] = right.slice(1).map((second, i) => {
    const first = right[i]
    const flip = tier >= 1 && rng.next() < 0.5
    return { first, second, text: flip ? `${cap(el(second))} ${w.after} ${el(first)}.` : `${cap(el(first))} ${w.before} ${el(second)}.` }
  })
  if (tier >= 1) clues = shuffle(rng, clues)
  const names = right.map((c) => colorOne(c))
  return {
    id: `order-${seed}`,
    stageId: 'logic-order',
    skillId: 'logic-order',
    seed,
    kind: 'order',
    variant: theme,
    theme,
    prompt: { text: w.ask, speech: `${w.ask} Escuchá las pistas. ${clues.map((c) => c.text).join(' ')}` },
    tray: shuffle(rng, right),
    order: right,
    clues,
    solution: `${clues.map((c) => c.text).join(' ')} Orden: ${list(names)}`,
    hint: 'Leé las pistas de a una.',
    success: `El orden es: ${list(names)}.`,
    steps: [
      ...clues.map((c): LogicStep => ({ say: `${c.text} Entonces ${el(c.first)} va antes que ${el(c.second)}.`, hi: [`clue${clues.indexOf(c)}`, c.first, c.second] })),
      { say: `Juntamos las pistas. El orden es: ${list(names)}.` },
    ],
  }
}

/* ---------- 6. El bichito misterioso ---------- */

const TRAITS = [
  ['hat', 'sombrero'],
  ['glasses', 'anteojos'],
  ['balloon', 'globo'],
] as const

function describeCritter(c: Critter) {
  const has = TRAITS.filter(([k]) => c[k]).map(([, w]) => w)
  return `el ${colorOne(c.color)}${has.length ? ` con ${list(has)}` : ''}`
}

function mystery(rng: Rng, seed: number, age: number, tier: number): MysteryExercise {
  const n = tier <= 0 ? 3 : tier === 1 ? 4 : age >= 7 ? 6 : 5
  const wanted = tier >= 2 ? 3 : 2
  const traits = TRAITS.slice(0, tier >= 2 ? 3 : 2)
  for (let attempt = 0; attempt < 2000; attempt++) {
    const palette = sample(rng, COLORS, tier >= 2 ? 3 : 2)
    const critters: Critter[] = []
    for (let i = 0; i < n * 6 && critters.length < n; i++) {
      const c: Critter = { id: `c${critters.length}`, color: rng.pick(palette) }
      for (const [k] of traits) c[k] = rng.next() < 0.5
      if (!critters.some((o) => describeCritter(o) === describeCritter(c))) critters.push(c)
    }
    if (critters.length < n) continue
    const me = rng.pick(critters)
    // Todas las pistas verdaderas; las que niegan aparecen desde la dificultad media.
    const facts: { text: string; ok(c: Critter): boolean }[] = [
      { text: `Es ${colorOne(me.color)}.`, ok: (c) => c.color === me.color },
      ...traits.filter(([k]) => me[k]).map(([k, w]) => ({ text: `Tiene ${w}.`, ok: (c: Critter) => !!c[k] })),
      ...(tier >= 1
        ? [
            ...palette.filter((p) => p !== me.color).map((p) => ({ text: `No es ${colorOne(p)}.`, ok: (c: Critter) => c.color !== p })),
            ...traits.filter(([k]) => !me[k]).map(([k, w]) => ({ text: `No tiene ${w}.`, ok: (c: Critter) => !c[k] })),
          ]
        : []),
    ]
    const chosen = sample(rng, facts, wanted)
    const left = (fs: typeof facts) => critters.filter((c) => fs.every((x) => x.ok(c)))
    if (chosen.length < wanted || left(chosen).length !== 1) continue
    // Cada pista hace falta: sin ella quedaría más de uno.
    if (chosen.some((c) => left(chosen.filter((o) => o !== c)).length === 1)) continue
    const clues = chosen.map((c) => ({ text: c.text, out: critters.filter((x) => !c.ok(x)).map((x) => x.id) }))
    const out = new Set<string>()
    const steps = clues.map((c): LogicStep => {
      c.out.forEach((id) => out.add(id))
      return { say: `${c.text} Descartamos los que no cumplen.`, out: [...out] }
    })
    steps.push({ say: `Queda uno solo: ¡${describeCritter(me)}!`, hi: [me.id], out: [...out] })
    return {
      id: `mystery-${seed}`,
      stageId: 'logic-mystery',
      skillId: 'logic-mystery',
      seed,
      kind: 'mystery',
      variant: 'pistas',
      prompt: { text: 'Tocá los que NO pueden ser, hasta que quede uno.', speech: `¿Quién es el bichito misterioso? Escuchá las pistas. ${clues.map((c) => c.text).join(' ')} Tocá los que no pueden ser, hasta que quede uno solo.` },
      critters,
      clues,
      answerId: me.id,
      solution: `${clues.map((c) => c.text).join(' ')} Era ${describeCritter(me)}`,
      hint: 'Mirá una pista por vez.',
      success: `Era ${describeCritter(me)}.`,
      steps,
    }
  }
  throw new Error('No se pudo generar')
}

/* ---------- común ---------- */

function once(stageId: string, seed: number, age: number, tier: number): LogicExercise {
  const rng = createRng(seed)
  switch (stageId) {
    case 'logic-odd':
      return odd(rng, seed, age, tier)
    case 'logic-patterns':
      return pattern(rng, seed, age, tier)
    case 'logic-grid':
      return grid(rng, seed, tier)
    case 'logic-groups':
      return groups(rng, seed, tier)
    case 'logic-order':
      return order(rng, seed, age, tier)
    case 'logic-mystery':
      return mystery(rng, seed, age, tier)
    default:
      throw new Error(`Nivel de lógica desconocido: ${stageId}`)
  }
}

/** Con `like` sale uno del mismo tipo de razonamiento, pero distinto. */
export function generateLogic(stageId: LogicStageId | string, seed: number, age: number, tier = 0, like?: LogicExercise): LogicExercise {
  let ex = once(stageId, seed, age, tier)
  for (let i = 1; like && i < 80 && (ex.variant !== like.variant || ex.solution === like.solution); i++) ex = once(stageId, seed + i * 7919, age, tier)
  return ex
}

/** Lo que hay que responder. */
export const answerOf = (ex: LogicExercise) => (ex.kind === 'order' ? ex.order.join('>') : ex.answerId)

/** Lo marcado en pantalla, como respuesta. Vacío si todavía falta algo. */
export function valueOf(ex: LogicExercise, sel: string[]): string {
  if (ex.kind === 'order') return sel.length === ex.order.length && sel.every(Boolean) ? sel.join('>') : ''
  if (ex.kind === 'mystery') {
    const left = ex.critters.filter((c) => !sel.includes(c.id))
    return left.length === 1 ? left[0].id : ''
  }
  return sel[0] ?? ''
}

/** Pista según el error: señala la parte que no se cumple, sin dar la respuesta. */
export function hintFor(ex: LogicExercise, value: string): LogicStep {
  if (ex.kind === 'grid' && value === 'shape') return { say: 'El color está bien. Mirá la columna: ¿qué forma tienen?', hi: ex.rows.map((_, r) => `${r}-${ex.gap[1]}`) }
  if (ex.kind === 'grid' && value === 'color') return { say: 'La forma está bien. Mirá la fila: ¿de qué color son?', hi: ex.cols.map((_, c) => `${ex.gap[0]}-${c}`) }
  if (ex.kind === 'order') {
    const at = value.split('>')
    const i = ex.clues.findIndex((c) => at.indexOf(c.first) > at.indexOf(c.second))
    if (i >= 0) return { say: `Revisemos esta pista. ${ex.clues[i].text}`, hi: [`clue${i}`] }
  }
  if (ex.kind === 'mystery') {
    const i = ex.clues.findIndex((c) => c.out.includes(value))
    if (i >= 0) return { say: `El que quedó no cumple esta pista. ${ex.clues[i].text}`, hi: [`clue${i}`, value] }
  }
  return { say: ex.hint }
}
