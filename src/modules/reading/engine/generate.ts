import { createRng } from '../../../core/exercise/rng'
import { CLUES, GAPS, STORIES, TO_ORDER, type TextQuestion } from './texts'
import type { BuildExercise, ChoiceExercise, Option, Pic, Place, ReadingExercise, ReadingStageId, ReadingStep, Stimulus } from './types'
import { clash, firstSound, LETTER_NAME, plain, RHYMES, startOf, WORDS, wordOf, type Word } from './words'

type Rng = ReturnType<typeof createRng>

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
const one = (emoji: string): Pic => ({ kind: 'one', emoji })
const picture = (w: Word): Stimulus => ({ kind: 'picture', pic: one(w.emoji), name: w.text, syllables: w.syllables })
const wordOption = (w: Word, why?: string): Option => ({ id: w.text, pic: one(w.emoji), say: cap(w.text), why })
/** Al principio se lee en mayúsculas, como en primer grado; después en minúsculas. */
const inCase = (t: string, tier: number) => (tier === 0 ? t.toUpperCase() : t)

/** Elige `n` palabras que no se confundan entre sí ni con la respuesta. */
function others(rng: Rng, answer: Word[], n: number, ok: (w: Word) => boolean): Word[] {
  const out: Word[] = []
  for (const w of shuffle(rng, WORDS)) {
    if (out.length === n) break
    if ([...answer, ...out].some((o) => o.text === w.text || clash(o.text, w.text)) || !ok(w)) continue
    out.push(w)
  }
  return out
}

const base = (stageId: ReadingStageId, variant: string, seed: number) => ({ id: `${stageId}-${variant}-${seed}`, stageId, skillId: `${stageId}-${variant}`, seed, variant })

/* ---------- 1. Los sonidos ---------- */

const NUMBERS = ['cero', 'uno', 'dos', 'tres', 'cuatro']

function sounds(rng: Rng, seed: number, tier: number): ChoiceExercise {
  const variant = rng.pick([['inicio', 'golpes'], ['inicio', 'golpes', 'rima'], ['inicio', 'rima', 'letra']][tier])
  const b = { ...base('read-sounds', variant, seed), kind: 'choice' as const }
  const wrong = tier === 2 ? 3 : 2

  if (variant === 'golpes') {
    const w = rng.pick(WORDS)
    const n = w.syllables.length
    return {
      ...b,
      prompt: { text: '¿Cuántos golpecitos tiene?', speech: `${cap(w.text)}. ¿Cuántos golpecitos tiene ${w.text}?` },
      stimulus: picture(w),
      options: [1, 2, 3, 4].map((k) => ({ id: String(k), text: String(k), say: cap(NUMBERS[k]) })),
      answerId: String(n),
      solution: `${w.syllables.join('-')}: ${n}`,
      hint: `Decí ${w.text} despacito y aplaudí en cada pedacito.`,
      success: `${cap(w.text)} tiene ${n === 1 ? 'un golpecito' : `${NUMBERS[n]} golpecitos`}.`,
      steps: [
        { say: 'Aplaudamos cada pedacito.' },
        ...w.syllables.map((s, i): ReadingStep => ({ say: s, hi: [`syl${i}`] })),
        { say: n === 1 ? 'Es un solo golpecito.' : `Son ${NUMBERS[n]} golpecitos.`, hi: [String(n)] },
      ],
    }
  }

  if (variant === 'letra') {
    const w = rng.pick(WORDS.filter((x) => plain(x.text)[0] in LETTER_NAME && !/^(h|ll)/.test(x.text)))
    const letter = plain(w.text)[0]
    const used = [firstSound(w.text)]
    const letters = [letter]
    for (const x of shuffle(rng, WORDS)) {
      const l = plain(x.text)[0]
      if (letters.length === 4) break
      // La ce puede sonar como la ese: no van juntas.
      if (!(l in LETTER_NAME) || /^ll/.test(x.text) || letters.includes(l) || used.includes(firstSound(x.text)) || (l + letters.join('')).match(/c.*[szq]|[szq].*c/)) continue
      letters.push(l)
      used.push(firstSound(x.text))
    }
    return {
      ...b,
      prompt: { text: '¿Con qué letra empieza?', speech: `${cap(w.text)}. ¿Con qué letra empieza ${w.text}?` },
      stimulus: picture(w),
      options: shuffle(rng, letters).map((l) => ({ id: l, text: l.toUpperCase(), say: cap(LETTER_NAME[l]) })),
      answerId: letter,
      solution: `${w.text}: empieza con ${letter.toUpperCase()}`,
      hint: `Decí ${w.text} despacito. ¿Qué suena primero?`,
      success: `${cap(w.text)} empieza con ${LETTER_NAME[letter]}.`,
      steps: [
        { say: `Digamos la palabra despacito: ${w.syllables.join(', ')}.`, hi: ['stim'] },
        { say: `El primer pedacito es: ${w.syllables[0]}.`, hi: ['syl0'] },
        { say: `Empieza con ${LETTER_NAME[letter]}.`, hi: [letter] },
      ],
    }
  }

  const rhyme = variant === 'rima'
  let target: Word, answer: Word, end: (w: Word) => string, bad: Word[]
  if (rhyme) {
    const [ending, family] = rng.pick(Object.entries(RHYMES))
    ;[target, answer] = shuffle(rng, family).map(wordOf)
    end = (w) => (family.includes(w.text) ? ending : (Object.entries(RHYMES).find(([, f]) => f.includes(w.text))?.[0] ?? w.text.slice(-3)))
    const last = (w: Word) => plain(w.text).slice(-2)
    bad = others(rng, [target, answer], wrong, (w) => last(w) !== last(target))
  } else {
    const pool = WORDS.filter((w) => !/^h/.test(w.text))
    const mates = (w: Word) => pool.filter((x) => x.text !== w.text && startOf(x.text) === startOf(w.text) && !clash(x.text, w.text))
    target = rng.pick(pool.filter((w) => mates(w).length))
    answer = rng.pick(mates(target))
    end = (w) => startOf(w.text)
    bad = others(rng, [target, answer], wrong, (w) => !/^h/.test(w.text) && firstSound(w.text) !== firstSound(target.text))
  }
  const does = rhyme ? 'termina en' : 'empieza con'
  const fact = (w: Word) => `${cap(w.text)} ${does} ${end(w)}.`
  return {
    ...b,
    prompt: {
      text: rhyme ? `¿Cuál rima con “${target.text}”?` : `¿Cuál empieza como “${target.text}”?`,
      speech: rhyme ? `¿Cuál termina igual que ${target.text}? Tocá los dibujos para escucharlos.` : `¿Cuál empieza igual que ${target.text}? Tocá los dibujos para escucharlos.`,
    },
    stimulus: picture(target),
    options: shuffle(rng, [wordOption(answer), ...bad.map((w) => wordOption(w, fact(w)))]),
    answerId: answer.text,
    solution: `${target.text} y ${answer.text}`,
    hint: fact(target),
    hintAt: ['stim'],
    success: `${cap(target.text)} y ${answer.text}: ${rhyme ? `las dos terminan en ${end(target)}` : `las dos empiezan con ${end(target)}`}.`,
    steps: [{ say: fact(target), hi: ['stim'] }, ...bad.slice(0, 2).map((w): ReadingStep => ({ say: fact(w), hi: [w.text] })), { say: `${fact(answer).slice(0, -1)}, igual que ${target.text}.`, hi: [answer.text] }],
  }
}

/* ---------- 2. Armamos palabras ---------- */

function syllables(rng: Rng, seed: number, age: number, tier: number): BuildExercise {
  const size = [[2], [3], [3, 4]][tier]
  const w = rng.pick(WORDS.filter((x) => size.includes(x.syllables.length)))
  const extra = tier === 0 ? 0 : tier === 2 && age >= 7 ? 2 : 1
  const spare = shuffle(rng, [...new Set(WORDS.flatMap((x) => x.syllables))].filter((s) => !w.syllables.includes(s) && s.length <= 3 && !w.syllables.some((o) => plain(o) === plain(s)))).slice(0, extra)
  const answer = w.syllables.map((s) => inCase(s, tier))
  const texts = [...answer, ...spare.map((s) => inCase(s, tier))]
  let tiles = texts.map((text, i) => ({ id: `t${i}`, text }))
  // Que nunca aparezca ya armada.
  do tiles = shuffle(rng, tiles)
  while (tiles.map((t) => t.text).join('').startsWith(answer.join('')))
  const ids = answer.map((_, i) => `t${i}`)
  return {
    ...base('read-syllables', `${w.syllables.length}`, seed),
    kind: 'build',
    prompt: { text: 'Armá la palabra con los pedacitos.', speech: `Armá la palabra ${w.text} con los pedacitos.` },
    stimulus: picture(w),
    tiles,
    answer,
    solution: w.syllables.join('-'),
    hint: `Decí ${w.text} despacito. ¿Qué pedacito suena primero?`,
    success: `¡Dice ${w.text}!`,
    steps: [
      { say: `Digamos ${w.text} despacito.`, hi: ['stim'], sel: answer.map(() => '') },
      ...w.syllables.map((s, i): ReadingStep => ({ say: s, sel: ids.map((id, k) => (k <= i ? id : '')) })),
      { say: `Los pedacitos juntos dicen ${w.text}.`, sel: ids },
    ],
  }
}

/* ---------- 3. Palabras y dibujos ---------- */

function words(rng: Rng, seed: number, tier: number): ChoiceExercise {
  const variant = rng.pick(['dibujo', 'palabra'])
  const w = rng.pick(WORDS.filter((x) => (tier === 0 ? x.syllables.length <= 2 : tier === 1 ? x.syllables.length <= 3 : x.syllables.length >= 2)))
  const near = (x: Word) => plain(x.text)[0] === plain(w.text)[0] || plain(x.text).slice(-2) === plain(w.text).slice(-2)
  const n = tier === 2 ? 3 : 2
  // Cada vez más parecidas, para que haya que leer la palabra entera.
  const alike = tier === 0 ? [] : others(rng, [w], tier === 1 ? 1 : 3, near)
  const bad = [...alike, ...others(rng, [w, ...alike], n - alike.length, (x) => tier > 0 || !near(x))]
  const b = { ...base('read-words', variant, seed), kind: 'choice' as const, answerId: w.text, solution: `${w.text} ${w.emoji}` }
  if (variant === 'dibujo')
    return {
      ...b,
      prompt: { text: 'Leé la palabra y tocá su dibujo.' },
      stimulus: { kind: 'word', syllables: w.syllables.map((s) => inCase(s, tier)) },
      options: shuffle(rng, [wordOption(w), ...bad.map((x) => wordOption(x, `Ese dibujo es ${x.text}.`))]),
      hint: 'Leé la palabra de a pedacitos, hasta el final.',
      hintAt: ['stim'],
      success: `Dice ${w.text}.`,
      steps: [{ say: 'Leamos juntas, de a pedacitos.', hi: ['stim'] }, ...w.syllables.map((s, i): ReadingStep => ({ say: s, hi: [`syl${i}`] })), { say: `Dice ${w.text}.`, hi: [w.text] }],
    }
  return {
    ...b,
    prompt: { text: '¿Dónde dice el nombre del dibujo?', speech: `Buscá dónde dice ${w.text}.` },
    stimulus: picture(w),
    options: shuffle(rng, [w, ...bad]).map((x) => ({ id: x.text, text: inCase(x.text, tier), why: x === w ? undefined : `Ahí dice ${x.text}.` })),
    hint: 'Mirá cómo empieza y también cómo termina.',
    success: `Ahí dice ${w.text}.`,
    steps: [
      { say: `Buscamos ${w.text}. Empieza con ${startOf(w.text)}.`, hi: ['syl0'] },
      ...bad.slice(0, 2).map((x): ReadingStep => ({ say: `Acá dice ${x.text}.`, hi: [x.text] })),
      { say: `Acá dice ${w.text}.`, hi: [w.text] },
    ],
  }
}

/* ---------- 4. Leo la frase ---------- */

const WHO: [string, string][] = [['El perro', '🐶'], ['El gato', '🐱'], ['La vaca', '🐮'], ['El conejo', '🐰'], ['La rana', '🐸'], ['El oso', '🐻'], ['El mono', '🐵'], ['El león', '🦁']]
const THINGS: [string, string][] = [['una pelota', '⚽'], ['un globo', '🎈'], ['una flor', '🌼'], ['un libro', '📕'], ['una manzana', '🍎'], ['un helado', '🍦'], ['una guitarra', '🎸'], ['un paraguas', '☂️']]
const PLACES: [Place, string][] = [['arriba', 'arriba de la caja'], ['abajo', 'abajo de la caja'], ['al-lado', 'al lado de la caja'], ['adentro', 'adentro de la caja']]

function sentences(rng: Rng, seed: number, tier: number): ReadingExercise {
  const variant = rng.pick([['tiene', 'lugar'], ['tiene', 'lugar', 'falta'], ['no-tiene', 'lugar', 'falta', 'orden']][tier])
  const b = base('read-sentences', variant, seed)

  if (variant === 'orden') {
    const text = rng.pick(TO_ORDER)
    const answer = text.split(' ')
    let tiles = answer.map((t, i) => ({ id: `t${i}`, text: t }))
    do tiles = shuffle(rng, tiles)
    while (tiles.every((t, i) => t.text === answer[i]))
    const ids = answer.map((_, i) => `t${i}`)
    return {
      ...b,
      kind: 'build',
      prompt: { text: 'Ordená las palabras para armar la frase.' },
      stimulus: { kind: 'sentence', text: '' },
      tiles,
      answer,
      solution: text,
      hint: 'La frase empieza con mayúscula y termina con un punto.',
      success: text,
      steps: [
        { say: 'La que tiene mayúscula va primero.', sel: ids.map((id, k) => (k ? '' : id)) },
        { say: 'La que tiene el punto va al final.', sel: ids.map((id, k) => (k && k < ids.length - 1 ? '' : id)) },
        { say: 'Ahora probamos las del medio hasta que se entienda.', sel: ids },
        { say: text, sel: ids },
      ],
    }
  }

  if (variant === 'falta') {
    const [text, opts] = rng.pick(GAPS)
    const full = text.replace('___', opts[0])
    return {
      ...b,
      kind: 'choice',
      prompt: { text: 'Leé la frase. ¿Qué palabra falta?' },
      stimulus: { kind: 'sentence', text },
      options: shuffle(rng, opts).map((o) => ({ id: o, text: o, why: o === opts[0] ? undefined : `Ahí dice ${o}. Probá cómo queda en la frase.` })),
      answerId: opts[0],
      solution: full,
      hint: '¿Tiene sentido?',
      hintAt: ['stim'],
      success: full,
      steps: [{ say: `Leamos juntas. ${text.replace(/ ?___\.?/, '')}…`, hi: ['stim'] }, { say: '¿Qué palabra tiene sentido ahí?', hi: ['stim'] }, { say: full, hi: [opts[0]] }],
    }
  }

  const people = shuffle(rng, WHO)
  const [who, face] = people[0]
  let text: string
  let options: Option[]
  if (variant === 'lugar') {
    const places = shuffle(rng, PLACES)
    text = `${who} está ${places[0][1]}.`
    options = places.slice(0, tier === 0 ? 3 : 4).map(([place, name], i) => ({ id: `o${i}`, pic: { kind: 'box', who: face, place }, why: i ? `Ahí está ${name}.` : undefined }))
  } else {
    const [a, c] = shuffle(rng, THINGS)
    const has = (p: [string, string], t: [string, string], i: number): Option => ({ id: `o${i}`, pic: { kind: 'has', who: p[1], thing: t[1] }, why: i ? `Ahí, ${p[0].toLowerCase()} tiene ${t[0]}.` : undefined })
    if (variant === 'no-tiene') {
      text = `${who} no tiene ${a[0]}.`
      options = [has(people[0], c, 0), has(people[0], a, 1), has(people[1], c, 2)]
    } else {
      text = `${who} tiene ${a[0]}.`
      options = [has(people[0], a, 0), has(people[0], c, 1), has(people[1], a, 2), ...(tier ? [has(people[1], c, 3)] : [])]
    }
  }
  return {
    ...b,
    kind: 'choice',
    prompt: { text: variant === 'no-tiene' ? 'Leé la frase con cuidado y tocá el dibujo que muestra eso.' : 'Leé la frase y tocá el dibujo que muestra eso.' },
    stimulus: { kind: 'sentence', text },
    options: shuffle(rng, options),
    answerId: 'o0',
    solution: text,
    hint: 'Leé la frase otra vez, hasta el punto.',
    hintAt: ['stim'],
    success: text,
    steps: [
      { say: `Leamos juntas. ${text}`, hi: ['stim'] },
      { say: variant === 'lugar' ? '¿En qué lugar está?' : variant === 'no-tiene' ? 'Dice no. Entonces buscamos a quien tiene otra cosa.' : 'Miramos quién es, y qué tiene.', hi: ['stim'] },
      { say: `Es este. ${text}`, hi: ['o0'] },
    ],
  }
}

/* ---------- 5 y 6. Cuentos y pistas ---------- */

function ask(rng: Rng, stageId: ReadingStageId, seed: number, t: { title: string; emoji: string; lines: string[] }, q: TextQuestion): ChoiceExercise {
  const deduce = !!q.why
  const answer = q.options[0]
  return {
    ...base(stageId, q.type, seed),
    kind: 'choice',
    prompt: { text: q.q, speech: `Leé el texto, sin apuro. ${q.q}` },
    stimulus: { kind: 'story', title: t.title, emoji: t.emoji, lines: t.lines },
    options: shuffle(rng, q.options.map((text, i) => ({ id: `o${i}`, text, say: `${text}.` }))),
    answerId: 'o0',
    solution: `${t.title}: ${q.q} ${answer}`,
    hint: deduce ? 'Mirá esta pista. ¿Qué nos cuenta?' : 'Volvé a leer este renglón.',
    hintAt: [`line${q.line}`],
    success: q.why ?? `${answer}. Lo dice el cuento.`,
    steps: [
      { say: q.q, hi: ['stim'] },
      { say: deduce ? 'No está escrito, pero hay una pista.' : 'Busquemos dónde lo dice.', hi: [`line${q.line}`] },
      { say: t.lines[q.line], hi: [`line${q.line}`] },
      { say: q.why ?? `Entonces la respuesta es: ${answer}.`, hi: ['o0'] },
    ],
  }
}

/** Los textos están ordenados del más fácil al más difícil: cada dificultad usa una parte. */
function slice<T>(items: T[], tier: number): T[] {
  const third = items.length / 3
  return items.slice(Math.floor(tier === 2 ? third : 0), Math.ceil(tier === 0 ? third : tier === 1 ? third * 2 : items.length))
}

function once(stageId: string, seed: number, age: number, tier: number): ReadingExercise {
  const rng = createRng(seed)
  switch (stageId as ReadingStageId) {
    case 'read-sounds':
      return sounds(rng, seed, tier)
    case 'read-syllables':
      return syllables(rng, seed, age, tier)
    case 'read-words':
      return words(rng, seed, tier)
    case 'read-sentences':
      return sentences(rng, seed, tier)
    case 'read-stories': {
      const s = rng.pick(slice(STORIES, tier))
      return ask(rng, 'read-stories', seed, s, rng.pick(s.questions))
    }
    case 'read-clues': {
      const k = rng.pick(slice(CLUES, tier))
      return ask(rng, 'read-clues', seed, k, k)
    }
    default:
      throw new Error(`Nivel de lectura desconocido: ${stageId}`)
  }
}

/** Con `like` sale uno del mismo tipo, pero distinto. */
export function generateReading(stageId: string, seed: number, age: number, tier = 0, like?: ReadingExercise): ReadingExercise {
  let ex = once(stageId, seed, age, tier)
  // Si en esta dificultad no hay otro del mismo tipo, se busca en la siguiente.
  for (let i = 1; like && i < 200 && (ex.variant !== like.variant || ex.solution === like.solution); i++) ex = once(stageId, seed + i * 7919, age, i < 80 ? tier : Math.min(2, tier + 1))
  return ex
}

export const emptySel = (ex: ReadingExercise): string[] => (ex.kind === 'build' ? ex.answer.map(() => '') : [])

/** Si ya hay una respuesta completa para confirmar. */
export const isReady = (ex: ReadingExercise, sel: string[]) => (ex.kind === 'build' ? sel.length === ex.answer.length && sel.every(Boolean) : !!sel[0])

const textOf = (ex: BuildExercise, id: string) => ex.tiles.find((t) => t.id === id)?.text

/** En las de armar se comparan los textos: dos pedacitos iguales valen lo mismo. */
export const isRight = (ex: ReadingExercise, sel: string[]) => (ex.kind === 'build' ? ex.answer.every((t, i) => t === textOf(ex, sel[i])) : sel[0] === ex.answerId)

/** Qué tocar ahora, para la manito del ejercicio guiado. */
export function nextTap(ex: ReadingExercise, sel: string[]): string | undefined {
  if (isReady(ex, sel)) return isRight(ex, sel) ? 'ready' : undefined
  if (ex.kind === 'choice') return ex.answerId
  return ex.tiles.find((t) => !sel.includes(t.id) && t.text === ex.answer[sel.indexOf('')])?.id
}

/** Pista según el error, sin dar la respuesta. */
export function hintFor(ex: ReadingExercise, sel: string[]): ReadingStep {
  if (ex.kind === 'build') {
    const good = ex.answer.findIndex((t, i) => t !== textOf(ex, sel[i]))
    // Lo que ya está bien al principio queda puesto.
    return { say: good > 0 ? 'El principio está muy bien. Miremos cómo sigue.' : ex.hint, sel: sel.map((id, i) => (i < good ? id : '')) }
  }
  const why = ex.options.find((o) => o.id === sel[0])?.why
  return { say: why ? `${why} ${ex.hint}` : ex.hint, hi: ex.hintAt }
}
