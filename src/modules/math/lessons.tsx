import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LessonDefinition as Lesson } from '../../core/subjects/types'
import { AnimatedBlock, Cube, Rod, type Owner } from './manipulatives/Blocks'
import { Basket, CountBadge, Plate, Thing } from './manipulatives/Things'

/* ---------- piezas de dibujo comunes ---------- */

const EQUATION_COLORS = ['#d08a64', '#2f5d46', '#5f9ba8', '#2f5d46', '#3a7d5c']
/** Sumas repetidas: todos los grupos del mismo color. */
const REPEATED_COLORS = ['#5f9ba8', '#2f5d46']

function Equation({ parts, colors = EQUATION_COLORS }: { parts: (string | number)[]; colors?: string[] }) {
  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-6xl font-black">
      {parts.map((p, i) => (
        <span key={i} className="mx-2" style={{ color: colors[i % colors.length] }}>
          {p}
        </span>
      ))}
    </motion.div>
  )
}

function Badge({ n }: { n: number | string }) {
  return (
    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-forest px-1 text-sm font-black text-white">
      {n}
    </motion.span>
  )
}

function Box({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-wrap content-start justify-center gap-3 rounded-[2rem] p-5 ${className}`}>{children}</div>
}

/* ---------- 1. Sumas con dibujos ---------- */

function AddSmallScene({ step }: { step: number }) {
  const a = Array.from({ length: 3 }, (_, i) => `a${i}`)
  const b = Array.from({ length: 2 }, (_, i) => `b${i}`)
  const joined = step >= 2
  const cube = (id: string, owner: Owner, idx: number) => (
    <motion.div key={id} layoutId={`ls-${id}`} className="relative" transition={{ type: 'spring', stiffness: 180, damping: 20 }}>
      <Cube owner={owner} size={64} />
      {step >= 3 && <Badge n={idx + 1} />}
    </motion.div>
  )
  return (
    <LayoutGroup id="lesson-add-small">
      <div className="flex flex-col items-center gap-8">
        {joined ? (
          <Box className="border-4 border-[#e7d3ab] bg-[#fbf3e0]">
            {a.map((id, i) => cube(id, 0, i))}
            {b.map((id, i) => cube(id, 1, 3 + i))}
          </Box>
        ) : (
          <div className="flex items-center gap-8">
            <Box className="bg-[#fbe6d8]">{a.map((id, i) => cube(id, 0, i))}</Box>
            {step >= 1 && (
              <>
                <span className="text-6xl font-black text-ink">+</span>
                <Box className="bg-[#ddeef1]">{b.map((id, i) => cube(id, 1, 3 + i))}</Box>
              </>
            )}
          </div>
        )}
        {step >= 4 && <Equation parts={[3, '+', 2, '=', 5]} />}
      </div>
    </LayoutGroup>
  )
}

/* ---------- 2. Armamos el 10 ---------- */

function MakeTenScene({ step }: { step: number }) {
  const given = step >= 1 ? 6 : 0
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="grid grid-cols-5 gap-3 rounded-[2rem] border-4 border-[#e7d3ab] bg-[#fbf3e0] p-5">
        {Array.from({ length: 10 }, (_, i) => {
          const isGiven = i < given
          const helper = !isGiven && step >= 3
          const counted = !isGiven && step === 2
          return (
            <div key={i} className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-[#e1cfa8] bg-paper">
              {(isGiven || helper) && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: (isGiven ? i : i - 6) * 0.08 }}>
                  <Cube owner={isGiven ? 0 : 'helper'} size={64} />
                </motion.div>
              )}
              {counted && <Badge n={i - 5} />}
            </div>
          )
        })}
      </div>
      {step >= 3 && <Equation parts={[6, '+', 4, '=', 10]} />}
    </div>
  )
}

/* ---------- 3. Decenas y unidades ---------- */

function PlaceValueScene({ step }: { step: number }) {
  if (step <= 2) {
    return (
      <LayoutGroup id="lesson-pv">
        <div className="flex flex-col items-center gap-6">
          {step === 0 && (
            <motion.div layoutId="pv-c0" className="relative">
              <Cube owner={0} size={80} />
              <Badge n="1" />
            </motion.div>
          )}
          {step === 1 && (
            <div className="flex gap-2">
              {Array.from({ length: 10 }, (_, i) => (
                <motion.div key={i} layoutId={i === 0 ? 'pv-c0' : undefined} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="relative">
                  <Cube owner={0} size={52} />
                  <Badge n={i + 1} />
                </motion.div>
              ))}
            </div>
          )}
          {step === 2 && (
            <motion.div layoutId="pv-c0" className="relative" initial={{ rotate: -90 }} animate={{ rotate: 0 }} transition={{ duration: 0.6 }}>
              <Rod owner={0} height={260} />
              <Badge n="10" />
            </motion.div>
          )}
        </div>
      </LayoutGroup>
    )
  }
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-7xl font-black text-ink">
        <span className={step >= 4 ? 'rounded-xl bg-[#fbe6d8] px-2' : ''}>3</span>
        <span className={step >= 4 ? 'ml-1 rounded-xl bg-[#ddeef1] px-2' : ''}>4</span>
      </div>
      <div className="grid grid-cols-2 gap-6">
        {(['tens', 'units'] as const).map((p) => (
          <div key={p} className={`flex min-w-[260px] flex-col rounded-3xl p-4 ${p === 'tens' ? 'bg-[#fbe6d8]' : 'bg-[#ddeef1]'}`}>
            <span className="mb-2 text-2xl font-black text-ink">{p === 'tens' ? 'Decenas (D)' : 'Unidades (U)'}</span>
            <div className="flex min-h-[170px] flex-wrap content-start gap-2">
              {Array.from({ length: p === 'tens' ? 3 : 4 }, (_, i) => (
                <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.12 }}>
                  {p === 'tens' ? <Rod owner={0} height={160} /> : <Cube owner={0} size={44} />}
                </motion.div>
              ))}
            </div>
            {step >= 4 && <div className="mt-2 text-center text-5xl font-black text-ink">{p === 'tens' ? 3 : 4}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- 4 y 5. Sumas en columnas ---------- */

interface ColumnsState {
  a: number
  b: number
  tens: { id: string; owner: Owner; shape?: 'tens' | 'units' }[]
  units: { id: string; owner: Owner; shape?: 'tens' | 'units' }[]
  highlight?: 'tens' | 'units'
  counted?: { place: 'tens' | 'units'; ids: string[] }
  answer: [number | null, number | null] // [decenas, unidades]
  carry?: boolean
  showBlocks: boolean
}

function blocksFor(n: number, owner: Owner, prefix: string) {
  return Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, owner }))
}

function ColumnsScene({ s }: { s: ColumnsState }) {
  const digit = (n: number, place: 0 | 1) => (place === 0 ? (n >= 10 ? Math.floor(n / 10) : '') : n % 10)
  return (
    <LayoutGroup id={`cols-${s.a}-${s.b}`}>
      <div className="flex items-center gap-10">
        {s.showBlocks && (
          <div className="grid grid-cols-2 gap-4">
            {(['tens', 'units'] as const).map((p) => (
              <div key={p} className={`flex h-[400px] w-[300px] flex-col rounded-3xl border-4 p-3 ${s.highlight === p ? 'border-peach bg-[#fff3e6]' : 'border-transparent bg-sage/70'}`}>
                <div className="mb-2 flex justify-between">
                  <span className="text-xl font-black text-ink">{p === 'tens' ? 'Decenas' : 'Unidades'}</span>
                  <span className="rounded-full bg-paper px-3 text-lg font-black text-ink">{p === 'tens' ? 'D' : 'U'}</span>
                </div>
                <div className="mt-2 flex flex-wrap content-start gap-2">
                  <AnimatePresence>
                    {s[p].map((bk) => {
                      const ci = s.counted?.place === p ? s.counted.ids.indexOf(bk.id) : -1
                      return <AnimatedBlock key={bk.id} id={`lc-${s.a}-${bk.id}`} place={bk.shape ?? p} owner={bk.owner} highlight={ci >= 0} label={ci >= 0 ? ci + 1 : undefined} big />
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="card-paper flex gap-2 px-6 py-4">
          <div className="flex flex-col items-center">
            <div className="h-12" />
            <div className="h-16" />
            <div className="flex h-16 items-center text-5xl font-black text-ink">+</div>
          </div>
          {([0, 1] as const).map((place) => (
            <div key={place} className={`flex flex-col items-center rounded-2xl px-1 ${s.highlight === (place === 0 ? 'tens' : 'units') ? 'bg-[#fff3e6]' : ''}`}>
              <div className="flex h-12 items-center">
                {place === 0 && (
                  <div className={`flex h-10 w-12 items-center justify-center rounded-xl border-2 border-dashed ${s.carry ? 'border-transparent' : 'border-[#d9cfb6]'}`}>
                    {s.carry && (
                      <motion.span initial={{ y: 40, scale: 2, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} className="text-2xl font-black text-[#6ea458]">
                        +1
                      </motion.span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex h-16 w-14 items-center justify-center text-5xl font-black text-[#d08a64]">{digit(s.a, place)}</div>
              <div className="flex h-16 w-14 items-center justify-center text-5xl font-black text-[#5f9ba8]">{digit(s.b, place)}</div>
              <div className="my-1 h-1 w-14 rounded bg-ink" />
              <div className={`flex h-20 w-16 items-center justify-center rounded-2xl text-5xl font-black ${s.answer[place] !== null ? 'bg-[#e3f0d8] text-forest' : 'border-2 border-dashed border-[#d9cfb6]'}`}>
                {s.answer[place] ?? ''}
              </div>
            </div>
          ))}
        </div>
      </div>
    </LayoutGroup>
  )
}

function NoCarryScene({ step }: { step: number }) {
  const s: ColumnsState = {
    a: 23,
    b: 14,
    tens: [...blocksFor(2, 0, 'ta'), ...blocksFor(1, 1, 'tb')],
    units: [...blocksFor(3, 0, 'ua'), ...blocksFor(4, 1, 'ub')],
    showBlocks: step >= 1,
    highlight: step === 2 ? 'units' : step === 3 ? 'tens' : undefined,
    counted: step === 2 ? { place: 'units', ids: ['ua0', 'ua1', 'ua2', 'ub0', 'ub1', 'ub2', 'ub3'] } : step === 3 ? { place: 'tens', ids: ['ta0', 'ta1', 'tb0'] } : undefined,
    answer: [step >= 3 ? 3 : null, step >= 2 ? 7 : null],
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <ColumnsScene s={s} />
      {step >= 4 && <Equation parts={[23, '+', 14, '=', 37]} />}
    </div>
  )
}

function CarryScene({ step }: { step: number }) {
  const unitsAll = [...blocksFor(7, 0, 'ua'), ...blocksFor(5, 1, 'ub')]
  const ten = unitsAll.slice(0, 10).map((b) => b.id)
  const rest = unitsAll.slice(10)
  const tensBase = blocksFor(2, 0, 'ta')
  const rod = { id: 'carry', owner: 'carry' as Owner, shape: 'tens' as const }
  const s: ColumnsState = {
    a: 27,
    b: 5,
    tens: step >= 4 ? [...tensBase, rod] : tensBase,
    units: step <= 2 ? unitsAll : step === 3 ? [...rest, rod] : rest,
    showBlocks: true,
    highlight: step >= 1 && step <= 5 ? (step === 4 ? 'tens' : 'units') : step === 6 ? 'tens' : undefined,
    counted:
      step === 1
        ? { place: 'units', ids: unitsAll.map((b) => b.id) }
        : step === 2
          ? { place: 'units', ids: ten }
          : step === 5
            ? { place: 'units', ids: rest.map((b) => b.id) }
            : step === 6
              ? { place: 'tens', ids: ['ta0', 'ta1', 'carry'] }
              : undefined,
    carry: step >= 4,
    answer: [step >= 6 ? 3 : null, step >= 5 ? 2 : null],
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <ColumnsScene s={s} />
      {step >= 6 && <Equation parts={[27, '+', 5, '=', 32]} />}
    </div>
  )
}


/* ---------- 6. Pido prestado ---------- */

function BorrowScene({ step }: { step: number }) {
  // 32 − 5
  const tens = Array.from({ length: step >= 3 ? 2 : 3 }, (_, i) => ({ id: `t${i}`, shape: 'tens' as const, owner: 0 as Owner }))
  const unitsOwn = Array.from({ length: 2 }, (_, i) => ({ id: `u${i}`, shape: 'units' as const, owner: 0 as Owner }))
  const opened = Array.from({ length: 10 }, (_, i) => ({ id: `o${i}`, shape: 'units' as const, owner: 'carry' as Owner }))
  const units = step >= 3 ? [...unitsOwn, ...opened] : unitsOwn
  const removed = new Set(step >= 4 ? units.slice(0, 5).map((u) => u.id) : [])
  const counted = step === 5 ? units.slice(5).map((u) => u.id) : step === 6 ? tens.map((t) => t.id) : []
  const hl = step === 2 ? 'tens' : step >= 1 && step <= 5 ? 'units' : step === 6 ? 'tens' : undefined
  const tray = (p: 'tens' | 'units', list: { id: string; shape: 'tens' | 'units'; owner: Owner }[]) => (
    <div className={`flex h-[400px] w-[300px] flex-col rounded-3xl border-4 p-3 ${hl === p ? 'border-peach bg-[#fff3e6]' : 'border-transparent bg-sage/70'}`}>
      <div className="mb-2 flex justify-between">
        <span className="text-xl font-black text-ink">{p === 'tens' ? 'Decenas' : 'Unidades'}</span>
        <span className="rounded-full bg-paper px-3 text-lg font-black text-ink">{p === 'tens' ? 'D' : 'U'}</span>
      </div>
      <div className="mt-2 flex flex-wrap content-start gap-2">
        <AnimatePresence>
          {list.map((b) => {
            const ci = counted.indexOf(b.id)
            return (
              <motion.div key={b.id} layoutId={`borrow-${b.id}`} initial={{ scale: 0 }} animate={{ scale: ci >= 0 ? 1.15 : 1, opacity: removed.has(b.id) ? 0.35 : 1 }} className="relative">
                <AnimatedBlockShape shape={b.shape} owner={b.owner} />
                {removed.has(b.id) && <span className="absolute inset-0 flex items-center justify-center text-3xl font-black text-[#c0504d]">✕</span>}
                {ci >= 0 && <Badge n={ci + 1} />}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
  return (
    <LayoutGroup id="lesson-borrow">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-10">
          <div className="grid grid-cols-2 gap-4">
            {tray('tens', tens)}
            {tray('units', units)}
          </div>
          <div className="card-paper flex gap-2 px-6 py-4">
            <div className="flex flex-col items-center">
              <div className="h-10" />
              <div className="h-16" />
              <div className="flex h-16 items-center text-5xl font-black text-ink">−</div>
            </div>
            {[0, 1].map((place) => (
              <div key={place} className={`flex flex-col items-center rounded-2xl px-1 ${hl === (place === 0 ? 'tens' : 'units') ? 'bg-[#fff3e6]' : ''}`}>
                <div className="flex h-10 items-end text-3xl font-black text-[#6ea458]">{place === 0 && step >= 3 ? 2 : ''}</div>
                <div className="relative flex h-16 w-16 items-center justify-center text-5xl font-black text-[#d08a64]">
                  {place === 1 && step >= 3 && <span className="self-start text-2xl text-[#6ea458]">1</span>}
                  <span className={place === 0 && step >= 3 ? 'opacity-40' : ''}>{place === 0 ? 3 : 2}</span>
                  {place === 0 && step >= 3 && <span className="absolute h-1 w-10 -rotate-[25deg] rounded bg-[#c0504d]" />}
                </div>
                <div className="flex h-16 w-16 items-center justify-center text-5xl font-black text-[#5f9ba8]">{place === 1 ? 5 : ''}</div>
                <div className="my-1 h-1 w-14 rounded bg-ink" />
                <div className={`flex h-20 w-16 items-center justify-center rounded-2xl text-5xl font-black ${(place === 1 && step >= 5) || (place === 0 && step >= 6) ? 'bg-[#e3f0d8] text-forest' : 'border-2 border-dashed border-[#d9cfb6]'}`}>
                  {place === 1 && step >= 5 ? 7 : place === 0 && step >= 6 ? 2 : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
        {step >= 6 && <Equation parts={[32, '−', 5, '=', 27]} />}
      </div>
    </LayoutGroup>
  )
}

function AnimatedBlockShape({ shape, owner }: { shape: 'tens' | 'units'; owner: Owner }) {
  return shape === 'tens' ? <Rod owner={owner} height={136} /> : <Cube owner={owner} size={36} />
}

/* ---------- Isla 2 · 1. Repartimos en canastas ---------- */

function FairShareScene({ step }: { step: number }) {
  const extra = step >= 5
  const total = extra ? 7 : 6
  const rounds = step === 0 ? 0 : step === 1 ? 1 : 2
  const ids = Array.from({ length: total }, (_, i) => `m${i}`)
  const pile = ids.slice(rounds * 3)
  const apple = (id: string, size: number, badge?: number) => (
    <motion.div key={id} layoutId={`share-${id}`} className="relative" transition={{ type: 'spring', stiffness: 160, damping: 20, delay: (Number(id.slice(1)) % 3) * 0.25 }}>
      <Thing kind="manzana" size={size} />
      {badge !== undefined && <CountBadge n={badge} />}
    </motion.div>
  )
  return (
    <LayoutGroup id="lesson-share">
      <div className="flex flex-col items-center gap-5 pt-8">
        <div className={`flex h-24 min-w-[440px] items-center justify-center gap-2 rounded-3xl px-6 ${extra ? 'bg-[#fff3e6]' : 'bg-sage/70'}`}>
          {pile.map((id) => apple(id, 60))}
          {step === 6 && <span className="ml-3 text-3xl font-black text-[#d08a64]">sobra 1</span>}
        </div>
        <div className="grid grid-cols-3 gap-6">
          {[0, 1, 2].map((b) => (
            <div key={b} className="w-[210px]">
              <Basket minHeight={150} highlight={step === 3}>
                {ids.slice(0, rounds * 3).filter((_, i) => i % 3 === b).map((id, k) => apple(id, 60, step === 3 ? k + 1 : undefined))}
              </Basket>
            </div>
          ))}
        </div>
        <div className="flex h-16 items-center">
          {step === 4 && <Equation parts={[6, '÷', 3, '=', 2]} />}
          {step === 6 && <Equation parts={[7, '÷', 3, '=', 2, 'y sobra 1']} />}
        </div>
      </div>
    </LayoutGroup>
  )
}

/* ---------- Isla 2 · 2. Grupos iguales ---------- */

function EqualGroupsScene({ step }: { step: number }) {
  return (
    <div className="flex flex-col items-center gap-6 pt-6">
      <div className="flex gap-6">
        {[0, 1, 2].map((g) => (
          <motion.div key={g} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: g * 0.25 }} className="relative">
            <Plate size={220} highlight={step === 1 || step === 3}>
              {[0, 1, 2, 3].map((k) => (
                <Thing key={k} kind="frutilla" size={62} />
              ))}
            </Plate>
            {step === 3 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8 + g * 0.7 }} className="absolute -top-2 right-2 flex h-14 min-w-14 items-center justify-center rounded-full bg-forest px-2 text-3xl font-black text-white">
                {(g + 1) * 4}
              </motion.span>
            )}
          </motion.div>
        ))}
      </div>
      <div className="flex h-20 items-center">
        {(step === 2 || step === 3) && <Equation parts={[4, '+', 4, '+', 4, ...(step === 3 ? ['=', 12] : [])]} colors={REPEATED_COLORS} />}
        {step === 4 && <Equation parts={[3, '×', 4]} />}
        {step === 5 && <Equation parts={[3, '×', 4, '=', 12]} />}
      </div>
    </div>
  )
}

/* ---------- registro ---------- */

export const mathLessons: Record<string, Lesson> = {
  'add-small': {
    title: 'Sumas con dibujos',
    steps: [
      'Sumar es juntar. Acá tenemos 3 cubitos naranjas.',
      'Y acá tenemos 2 cubitos celestes.',
      'Si los juntamos, quedan todos en un solo grupo.',
      'Ahora contamos todos: uno, dos, tres, cuatro, cinco.',
      '3 más 2 es 5. Lo escribimos así: 3 + 2 = 5.',
    ],
    Scene: AddSmallScene,
  },
  'make-ten': {
    title: 'Armamos el 10',
    steps: [
      'Este es un cuadro de diez. Tiene 10 lugares.',
      'Ponemos 6 cubitos.',
      'Quedan lugares vacíos. Contémoslos: uno, dos, tres, cuatro.',
      'Con 4 cubitos más, se llena. 6 y 4 forman 10.',
      'Para saber cuántos faltan para 10, contá los lugares vacíos.',
    ],
    Scene: MakeTenScene,
  },
  'place-value': {
    title: 'Decenas y unidades',
    steps: [
      'Este es un cubito. Es una unidad: vale uno.',
      'Si juntamos 10 cubitos...',
      '...forman una barra. Una barra es una decena: vale diez.',
      'El 34 se arma con 3 barras y 4 cubitos.',
      'El 3 dice cuántas decenas hay. El 4 dice cuántas unidades hay.',
    ],
    Scene: PlaceValueScene,
  },
  'add-vertical-no-carry': {
    title: 'Sumas en columnas',
    steps: [
      'Para sumar números grandes, los escribimos uno abajo del otro: 23 más 14.',
      'Cada número va en su columna: decenas con decenas, unidades con unidades.',
      'Siempre empezamos por las unidades: 3 cubitos y 4 cubitos son 7. Escribimos 7.',
      'Después las decenas: 2 barras y 1 barra son 3 barras. Escribimos 3.',
      '¡Listo! 23 más 14 es 37.',
    ],
    Scene: NoCarryScene,
  },
  'add-vertical-carry': {
    title: 'Me llevo una decena',
    steps: [
      'Vamos a sumar 27 más 5.',
      'Empezamos por las unidades: 7 cubitos y 5 cubitos son 12.',
      'Pero en cada columna solo entra un número. Por eso juntamos 10 cubitos...',
      '...y con 10 cubitos armamos una barra.',
      'La barra viaja a las decenas. Anotamos un 1 arriba: es la decena que nos llevamos.',
      'En las unidades quedaron 2 cubitos. Escribimos 2.',
      'En las decenas: 2 barras más la que nos llevamos son 3. ¡27 más 5 es 32!',
    ],
    Scene: CarryScene,
  },
  'sub-borrow': {
    title: 'Pido prestado',
    steps: [
      'Vamos a restar 32 menos 5. Restar es quitar. El 32 son 3 barras y 2 cubitos.',
      'Empezamos por las unidades: hay 2 cubitos y tenemos que quitar 5. ¡No alcanzan!',
      'Entonces le pedimos prestada una decena a las decenas.',
      'La barra viaja a las unidades y se abre en 10 cubitos. Ahora hay 12. En las decenas quedan 2: tachamos el 3 y anotamos 2.',
      'Ahora sí podemos quitar 5 cubitos. Los tocamos de a uno: uno, dos, tres, cuatro, cinco.',
      'Quedaron 7 cubitos. Escribimos 7 en las unidades.',
      'En las decenas quedaron 2 barras. Escribimos 2. ¡32 menos 5 es 27!',
    ],
    Scene: BorrowScene,
  },
  'fair-share': {
    title: 'Repartimos en canastas',
    steps: [
      'Repartir es darles a todas lo mismo. Tenemos 6 manzanas y 3 canastas.',
      'Damos una vuelta: una manzana para cada canasta.',
      'Quedaban 3. Damos otra vuelta: una más para cada canasta.',
      'No queda ninguna afuera. Contamos: hay 2 en cada canasta. ¡Todas tienen lo mismo!',
      'Lo escribimos así: 6 ÷ 3 = 2. Quiere decir que 6 repartidas en 3 canastas son 2 para cada una.',
      '¿Y si tenemos 7 manzanas? Damos las mismas dos vueltas y queda 1 afuera.',
      'No alcanza para darles a las 3 canastas. Esa manzana sobra: hay 2 en cada una y sobra 1.',
    ],
    Scene: FairShareScene,
  },
  'equal-groups': {
    title: 'Grupos iguales',
    steps: [
      'Acá hay 3 platos. Cada plato tiene 4 frutillas.',
      'Todos los platos tienen lo mismo. Son grupos iguales.',
      'Para saber cuántas hay en total, sumamos los platos: 4 + 4 + 4.',
      'Contamos de 4 en 4: cuatro, ocho, doce. ¡Hay 12!',
      'Hay una forma más corta de escribirlo: 3 × 4. Quiere decir 3 veces 4.',
      'El 3 dice cuántos platos hay. El 4 dice cuántas frutillas tiene cada uno. ¡3 × 4 es 12!',
    ],
    Scene: EqualGroupsScene,
  },
}
