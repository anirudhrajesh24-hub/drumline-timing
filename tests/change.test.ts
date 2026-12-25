import { describe, expect, it } from 'vitest'
import { isHabit } from '../src/stats/stats.ts'

describe('change over time', () => {
  it('habit needs three reps the same way', () => {
    expect(isHabit([-9, -8, -12])).toBe(true)
    expect(isHabit([-9, 8, -12])).toBe(false)
    expect(isHabit([-9, -8])).toBe(false)
  })
})
