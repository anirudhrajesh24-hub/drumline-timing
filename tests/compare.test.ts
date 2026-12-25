import { describe, expect, it } from 'vitest'
import { newRep, newSession, type Session } from '../src/session.ts'
import { simulate, type SimOptions } from '../src/sim/sim.ts'
import { alike, compare, repGaps, seasonBand } from '../src/stats/compare.ts'

const setup = { exercise: 'Test', bpm: 120, notesPerBeat: 4, pads: 5 }
let seed = 0
const session = (o: Partial<SimOptions>, reps = 4, change = {}): Session =>
  newSession(
    { ...setup, ...change },
    true,
    Array.from({ length: reps }, () => newRep(simulate({ ...o, seed: ++seed }))),
  )

describe('comparing two sessions', () => {
  it('says improved only for a drop bigger than normal variation', () => {
    const [messy, clean] = [session({ sdMs: 10 }), session({ sdMs: 3 })]
    const c = compare(messy, clean, [messy, clean])!
    expect(c.verdict).toBe('improved')
    expect(c.before - c.after).toBeGreaterThan(c.limit!)
    expect(compare(clean, messy, [])!.verdict).toBe('wider')
  })
  it('calls a tiny difference normal variation', () => {
    const [a, b] = [session({ sdMs: 5 }), session({ sdMs: 5 })]
    expect(compare(a, b, [])!.verdict).toBe('normal')
  })
  it('is an early estimate until there are 10 degrees of freedom', () => {
    const s = [1, 2, 3, 4].map(() => session({}))
    expect(compare(s[0]!, s[1]!, [])!.early).toBe(true) // 6
    expect(compare(s[0]!, s[1]!, s)!.early).toBe(false) // 12
  })
  it('cannot judge single reps', () => {
    expect(compare(session({}, 1), session({}, 1), [])!).toMatchObject({ verdict: 'unknown', limit: null })
  })
  it('refuses different setups', () => {
    const [a, b] = [session({}), session({ bpm: 100 }, 4, { bpm: 100 })]
    expect(compare(a, b, [])).toBeNull()
    expect(alike(a, [a, b])).toEqual([a])
  })
  it('leaves out reps with too many missed hits', () => {
    expect(repGaps(session({ missChance: 0.3 }))).toEqual([])
  })
})

it('centres the season band on the first session', () => {
  const s = [session({}), session({}, 3)]
  expect(seasonBand(s)!.middle).toBeCloseTo(repGaps(s[0]!).reduce((a, b) => a + b, 0) / 4)
  expect(seasonBand([])).toBeNull()
})
