export interface Word {
  text: string
  syllables: string[]
  emoji: string
}

const LIST = `ga-to 🐱,pa-to 🦆,za-pa-to 👞,ra-tón 🐭,a-vión ✈️,ca-mión 🚚,li-món 🍋,co-ra-zón ❤️,le-ón 🦁,flor 🌼,tam-bor 🥁,trac-tor 🚜,a-be-ja 🐝,o-ve-ja 🐑,ra-na 🐸,man-za-na 🍎,ba-na-na 🍌,cam-pa-na 🔔,co-ne-jo 🐰,can-gre-jo 🦀,sol ☀️,ca-ra-col 🐌,que-so 🧀,hue-so 🦴,ma-ri-po-sa 🦋,ro-sa 🌹,si-lla 🪑,ar-di-lla 🐿️,bi-ci-cle-ta 🚲,trom-pe-ta 🎺,pe-rro 🐶,va-ca 🐮,lu-na 🌙,ca-sa 🏠,pe-lo-ta ⚽,glo-bo 🎈,li-bro 📕,lá-piz ✏️,pez 🐟,tor-tu-ga 🐢,e-le-fan-te 🐘,u-vas 🍇,o-so 🐻,mo-no 🐵,pe-ra 🍐,san-dí-a 🍉,pan 🍞,tren 🚂,bar-co ⛵,es-tre-lla ⭐,nu-be ☁️,za-na-ho-ria 🥕,to-ma-te 🍅,hue-vo 🥚,he-la-do 🍦,ga-lli-na 🐔,ca-ba-llo 🐴,ma-no ✋,o-jo 👁️,na-riz 👃,bo-ta 👢,lla-ve 🔑,re-loj ⏰,di-no-sau-rio 🦕,ba-lle-na 🐋,pa-ra-guas ☂️,gui-ta-rra 🎸`

export const WORDS: Word[] = LIST.split(',').map((e) => {
  const [syl, emoji] = e.split(' ')
  const syllables = syl.split('-')
  return { text: syllables.join(''), syllables, emoji }
})

export const wordOf = (text: string) => WORDS.find((w) => w.text === text) as Word

/** Familias que riman y se escriben igual al final. */
export const RHYMES: Record<string, string[]> = {
  ato: ['gato', 'pato', 'zapato'],
  ón: ['ratón', 'avión', 'camión', 'limón', 'corazón', 'león'],
  or: ['flor', 'tambor', 'tractor'],
  eja: ['abeja', 'oveja'],
  ana: ['rana', 'manzana', 'banana', 'campana'],
  ejo: ['conejo', 'cangrejo'],
  ol: ['sol', 'caracol'],
  eso: ['queso', 'hueso'],
  osa: ['mariposa', 'rosa'],
  illa: ['silla', 'ardilla'],
  eta: ['bicicleta', 'trompeta'],
}

export const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Comienzo que se escucha, tal como se escribe: "ca" en casa y campana, "gui" en guitarra. */
export function startOf(word: string): string {
  const w = plain(word)
  return /^(qu|gu(?=[ei]))[aeiou]/.exec(w)?.[0] ?? /^[^aeiou]*[aeiou]/.exec(w)?.[0] ?? w
}

/** Primer sonido, para no ofrecer dos que suenan igual (vaca y bota, queso y casa, zapato y silla). */
export function firstSound(word: string): string {
  const w = plain(word).replace(/^h/, '')
  if (/^ch/.test(w)) return 'ch'
  if (/^(ll|y)/.test(w)) return 'y'
  if (/^(qu|k|c(?![ei]))/.test(w)) return 'k'
  if (/^[szc]/.test(w)) return 's'
  if (/^g[ei]/.test(w)) return 'j'
  if (/^[bv]/.test(w)) return 'b'
  return w[0]
}

/** Nombres de las letras, para la voz. */
export const LETTER_NAME: Record<string, string> = {
  a: 'la a', b: 'la be', c: 'la ce', d: 'la de', e: 'la e', f: 'la efe', g: 'la ge', l: 'la ele', m: 'la eme', n: 'la ene', o: 'la o', p: 'la pe', q: 'la cu', r: 'la erre', s: 'la ese', t: 'la te', u: 'la u', v: 'la ve corta', z: 'la zeta',
}

/** Dibujos que podrían llevar cualquiera de los dos nombres: nunca van juntos. */
export const CLASH: [string, string][] = [['rosa', 'flor']]
export const clash = (a: string, b: string) => CLASH.some((p) => p.includes(a) && p.includes(b) && a !== b)
