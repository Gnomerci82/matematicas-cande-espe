import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createProfile, defaultPreferencesForAge } from '../core/profile/factory'
import type { AvatarConfig, ChildProfile } from '../core/profile/types'
import { useProfiles } from '../app/profiles'
import { useServices } from '../app/services'
import { en } from '../services/voice/language'
import type { VoiceOption } from '../services/voice/types'
import { AVATAR_COLORS, Avatar, CHARACTERS } from '../ui/Avatar'
import { useVolume } from '../ui/VolumeButton'

const ACCESSORIES: { id: NonNullable<AvatarConfig['accessory']>; label: string }[] = [
  { id: 'ninguno', label: 'Nada' },
  { id: 'mono', label: 'Moño' },
  { id: 'corona', label: 'Corona' },
  { id: 'estrella', label: 'Estrella' },
]

/** Pantalla para la persona adulta: nombre, edad, avatar y voz. */
export function ProfileEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profiles, save, remove } = useProfiles()
  const { voice } = useServices()
  const existing = profiles.find((p) => p.id === id)

  const [name, setName] = useState(existing?.displayName ?? '')
  const [age, setAge] = useState(existing?.age ?? 6)
  const [avatar, setAvatar] = useState<AvatarConfig>(existing?.avatar ?? { character: 'nube', color: '#bfe3ff', accessory: 'ninguno' })
  const [prefs, setPrefs] = useState<ChildProfile['preferences']>(existing?.preferences ?? defaultPreferencesForAge(6))
  const [voices, setVoices] = useState<VoiceOption[]>(() => voice.listSpanishVoices())
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [volume, setVolume] = useVolume()

  useEffect(() => voice.onVoicesChanged(() => setVoices(voice.listSpanishVoices())), [voice])

  const onSave = async () => {
    if (!name.trim()) return
    const profile: ChildProfile = existing
      ? { ...existing, displayName: name.trim(), age, avatar, preferences: prefs }
      : { ...createProfile({ displayName: name, age, avatar }), preferences: prefs }
    await save(profile)
    navigate('/')
  }

  return (
    <main className="flex h-full flex-col overflow-y-auto p-6">
      <header className="mb-4 flex items-center gap-4">
        <button onClick={() => navigate('/')} aria-label="Volver" className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md">
          ⬅
        </button>
        <h1 className="text-3xl font-extrabold">{existing ? 'Editar perfil' : 'Nuevo perfil'}</h1>
        <span className="text-lg text-slate-500">(para un adulto)</span>
      </header>

      <div className="grid flex-1 grid-cols-[auto_1fr] gap-8">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-white p-6 shadow-lg">
          <Avatar config={avatar} size={220} />
          <span className="text-3xl font-extrabold">{name || 'Nombre'}</span>
        </div>

        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2 text-xl font-bold">
            Nombre
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} className="h-14 rounded-2xl border-2 border-slate-200 px-4 text-2xl" />
          </label>

          <div className="flex flex-col gap-2 text-xl font-bold">
            Edad
            <div className="flex gap-2">
              {[4, 5, 6, 7, 8, 9, 10].map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    setAge(a)
                    if (!existing) setPrefs(defaultPreferencesForAge(a))
                  }}
                  className={`h-14 w-14 rounded-2xl text-2xl ${a === age ? 'bg-sea text-white' : 'bg-white shadow'}`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xl font-bold">
            Personaje
            <div className="flex gap-3">
              {CHARACTERS.map((c) => (
                <button
                  key={c.id}
                  aria-label={c.label}
                  onClick={() => setAvatar({ ...avatar, character: c.id, color: c.defaultColor })}
                  className={`rounded-2xl bg-white p-1 shadow ${avatar.character === c.id ? 'ring-4 ring-sea' : ''}`}
                >
                  <Avatar config={{ character: c.id, color: c.defaultColor }} size={72} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xl font-bold">
            Color
            {AVATAR_COLORS.map((col) => (
              <button
                key={col}
                aria-label={`Color ${col}`}
                onClick={() => setAvatar({ ...avatar, color: col })}
                style={{ background: col }}
                className={`h-14 w-14 rounded-full border-2 border-slate-200 ${avatar.color === col ? 'ring-4 ring-sea' : ''}`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xl font-bold">
            Accesorio
            {ACCESSORIES.map((a) => (
              <button
                key={a.id}
                onClick={() => setAvatar({ ...avatar, accessory: a.id })}
                className={`h-14 rounded-2xl px-4 ${avatar.accessory === a.id ? 'bg-sea text-white' : 'bg-white shadow'}`}
              >
                {a.label}
              </button>
            ))}
          </div>

          <fieldset className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow">
            <legend className="px-2 text-xl font-bold">Voz</legend>
            {!voice.supported && <p className="text-orange-700">Este navegador no tiene voz. Usá Chrome.</p>}
            <select
              value={prefs.voiceURI ?? ''}
              onChange={(e) => setPrefs({ ...prefs, voiceURI: e.target.value || undefined })}
              className="h-14 rounded-xl border-2 border-slate-200 px-3 text-lg"
            >
              <option value="">Automática (la mejor en español)</option>
              {voices.map((v) => (
                <option key={v.uri} value={v.uri}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <label className="flex items-center gap-4 text-lg">
              Velocidad
              <input
                type="range"
                min={0.6}
                max={1.1}
                step={0.05}
                value={prefs.speechRate}
                onChange={(e) => setPrefs({ ...prefs, speechRate: Number(e.target.value) })}
                className="h-10 flex-1"
              />
              <span className="w-12 tabular-nums">{prefs.speechRate.toFixed(2)}</span>
            </label>
            <label className="flex items-center gap-4 text-lg">
              Volumen
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-10 flex-1"
              />
              <span className="w-12 tabular-nums">{Math.round(volume * 100)}%</span>
            </label>
            <p className="-mt-2 text-sm text-slate-500">El volumen vale para toda la tablet. También se cambia con el parlante de arriba a la derecha.</p>
            <label className="flex items-center gap-3 text-lg">
              <input type="checkbox" checked={prefs.autoSpeak} onChange={(e) => setPrefs({ ...prefs, autoSpeak: e.target.checked })} className="h-7 w-7" />
              Leer en voz alta automáticamente
            </label>
            <button
              onClick={() => void voice.speak(`¡Hola${name ? `, ${name}` : ''}! ¿Jugamos con los números? Primero miramos, después contamos. ¡Muy bien!`, { rate: prefs.speechRate, voiceURI: prefs.voiceURI })}
              className="h-14 self-start rounded-2xl bg-sun px-5 text-lg font-bold"
            >
              🔊 Probar voz
            </button>
            <button onClick={() => void voice.speak(`En inglés, gato se dice ${en('cat')}. ${en('I like cats!')}`, { rate: prefs.speechRate, voiceURI: prefs.voiceURI })} className="h-14 self-start rounded-2xl bg-sun px-5 text-lg font-bold">
              🔊 Probar voz en inglés
            </button>
            {voice.supported && voices.length > 0 && !voice.hasEnglish && (
              <p className="text-orange-700">No encontramos una voz en inglés. En la tablet: Ajustes → Texto a voz → Google → Instalar datos de voz → Inglés.</p>
            )}
          </fieldset>

          <div className="flex gap-4 pb-6">
            <button onClick={() => void onSave()} disabled={!name.trim()} className="h-16 rounded-2xl bg-sea px-8 text-2xl font-extrabold text-white shadow-md disabled:opacity-40">
              Guardar
            </button>
            {existing &&
              (confirmDelete ? (
                <button onClick={() => void remove(existing.id).then(() => navigate('/'))} className="h-16 rounded-2xl bg-red-500 px-6 text-xl font-bold text-white">
                  Sí, borrar perfil y progreso
                </button>
              ) : (
                <button onClick={() => setConfirmDelete(true)} className="h-16 rounded-2xl bg-white px-6 text-xl font-bold text-red-500 shadow">
                  Borrar perfil
                </button>
              ))}
          </div>
        </div>
      </div>
    </main>
  )
}
