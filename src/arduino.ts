import { useSyncExternalStore } from 'react'
import { app } from './app-state.ts'
import { createHub, DEFAULT_THRESHOLD } from './serial/hub.ts'
import { browserSerial } from './serial/web-serial.ts'
import { lights } from './ui/lights.ts'

const KEY = 'drumline-timing:trigger-levels'

function savedLevels(): number[] | undefined {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const ok =
      Array.isArray(x) && x.length === 6 && x.every((t) => Number.isInteger(t) && t >= 20 && t <= 1000)
    return ok ? (x as number[]) : undefined
  } catch {
    return undefined
  }
}

/** One connection for the whole site, so changing screens doesn't restart the Arduino. */
export const hub = createHub(browserSerial(), savedLevels())
hub.onHit((h) => lights.flash(h.pad))

let starts = 0
hub.listen(() => {
  const s = hub.get()
  if (s.starts === starts) return
  starts = s.starts
  // The board knows how many pads are wired, so take its word for it.
  app.set({ source: 'arduino', setup: { ...app.get().setup, pads: Math.max(2, s.pads!) } })
})

export const useHub = () => useSyncExternalStore(hub.listen, hub.get)

export function setLevel(pad: number, threshold: number) {
  hub.setThreshold(pad, threshold)
  const levels = hub.get().thresholds
  try {
    if (levels.every((t) => t === DEFAULT_THRESHOLD)) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(levels))
  } catch {
    // It still works for this visit. It just won't be remembered.
  }
}
