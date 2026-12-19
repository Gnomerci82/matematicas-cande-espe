import { RouterProvider } from 'react-router-dom'
import { ProfilesProvider } from './profiles'
import { router } from './router'
import { ServicesProvider } from './services'
import { UpdatePrompt } from './UpdatePrompt'
import { RotateHint } from '../ui/RotateHint'

export function App() {
  return (
    <ServicesProvider>
      <ProfilesProvider>
        <RouterProvider router={router} />
        <RotateHint />
        <UpdatePrompt />
      </ProfilesProvider>
    </ServicesProvider>
  )
}
