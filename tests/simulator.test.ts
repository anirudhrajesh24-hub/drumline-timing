import { describe, expect, it } from 'vitest'
import { PRESETS, simulate, toLine } from '../src/sim/sim.ts'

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
  const averageTime = (pad: number, o = {}) => {
    const t = simulate({ notes: 400, ...o })
      .filter((h) => h.pad === pad)
      .map((h) => h.timeMs)
    return t.reduce((a, b) => a + b, 0) / t.length
  }
  it('moves one pad by its offset', () => {
    expect(averageTime(4, PRESETS.pad4Early) - averageTime(4)).toBeCloseTo(-18, 6)
    expect(averageTime(2, PRESETS.pad4Early) - averageTime(2)).toBeCloseTo(0, 6)
  })
  it('gets messier only after the fade starts', () => {
    const [plain, fading] = [simulate(), simulate(PRESETS.fallsApart)]
    const early = (h: { timeMs: number }) => h.timeMs < 1000 + 20 * 125
    expect(fading.filter(early)).toEqual(plain.filter(early))
    expect(fading.filter((h) => !early(h))).not.toEqual(plain.filter((h) => !early(h)))
  })
  it('drops about the right share of hits', () => {
    expect(simulate({ notes: 1000, missChance: 0.03 }).length / 5000).toBeCloseTo(0.97, 1)
    expect(simulate(PRESETS.missed).length).toBeLessThan(160)
  })
  it('writes a line the way the Arduino does', () => {
    expect(toLine({ pad: 4, timeMs: 18234.512, peak: 611 })).toBe('4,18234512,611')
  })
})
