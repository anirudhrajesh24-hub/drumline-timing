import { describe, expect, it } from 'vitest'
import { simulate } from '../src/sim/sim.ts'

describe('simulator', () => {
  it('plays every pad on every note, in time order', () => {
    const hits = simulate()
    expect(hits.length).toBe(5 * 32)
    expect(hits.every((h, i) => i === 0 || h.timeMs >= hits[i - 1]!.timeMs)).toBe(true)
  })
  it('puts notes at the right spacing', () => {
    const one = simulate({ pads: 1, sdMs: 0, bpm: 100, notesPerBeat: 2 })
    expect(one[1]!.timeMs - one[0]!.timeMs).toBeCloseTo(300, 6)
  })
})
