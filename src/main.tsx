import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { fitScreen } from './app/fitScreen'
import '@fontsource-variable/nunito'
import './index.css'

const root = document.getElementById('root')!
fitScreen(root)

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
