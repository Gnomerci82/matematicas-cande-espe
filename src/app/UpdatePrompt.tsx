import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** Aviso discreto cuando la app quedó lista para usar sin internet. */
export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW()
  useEffect(() => {
    if (!offlineReady) return
    const t = window.setTimeout(() => setOfflineReady(false), 5000)
    return () => window.clearTimeout(t)
  }, [offlineReady, setOfflineReady])
  if (!offlineReady) return null
  return (
    <button
      onClick={() => setOfflineReady(false)}
      className="fixed bottom-4 right-4 z-50 card-paper px-5 py-3 text-lg font-bold text-ink"
    >
      ✅ Lista para usar sin internet
    </button>
  )
}
