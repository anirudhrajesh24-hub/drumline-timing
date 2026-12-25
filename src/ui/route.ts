import { useSyncExternalStore } from 'react'

/** Screens live after the #, because GitHub Pages only serves one page. */
const read = () => window.location.hash.replace(/^#\/?/, '').split('?')[0]!

const listen = (changed: () => void) => {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}

export const useRoute = () => useSyncExternalStore(listen, read)
export const go = (screen: string) => {
  window.location.hash = `/${screen}`
}
