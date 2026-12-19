import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../app/profiles'
import { Avatar } from './Avatar'

export function TopBar({ title, back, right }: { title: string; back?: string; right?: ReactNode }) {
  const navigate = useNavigate()
  const { current } = useProfiles()
  return (
    <header className="flex items-center gap-4 px-6 py-3">
      {back && (
        <button
          aria-label="Volver"
          onClick={() => navigate(back)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md active:scale-95"
        >
          ⬅
        </button>
      )}
      <h1 className="flex-1 text-3xl font-extrabold">{title}</h1>
      {right}
      {current && (
        <div className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 shadow-md">
          <Avatar config={current.avatar} size={52} />
          <span className="text-xl font-bold">{current.displayName}</span>
          <span className="text-lg">🐚 {current.shells}</span>
        </div>
      )}
    </header>
  )
}
