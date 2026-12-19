import type { AvatarCharacter, AvatarConfig } from '../core/profile/types'

/** Personajes originales de la app, dibujados en SVG. */
export const CHARACTERS: { id: AvatarCharacter; label: string; defaultColor: string }[] = [
  { id: 'nube', label: 'Nubi, la conejita nube', defaultColor: '#bfe3ff' },
  { id: 'miel', label: 'Miel, la osita dorada', defaultColor: '#ffd36b' },
  { id: 'tortuga', label: 'Tuga, la tortuga', defaultColor: '#7fd6a4' },
  { id: 'gatito', label: 'Pipo, el gatito', defaultColor: '#ffb3c7' },
]

export const AVATAR_COLORS = ['#bfe3ff', '#ffd36b', '#7fd6a4', '#ffb3c7', '#d3c4ff', '#ffc89a', '#ffffff']

function Face({ y = 58 }: { y?: number }) {
  return (
    <g>
      <circle cx="40" cy={y} r="5" fill="#2d3142" />
      <circle cx="60" cy={y} r="5" fill="#2d3142" />
      <circle cx="42" cy={y - 2} r="1.6" fill="#fff" />
      <circle cx="62" cy={y - 2} r="1.6" fill="#fff" />
      <ellipse cx="31" cy={y + 9} rx="6" ry="3.5" fill="#ff8fa8" opacity="0.6" />
      <ellipse cx="69" cy={y + 9} rx="6" ry="3.5" fill="#ff8fa8" opacity="0.6" />
      <path d={`M44 ${y + 8} Q50 ${y + 14} 56 ${y + 8}`} stroke="#2d3142" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Accessory({ kind }: { kind: AvatarConfig['accessory'] }) {
  if (kind === 'mono')
    return (
      <g transform="translate(62 22)">
        <path d="M0 8 L-12 0 L-12 16 Z M0 8 L12 0 L12 16 Z" fill="#ff6f91" />
        <circle cx="0" cy="8" r="4" fill="#e0557a" />
      </g>
    )
  if (kind === 'corona')
    return <path d="M34 22 L38 8 L46 18 L50 4 L54 18 L62 8 L66 22 Z" fill="#ffcc4d" stroke="#e0a800" strokeWidth="1.5" />
  if (kind === 'estrella')
    return <path d="M72 14 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffcc4d" />
  return null
}

export function Avatar({ config, size = 120 }: { config: AvatarConfig; size?: number }) {
  const c = config.color
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {config.character === 'nube' && (
        <g>
          <ellipse cx="34" cy="22" rx="9" ry="20" fill={c} stroke="#9cc9ee" strokeWidth="2" />
          <ellipse cx="66" cy="22" rx="9" ry="20" fill={c} stroke="#9cc9ee" strokeWidth="2" />
          <circle cx="30" cy="60" r="18" fill={c} />
          <circle cx="70" cy="60" r="18" fill={c} />
          <circle cx="50" cy="52" r="26" fill={c} />
          <circle cx="50" cy="70" r="20" fill={c} />
          <Face />
        </g>
      )}
      {config.character === 'miel' && (
        <g>
          <circle cx="26" cy="30" r="11" fill={c} stroke="#c98d2a" strokeWidth="2" />
          <circle cx="74" cy="30" r="11" fill={c} stroke="#c98d2a" strokeWidth="2" />
          <circle cx="50" cy="58" r="34" fill={c} stroke="#c98d2a" strokeWidth="2" />
          <ellipse cx="50" cy="72" rx="13" ry="9" fill="#fff3d6" />
          <Face />
        </g>
      )}
      {config.character === 'tortuga' && (
        <g>
          <ellipse cx="50" cy="80" rx="36" ry="16" fill="#5bb57f" />
          <path d="M22 80 Q50 50 78 80" fill="#3f9b66" />
          <circle cx="50" cy="52" r="28" fill={c} stroke="#4aa774" strokeWidth="2" />
          <Face />
        </g>
      )}
      {config.character === 'gatito' && (
        <g>
          <path d="M22 40 L28 12 L46 30 Z" fill={c} stroke="#e08aa3" strokeWidth="2" />
          <path d="M78 40 L72 12 L54 30 Z" fill={c} stroke="#e08aa3" strokeWidth="2" />
          <circle cx="50" cy="58" r="32" fill={c} stroke="#e08aa3" strokeWidth="2" />
          <path d="M16 62 H32 M16 70 H32 M68 62 H84 M68 70 H84" stroke="#2d3142" strokeWidth="1.5" strokeLinecap="round" />
          <Face />
        </g>
      )}
      <Accessory kind={config.accessory} />
    </svg>
  )
}
