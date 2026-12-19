import type { ChildProfile, ProfileId } from '../../core/profile/types'

/** Contrato de persistencia. Hoy localStorage; mañana IndexedDB o nube. */
export interface IStorageService {
  listProfiles(): Promise<ChildProfile[]>
  loadProfile(id: ProfileId): Promise<ChildProfile | null>
  saveProfile(profile: ChildProfile): Promise<void>
  deleteProfile(id: ProfileId): Promise<void>
}

/** Mínimo de la API de Storage que usamos, para poder testear sin navegador. */
export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
