import { splitLanguages } from '../services/voice/language'

/** Muestra un texto y pinta de otro color lo que está en inglés. */
export function Bilingual({ children }: { children: string }) {
  return splitLanguages(children).map((p, i) =>
    p.lang === 'en' ? (
      <span key={i} lang="en" className="text-[#b0562a]">
        {p.text}
      </span>
    ) : (
      p.text
    ),
  )
}
