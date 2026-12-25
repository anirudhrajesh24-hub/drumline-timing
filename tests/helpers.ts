import { groupHits, noteSpacing } from '../src/notes/group.ts'
import { simulate, type SimOptions } from '../src/sim/sim.ts'

export const rep = (o: Partial<SimOptions>) => {
  const { pads = 5, bpm = 120, notesPerBeat = 4 } = o
  return groupHits(simulate(o), pads, noteSpacing(bpm, notesPerBeat))
}
