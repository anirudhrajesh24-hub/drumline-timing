import { describe, expect, it } from 'vitest'
import { PRESETS } from '../src/sim/sim.ts'
import { share } from './helpers.ts'

describe('not inventing a late spread, over 200 seeds', () => {
  it('rarely invents a late spread', () =>
    expect(share(PRESETS.clean, (f) => f.kind === 'late')).toBeLessThan(0.05))
})
