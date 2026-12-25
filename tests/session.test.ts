import { describe, expect, it } from 'vitest'
import { sampleSession } from '../src/sample.ts'
import { addRep, changeBeat, setupKey } from '../src/session.ts'
import { simulate } from '../src/sim/sim.ts'

describe('adding a rep', () => {
  const sample = sampleSession()
  const hits = simulate({ notes: 8 })
  it('carries on the same session for the same setup', () => {
    const next = addRep(sample, sample.setup, true, hits)
    expect(next.reps.length).toBe(2)
    expect(next.id).not.toBe('sample')
    expect(addRep(next, next.setup, true, hits)).toMatchObject({ id: next.id, reps: { length: 3 } })
  })
  it.each([{ bpm: 101 }, { exercise: 'Other' }, { pads: 4 }, { notesPerBeat: 2 }])(
    'starts a new session when %o changes',
    (change) => expect(addRep(sample, { ...sample.setup, ...change }, true, hits).reps.length).toBe(1),
  )
  it('never mixes real reps into a simulated session', () => {
    const real = addRep(sample, sample.setup, false, hits)
    expect(real).toMatchObject({ simulated: false, reps: { length: 1 } })
    expect(setupKey(real)).not.toBe(setupKey(sample))
  })
})

describe('changing the notes per beat', () => {
  const setup = { exercise: 'Sixteenths', bpm: 100, notesPerBeat: 4, pads: 5 }
  it('renames a plain rhythm, there and back', () => {
    const triplets = changeBeat(setup, 3)
    expect(triplets).toEqual({ ...setup, exercise: 'Triplets', notesPerBeat: 3 })
    expect(changeBeat(triplets, 4)).toEqual(setup)
  })
  it('keeps a name someone typed', () => {
    const typed = { ...setup, exercise: 'Warmup 2' }
    expect(changeBeat(typed, 3)).toEqual({ ...typed, notesPerBeat: 3 })
  })
})
