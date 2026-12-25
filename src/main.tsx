import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadLibrary } from './library.ts'
import { App } from './ui/App.tsx'
import './ui/style.css'
import { applyLook } from './ui/look.ts'

applyLook()
void loadLibrary()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
