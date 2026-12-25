import { useSyncExternalStore } from 'react'
import { sampleSession } from './sample.ts'
import type { Hit } from './serial/protocol.ts'
import { addRep, type Session, type Setup } from './session.ts'
import { CONTROLS, type SimControls } from './sim/controls.ts'
import type { Everything } from './store/store.ts'

interface State {
  session: Session // the reps on the Results screen
  index: number // which rep is showing
  setup: Setup // what the next rep will be
  sim: SimControls
  source: 'simulator' | 'arduino'
  startNow: boolean // set by "Run it again", so Record starts by itself
  saved: Everything // what's in this browser's storage
  problem: string | null // a storage problem, shown on every screen until it clears
}

const first = sampleSession()
let state: State = {
  session: first,
  index: 0,
  setup: first.setup,
  sim: CONTROLS.pad4Early, // matches the sample, so running it again carries on the same story
  source: 'simulator',
  startNow: false,
  saved: { sessions: [], checks: [] },
  problem: null,
}
const listeners = new Set<() => void>()

/**
 * Kept outside React because hits, replays and the USB cable all report back at their own time,
 * and they need the state as it is now, not as it was when a screen was drawn.
 */
export const app = {
  get: () => state,
  set: (change: Partial<State>) => {
    state = { ...state, ...change }
    listeners.forEach((l) => l())
  },
  listen: (l: () => void) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
}
export const useApp = () => useSyncExternalStore(app.listen, app.get)

export function finishRep(hits: Hit[], simulated: boolean) {
  const session = addRep(state.session, state.setup, simulated, hits)
  app.set({ session, index: session.reps.length - 1 })
}

/** The fix it loop: same exercise, same session, one more rep. */
export const runItAgain = () => app.set({ setup: state.session.setup, startNow: true })
