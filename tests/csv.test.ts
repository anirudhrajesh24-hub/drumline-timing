import { describe, expect, it } from 'vitest'
import { newRep, newSession, type Setup } from '../src/session.ts'
import { simulate } from '../src/sim/sim.ts'
import { fromCsv, toCsv } from '../src/store/csv.ts'
import { DamagedData } from '../src/store/validate.ts'

const setup: Setup = { exercise: 'Eighths', bpm: 96, notesPerBeat: 2, pads: 4 }
const other: Setup = { exercise: 'Other', bpm: 120, notesPerBeat: 4, pads: 5 }
const reps = [1, 2].map((seed) => newRep(simulate({ pads: 4, notes: 8, seed })))

describe('CSV', () => {
  it('comes back with the same setup, reps, times', () => {
    const back = fromCsv(toCsv(newSession(setup, true, reps)), other)
    expect(back).toMatchObject({ setup, simulated: true, badLines: 0 })
    expect(back.reps.map((r) => r.length)).toEqual([32, 32])
    back.reps[1]!.forEach((h, i) => expect(h.timeMs).toBeCloseTo(reps[1]!.hits[i]!.timeMs, 2))
  })
  it('says SIMULATED on the first line', () => {
    expect(toCsv(newSession(setup, true, reps)).split('\n')[0]).toContain('SIMULATED')
    expect(toCsv(newSession(setup, false, reps))).not.toContain('SIMULATED')
  })
  it('reads a raw Arduino log', () => {
    const back = fromCsv('# ready pads=3\n1,1000,300\n3,2000,300\nnoise\n', other)
    expect(back).toMatchObject({ setup: { ...other, pads: 3 }, simulated: false, badLines: 1 })
  })
  it('survives a trip through a spreadsheet', () => {
    const messy =
      '\uFEFF' +
      toCsv(newSession(setup, true, reps))
        .replace(/^(#.*)$/gm, '$1,,')
        .replaceAll('\n', '\r\n')
    expect(fromCsv(messy, other)).toMatchObject({ setup, simulated: true, badLines: 0 })
  })
  it('refuses a file with no hits or an impossible setup', () => {
    expect(() => fromCsv('hello\nworld', other)).toThrow(DamagedData)
    expect(() => fromCsv('# bpm=fast\n1,1000,300', other)).toThrow(DamagedData)
  })
})
