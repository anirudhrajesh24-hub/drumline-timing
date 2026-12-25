import { expect, it } from 'vitest'
import type { Setup } from '../src/session.ts'
import { CONTROLS, simOptions } from '../src/sim/controls.ts'
import { PRESETS, simulate } from '../src/sim/sim.ts'

const setup: Setup = { exercise: 'Test', bpm: 120, notesPerBeat: 4, pads: 5 }

it.each(Object.keys(PRESETS) as (keyof typeof PRESETS)[])('%s plays the same as the core preset', (name) => {
  expect(simulate(simOptions(setup, CONTROLS[name], 32, 9))).toEqual(simulate({ ...PRESETS[name], seed: 9 }))
})
it('moves the odd pad onto the end of a shorter line', () => {
  expect(simOptions({ ...setup, pads: 3 }, CONTROLS.pad4Early, 32, 1).offsets).toEqual([0, 0, -18])
})
