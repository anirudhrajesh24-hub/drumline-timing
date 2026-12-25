import { describe, expect, it } from 'vitest'
import { spearman } from '../src/stats/stats.ts'

describe('ear test', () => {
  it('spearman', () => {
    expect(spearman([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1)
    expect(spearman([1, 2, 3, 4, 5], [5, 6, 7, 8, 7])).toBeCloseTo(0.8208, 4)
  })
})
