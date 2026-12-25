import { describe, expect, it } from 'vitest'
import { mean, median, noteGap, variance } from '../src/stats/stats.ts'

describe('one note by hand', () => {
  it('mean, median, variance', () => {
    expect(mean([1, 2, 6])).toBe(3)
    expect(median([6, 1, 2])).toBe(2)
    expect(median([4, 1, 2, 3])).toBe(2.5)
    expect(variance([1, 2, 6])).toBe(7)
  })
  it('steadiness', () => expect(Math.sqrt(variance([-18, -20, -16, -18]))).toBeCloseTo(1.633, 3))
  it('gap from first to last', () => {
    expect(noteGap({ times: [0, 2, -1, -18, 1] })).toBe(20)
    expect(noteGap({ times: [0, 2, -1, null, 1] })).toBe(3)
    expect(noteGap({ times: [0, null] })).toBeNull()
  })
})
