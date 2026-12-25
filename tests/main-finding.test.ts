import { expect, it } from 'vitest'
import { newRep, newSession } from '../src/session.ts'
import { PRESETS, simulate, type SimOptions } from '../src/sim/sim.ts'
import { mainFinding } from '../src/stats/main-finding.ts'

const setup = { exercise: 'Test', bpm: 120, notesPerBeat: 4, pads: 5 }
const { clean, pad4Early } = PRESETS
const session = (...reps: Partial<SimOptions>[]) =>
  newSession(
    setup,
    true,
    reps.map((o, i) => newRep(simulate({ ...o, seed: i + 1 }))),
  )

it('puts a habit first, even after a good rep', () => {
  const main = mainFinding(session(pad4Early, pad4Early, pad4Early, clean, clean, clean, clean))
  expect(main).toMatchObject({ reps: 3, said: { habit: true, pad: { pad: 4 } } })
})
it('otherwise picks what came up most', () => {
  expect(mainFinding(session(clean, pad4Early, clean)).said.pad).toBeNull()
  expect(mainFinding(session(pad4Early, clean, pad4Early))).toMatchObject({ reps: 2, index: 2 })
})
