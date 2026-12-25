import type { Hit } from '../serial/protocol.ts'
import type { Setup } from '../session.ts'
import { DamagedData, list, readHits, readSetup } from './validate.ts'

type Loose = Record<string, unknown>

/**
 * Tests are saved as raw hits, not as a pass or fail, so an old run can still be measured again if
 * the math changes. These read a run back, or return null if it's damaged.
 */
const reader =
  <T>(read: (d: Loose) => T) =>
  (data: unknown): T | null => {
    try {
      return read(data as Loose)
    } catch (error) {
      if (error instanceof DamagedData || error instanceof TypeError) return null
      throw error
    }
  }
const within = (x: unknown, min: number, max: number): number => {
  if (typeof x !== 'number' || !Number.isInteger(x) || x < min || x > max) throw new DamagedData('Bad number')
  return x
}
const pad = (x: unknown) => within(x, 1, 6)
const hits = (x: unknown): Hit[] => readHits(x, 6)

export const savedSamePad = reader((d) => ({ a: pad(d.a), b: pad(d.b), hits: hits(d.hits) }))
export const savedBleed = reader((d) => ({
  struck: pad(d.struck),
  beside: pad(d.beside),
  hits: hits(d.hits),
}))
export const savedMiss = reader((d) => ({
  pad: pad(d.pad),
  bpm: within(d.bpm, 20, 400),
  notesPerBeat: within(d.notesPerBeat, 1, 12),
  hits: hits(d.hits),
}))

export interface EarData {
  setup: Setup
  reps: { hits: Hit[]; score: number }[]
}
export const savedEar = reader<EarData>((d) => ({
  setup: readSetup(d.setup),
  reps: list(d.reps, 'reps', 100).map((r) => {
    const rep = r as Loose
    return { hits: hits(rep.hits), score: within(rep.score, 1, 10) }
  }),
}))
