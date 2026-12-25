import { describe, expect, it } from 'vitest'
import { seeded } from '../src/sim/sim.ts'

describe('seeded random numbers', () => {
  const take = (seed: number, count: number) => Array.from({ length: count }, seeded(seed))
  it('repeats exactly for the same seed', () => expect(take(7, 20)).toEqual(take(7, 20)))
  it('changes with the seed', () => expect(take(7, 20)).not.toEqual(take(8, 20)))
  it('stays between 0 and 1, centred on a half', () => {
    const x = take(1, 5000)
    expect(x.every((v) => v >= 0 && v < 1)).toBe(true)
    expect(x.reduce((a, b) => a + b, 0) / x.length).toBeCloseTo(0.5, 1)
  })
})
