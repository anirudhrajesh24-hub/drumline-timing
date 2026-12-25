import { describe, expect, it } from 'vitest'
import { PRESETS } from '../src/sim/sim.ts'
import { blockBootstrap, lateSpread, mean, padResults, variance } from '../src/stats/stats.ts'
import { rep } from './helpers.ts'

describe('block bootstrap', () => {
  const steps = Array.from({ length: 40 }, (_, i) => i)
  it('repeats exactly, in sorted order', () => {
    const out = blockBootstrap(steps, mean)
    expect(out).toEqual(blockBootstrap(steps, mean))
    expect(out.length).toBe(1000)
    expect(out.every((v, i) => i === 0 || v >= out[i - 1]!)).toBe(true)
  })
  it('centres on the real average', () => {
    expect(mean(blockBootstrap(steps, mean))).toBeCloseTo(mean(steps), 0)
  })
  it('spreads wider when mistakes come in streaks', () => {
    // Same 40 values. One order alternates, the other holds each value for ten notes.
    const spread = (x: number[]) => Math.sqrt(variance(blockBootstrap(x, mean)))
    const alternating = steps.map((i) => (i % 2 ? 10 : 0))
    const streaky = steps.map((i) => (Math.floor(i / 10) % 2 ? 10 : 0))
    expect(spread(streaky)).toBeGreaterThan(2 * spread(alternating))
  })
  it('gives each pad an average inside its interval', () => {
    const pads = padResults(rep({ ...PRESETS.pad4Early }).notes)
    expect(pads.map((p) => p.pad)).toEqual([1, 2, 3, 4, 5])
    expect(pads[3]!.average).toBeLessThan(-15)
    for (const p of pads) {
      expect(p.ci99.low).toBeLessThanOrEqual(p.ci95.low)
      expect(p.ci95.low).toBeLessThan(p.average)
      expect(p.ci95.high).toBeGreaterThan(p.average)
      expect(p.ci99.high).toBeGreaterThanOrEqual(p.ci95.high)
    }
  })
  it('stays quiet about a pad with under 8 notes', () => {
    expect(padResults(rep({ notes: 7 }).notes)).toEqual([])
  })
  it('sees a rep spread out at the end', () => {
    const wobble = (i: number) => (i * 7) % 3
    const gaps = Array.from({ length: 32 }, (_, i) => (i < 24 ? 8 : 25) + wobble(i))
    expect(lateSpread(gaps)).toMatchObject({ start: 9, end: 26, found: true })
    expect(lateSpread(gaps.slice(0, 20))!.found).toBe(false)
    expect(lateSpread(gaps.slice(0, 15))).toBeNull()
  })
})
