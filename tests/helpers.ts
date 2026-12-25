import { groupHits, noteSpacing } from '../src/notes/group.ts'
import { simulate, type SimOptions } from '../src/sim/sim.ts'
import { analyzeRep } from '../src/stats/stats.ts'

export const rep = (o: Partial<SimOptions>) => {
  const { pads = 5, bpm = 120, notesPerBeat = 4 } = o
  return groupHits(simulate(o), pads, noteSpacing(bpm, notesPerBeat))
}

export const share = (
  o: Partial<SimOptions>,
  hit: (f: ReturnType<typeof analyzeRep>['finding']) => boolean,
) => {
  let n = 0
  for (let seed = 1; seed <= 200; seed++) if (hit(analyzeRep(rep({ ...o, seed })).finding)) n++
  return n / 200
}
