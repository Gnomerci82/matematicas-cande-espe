import { createRng } from '../../../core/exercise/rng'
import { en } from '../../../services/voice/language'
import { ANIMALS, COLOR_ES, COLORS, COUNT_WORDS, FOODS, GREETINGS, NUMBERS, PET_COLORS, PETS, REPLIES, THINGS, type Food } from './words'
import type { BuildExercise, Color, EnglishExercise, EnglishStageId, EnglishStep, PetId, Pic, PickExercise, Word } from './types'

type Rng = ReturnType<typeof createRng>

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
/** Evita signos dobles cuando una frase ya termina en "!", "?" o "…". */
const tidy = (s: string) => s.replace(/([!?…]\u2063?)\./g, '$1')
const cap = (s: string) => s.replace(/\p{L}/u, (c) => c.toUpperCase())

/** Qué tipos de ejercicio salen en cada dificultad. */
const VARIANTS: Record<EnglishStageId, [string[], string[], string[]]> = {
  'en-hello': [['listen', 'say'], ['listen', 'say', 'reply'], ['listen', 'say', 'reply', 'reply']],
  'en-colors': [['listen', 'say'], ['listen', 'say', 'thing'], ['listen', 'say', 'thing', 'thing']],
  'en-numbers': [['listen', 'say'], ['listen', 'say', 'next'], ['listen', 'say', 'next', 'next']],
  'en-animals': [['listen', 'say'], ['listen', 'say', 'clue'], ['listen', 'say', 'clue', 'clue']],
  'en-food': [['listen', 'say'], ['listen', 'say', 'like'], ['say', 'like', 'build', 'build']],
  'en-phrases': [['listen', 'say'], ['listen', 'say', 'build'], ['listen', 'say', 'build', 'build']],
}

interface Ctx {
  rng: Rng
  seed: number
  stageId: EnglishStageId
  variant: string
  tier: number
  /** Cuántas opciones se muestran. */
  n: number
}

const base = (c: Ctx, prompt: string) => ({ id: `${c.stageId}-${c.variant}-${c.seed}`, stageId: c.stageId, skillId: c.stageId, seed: c.seed, variant: c.variant, prompt: { text: prompt } })
const byLevel = <T>(c: Ctx, words: readonly T[]) => words.slice(0, c.tier === 0 ? 6 : c.tier === 1 ? 8 : words.length)
const optionsFor = (c: Ctx, target: Word, others: readonly Word[]) => shuffle(c.rng, [target, ...shuffle(c.rng, others.filter((o) => o.id !== target.id)).slice(0, c.n - 1)])

const repeat = (w: Word) => `${en(w.en)} quiere decir: ${w.es}. Decilo en voz alta: ${en(w.en)}.`

/** Escuchar en inglés y tocar el dibujo. */
function listen(c: Ctx, target: Word, options: Word[]): PickExercise {
  return {
    ...base(c, 'Escuchá y tocá el dibujo.'),
    prompt: { text: 'Escuchá y tocá el dibujo.', speech: `Escuchá. ${en(target.en)}. ¿Cuál es? ${en(target.en)}.` },
    kind: 'pick',
    show: 'pics',
    sound: target.en,
    options,
    answerId: target.id,
    steps: [{ say: `Escuchá otra vez: ${en(target.en)}.` }, { say: `${en(target.en)} quiere decir: ${target.es}.` }, { say: `Es este. ${en(target.en)}.`, hi: [target.id] }],
    success: repeat(target),
    solution: `${en(target.en)} es: ${target.es}`,
  }
}

/** Elegir la palabra en inglés. */
function say(c: Ctx, prompt: string, target: Word, options: Word[], extra: { pic?: Pic; sound?: string; first?: string; last?: string; solution?: string; speech?: string }): PickExercise {
  return {
    ...base(c, prompt),
    prompt: { text: prompt, speech: extra.speech },
    kind: 'pick',
    show: 'words',
    pic: extra.pic,
    sound: extra.sound,
    options,
    answerId: target.id,
    steps: [
      { say: extra.first ?? `Buscamos cómo se dice: ${target.es}. Escuchemos las palabras.` },
      ...options.map((o): EnglishStep => ({ say: en(o.en), hi: [o.id] })),
      { say: extra.last ?? `${cap(target.es)} se dice ${en(target.en)}.`, hi: [target.id] },
    ],
    success: repeat(target),
    solution: extra.solution ?? `${cap(target.es)} se dice ${en(target.en)}`,
  }
}

function build(c: Ctx, words: string[], es: string, pic: Pic, hint: string, steps: EnglishStep[]): BuildExercise {
  const order = words.map((_, i) => `w${i}`)
  const all = words.map((text, i) => ({ id: order[i], text }))
  let chips = shuffle(c.rng, all)
  // Que nunca aparezca ya ordenada.
  if (chips.every((x, i) => x.id === order[i])) chips = [...all.slice(1), all[0]]
  const phrase = words.join(' ')
  return {
    ...base(c, `Armá la frase: ${es}.`),
    kind: 'build',
    pic,
    chips,
    order,
    hint,
    steps: [...steps, { say: `Queda así: ${en(phrase)}.`, hi: order }],
    success: `${en(phrase)}: ${es}. Decilo en voz alta: ${en(phrase)}.`,
    solution: `${cap(es)}: ${en(phrase)}`,
  }
}

function hello(c: Ctx): EnglishExercise {
  if (c.variant === 'reply') {
    const r = c.rng.pick(REPLIES)
    const toWord = (x: (typeof REPLIES)[number]): Word => ({ id: x.id, en: x.answer, es: x.answerEs, pic: { kind: 'emoji', emoji: '💬', label: x.answerEs } })
    const options = optionsFor(c, toWord(r), REPLIES.filter((o) => !r.avoid.includes(o.id)).map(toWord))
    return say(c, `Te dicen: ${en(r.says)} ¿Qué contestás?`, toWord(r), options, {
      sound: r.says,
      first: `${en(r.says)} quiere decir: ${r.means} Escuchemos las respuestas.`,
      last: `Contestamos ${en(r.answer)}: ${r.answerEs}.`,
      solution: `${en(r.says)} Contestamos: ${en(r.answer)}`,
    })
  }
  const target = c.rng.pick(byLevel(c, GREETINGS))
  const others = byLevel(c, GREETINGS).filter((o) => !target.clash?.includes(o.id))
  const options = optionsFor(c, target, c.variant === 'listen' ? byLevel(c, GREETINGS) : others)
  if (c.variant === 'listen') return listen(c, target, options)
  return say(c, target.when.includes('¿') ? target.when : `${target.when} ¿Qué decís?`, target, options, { pic: { kind: 'emoji', emoji: (target.pic as { emoji: string }).emoji } })
}

function vocabulary(c: Ctx, words: Word[], ask: string): EnglishExercise {
  const pool = byLevel(c, words)
  const target = c.rng.pick(pool)
  const options = optionsFor(c, target, pool)
  return c.variant === 'listen' ? listen(c, target, options) : say(c, ask, target, options, { pic: target.pic })
}

function colors(c: Ctx): EnglishExercise {
  if (c.variant !== 'thing') return vocabulary(c, COLORS, '¿Cómo se dice este color en inglés?')
  const t = c.rng.pick(THINGS)
  const target = COLORS.find((w) => w.id === t.color)!
  return say(c, `${en('What color is it?')} ¿De qué color es ${t.es}?`, target, optionsFor(c, target, COLORS), {
    pic: { kind: 'emoji', emoji: t.emoji },
    first: `${en('What color is it?')} quiere decir: ¿de qué color es? Busquemos: ${target.es}.`,
    solution: `Color de ${t.es}: ${en(target.en)}`,
  })
}

function numbers(c: Ctx): EnglishExercise {
  const pool = c.tier === 0 ? NUMBERS.slice(0, 5) : NUMBERS
  if (c.variant !== 'next') {
    const target = c.rng.pick(pool)
    const options = optionsFor(c, target, pool)
    return c.variant === 'listen' ? listen(c, target, options) : say(c, '¿Cuántos hay? Decilo en inglés.', target, options, { pic: target.pic })
  }
  const at = c.rng.int(2, 9)
  const target = NUMBERS[at]
  const count = NUMBERS.slice(at - 2, at).map((w) => w.en).join(', ')
  return say(c, `Contamos: ${en(`${count}…`)} ¿Qué sigue?`, target, optionsFor(c, target, NUMBERS.filter((w) => !count.split(', ').includes(w.en))), {
    sound: `${count}…`,
    first: `Contemos en castellano: ${NUMBERS.slice(at - 2, at + 1).map((w) => w.es).join(', ')}. Ahora busquemos ${target.es} en inglés.`,
    solution: `${en(`${count}…`)} sigue ${en(target.en)}`,
  })
}

function animals(c: Ctx): EnglishExercise {
  if (c.variant !== 'clue') return vocabulary(c, ANIMALS, '¿Cómo se dice este animal en inglés?')
  const target = c.rng.pick(ANIMALS)
  return say(c, `${target.clue} ¿Quién es, en inglés?`, target, optionsFor(c, target, ANIMALS), {
    first: `${target.clue} ¡Es ${target.es}! Escuchemos las palabras.`,
    solution: `${target.clue} Es ${en(target.en)}`,
  })
}

const likeWords = (food: Food, like: boolean) => ['I', ...(like ? [] : ["don't"]), 'like', food.many]
const likeEs = (food: Food, like: boolean) => `${like ? '' : 'no '}me gusta${food.plural ? 'n' : ''} ${food.manyEs}`

function food(c: Ctx): EnglishExercise {
  if (c.variant === 'like') {
    const [one, two] = shuffle(c.rng, byLevel(c, FOODS))
    const yes = c.rng.next() < 0.5
    const w = (x: Food, like: boolean): Word => ({ id: `${x.id}-${like}`, en: likeWords(x, like).join(' '), es: likeEs(x, like), pic: { kind: 'like', emoji: x.emoji, like } })
    // Las otras cambian la comida o el gusto: hay que escuchar toda la frase.
    const options = shuffle(c.rng, [w(one, yes), w(one, !yes), w(two, yes), w(two, !yes)].slice(0, c.n))
    return listen(c, options.find((o) => o.id === `${one.id}-${yes}`)!, options)
  }
  if (c.variant === 'build') {
    const x = c.rng.pick(FOODS)
    const like = c.rng.next() < 0.5
    return build(c, likeWords(x, like), likeEs(x, like), { kind: 'like', emoji: x.emoji, like }, like ? `Empezamos por quién: ${en('I')}. Después, ${en('like')}.` : `Empezamos con ${en('I')}. Y ${en("don't")} va antes de ${en('like')}.`, [
      { say: `Primero, quién: ${en('I')} quiere decir yo.`, hi: ['w0'] },
      ...(like ? [] : [{ say: `Como no le gusta, sigue ${en("don't")}.`, hi: ['w1'] }]),
      { say: `Después ${en('like')}, que es gustar, y al final la comida: ${en(x.many)}.`, hi: like ? ['w1', 'w2'] : ['w2', 'w3'] },
    ])
  }
  return vocabulary(c, FOODS, '¿Cómo se dice esta comida en inglés?')
}

interface Pets {
  pet: PetId
  color: Color
  count: number
}
const petWords = (p: Pets) => [COUNT_WORDS[p.count][0], p.color, p.count > 1 ? `${p.pet}s` : p.pet]
const petEs = (p: Pets) => `${COUNT_WORDS[p.count][1]} ${PETS[p.pet][p.count > 1 ? 1 : 0]} ${COLOR_ES[p.color][p.count > 1 ? 1 : 0]}`

function phrases(c: Ctx): EnglishExercise {
  const [pet, otherPet] = shuffle(c.rng, Object.keys(PETS) as PetId[])
  const [color, otherColor] = shuffle(c.rng, PET_COLORS)
  const count = c.tier === 0 ? 1 : c.rng.int(1, 3)
  const target: Pets = { pet, color, count }
  if (c.variant === 'build') {
    const words = petWords(target)
    return build(c, words, petEs(target), { kind: 'pets', ...target }, 'En inglés, el color va antes que el animal. Y lo primero es cuántos hay.', [
      { say: `Primero, cuántos hay: ${en(words[0])}.`, hi: ['w0'] },
      { say: `Después el color: ${en(words[1])}. En inglés va antes que el animal.`, hi: ['w1'] },
      { say: `Al final, el animal: ${en(words[2])}.`, hi: ['w2'] },
    ])
  }
  const w = (p: Pets): Word => ({ id: petWords(p).join('-'), en: petWords(p).join(' '), es: petEs(p), pic: { kind: 'pets', ...p } })
  const otherCount = count === 1 ? 2 : 1
  const wrong = [{ pet, color: otherColor, count }, { pet: otherPet, color, count }, c.tier === 0 ? { pet: otherPet, color: otherColor, count } : { pet, color, count: otherCount }]
  const options = optionsFor(c, w(target), wrong.map(w))
  return c.variant === 'listen' ? listen(c, w(target), options) : say(c, '¿Qué ves? Elegí la frase.', w(target), options, { pic: { kind: 'pets', ...target }, first: `Vemos ${petEs(target)}. Escuchemos las frases.` })
}

const MAKERS: Record<EnglishStageId, (c: Ctx) => EnglishExercise> = { 'en-hello': hello, 'en-colors': colors, 'en-numbers': numbers, 'en-animals': animals, 'en-food': food, 'en-phrases': phrases }

/** Genera un ejercicio. Con `after` (uno resuelto con ayuda) sale otro del mismo tipo, con otra respuesta. */
export function generateEnglish(stage: string, seed: number, age: number, tier: number, after?: EnglishExercise): EnglishExercise {
  const stageId = stage as EnglishStageId
  const t = Math.min(2, Math.max(0, tier))
  const make = (s: number) => {
    const rng = createRng(s)
    const variant = after?.variant ?? rng.pick(VARIANTS[stageId][t])
    const made = MAKERS[stageId]({ rng, seed: s, stageId, variant, tier: t, n: t >= 1 && age >= 7 ? 4 : 3 })
    return {
      ...made,
      prompt: { text: tidy(made.prompt.text), speech: made.prompt.speech && tidy(made.prompt.speech) },
      steps: made.steps.map((x) => ({ ...x, say: tidy(x.say) })),
      success: tidy(made.success),
      solution: tidy(made.solution),
    }
  }
  let ex = make(seed)
  for (let i = 1; after && ex.solution === after.solution && i < 50; i++) ex = make(seed + i * 7919)
  return ex
}

export const answerOf = (ex: EnglishExercise) => (ex.kind === 'pick' ? ex.answerId : ex.order.join('>'))

/** Respuesta marcada, o '' si todavía falta algo. */
export function valueOf(ex: EnglishExercise, sel: string[]) {
  if (ex.kind === 'pick') return sel[0] ?? ''
  return sel.length === ex.order.length ? sel.join('>') : ''
}

/** Pista después del primer error: cuenta qué era lo elegido, sin dar la respuesta. */
export function hintFor(ex: EnglishExercise, value: string): EnglishStep {
  if (ex.kind === 'build') return { say: ex.hint, hi: value.split('>').filter((id, i) => id !== ex.order[i]) }
  const picked = ex.options.find((o) => o.id === value)!
  const target = ex.options.find((o) => o.id === ex.answerId)!
  const was = `${en(picked.en)} quiere decir: ${picked.es}.`
  return { say: tidy(ex.show === 'pics' ? `${was} Escuchá otra vez: ${en(target.en)}.` : `${was} Probá con otra.`) }
}
