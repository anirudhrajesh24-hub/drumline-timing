import { describe, expect, it } from 'vitest'
import { blockBootstrap, mean, variance } from '../src/stats/stats.ts'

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
})
