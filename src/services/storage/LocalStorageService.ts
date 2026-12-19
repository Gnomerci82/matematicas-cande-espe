import type { ChildProfile, ProfileId } from '../../core/profile/types'
import { emptyDocument, migrate, type StoredDocument } from './migrations'
import type { IStorageService, KeyValueStore } from './types'

const KEY = 'isla-ideas:v1'

export class LocalStorageService implements IStorageService {
  private store: KeyValueStore
  constructor(store: KeyValueStore) {
    this.store = store
  }

  private read(): StoredDocument {
    const raw = this.store.getItem(KEY)
    if (!raw) return emptyDocument()
    try {
      return migrate(JSON.parse(raw))
    } catch {
      // Copia de seguridad del dato ilegible antes de empezar de cero.
      this.store.setItem(`${KEY}:backup-${Date.now()}`, raw)
      return emptyDocument()
    }
  }

  private write(doc: StoredDocument) {
    this.store.setItem(KEY, JSON.stringify(doc))
  }

  async listProfiles(): Promise<ChildProfile[]> {
    const doc = this.read()
    return doc.order.map((id) => doc.profiles[id]).filter(Boolean)
  }

  async loadProfile(id: ProfileId) {
    return this.read().profiles[id] ?? null
  }

  async saveProfile(profile: ChildProfile) {
    const doc = this.read()
    if (!doc.profiles[profile.id]) doc.order.push(profile.id)
    doc.profiles[profile.id] = profile
    this.write(doc)
  }

  async deleteProfile(id: ProfileId) {
    const doc = this.read()
    delete doc.profiles[id]
    doc.order = doc.order.filter((x) => x !== id)
    this.write(doc)
  }
}

export class MemoryStore implements KeyValueStore {
  private data = new Map<string, string>()
  getItem(k: string) {
    return this.data.get(k) ?? null
  }
  setItem(k: string, v: string) {
    this.data.set(k, v)
  }
  removeItem(k: string) {
    this.data.delete(k)
  }
  keys() {
    return [...this.data.keys()]
  }
}
