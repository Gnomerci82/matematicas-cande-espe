import { describe, expect, it } from 'vitest'
import { createProfile } from '../src/core/profile/factory'
import { LocalStorageService, MemoryStore } from '../src/services/storage/LocalStorageService'
import { CURRENT_SCHEMA_VERSION, migrate } from '../src/services/storage/migrations'

const avatar = { character: 'nube' as const, color: '#bfe3ff' }

describe('LocalStorageService', () => {
  it('guarda y lista perfiles en orden de creación', async () => {
    const s = new LocalStorageService(new MemoryStore())
    const a = createProfile({ displayName: 'A', age: 8, avatar })
    const b = createProfile({ displayName: 'B', age: 6, avatar })
    await s.saveProfile(a)
    await s.saveProfile(b)
    expect((await s.listProfiles()).map((p) => p.displayName)).toEqual(['A', 'B'])
  })

  it('mantiene el progreso de cada perfil separado', async () => {
    const s = new LocalStorageService(new MemoryStore())
    const a = createProfile({ displayName: 'A', age: 8, avatar })
    const b = createProfile({ displayName: 'B', age: 6, avatar })
    await s.saveProfile(a)
    await s.saveProfile(b)
    await s.saveProfile({ ...a, shells: 5 })
    expect((await s.loadProfile(a.id))?.shells).toBe(5)
    expect((await s.loadProfile(b.id))?.shells).toBe(0)
  })

  it('borra un perfil', async () => {
    const s = new LocalStorageService(new MemoryStore())
    const a = createProfile({ displayName: 'A', age: 8, avatar })
    await s.saveProfile(a)
    await s.deleteProfile(a.id)
    expect(await s.listProfiles()).toEqual([])
  })

  it('hace copia de seguridad si el dato está roto y no se cae', async () => {
    const store = new MemoryStore()
    store.setItem('isla-ideas:v1', '{roto')
    const s = new LocalStorageService(store)
    expect(await s.listProfiles()).toEqual([])
    expect(store.keys().some((k) => k.includes('backup'))).toBe(true)
  })
})

describe('migrate', () => {
  it('devuelve un documento vacío ante basura', () => {
    expect(migrate(null).schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(migrate({ foo: 1 }).profiles).toEqual({})
  })
})

describe('createProfile', () => {
  it('pone voz más lenta para menores de 7', () => {
    expect(createProfile({ displayName: 'C', age: 6, avatar }).preferences.speechRate).toBeLessThan(
      createProfile({ displayName: 'E', age: 8, avatar }).preferences.speechRate,
    )
  })
})
