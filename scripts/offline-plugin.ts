import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import { COLORS, SITE_NAME } from '../src/my-line.ts'

/** Makes the built site installable, and saves every file so it opens with no internet. */
export function offline(): Plugin {
  let base = '/'
  let out = 'dist'
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      base = config.base
      out = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: `${base}manifest.webmanifest` } },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${base}icon-192.png` } },
      { tag: 'meta', attrs: { name: 'theme-color', content: COLORS.light.floor } },
    ],
    closeBundle() {
      const manifest = {
        name: SITE_NAME,
        short_name: SITE_NAME,
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: COLORS.light.floor,
        theme_color: COLORS.light.floor,
        icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
      }
      writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest))
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js')
        .map((f) =>
          join(f.parentPath, f.name)
            .slice(out.length + 1)
            .replaceAll('\\', '/'),
        )
        .sort()
      const hash = createHash('sha256')
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
      writeFileSync(join(out, 'sw.js'), worker(hash.digest('hex').slice(0, 12), files))
    },
  }
}

const worker = (version: string, files: string[]) => `
// Other sites can share this web address, so only ever touch caches with this name.
const PREFIX = 'drumline-timing-'
const CACHE = PREFIX + '${version}'
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (e) => {
  // 'reload' skips the browser's own cache, which could hand back files from the last version.
  const wanted = FILES.map((f) => new Request(f, { cache: 'reload' }))
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(wanted)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  const old = (names) => names.filter((n) => n.startsWith(PREFIX) && n !== CACHE)
  e.waitUntil(
    caches.keys().then((names) => Promise.all(old(names).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  const wanted = e.request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : e.request
  // Servers add a Vary header that makes a saved script look like the wrong file. Ours never vary.
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreVary: true })).then((hit) => hit || fetch(e.request)))
})
`
