import type { Setup } from '../session.ts'
import { PRESETS, type SimOptions } from './sim.ts'

/** What the simulator controls on the Record screen can change. */
export interface SimControls {
  sdMs: number // messiness
  oddPad: number // the one pad that can be pushed early or late
  oddMs: number
  fallsApart: boolean
  misses: boolean
}
export type PresetName = keyof typeof PRESETS

export const CONTROLS: Record<PresetName, SimControls> = {
  clean: { sdMs: 3, oddPad: 4, oddMs: 0, fallsApart: false, misses: false },
  pad4Early: { sdMs: 3, oddPad: 4, oddMs: PRESETS.pad4Early.offsets![3]!, fallsApart: false, misses: false },
  fallsApart: { sdMs: 3, oddPad: 4, oddMs: 0, fallsApart: true, misses: false },
  missed: { sdMs: 3, oddPad: 4, oddMs: 0, fallsApart: false, misses: true },
}

export function simOptions(setup: Setup, c: SimControls, notes: number, seed: number): Partial<SimOptions> {
  const odd = Math.min(c.oddPad, setup.pads) // pad 4 can't be early in a 3 pad line
  return {
    ...(c.fallsApart && PRESETS.fallsApart),
    ...(c.misses && PRESETS.missed),
    pads: setup.pads,
    bpm: setup.bpm,
    notesPerBeat: setup.notesPerBeat,
    notes,
    sdMs: c.sdMs,
    offsets: Array.from({ length: setup.pads }, (_, i) => (i + 1 === odd ? c.oddMs : 0)),
    seed,
  }
}
