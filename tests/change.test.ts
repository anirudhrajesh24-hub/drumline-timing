import { describe, expect, it } from 'vitest'
import { isHabit, smallestRealChange, tCritical } from '../src/stats/stats.ts'

describe('change over time', () => {
  it('habit needs three reps the same way', () => {
    expect(isHabit([-9, -8, -12])).toBe(true)
    expect(isHabit([-9, 8, -12])).toBe(false)
    expect(isHabit([-9, -8])).toBe(false)
  })
  it('smallest real change by hand', () => {
    const r = smallestRealChange(
      [
        [10, 12, 14],
        [9, 11, 13],
      ],
      3,
    )! // both variances are 4
    expect([r.sd, r.df, r.early]).toEqual([2, 4, true])
    expect(r.change).toBeCloseTo(2.776 * 2 * Math.sqrt(2 / 3), 6)
  })
  it('t values', () => {
    expect(tCritical(10)).toBe(2.228)
    expect(tCritical(60)).toBeCloseTo(2.0, 2)
  })
})
