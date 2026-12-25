import { describe, expect, it } from 'vitest'
import { PRESETS } from '../src/sim/sim.ts'
import { share } from './helpers.ts'

describe('a clean rep, over 200 seeds', () => {
  it('rarely blames a pad in a clean rep', () =>
    expect(share(PRESETS.clean, (f) => f?.kind === 'pad')).toBeLessThan(0.05))
})
