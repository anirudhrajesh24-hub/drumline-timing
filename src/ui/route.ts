import { useSyncExternalStore } from 'react'

/** Screens live after the #, because GitHub Pages only serves one page. */
const read = () => window.location.hash.replace(/^#\/?/, '')

const listen = (changed: () => void) => {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}

const useHash = () => useSyncExternalStore(listen, read)
export const useRoute = () => useHash().split('?')[0]!
/** Reads one value from the part after the ?, like r in #/shared?r=abc. */
export const useQuery = (name: string) => new URLSearchParams(useHash().split('?')[1]).get(name)
export const go = (screen: string) => {
  window.location.hash = `/${screen}`
}
