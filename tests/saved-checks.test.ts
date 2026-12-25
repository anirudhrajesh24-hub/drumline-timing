import { expect, it } from 'vitest'
import { simulate } from '../src/sim/sim.ts'
import { savedEar, savedSamePad } from '../src/store/saved-checks.ts'

const hits = simulate({ pads: 2, notes: 4 })

it('reads a saved test back', () => {
  expect(savedSamePad({ a: 1, b: 2, hits })).toEqual({ a: 1, b: 2, hits })
})
it('returns null for a damaged one', () => {
  for (const bad of [null, {}, { a: 1, b: 9, hits }, { a: 1, b: 2, hits: [{ pad: 1 }] }])
    expect(savedSamePad(bad)).toBeNull()
  const setup = { exercise: 'Test', bpm: 100, notesPerBeat: 4, pads: 5 }
  expect(savedEar({ setup, reps: [{ hits, score: 11 }] })).toBeNull()
  expect(savedEar({ setup, reps: [{ hits, score: 10 }] })!.reps.length).toBe(1)
})
