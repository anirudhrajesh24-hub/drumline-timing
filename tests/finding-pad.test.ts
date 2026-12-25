import { describe, expect, it } from 'vitest'
import { PRESETS } from '../src/sim/sim.ts'
import { share } from './helpers.ts'

describe('naming a pad, over 200 seeds', () => {
  it('finds pad 4', () =>
    expect(share(PRESETS.pad4Early, (f) => f?.kind === 'pad' && f?.pad === 4)).toBeGreaterThanOrEqual(0.95))
})
