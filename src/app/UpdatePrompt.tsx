import { useRegisterSW } from 'virtual:pwa-register/react'

/** Aviso discreto cuando la app quedó lista para usar sin internet. */
export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW()
  if (!offlineReady) return null
  return (
    <button
      onClick={() => setOfflineReady(false)}
      className="fixed bottom-4 right-4 z-50 rounded-2xl bg-white px-5 py-3 text-lg font-bold text-teal-700 shadow-lg"
    >
      ✅ Lista para usar sin internet
    </button>
  )
}
