import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { offline } from './scripts/offline-plugin.ts'

export default defineConfig({
  // GitHub Pages serves the site from a subfolder. Only the deploy workflow sets SITE_BASE,
  // so dev and preview stay at the plain root.
  base: process.env.SITE_BASE ?? '/',
  plugins: [react(), offline()],
  test: {
    include: ['tests/**/*.test.ts'],
    // The 200-rep tests need over 5 seconds on GitHub's slower machines.
    testTimeout: 30_000,
  },
})
