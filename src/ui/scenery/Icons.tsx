/** Íconos ilustrados de paradas del mapa y de materias (SVG propios, viewBox 80x80). */
const C = { peach: '#efb08c', blue: '#9cc3c9', lilac: '#b6a3d4', sand: '#e7d3ab', board: '#7d8f83', ink: '#2f5d46', cube: '#d9b98f', cube2: '#a9c4c8', red: '#e98f8f' }

function Board({ lines }: { lines: string[] }) {
  return (
    <g>
      <path d="M22 66 L18 76 M58 66 L62 76" stroke="#8a6a4f" strokeWidth="3" strokeLinecap="round" />
      <rect x="10" y="10" width="60" height="56" rx="5" fill="#e8dcc0" />
      <rect x="14" y="14" width="52" height="48" rx="3" fill={C.board} />
      {lines.map((l, i) => (
        <text key={i} x="58" y={30 + i * 14} textAnchor="end" fontSize="13" fontWeight="800" fill="#f4f1e6" fontFamily="Nunito Variable, sans-serif">
          {l}
        </text>
      ))}
      <line x1="24" y1={33 + (lines.length - 2) * 14} x2="60" y2={33 + (lines.length - 2) * 14} stroke="#f4f1e6" strokeWidth="1.5" />
    </g>
  )
}

function Cube({ x, y, c = C.cube }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 4 L7 0 L14 4 L7 8 Z" fill="#fff" opacity="0.55" />
      <path d="M0 4 L7 8 L7 16 L0 12 Z" fill={c} />
      <path d="M14 4 L7 8 L7 16 L14 12 Z" fill={c} opacity="0.75" />
      <path d="M0 4 L7 0 L14 4 L7 8 Z" fill={c} opacity="0.5" />
    </g>
  )
}

function Rod({ x, y, c = C.cube2 }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="9" height="52" rx="2" fill={c} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1="0" x2="9" y1={(i + 1) * 5.2} y2={(i + 1) * 5.2} stroke="#fff" strokeOpacity="0.6" />
      ))}
    </g>
  )
}

function Basket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="5" cy="0" r="5" fill={C.lilac} />
      <circle cx="13" cy="0" r="5" fill={C.peach} />
      <path d="M-1 2 L19 2 L16 20 L2 20 Z" fill={C.cube} />
      <path d="M2 8 H17 M3 14 H16" stroke="#b9925f" strokeWidth="1.2" />
    </g>
  )
}

export function StageIcon({ id, size = 84 }: { id: string; size?: number }) {
  let body
  switch (id) {
    case 'taller':
      body = (
        <g>
          <path d="M20 62 L60 62 L55 34 L25 34 Z" fill="#d9b98f" />
          <path d="M24 44 H56 M23 53 H57" stroke="#b9925f" strokeWidth="2" />
          <path d="M28 36 Q40 14 52 36" stroke="#b9925f" strokeWidth="3" fill="none" />
          <circle cx="32" cy="32" r="7" fill={C.red} />
          <circle cx="45" cy="30" r="7" fill="#f2c46d" />
          <path d="M45 23 q2 -4 5 -4" stroke={C.ink} strokeWidth="1.5" fill="none" />
        </g>
      )
      break
    case 'logic-odd':
      body = (
        <g>
          <circle cx="24" cy="26" r="12" fill={C.blue} />
          <circle cx="56" cy="26" r="12" fill={C.blue} />
          <circle cx="24" cy="56" r="12" fill={C.blue} />
          <path d="M56 42 l4 8.5 9 1 -6.7 6.2 1.9 9 -8.2 -4.6 -8.2 4.6 1.9 -9 -6.7 -6.2 9 -1z" fill={C.peach} />
        </g>
      )
      break
    case 'logic-patterns':
      body = (
        <g>
          <path d="M6 40 H74" stroke={C.sand} strokeWidth="4" strokeLinecap="round" />
          <circle cx="12" cy="40" r="8" fill={C.peach} />
          <rect x="22" y="32" width="16" height="16" rx="3" fill={C.lilac} />
          <circle cx="48" cy="40" r="8" fill={C.peach} />
          <rect x="59" y="31" width="18" height="18" rx="4" fill="#fffdf7" stroke={C.ink} strokeWidth="2" strokeDasharray="3 3" />
          <text x="68" y="46" fontSize="14" fontWeight="900" fill={C.ink} textAnchor="middle">?</text>
        </g>
      )
      break
    case 'logic-grid':
      body = (
        <g>
          <rect x="12" y="12" width="56" height="56" rx="6" fill="#f4ecd8" stroke={C.sand} strokeWidth="2" />
          <path d="M40 12 V68 M12 40 H68" stroke={C.sand} strokeWidth="2" />
          <circle cx="26" cy="26" r="8" fill={C.peach} />
          <rect x="46" y="18" width="16" height="16" rx="3" fill={C.peach} />
          <circle cx="26" cy="54" r="8" fill={C.blue} />
          <text x="54" y="61" fontSize="18" fontWeight="900" fill={C.ink} textAnchor="middle">?</text>
        </g>
      )
      break
    case 'logic-groups':
      body = (
        <g>
          <rect x="6" y="20" width="32" height="42" rx="7" fill="#f4ecd8" stroke={C.sand} strokeWidth="2" />
          <rect x="42" y="20" width="32" height="42" rx="7" fill="#e3f0d8" stroke={C.ink} strokeWidth="2" />
          <circle cx="16" cy="32" r="6" fill={C.blue} />
          <circle cx="28" cy="41" r="6" fill={C.peach} />
          <circle cx="16" cy="51" r="6" fill={C.blue} />
          <circle cx="52" cy="32" r="6" fill={C.blue} />
          <circle cx="64" cy="41" r="6" fill={C.blue} />
          <circle cx="52" cy="51" r="6" fill={C.blue} />
        </g>
      )
      break
    case 'logic-order':
      body = (
        <g>
          <rect x="8" y="16" width="18" height="52" rx="9" fill={C.lilac} />
          <rect x="31" y="30" width="18" height="38" rx="9" fill={C.peach} />
          <rect x="54" y="44" width="18" height="24" rx="9" fill={C.blue} />
          {[[17, 28], [40, 42], [63, 55]].map(([x, y]) => (
            <g key={x} fill={C.ink}>
              <circle cx={x - 4} cy={y} r="1.8" />
              <circle cx={x + 4} cy={y} r="1.8" />
            </g>
          ))}
        </g>
      )
      break
    case 'logic-mystery':
      body = (
        <g>
          <circle cx="34" cy="34" r="22" fill="#f4ecd8" stroke={C.ink} strokeWidth="4" />
          <path d="M50 50 L66 66" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
          <text x="34" y="44" fontSize="28" fontWeight="900" fill={C.lilac} textAnchor="middle">?</text>
        </g>
      )
      break
    case 'add-small':
      body = (
        <g>
          <circle cx="18" cy="40" r="8" fill={C.peach} />
          <circle cx="28" cy="52" r="8" fill={C.peach} />
          <circle cx="14" cy="58" r="8" fill={C.peach} />
          <text x="40" y="54" fontSize="20" fontWeight="900" fill={C.ink} textAnchor="middle">+</text>
          <circle cx="58" cy="44" r="8" fill={C.blue} />
          <circle cx="64" cy="58" r="8" fill={C.blue} />
          <text x="40" y="22" fontSize="14" fontWeight="900" fill={C.ink} textAnchor="middle">3 + 2</text>
        </g>
      )
      break
    case 'place-value':
      body = (
        <g>
          <Rod x={10} y={16} c={C.peach} />
          <Rod x={22} y={16} c={C.peach} />
          <Rod x={34} y={16} c={C.peach} />
          <Cube x={50} y={40} />
          <Cube x={62} y={44} />
          <Cube x={52} y={54} />
          <Cube x={64} y={58} />
          <text x="62" y="28" fontSize="15" fontWeight="900" fill={C.ink} textAnchor="middle">34</text>
        </g>
      )
      break
    case 'make-ten':
      body = (
        <g>
          <rect x="6" y="22" width="68" height="34" rx="4" fill="#f4ecd8" stroke={C.sand} strokeWidth="2" />
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx={14 + (i % 5) * 13} cy={i < 5 ? 31 : 47} r="5" fill={i < 7 ? C.peach : C.blue} />
          ))}
          <text x="66" y="18" fontSize="14" fontWeight="900" fill={C.ink} textAnchor="end">10</text>
        </g>
      )
      break
    case 'add-vertical-no-carry':
      body = <Board lines={['25', '+13', '38']} />
      break
    case 'add-vertical-carry':
      body = (
        <g>
          <Rod x={14} y={18} />
          <Rod x={26} y={18} />
          <Cube x={44} y={48} />
          <Cube x={58} y={50} c={C.cube2} />
          <Cube x={51} y={60} />
          <path d="M48 36 Q56 20 40 14" stroke={C.ink} strokeWidth="2.5" fill="none" markerEnd="url(#arrow)" />
          <text x="60" y="26" fontSize="14" fontWeight="900" fill={C.ink}>+1</text>
        </g>
      )
      break
    case 'sub-borrow':
      body = (
        <g>
          <Rod x={14} y={16} c={C.peach} />
          <path d="M28 40 H42" stroke={C.ink} strokeWidth="2.5" strokeDasharray="3 3" />
          {Array.from({ length: 6 }, (_, i) => (
            <Cube key={i} x={44 + (i % 2) * 14} y={20 + Math.floor(i / 2) * 15} c={C.peach} />
          ))}
        </g>
      )
      break
    case 'fair-share':
      body = (
        <g>
          <Basket x={6} y={40} />
          <Basket x={31} y={40} />
          <Basket x={56} y={40} />
          <text x="40" y="26" fontSize="14" fontWeight="900" fill={C.ink} textAnchor="middle">÷</text>
        </g>
      )
      break
    case 'equal-groups':
      body = (
        <g>
          {[14, 40, 66].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="42" r="13" fill="#f4ecd8" stroke={C.sand} strokeWidth="2" />
              <circle cx={cx - 4} cy="38" r="3.5" fill={C.lilac} />
              <circle cx={cx + 4} cy="38" r="3.5" fill={C.lilac} />
              <circle cx={cx} cy="46" r="3.5" fill={C.lilac} />
            </g>
          ))}
          <text x="40" y="20" fontSize="13" fontWeight="900" fill={C.ink} textAnchor="middle">3 × 3</text>
        </g>
      )
      break
    case 'cuanto-es':
      body = (
        <g>
          <circle cx="40" cy="38" r="28" fill="#f4ecd8" stroke={C.sand} strokeWidth="3" />
          <text x="40" y="53" fontSize="42" fontWeight="900" fill={C.ink} textAnchor="middle">?</text>
        </g>
      )
      break
    case 'time-feel':
      body = (
        <g>
          <path d="M22 10 H58 M22 68 H58" stroke="#b9925f" strokeWidth="6" strokeLinecap="round" />
          <path d="M26 13 H54 Q54 30 43 39 Q54 48 54 65 H26 Q26 48 37 39 Q26 30 26 13 Z" fill="#eef6f7" stroke={C.blue} strokeWidth="2.5" />
          <path d="M31 24 H49 Q46 31 40 36 Q34 31 31 24 Z M29 63 Q32 52 40 50 Q48 52 51 63 Z" fill={C.peach} />
        </g>
      )
      break
    case 'time-clock':
      body = (
        <g>
          <circle cx="40" cy="39" r="28" fill="#fffdf7" stroke={C.peach} strokeWidth="5" />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1="40" y1="16" x2="40" y2="21" stroke={C.ink} strokeWidth="2.5" transform={`rotate(${a} 40 39)`} />
          ))}
          <path d="M40 39 V22" stroke="#5f9ba8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M40 39 L52 45" stroke="#d08a64" strokeWidth="5" strokeLinecap="round" />
        </g>
      )
      break
    case 'weight':
      body = (
        <g>
          <path d="M37 18 H43 L45 64 H35 Z" fill={C.cube} />
          <path d="M26 68 Q28 60 40 60 Q52 60 54 68 Z" fill="#b9925f" />
          <path d="M12 18 H68" stroke="#b9925f" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 18 L5 42 M14 18 L23 42 M66 18 L57 42 M66 18 L75 42" stroke="#b9925f" strokeWidth="1.5" />
          <path d="M3 42 H25 Q22 51 14 51 Q6 51 3 42 Z M55 42 H77 Q74 51 66 51 Q58 51 55 42 Z" fill={C.sand} />
          <circle cx="14" cy="36" r="6" fill={C.red} />
          <path d="M61 42 L63 32 H69 L71 42 Z" fill="#8fa0ad" />
        </g>
      )
      break
    case 'length':
      body = (
        <g transform="rotate(-12 40 40)">
          <path d="M10 22 H56 L68 28 L56 34 H10 Z" fill="#f6d58e" stroke="#d9a21f" strokeWidth="1.5" />
          <rect x="4" y="22" width="9" height="12" rx="3" fill={C.red} />
          <rect x="4" y="42" width="72" height="20" rx="3" fill="#fdeab8" stroke="#d9b56a" strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={8 + i * 8} x2={8 + i * 8} y1="42" y2={i % 2 ? 49 : 54} stroke={C.ink} strokeWidth="1.8" />
          ))}
        </g>
      )
      break
    case 'capacity':
      body = (
        <g>
          <path d="M54 26 Q72 26 70 42 Q68 55 53 53" fill="none" stroke="#7ba6bb" strokeWidth="4.5" />
          <path d="M16 12 H56 L53 68 H21 Z" fill="#eef7f9" stroke="#7ba6bb" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 28 H55 L52.5 66 H22.5 Z" fill="#9fd0e0" />
          <path d="M19 38 H32 M20 50 H32" stroke="#fff" strokeWidth="2.5" />
        </g>
      )
      break
    case 'en-casa':
      body = (
        <g>
          <path d="M12 40 L40 14 L68 40" fill="none" stroke="#c8795a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 38 L40 20 L60 38 V70 H20 Z" fill="#f4ecd8" />
          <path d="M36 36 H44 V46 L52 62 Q53 66 49 66 H31 Q27 66 28 62 L36 46 Z" fill="#fffdf7" stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 56 H48 L51 63 H29 Z" fill={C.peach} />
        </g>
      )
      break
    case 'exp-float':
      body = (
        <g>
          <path d="M12 26 H68 V62 Q68 68 62 68 H18 Q12 68 12 62 Z" fill="#eef7f9" />
          <path d="M12 38 Q22 34 31 38 T50 38 T68 38 V62 Q68 68 62 68 H18 Q12 68 12 62 Z" fill="#9fd0e0" />
          <circle cx="29" cy="35" r="10" fill={C.peach} />
          <circle cx="53" cy="60" r="7" fill="#8fa0ad" />
          <path d="M12 26 V62 Q12 68 18 68 H62 Q68 68 68 62 V26" fill="none" stroke="#7ba6bb" strokeWidth="3" strokeLinecap="round" />
        </g>
      )
      break
    case 'exp-magnet':
      body = (
        <g>
          <path d="M18 52 V34 A22 22 0 0 1 62 34 V52 H47 V35 A7 7 0 0 0 33 35 V52 Z" fill={C.red} />
          <path d="M18 43 H33 V52 H18 Z M47 43 H62 V52 H47 Z" fill="#dfe5e8" />
          <path d="M25 58 V66 M40 56 V64 M55 58 V66" stroke="#8fa0ad" strokeWidth="4" strokeLinecap="round" />
        </g>
      )
      break
    case 'exp-mix':
      body = (
        <g>
          <circle cx="30" cy="30" r="19" fill="#f7cf3d" opacity="0.9" />
          <circle cx="52" cy="30" r="19" fill="#5b9bd0" opacity="0.85" />
          <path d="M41 14.5 A19 19 0 0 1 41 45.5 A19 19 0 0 1 41 14.5 Z" fill="#6fae5a" />
          <path d="M41 50 V66 M35 60 L41 67 L47 60" stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
      break
    case 'exp-heat':
      body = (
        <g>
          <path d="M34 16 A6 6 0 0 1 46 16 V46 A13 13 0 1 1 34 46 Z" fill="#fffdf7" stroke="#8fa0ad" strokeWidth="3" />
          <circle cx="40" cy="56" r="8" fill={C.red} />
          <path d="M40 54 V28" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
          <circle cx="16" cy="28" r="8" fill="#f2c14e" />
          <path d="M64 19 V37 M56 23.5 L72 32.5 M72 23.5 L56 32.5" stroke="#7fb6cf" strokeWidth="3" strokeLinecap="round" />
        </g>
      )
      break
    case 'exp-light':
      body = (
        <g>
          <path d="M24 22 L70 8 V60 L24 36 Z" fill="#fdeab8" />
          <rect x="6" y="23" width="14" height="12" rx="2" fill="#6b7f95" />
          <path d="M20 23 L27 18 V40 L20 35 Z" fill="#8fa3b8" />
          <circle cx="48" cy="34" r="9" fill={C.peach} />
          <path d="M44 42 H52 V62 H44 Z" fill={C.peach} />
          <path d="M52 62 H74 L70 68 H46 Z" fill={C.ink} opacity="0.45" />
        </g>
      )
      break
    case 'exp-fair':
      body = (
        <g>
          {[22, 58].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 50 V${i ? 38 : 22}`} stroke="#6fae5a" strokeWidth="4" strokeLinecap="round" />
              <path d={`M${x} ${i ? 40 : 30} q-12 -8 -13 2 q6 6 13 -2 q12 -8 13 2 q-6 6 -13 -2 Z`} fill={i ? '#c9b65a' : '#6fae5a'} />
              <path d={`M${x - 13} 50 H${x + 13} L${x + 9} 69 H${x - 9} Z`} fill="#d0825f" />
            </g>
          ))}
          <path d="M22 5 Q14 16 22 18 Q30 16 22 5 Z" fill="#5fb3d6" />
        </g>
      )
      break
    default:
      body = <circle cx="40" cy="40" r="20" fill={C.sand} />
  }
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.ink} />
        </marker>
      </defs>
      <ellipse cx="40" cy="72" rx="30" ry="5" fill="#000" opacity="0.07" />
      {body}
    </svg>
  )
}

/** Íconos de línea para las materias. */
export function SubjectIcon({ id, size = 30 }: { id: string; size?: number }) {
  const common = { stroke: '#2f5d46', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const paths: Record<string, React.ReactNode> = {
    math: (
      <>
        <rect x="4" y="4" width="10" height="10" rx="2" {...common} />
        <rect x="18" y="4" width="10" height="10" rx="2" {...common} />
        <rect x="4" y="18" width="10" height="10" rx="2" {...common} />
        <path d="M23 18 v10 M18 23 h10" {...common} />
        <path d="M7 9 h4 M23 7 v4 M21 9 h4" {...common} />
      </>
    ),
    logic: (
      <>
        <path d="M16 4 a8 8 0 0 1 5 14 v3 h-10 v-3 a8 8 0 0 1 5 -14z" {...common} />
        <path d="M12 25 h8 M13 28 h6" {...common} />
      </>
    ),
    reading: (
      <>
        <path d="M4 7 q6 -2 12 2 q6 -4 12 -2 v18 q-6 -2 -12 2 q-6 -4 -12 -2z" {...common} />
        <path d="M16 9 v18" {...common} />
      </>
    ),
    english: (
      <>
        <path d="M5 6 h22 v14 h-12 l-6 5 v-5 h-4z" {...common} />
        <path d="M11 16 l3 -7 l3 7 M12 14 h4 M20 9 v7" {...common} />
      </>
    ),
    experiments: (
      <>
        <path d="M12 4 h8 M13 4 v8 l-7 12 a2 2 0 0 0 2 3 h16 a2 2 0 0 0 2 -3 l-7 -12 v-8" {...common} />
        <path d="M9 20 h14" {...common} />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      {paths[id]}
    </svg>
  )
}

export function Stars({ filled, total = 5, size = 18 }: { filled: number; total?: number; size?: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${filled} de ${total} estrellas`}>
      {Array.from({ length: total }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size}>
          <path
            d="M12 2.5 l2.9 6 6.6 .8 -4.9 4.5 1.3 6.5 -5.9 -3.3 -5.9 3.3 1.3 -6.5 -4.9 -4.5 6.6 -.8z"
            fill={i < filled ? '#f2c14e' : 'none'}
            stroke={i < filled ? '#d9a21f' : '#8a8a72'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  )
}
