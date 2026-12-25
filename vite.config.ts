import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves the site from a subfolder. Only the deploy workflow sets SITE_BASE,
  // so dev and preview stay at the plain root.
  base: process.env.SITE_BASE ?? '/',
  plugins: [react()],
})
