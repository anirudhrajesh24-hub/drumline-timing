import { describe, expect, it } from 'vitest'
import { mean, median, noteGap, noteOffsets, variance } from '../src/stats/stats.ts'

describe('one note by hand', () => {
  it('mean, median, variance', () => {
    expect(mean([1, 2, 6])).toBe(3)
    expect(median([6, 1, 2])).toBe(2)
    expect(median([4, 1, 2, 3])).toBe(2.5)
    expect(variance([1, 2, 6])).toBe(7)
  })
  it('steadiness', () => expect(Math.sqrt(variance([-18, -20, -16, -18]))).toBeCloseTo(1.633, 3))
  it('all five pads', () => {
    const n = { times: [0, 2, -1, -18, 1] }
    expect(noteGap(n)).toBe(20)
    expect(noteOffsets(n)).toEqual([0, 2.5, -1.5, -18.5, 1.5])
  })
  it('pad 4 missing', () => {
    const n = { times: [0, 2, -1, null, 1] }
    expect(noteGap(n)).toBe(3)
    expect(noteOffsets(n)).toEqual([-1, 2, -2, null, 1])
  })
  it('two pads cannot say who is off', () => expect(noteOffsets({ times: [0, 5] })).toEqual([null, null]))
})
