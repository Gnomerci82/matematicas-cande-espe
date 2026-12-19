import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { LocalRuleTutor } from '../core/tutor/LocalRuleTutor'
import type { ITutorService } from '../core/tutor/types'
import { LocalStorageService } from '../services/storage/LocalStorageService'
import type { IStorageService } from '../services/storage/types'
import { WebSpeechVoiceService } from '../services/voice/WebSpeechVoiceService'
import type { IVoiceService } from '../services/voice/types'

export interface Services {
  storage: IStorageService
  voice: IVoiceService
  tutor: ITutorService
}

const ServicesContext = createContext<Services | null>(null)

/** Único lugar donde se eligen las implementaciones. Cambiar a Gemini = cambiar una línea acá. */
export function ServicesProvider({ children }: { children: ReactNode }) {
  const services = useMemo<Services>(
    () => ({
      storage: new LocalStorageService(window.localStorage),
      voice: new WebSpeechVoiceService(),
      tutor: new LocalRuleTutor(),
    }),
    [],
  )
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>
}

export function useServices(): Services {
  const ctx = useContext(ServicesContext)
  if (!ctx) throw new Error('useServices fuera de ServicesProvider')
  return ctx
}
