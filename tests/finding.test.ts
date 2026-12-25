import { describe, expect, it } from 'vitest'
import { simulate } from '../src/sim/sim.ts'
import { groupHits } from '../src/notes/group.ts'
import { analyzeRep } from '../src/stats/stats.ts'
import { rep } from './helpers.ts'

describe('the one finding', () => {
  it('handles empty and very short reps', () => {
    expect(analyzeRep(groupHits([], 5, 125)).finding?.kind).toBe('empty')
    expect(analyzeRep(rep({ notes: 3 })).finding?.kind).toBe('empty')
  })
  it('flags a dead sensor', () =>
    expect(
      analyzeRep(
        groupHits(
          simulate().filter((h) => h.pad !== 2),
          5,
          125,
        ),
      ).finding?.kind,
    ).toBe('missing'))
})
