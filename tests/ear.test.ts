import { expect, it } from 'vitest'
import { earResult } from '../src/stats/ear.ts'

const gaps = Array.from({ length: 20 }, (_, i) => 5 + i)

it('agrees when bigger gaps get lower scores', () => {
  const r = earResult(
    gaps,
    gaps.map((g) => Math.max(1, 11 - Math.round(g / 2.5))),
  )!
  expect(r.correlation).toBeLessThan(-0.9)
  expect(r.agrees).toBe(true)
})
it('says so plainly when the interval includes zero', () => {
  const r = earResult(
    gaps,
    gaps.map((_, i) => 1 + ((i * 7) % 10)),
  )!
  expect(r.ci.low).toBeLessThan(0)
  expect(r.ci.high).toBeGreaterThan(0)
  expect(r.sentence).toContain('don’t agree yet')
})
it('says so when it is backwards', () => {
  expect(
    earResult(
      gaps,
      gaps.map((g) => Math.round(g / 2.5)),
    )!.sentence,
  ).toContain('disagrees')
})
it('has no answer when every score is the same', () =>
  expect(
    earResult(
      gaps,
      gaps.map(() => 5),
    ),
  ).toBeNull())
