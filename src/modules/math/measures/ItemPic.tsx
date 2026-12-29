import type { ReactNode } from 'react'

const INK = '#2f5d46'
const tag = (text: string, y: number, size = 10) => (
  <text x="40" y={y} textAnchor="middle" fontSize={size} fontWeight="900" fill={INK} fontFamily="Nunito Variable, sans-serif">
    {text}
  </text>
)

const packet = (body: string, edge: string, name: string, amount: string) => (
  <>
    <path d="M20 16 H60 L63 72 H17 Z" fill={body} stroke={edge} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M20 16 L24 8 H56 L60 16 Z" fill="#fff" stroke={edge} strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="22" y="28" width="36" height="28" rx="6" fill="#fffdf7" />
    {tag(name, 40, 9)}
    {tag(amount, 52, 11)}
  </>
)

/** Dibujos propios, para cosas que no tienen emoji (o que se ven distinto en cada tablet). viewBox 80x80. */
const DRAWINGS: Record<string, ReactNode> = {
  azucar: packet('#bcd8e6', '#7ba6bb', 'AZÚCAR', '1 kilo'),
  harina: packet('#f3d9a4', '#cfa65d', 'HARINA', '1 kilo'),
  fideos: packet('#f4c3a8', '#cf8864', 'FIDEOS', '½ kilo'),
  leche: (
    <>
      <path d="M22 28 L30 10 H50 L58 28 V73 H22 Z" fill="#fffdf7" stroke="#7ba6bb" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 28 H58" stroke="#7ba6bb" strokeWidth="2.5" />
      <rect x="22" y="36" width="36" height="24" fill="#a9d0e0" />
      {tag('LECHE', 47, 9)}
      {tag('1 litro', 57, 9)}
    </>
  ),
  botella: (
    <>
      <rect x="33" y="6" width="14" height="9" rx="2" fill="#6fa8bd" />
      <path d="M34 15 H46 V22 Q56 27 56 36 V68 Q56 74 50 74 H30 Q24 74 24 68 V36 Q24 27 34 22 Z" fill="#d4ecf3" stroke="#7ba6bb" strokeWidth="2.5" />
      <rect x="24" y="40" width="32" height="18" fill="#fffdf7" />
      {tag('½ litro', 53, 9)}
    </>
  ),
  vaso: (
    <>
      <path d="M20 14 H60 L55 72 H25 Z" fill="#eef7f9" stroke="#7ba6bb" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 28 H58 L54.5 70 H25.5 Z" fill="#9fd0e0" />
    </>
  ),
  jarra: (
    <>
      <path d="M56 26 Q74 26 72 44 Q70 58 55 56" fill="none" stroke="#7ba6bb" strokeWidth="5" />
      <path d="M16 12 H58 L55 73 H21 Z" fill="#eef7f9" stroke="#7ba6bb" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 24 H57 L54.5 71 H22 Z" fill="#9fd0e0" />
      <path d="M19 36 H34 M20 48 H34 M21 60 H34" stroke="#fff" strokeWidth="2.5" />
    </>
  ),
  balde: (
    <>
      <path d="M16 28 Q40 -8 64 28" fill="none" stroke="#8a8a8a" strokeWidth="3" />
      <path d="M14 28 H66 L58 73 H22 Z" fill="#f0b08c" stroke="#cf8864" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="40" cy="28" rx="26" ry="6" fill="#9fd0e0" stroke="#cf8864" strokeWidth="2.5" />
    </>
  ),
  cepillo: (
    <g transform="rotate(-35 40 40)">
      <rect x="4" y="38" width="72" height="9" rx="4.5" fill="#b6a3d4" />
      <path d="M52 38 V24 H57 V38 M58 38 V24 H63 V38 M64 38 V24 H69 V38" fill="#fff" stroke="#8fb9c6" strokeWidth="1.5" />
      <path d="M50 24 Q60 12 71 24 Z" fill="#a9dcd0" />
    </g>
  ),
  puerta: (
    <>
      <rect x="20" y="5" width="40" height="69" rx="2" fill="#c99a6b" stroke="#96693f" strokeWidth="2.5" />
      <rect x="26" y="12" width="28" height="22" rx="2" fill="#dcb388" />
      <rect x="26" y="44" width="28" height="23" rx="2" fill="#dcb388" />
      <circle cx="54" cy="39" r="3" fill="#f6d58e" stroke="#96693f" />
    </>
  ),
  picaporte: (
    <>
      <rect x="32" y="4" width="38" height="70" rx="2" fill="#c99a6b" stroke="#96693f" strokeWidth="2.5" />
      <circle cx="40" cy="40" r="4" fill="#f6d58e" stroke="#96693f" />
      <path d="M18 42 V72 M12 48 L18 41 L24 48 M12 66 L18 73 L24 66" stroke="#d9694a" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
}

/** Un emoji o un dibujo propio, del mismo tamaño. */
export function ItemPic({ pic, size = 80 }: { pic: string; size?: number }) {
  const own = DRAWINGS[pic]
  if (own)
    return (
      <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden className="block">
        {own}
      </svg>
    )
  return (
    <span aria-hidden className="flex items-center justify-center leading-none" style={{ width: size, height: size, fontSize: size * 0.78 }}>
      {pic}
    </span>
  )
}

export const hasDrawing = (pic: string) => pic in DRAWINGS
