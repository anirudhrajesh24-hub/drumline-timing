import type { Hit } from './serial/protocol.ts'

/** What was played. Reps are only comparable when all four match. */
export interface Setup {
  exercise: string
  bpm: number
  notesPerBeat: number
  pads: number
}
export const BEAT_NAMES: Record<number, string> = {
  1: 'Quarters',
  2: 'Eighths',
  3: 'Triplets',
  4: 'Sixteenths',
  6: 'Sextuplets',
}

/** A rep named after its rhythm gets renamed with it. A name someone made up is theirs, so it stays. */
export function changeBeat(setup: Setup, notesPerBeat: number): Setup {
  const plain = Object.values(BEAT_NAMES).includes(setup.exercise)
  return { ...setup, notesPerBeat, exercise: (plain && BEAT_NAMES[notesPerBeat]) || setup.exercise }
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

/**
 * Adds a rep to the session it belongs to. A new exercise, tempo, pad count or data source starts a
 * new session, because those reps can't be compared.
 */
export function addRep(session: Session, setup: Setup, simulated: boolean, hits: Hit[]): Session {
  const rep = newRep(hits)
  if (setupKey(session) !== setupKey({ setup, simulated })) return newSession(setup, simulated, [rep])
  // The sample becomes a normal session once someone plays along with it.
  const id = session.id === 'sample' ? newId() : session.id
  return { ...session, id, reps: [...session.reps, rep] }
}
