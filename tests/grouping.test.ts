import { describe, expect, it } from 'vitest'
import { simulate } from '../src/sim/sim.ts'
import { groupHits, noteSpacing } from '../src/notes/group.ts'
import { rep } from './helpers.ts'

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
  it('finds 32 clean notes', () => {
    const g = rep({})
    expect([g.notes.length, g.missed, g.extras, g.strays]).toEqual([32, 0, 0, 0])
  })
  it('counts misses, extras and strays', () => {
    const h = simulate({ notes: 4 }).filter((x) => !(x.pad === 2 && x.timeMs < 1050))
    h.push({ pad: 1, timeMs: 1010, peak: 90 }, { pad: 3, timeMs: 1062, peak: 90 })
    const g = groupHits(h, 5, 125)
    expect([g.notes.length, g.missed, g.extras, g.strays]).toEqual([4, 1, 1, 1])
  })
})
