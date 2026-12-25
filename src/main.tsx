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
// Only the built site works offline. In dev it would hide your latest changes.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
