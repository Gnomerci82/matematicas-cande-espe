import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { Avatar } from './Avatar'
import { VolumeButton } from './VolumeButton'

export function TopBar({ title, back, right, below }: { title: string; back?: string; right?: ReactNode; below?: ReactNode }) {
  const navigate = useNavigate()
  const { current } = useProfiles()
  return (
    <header className="flex items-center gap-4 px-6 py-3">
      {back && (
        <button
          aria-label="Volver"
          onClick={() => navigate(back)}
          className="card-paper flex h-16 w-16 items-center justify-center !rounded-full text-3xl text-ink active:translate-y-1"
        >
          ←
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className={`${below ? 'text-2xl leading-tight' : 'text-4xl'} font-black tracking-tight text-ink`}>{title}</h1>
        {below}
      </div>
      {right}
      <VolumeButton />
      {current && (
        <div className="card-paper flex items-center gap-2 !rounded-full py-1 pl-1 pr-4">
          <Avatar config={current.avatar} size={52} />
          <span className="text-xl font-extrabold text-ink">{current.displayName}</span>
          <span className="rounded-full bg-sage px-3 py-1 text-lg font-bold text-ink">🐚 {current.shells}</span>
        </div>
      )}
    </header>
  )
}
