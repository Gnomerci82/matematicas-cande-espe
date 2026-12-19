import { Navigate, Outlet } from 'react-router-dom'
import { useProfiles } from './profiles'

export function RequireProfile() {
  const { ready, current } = useProfiles()
  if (!ready) return null
  if (!current) return <Navigate to="/" replace />
  return <Outlet />
}
