import { describe, expect, it } from 'vitest'
import { simulate } from '../src/sim/sim.ts'
import { bleed, misses, samePad } from '../src/stats/checks.ts'

const at = (pad: number, timeMs: number) => ({ pad, timeMs, peak: 300 })
const steps = (n: number) => Array.from({ length: n }, (_, i) => i * 200)

describe('same-pad test', () => {
  it('measures the difference between two sensors', () => {
    const hits = steps(100).flatMap((t, i) => [at(1, t), at(2, t + (i < 96 ? 0.4 : 3))])
    expect(samePad(hits, 1, 2)).toMatchObject({ strikes: 100, unpaired: 0, percent: 96, passed: true })
    expect(samePad(hits, 1, 2).medianError).toBeCloseTo(0.4)
  })
  it('counts a hit only one sensor caught as a failure', () => {
    const hits = steps(100).flatMap((t, i) => (i < 90 ? [at(1, t), at(2, t)] : [at(i % 2 ? 1 : 2, t)]))
    expect(samePad(hits, 1, 2)).toMatchObject({ strikes: 100, unpaired: 10, percent: 90, passed: false })
  })
  it('does not pass on too few hits', () => {
    expect(samePad([at(1, 0), at(2, 0)], 1, 2)).toMatchObject({ percent: 100, enough: false, passed: false })
    expect(samePad([], 1, 2)).toMatchObject({ medianError: null, percent: 0 })
  })
})

it('bleed passes only when the other pad is silent', () => {
  const hits = steps(100).map((t) => at(1, t))
  expect(bleed(hits, 1, 2)).toMatchObject({ struck: 100, leaked: 0, passed: true })
  expect(bleed([...hits, at(2, 1)], 1, 2)).toMatchObject({ leaked: 1, passed: false })
})

describe('miss test', () => {
  const strokes = simulate({ pads: 1, notes: 100, bpm: 180 })
  it('finds 100 clean strokes', () => {
    expect(misses(strokes, 1, 180, 4)).toEqual({ found: 100, extras: 0, passed: true })
  })
  it('a double trigger cannot make up for a miss', () => {
    const three = strokes.slice(3)
    const doubled = [...three, ...three.slice(0, 3).map((h) => ({ ...h, timeMs: h.timeMs + 8 }))]
    expect(misses(doubled, 1, 180, 4)).toEqual({ found: 97, extras: 3, passed: false })
  })
})
