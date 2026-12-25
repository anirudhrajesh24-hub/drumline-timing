import { describe, expect, it } from 'vitest'
import { sampleSession } from '../src/sample.ts'
import { addRep, setupKey } from '../src/session.ts'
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
