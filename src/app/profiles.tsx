import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { ChildProfile } from '../core/profile/types'
import { useServices } from './services'

interface ProfilesValue {
  ready: boolean
  profiles: ChildProfile[]
  current: ChildProfile | null
  select(id: string | null): void
  save(profile: ChildProfile): Promise<void>
  remove(id: string): Promise<void>
}

const ProfilesContext = createContext<ProfilesValue | null>(null)
const CURRENT_KEY = 'isla-ideas:current'

export function ProfilesProvider({ children }: { children: ReactNode }) {
  const { storage } = useServices()
  const [profiles, setProfiles] = useState<ChildProfile[]>([])
  const [currentId, setCurrentId] = useState<string | null>(() => sessionStorage.getItem(CURRENT_KEY))
  const [ready, setReady] = useState(false)

  const reload = useCallback(async () => {
    setProfiles(await storage.listProfiles())
    setReady(true)
  }, [storage])

  useEffect(() => {
    void reload()
  }, [reload])

  const select = useCallback((id: string | null) => {
    setCurrentId(id)
    if (id) sessionStorage.setItem(CURRENT_KEY, id)
    else sessionStorage.removeItem(CURRENT_KEY)
  }, [])

  const save = useCallback(
    async (p: ChildProfile) => {
      await storage.saveProfile(p)
      await reload()
    },
    [storage, reload],
  )

  const remove = useCallback(
    async (id: string) => {
      await storage.deleteProfile(id)
      if (currentId === id) select(null)
      await reload()
    },
    [storage, reload, currentId, select],
  )

  const current = profiles.find((p) => p.id === currentId) ?? null

  return (
    <ProfilesContext.Provider value={{ ready, profiles, current, select, save, remove }}>
      {children}
    </ProfilesContext.Provider>
  )
}

export function useProfiles(): ProfilesValue {
  const ctx = useContext(ProfilesContext)
  if (!ctx) throw new Error('useProfiles fuera de ProfilesProvider')
  return ctx
}
