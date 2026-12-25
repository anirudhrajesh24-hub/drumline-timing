import { describe, expect, it } from 'vitest'
import { spearman, spearmanInterval } from '../src/stats/stats.ts'

describe('ear test', () => {
  it('spearman', () => {
    expect(spearman([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1)
    expect(spearman([1, 2, 3, 4, 5], [5, 6, 7, 8, 7])).toBeCloseTo(0.8208, 4)
  })
  it('interval holds the correlation', () => {
    const gap = Array.from({ length: 20 }, (_, i) => i + ((i * 7) % 5))
    const score = gap.map((g, i) => 30 - g + ((i * 3) % 4))
    const ci = spearmanInterval(gap, score)
    expect(ci.low).toBeLessThanOrEqual(spearman(gap, score))
    expect(ci.high).toBeGreaterThanOrEqual(spearman(gap, score))
    expect(ci.high).toBeLessThan(0)
  })
})
