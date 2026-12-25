import type { Hit } from './serial/protocol.ts'

/** What was played. Reps are only comparable when all four match. */
export interface Setup {
  exercise: string
  bpm: number
  notesPerBeat: number
  pads: number
}
export interface Rep {
  id: string
  recordedAt: string // ISO date
  hits: Hit[]
}
/** Reps of one setup, played in one sitting. */
export interface Session {
  id: string
  startedAt: string // ISO date
  simulated: boolean // made-up data must say so everywhere, so the flag travels with it
  setup: Setup
  reps: Rep[]
}

export const newId = () => crypto.randomUUID()

/** Simulated and real sessions never share a key, so they can't end up in one comparison. */
export const setupKey = (s: Pick<Session, 'setup' | 'simulated'>) =>
  JSON.stringify([s.setup.exercise, s.setup.bpm, s.setup.notesPerBeat, s.setup.pads, s.simulated])

export const newRep = (hits: Hit[]): Rep => ({ id: newId(), recordedAt: new Date().toISOString(), hits })

export const newSession = (setup: Setup, simulated: boolean, reps: Rep[]): Session => ({
  id: newId(),
  startedAt: new Date().toISOString(),
  simulated,
  setup,
  reps,
})
