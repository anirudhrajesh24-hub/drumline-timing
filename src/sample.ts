import { EXERCISES } from './my-line.ts'
import type { Session } from './session.ts'
import { PRESETS, simulate } from './sim/sim.ts'

/** What a first visit opens on, so there is something to play before anything is recorded. */
export function sampleSession(): Session {
  const { name, bpm, notesPerBeat, notes } = EXERCISES[0]!
  const now = new Date().toISOString()
  return {
    id: 'sample',
    startedAt: now,
    simulated: true,
    setup: { exercise: name, bpm, notesPerBeat, pads: 5 },
    reps: [
      { id: 'sample-1', recordedAt: now, hits: simulate({ ...PRESETS.pad4Early, bpm, notesPerBeat, notes }) },
    ],
  }
}
