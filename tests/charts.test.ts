import { expect, it } from 'vitest'
import { ticks } from '../src/ui/charts.ts'

it('picks round axis numbers that cover the data', () => {
  expect(ticks(27)).toEqual([0, 10, 20, 30])
  expect(ticks(8)).toEqual([0, 2, 4, 6, 8])
  expect(ticks(0)).toEqual([0, 0.5, 1])
  for (const max of [3, 17, 41, 99, 250]) expect(ticks(max).at(-1)).toBeGreaterThanOrEqual(max)
})
