import type { ChildProfile } from '../../core/profile/types'

export const CURRENT_SCHEMA_VERSION = 1

export interface StoredDocument {
  schemaVersion: number
  profiles: Record<string, ChildProfile>
  order: string[]
}

type Migration = (doc: StoredDocument) => StoredDocument

/** migrations[n] lleva un documento de la versión n a la n + 1. */
const migrations: Record<number, Migration> = {}

export function emptyDocument(): StoredDocument {
  return { schemaVersion: CURRENT_SCHEMA_VERSION, profiles: {}, order: [] }
}

export function migrate(raw: unknown): StoredDocument {
  if (!raw || typeof raw !== 'object') return emptyDocument()
  let doc = raw as StoredDocument
  if (typeof doc.schemaVersion !== 'number' || !doc.profiles) return emptyDocument()
  while (doc.schemaVersion < CURRENT_SCHEMA_VERSION) {
    const step = migrations[doc.schemaVersion]
    if (!step) throw new Error(`Falta la migración desde la versión ${doc.schemaVersion}`)
    doc = step(doc)
  }
  if (!Array.isArray(doc.order)) doc.order = Object.keys(doc.profiles)
  return doc
}
