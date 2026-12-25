import { describe, expect, it } from 'vitest'
import { groupHits, noteSpacing } from '../src/notes/group.ts'

describe('grouping', () => {
  it('works out the note spacing', () => {
    expect(noteSpacing(120, 4)).toBe(125)
    expect(noteSpacing(100, 2)).toBe(300)
  })
  it('keeps pads outside the section out', () => {
    expect(groupHits([{ pad: 6, timeMs: 0, peak: 300 }], 5, 125).notes).toEqual([])
  })
  it('puts each pad in its own place', () => {
    const hits = [
      { pad: 2, timeMs: 3, peak: 300 },
      { pad: 1, timeMs: 0, peak: 300 },
      { pad: 1, timeMs: 125, peak: 300 },
    ]
    expect(groupHits(hits, 2, 125).notes).toEqual([{ times: [0, 3] }, { times: [125, null] }])
  })
})
